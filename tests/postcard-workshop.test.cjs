'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const Workshop = require('../postcard-workshop.js');
const World = require('../world-data.js');
const UIJa = require('../ui-ja.js');

test('every landmark and stamp has its own new French line with readings on just the kanji', () => {
  const otherLines = new Set(Object.values(World.sceneryLines).flat().map(([fr]) => fr));
  for (const place of World.nodes) {
    for (const id of Workshop.stampIds) {
      const { fr, meaning, reading } = Workshop.getMessage(place.id, id);
      assert.ok(fr && meaning && reading, place.id);
      assert.ok(!otherLines.has(fr), fr);
      otherLines.add(fr);
      const markup = UIJa.ruby(meaning, reading);
      assert.doesNotMatch(markup.replace(/<ruby>.*?<\/ruby>/g, ''), /[\u3400-\u9fff]/u, meaning);
      assert.doesNotMatch(markup, /<ruby>[^<]*[ァ-ヶ]/u, meaning);
    }
  }
  assert.deepEqual(Workshop.stampIds, ['sun', 'heart', 'star']);
  assert.equal(Workshop.isStamp('__proto__'), false);
  assert.equal(Workshop.getMessage('constructor', 'sun'), null);
  assert.equal(Workshop.getMessage('caen', 'toString'), null);
});

// Model just the control events and the mount's drawing surface. The actual
// dialog opening, rendered markup and focus are covered by the journal flow.
function fixture(savedStamp, onSave, options = {}) {
  function element() {
    return Object.assign(new EventTarget(), {
      children: [], attributes: {}, dataset: {},
      firstElementChild: { classList: new Set() },
      setAttribute(name, value) { this.attributes[name] = value; },
      appendChild(child) { this.children.push(child); },
      click() { this.dispatchEvent(new Event('click')); }
    });
  }
  const art = element();
  let picture;
  art.replaceWith = wrapper => { picture = wrapper; };
  const choices = [];
  const controls = Object.fromEntries(
    ['.pw-note', '.pw-message', '.pw-save-error', '[data-postcard-print]', '[data-postcard-listen]']
      .map(selector => [selector, element()])
  );
  const container = {
    ownerDocument: { createElement: element },
    set innerHTML(markup) {
      this.markup = markup;
      if (!markup.includes('data-postcard-print')) delete controls['[data-postcard-print]'];
      for (const [, stampChoice, pressed] of markup.matchAll(/data-stamp-choice="([^"]+)" aria-pressed="([^"]+)"/g)) {
        const button = element();
        button.dataset.stampChoice = stampChoice;
        button.setAttribute('aria-pressed', pressed);
        choices.push(button);
      }
    },
    querySelector(selector) { return controls[selector]; },
    querySelectorAll(selector) { assert.equal(selector, '[data-stamp-choice]'); return choices; }
  };
  const spoken = [];
  Workshop.mount(container, {
    place: World.getNode('caen'), art, savedStamp, onSave,
    onSpeak(text) { spoken.push(text); }, animated: true, ...options
  });
  assert.equal(picture.className, 'pw-picture');
  assert.equal(picture.children[0], art);
  assert.deepEqual(choices.map(button => button.dataset.stampChoice), Workshop.stampIds);
  return {
    markup: container.markup, choices, spoken, imprint: picture.children[1], message: controls['.pw-message'],
    error: controls['.pw-save-error'], print: controls['[data-postcard-print]'],
    listen: controls['[data-postcard-listen]']
  };
}

