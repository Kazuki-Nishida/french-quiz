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
  assert.deepEqual(Workshop.stampIds, ['sun', 'heart', 'star', 'balloon', 'croissant', 'paw']);
  assert.equal(Workshop.isStamp('__proto__'), false);
  assert.equal(Workshop.getMessage('constructor', 'sun'), null);
  assert.equal(Workshop.getMessage('caen', 'toString'), null);
});

test('one stamp keeps its legacy id, only ordered pairs, triples and a clear use arrays', () => {
  for (const id of Workshop.stampIds) {
    assert.ok(Workshop.isSelection(id));
    assert.deepEqual(Workshop.selectedIds(id), [id]);
  }
  for (const selection of [[], ['paw', 'sun'], ['croissant', 'heart', 'star']]) {
    assert.ok(Workshop.isSelection(selection));
    const restored = Workshop.selectedIds(selection);
    assert.notEqual(restored, selection);
    assert.deepEqual(restored, selection);
  }
  for (const invalid of [null, undefined, {}, '', 'other', ['sun'], ['heart', 'heart'], ['paw', 'star', 'paw'],
    ['paw', 'unknown'], ['paw', , 'star'], ['sun', 'star', 'balloon', 'heart']]) {
    assert.equal(Workshop.isSelection(invalid), false);
    assert.deepEqual(Workshop.selectedIds(invalid), []);
  }
});