test('a stamp choice is a draft until pressed; save failures preserve the impression and can be retried', () => {
  const saves = [];
  let writable = false;
  const form = fixture('unknown', id => { saves.push(id); return writable; });
  assert.equal(form.imprint.hidden, true);
  form.choices[1].click();
  assert.equal(form.choices[1].attributes['aria-pressed'], 'true');
  assert.equal(form.choices[0].attributes['aria-pressed'], 'false');
  assert.deepEqual(saves, []);
  form.print.click();
  assert.deepEqual(saves, ['heart']);
  assert.equal(form.imprint.dataset.ink, 'heart');
  assert.equal(form.error.hidden, false);
  assert.deepEqual(form.spoken, []);
  writable = true;
  form.print.click();
  assert.equal(form.error.hidden, true);
  form.print.click();
  assert.deepEqual(saves, ['heart', 'heart']);
  form.choices[2].click();
  form.listen.click();
  assert.deepEqual(form.spoken, [Workshop.getMessage('caen', 'heart').fr]);
  form.print.click();
  assert.equal(form.imprint.dataset.ink, 'star');
  assert.deepEqual(saves, ['heart', 'heart', 'star']);
});

test('restoring the last card neither rewrites storage nor starts sound or motion', () => {
  const form = fixture('star', () => assert.fail('restore must not write'));
  assert.equal(form.imprint.hidden, false);
  assert.equal(form.imprint.dataset.ink, 'star');
  assert.equal(form.imprint.firstElementChild.classList.size, 0);
  assert.equal(form.message.firstElementChild.textContent, Workshop.getMessage('caen', 'star').fr);
  assert.deepEqual(form.spoken, []);
});

test('quick stamping starts blank and each choice prints its own message immediately', () => {
  const prints = [], saves = [];
  const form = fixture(undefined, id => saves.push(id), {
    quickStamp: true, onPrint: id => prints.push(id)
  });
  assert.ok(form.markup.includes('<h3>スタンプを' + UIJa.ruby('押そう','おそう') + '</h3>'));
  assert.equal(form.print, undefined);
  assert.ok(form.choices.every(button => button.attributes['aria-pressed'] === 'false'));
  assert.equal(form.imprint.hidden, true);
  assert.deepEqual(prints, []);
  for (const button of form.choices) {
    const id = button.dataset.stampChoice;
    button.click();
    assert.equal(form.imprint.dataset.ink, id);
    assert.equal(form.imprint.hidden, false);
    assert.ok(form.imprint.firstElementChild.classList.has('pw-just-pressed'));
    assert.equal(form.message.firstElementChild.textContent, Workshop.getMessage('caen', id).fr);
    assert.deepEqual(form.choices.filter(b => b.attributes['aria-pressed'] === 'true'), [button]);
    form.listen.click();
  }
  assert.deepEqual(prints, Workshop.stampIds);
  assert.deepEqual(saves, Workshop.stampIds);
  assert.deepEqual(form.spoken, Workshop.stampIds.map(id => Workshop.getMessage('caen', id).fr));
});

test('quick stamping restores silently, reprints and retries failed saves on the next tap', () => {
  const prints = [], saves = [];
  const form = fixture('heart', id => { saves.push(id); return saves.length > 1; }, {
    quickStamp: true, onPrint: id => prints.push(id)
  });
  assert.equal(form.imprint.dataset.ink, 'heart');
  assert.equal(form.imprint.firstElementChild.classList.size, 0);
  assert.equal(form.choices[1].attributes['aria-pressed'], 'true');
  assert.deepEqual(prints, []);
  assert.deepEqual(saves, []);
  form.choices[1].click();
  assert.deepEqual(prints, ['heart']);
  assert.deepEqual(saves, []);
  form.choices[2].click();
  assert.equal(form.imprint.dataset.ink, 'star');
  assert.equal(form.error.hidden, false);
  assert.match(form.error.innerHTML, /保存/);
  form.choices[2].click();
  assert.equal(form.error.hidden, true);
  form.choices[2].click();
  assert.deepEqual(prints, ['heart', 'star', 'star', 'star']);
  assert.deepEqual(saves, ['star', 'star']);
});

test('the journal keeps its sun draft and only reports explicit presses', () => {
  const prints = [];
  const form = fixture(null, undefined, { onPrint: id => prints.push(id) });
  assert.equal(form.choices[0].attributes['aria-pressed'], 'true');
  form.choices[1].click();
  assert.deepEqual(prints, []);
  form.print.click();
  form.print.click();
  assert.deepEqual(prints, ['heart', 'heart']);
});