// Model just the control events and the mount's drawing surface. The actual
// dialog opening, rendered markup and focus are covered by the journal flow.
function fixture(savedStamp, onSave, options = {}) {
  class Element extends EventTarget {
    children = [];
    attributes = {};
    dataset = {};
    set innerHTML(markup) {
      this.markup = markup;
      this.firstElementChild = markup ? { classList: new Set() } : null;
    }
    get innerHTML() { return this.markup; }
    setAttribute(name, value) { this.attributes[name] = value; }
    getAttribute(name) { return this.attributes[name] ?? null; }
    appendChild(child) { this.children.push(child); }
    click() { this.dispatchEvent(new Event('click')); }
  }
  const art = new Element();
  let picture;
  art.replaceWith = wrapper => { picture = wrapper; };
  const choices = [];
  const controls = Object.fromEntries(
    ['.pw-note', '.pw-message', '.pw-count', '.pw-guide', '.pw-save-error', '[data-postcard-print]', '[data-postcard-listen]']
      .map(selector => [selector, new Element()])
  );
  const container = {
    ownerDocument: { createElement: () => new Element() },
    set innerHTML(markup) {
      this.markup = markup;
      if (!markup.includes('data-postcard-print')) delete controls['[data-postcard-print]'];
      for (const [, stampChoice, pressed] of markup.matchAll(/data-stamp-choice="([^"]+)" aria-pressed="([^"]+)"/g)) {
        const button = new Element();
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
  assert.equal(picture.children.length, 4, 'one picture and three imprint positions');
  assert.deepEqual(choices.map(button => button.dataset.stampChoice), Workshop.stampIds);
  return {
    markup: container.markup, choices, spoken, imprints: picture.children.slice(1), message: controls['.pw-message'],
    tools: Object.fromEntries(choices.map(button => [button.dataset.stampChoice, button])),
    count: controls['.pw-count'], note: controls['.pw-note'], guide: controls['.pw-guide'],
    error: controls['.pw-save-error'], print: controls['[data-postcard-print]'],
    listen: controls['[data-postcard-listen]']
  };
}

function assertCard(form, ids) {
  assert.equal(form.count.textContent, ids.length + ' / 3');
  form.imprints.forEach((imprint, i) => {
    assert.equal(imprint.hidden, !ids[i]);
    assert.equal(imprint.dataset.ink, ids[i]);
    if (ids[i]) assert.match(imprint.innerHTML, /<svg class="pw-motif"/);
    else assert.equal(imprint.innerHTML, '');
  });
  for (const [id, tool] of Object.entries(form.tools)) {
    assert.equal(tool.getAttribute('data-placed'), String(ids.includes(id)));
    assert.equal(tool.getAttribute('aria-disabled'), String(ids.length === 3 && !ids.includes(id)));
    if (!form.print) assert.equal(tool.getAttribute('aria-pressed'), String(ids.includes(id)));
  }
  assert.equal(form.note.hidden, !ids.length);
  assert.equal(form.listen.hidden, !ids.length);
  if (!ids.length) return assert.equal(form.message.innerHTML, '');
  const line = Workshop.getMessage('caen', ids.at(-1));
  assert.equal(form.message.firstElementChild.textContent, line.fr);
  assert.ok(form.message.innerHTML.includes(UIJa.ruby(line.meaning, line.reading)));
}

test('the journal starts with a sun draft and only changes the card on a separate press or remove', () => {
  const saves = [], prints = [];
  const form = fixture('unknown', value => saves.push(value), {onPrint: id => prints.push(id)});
  assertCard(form, []);
  assert.equal(form.tools.sun.getAttribute('aria-pressed'), 'true');
  form.tools.heart.click();
  assert.equal(form.tools.heart.getAttribute('aria-pressed'), 'true');
  assert.equal(form.tools.sun.getAttribute('aria-pressed'), 'false');
  assert.match(form.print.innerHTML, /押/);
  assertCard(form, []);
  assert.deepEqual(saves, []);
  assert.deepEqual(prints, []);
  form.print.click();
  assertCard(form, ['heart']);
  assert.equal(form.print.innerHTML, 'はずす');
  assert.deepEqual(form.spoken, []);
  form.tools.croissant.click();
  assertCard(form, ['heart']);
  form.listen.click();
  assert.deepEqual(form.spoken, [Workshop.getMessage('caen', 'heart').fr]);
  form.print.click();
  assertCard(form, ['heart', 'croissant']);
  form.tools.heart.click();
  assert.equal(form.print.innerHTML, 'はずす');
  assertCard(form, ['heart', 'croissant']);
  form.print.click();
  assertCard(form, ['croissant']);
  assert.deepEqual(prints, ['heart', 'croissant']);
  assert.deepEqual(saves, ['heart', ['heart', 'croissant'], 'croissant']);
});

test('restoring old or new stamps preserves order without writing, speaking or animating', () => {
  for (const quickStamp of [false, true]) {
    for (const saved of ['star', ['balloon', 'paw'], ['paw', 'sun', 'croissant']]) {
      const form = fixture(saved, assert.fail, {quickStamp, onPrint: assert.fail});
      const ids = Array.isArray(saved) ? saved : [saved];
      assertCard(form, ids);
      assert.equal(form.tools[ids.at(-1)].getAttribute('aria-pressed'), 'true');
      for (const imprint of form.imprints.filter(item => !item.hidden)) {
        assert.equal(imprint.firstElementChild.classList.size, 0);
      }
      assert.deepEqual(form.spoken, []);
      form.listen.click();
      assert.deepEqual(form.spoken, [Workshop.getMessage('caen', ids.at(-1)).fr]);
    }
  }
});

test('a result card starts blank and every motif prints and clears directly on tap', () => {
  const prints = [], saves = [];
  const form = fixture(undefined, id => saves.push(id), {
    quickStamp: true, onPrint: id => prints.push(id)
  });
  assert.ok(form.markup.includes('<h3>スタンプを' + UIJa.ruby('押そう','おそう') + '</h3>'));
  assert.equal(form.print, undefined);
  assertCard(form, []);
  assert.deepEqual(prints, []);
  for (const [id, button] of Object.entries(form.tools)) {
    button.click();
    assertCard(form, [id]);
    assert.ok(form.imprints[0].firstElementChild.classList.has('pw-just-pressed'));
    form.listen.click();
    button.click();
    assertCard(form, []);
    form.listen.click();
  }
  assert.deepEqual(prints, Workshop.stampIds);
  assert.deepEqual(saves, Workshop.stampIds.flatMap(id => [id, []]));
  assert.deepEqual(form.spoken, Workshop.stampIds.map(id => Workshop.getMessage('caen', id).fr));
});

for (const quickStamp of [false, true]) {
  const mode = quickStamp ? 'result' : 'journal';
  test(mode + ' blocks a fourth stamp and preserves the order after removing a middle stamp', () => {
    const prints = [], saves = [];
    const form = fixture(undefined, value => saves.push(value), {quickStamp, onPrint: id => prints.push(id)});
    function place(id) {
      form.tools[id].click();
      form.print?.click();
    }
    place('paw');
    place('heart');
    assertCard(form, ['paw', 'heart']);
    place('star');
    assertCard(form, ['paw', 'heart', 'star']);
    form.tools.balloon.click();
    assert.match(form.guide.innerHTML, /3つまで/);
    assertCard(form, ['paw', 'heart', 'star']);
    assert.equal(form.tools.balloon.getAttribute('aria-pressed'), 'false');
    assert.deepEqual(saves, ['paw', ['paw', 'heart'], ['paw', 'heart', 'star']]);
    place('heart');
    assertCard(form, ['paw', 'star']);
    assert.equal(form.imprints[1].firstElementChild.classList.size, 0, 'shifting an existing stamp is not a print');
    place('balloon');
    assertCard(form, ['paw', 'star', 'balloon']);
    assert.deepEqual(saves.slice(3), [['paw', 'star'], ['paw', 'star', 'balloon']]);
    assert.deepEqual(prints, ['paw', 'heart', 'star', 'balloon']);
  });

  test(mode + ' retries a failed addition or removal without toggling or replaying effects', () => {
    for (const [saved, after, prints] of [
      [['paw', 'sun'], ['paw', 'sun', 'star'], ['star']],
      [['paw', 'star', 'sun'], ['paw', 'sun'], []],
      ['star', [], []]
    ]) {
      const savedValues = [], printed = [];
      const form = fixture(saved, value => { savedValues.push(value); return savedValues.length > 1; },
        {quickStamp, animated: false, onPrint: id => printed.push(id)});
      if (!quickStamp) form.tools.star.click();
      const action = form.print || form.tools.star;
      action.click();
      assertCard(form, after);
      assert.equal(form.error.hidden, false);
      assert.match(form.error.innerHTML, /保存/);
      if (form.print) assert.match(form.print.innerHTML, /保存/);
      const faces = form.imprints.map(item => item.firstElementChild);
      action.click();
      assertCard(form, after);
      assert.equal(form.error.hidden, true);
      form.imprints.forEach((item, index) => {
        assert.equal(item.firstElementChild, faces[index], 'retry only writes, without repainting');
        if (!item.hidden) assert.equal(item.firstElementChild.classList.size, 0);
      });
      assert.deepEqual(printed, prints);
      assert.deepEqual(savedValues, [after, after]);
      assert.deepEqual(form.spoken, []);
    }
  });
}
