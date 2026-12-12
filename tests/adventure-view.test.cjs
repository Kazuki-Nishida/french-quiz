"use strict";

const assert = require("node:assert/strict");
const { test } = require("node:test");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const vm = require("node:vm");
const Adventure = require("../adventure.js");
const WorldData = require("../world-data.js");
const TravelParty = require("../travel-party.js");
const NOW = Date.UTC(2026, 9, 6);

// A non-rendering DOM boundary: only the selectors, HTML-created controls,
// click listeners, and focus operations used by the actual view are modeled.
// In particular, a missing control returns null rather than a fabricated node.
class Element {
  constructor(document, tag = "div", attributes = {}) {
    this.ownerDocument = document;
    this.tagName = tag.toUpperCase();
    this.attributes = attributes;
    this.children = [];
    this.listeners = {};
    this.dataset = {};
    for (const [name, value] of Object.entries(attributes)) {
      if (name.startsWith("data-")) this.dataset[name.slice(5).replace(/-([a-z])/g, (_, c) => c.toUpperCase())] = value;
    }
  }
  getAttribute(name) { return Object.hasOwn(this.attributes, name) ? this.attributes[name] : null; }
  setAttribute(name, value) { this.attributes[name] = String(value); }
  get src() { return this.getAttribute('src'); }
  set src(value) { this.setAttribute('src', value); }
  get classList() {
    return { toggle: (name, enabled) => {
      const classes = new Set((this.getAttribute('class') || '').split(/\s+/));
      if (enabled) classes.add(name); else classes.delete(name);
      this.setAttribute('class', [...classes].join(' '));
    } };
  }
  get style() {
    return this.properties ||= { setProperty(name, value) { this[name] = value; } };
  }
  set innerHTML(html) {
    this.html = String(html);
    this.children = [];
    const stack = [this];
    for (const token of this.html.match(/<[^>]*>|[^<]+/g) || []) {
      if (token.startsWith("</")) {
        const tag = token.slice(2, -1).trim().toUpperCase();
        assert.equal(stack.at(-1).tagName, tag, "test DOM requires balanced production HTML");
        stack.pop();
      } else if (token.startsWith("<")) {
        const tag = /^<([\w-]+)/.exec(token);
        if (!tag) continue;
        const attributes = {};
        for (const match of token.slice(tag[0].length).matchAll(/([^\s=/>]+)(?:="([^"]*)")?/g)) attributes[match[1]] = match[2] || "";
        const child = new Element(this.ownerDocument, tag[1], attributes);
        stack.at(-1).children.push(child);
        if (!/\/\s*>$/.test(token) && !/^(img|input|br|hr|meta|link)$/i.test(tag[1])) stack.push(child);
      } else {
        stack.at(-1).children.push(token);
      }
    }
    assert.equal(stack.length, 1, "test DOM requires closed production HTML");
  }
  get innerHTML() { return this.html || ""; }
  get textContent() { return this.children.map(child => typeof child === "string" ? child : child.textContent).join(""); }
  set textContent(value) { this.children = [String(value)]; }
  contains(target) { return target === this || this.children.some(child => typeof child !== "string" && child.contains(target)); }
  matches(selector) {
    if (selector.startsWith("#")) return this.getAttribute("id") === selector.slice(1);
    if (selector.startsWith(".")) return (this.getAttribute("class") || "").split(/\s+/).includes(selector.slice(1));
    const attribute = /^\[([^=\]]+)(?:="([^"]*)")?\]$/.exec(selector);
    if (attribute) return this.getAttribute(attribute[1]) !== null && (attribute[2] === undefined || this.getAttribute(attribute[1]) === attribute[2]);
    assert.match(selector, /^[\w-]+$/, "unsupported test DOM selector: " + selector);
    return this.tagName.toLowerCase() === selector.toLowerCase();
  }
  querySelectorAll(selector) {
    const found = [];
    for (const child of this.children) if (typeof child !== "string") {
      if (child.matches(selector)) found.push(child);
      found.push(...child.querySelectorAll(selector));
    }
    return found;
  }
  querySelector(selector) { return this.querySelectorAll(selector)[0] || null; }
  addEventListener(type, callback) { (this.listeners[type] ||= []).push(callback); }
  focus(options) { this.ownerDocument.activeElement = this; this.ownerDocument.focusCalls.push({ target: this, options }); }
  scrollIntoView(options) { this.ownerDocument.scrollCalls.push({ target: this, options }); }
  click(details = {}) {
    if (this.getAttribute("disabled") !== null) return;
    this.focus();
    for (const listener of this.listeners.click || []) listener({ target: this, stopPropagation() {}, preventDefault() {}, ...details });
  }
}

function harness(extraGlobals = {}) {
  const document = { activeElement: null, focusCalls: [], scrollCalls: [] };
  const context = vm.createContext({ document, WorldData, Adventure, ...extraGlobals });
  context.window = context;
  vm.runInContext(readFileSync(join(__dirname, "../adventure-view.js"), "utf8"), context, { filename: "adventure-view.js" });
  return { view: context.AdventureView, document, container: () => new Element(document) };
}

function profile() {
  const p = { id: 1, name: "案内の確認", words: {}, daily: {}, stock: [] };
  Adventure.ensure(p, NOW);
  return p;
}

function correct(p, amount, prefix = "learning") {
  for (let i = 0; i < amount; i++) assert.equal(Adventure.addCorrect(p, prefix + ":" + i, NOW + i).added, true);
  assert.equal(Adventure.status(p).ok, true);
}

function readyForFinale() {
  const p = profile();
  for (const placeId of ["eiffel", "versailles", "chambord", "mont-saint-michel", "marseille"]) {
    const edge = Adventure.edges.find(item => item.from === p.adventure.currentNodeId && item.to === placeId);
    assert.ok(edge, "fixture uses a real route");
    assert.equal(Adventure.selectPath(p, edge.id, NOW).changed, true);
    correct(p, edge.cost, placeId);
  }
  assert.equal(Adventure.getFinaleStatus(p).unlocked, true);
  return p;
}

function readyForMemories() {
  const p = readyForFinale();
  Adventure.startFinale(p, NOW);
  correct(p, WorldData.finale.requiredCorrect, 'memory-unlock');
  assert.equal(Adventure.getMemoryStatus(p).unlocked, true);
  return p;
}

function click(container, selector) {
  const control = container.querySelector(selector);
  assert.ok(control, "missing real rendered control " + selector);
  assert.equal((control.listeners.click || []).length, 1, "one actual click handler is connected");
  control.click();
}

function nextStep(p, options = {}) {
  const h = harness(), container = h.container(), calls = [], before = JSON.stringify(p);
  const handlers = {
    onStudy: () => calls.push(["study"]), onMap: () => calls.push(["map"]),
    onFinaleDetails: () => calls.push(["finale-details"]), onJournal: tab => calls.push(["journal", tab])
  };
  h.view.renderNextStep(container, p, { ...options, ...handlers });
  assert.deepEqual(calls, [], "rendering alone must not navigate or start learning");
  assert.equal(container.querySelectorAll("[data-next-action]").length, 1);
  click(container, "[data-next-action]");
  assert.equal(JSON.stringify(p), before, "view and navigation callbacks do not mutate learning or travel");
  return calls;
}

test("an unfinished ordinary journey continues through the study callback", () => {
  const p = profile();
  Adventure.selectPath(p, "trocadero--seine", NOW);
  correct(p, 1);
  assert.deepEqual(nextStep(p), [["study"]]);
  assert.equal(p.adventure.activeLeg.progressUnits, 1);
});

test('a perfect ten-answer round marks only the actual stretch of the selected road', () => {
  const p = profile(), h = harness(), panel = h.container();
  Adventure.selectPath(p, 'trocadero--versailles', NOW);
  correct(p, 3, 'prior-road');
  correct(p, 10, 'round-road');
  const saved = JSON.stringify(p);
  const options = { earned: 10, startEdgeId: 'trocadero--versailles', animate: true };
  h.view.renderRoundTravel(panel, p, options);
  assert.ok(panel.querySelector('[data-journey="travel"]'));
  const track = panel.querySelector('[role="progressbar"]');
  assert.equal(track.getAttribute('aria-valuenow'), '43');
  assert.equal(track.getAttribute('aria-valuemax'), '100');
  assert.match(track.getAttribute('aria-label'), /トロカデロからヴェルサイユ/);
  assert.equal(track.getAttribute('aria-valuetext'), '道のりの43％');
  assert.equal(track.textContent, '', 'the route never places numbers or names on the moving marker');
  const strip = panel.querySelector('.av-route-strip');
  assert.ok(strip.matches('.is-advancing'));
  assert.equal(strip.getAttribute('style'), `--av-before:10%;--av-now:${100 * 13 / 30}%`);
  assert.match(panel.querySelector('.av-route-stops').textContent, /出発地トロカデロ.*行き先ヴェルサイユ/);
  assert.equal(panel.querySelector('.av-route-key').textContent, '今回進んだ道');
  assert.equal(panel.querySelector('.av-hop-total').getAttribute('aria-label'), '10マス');
  assert.equal(panel.querySelector('.av-in-transit').querySelector('h3').getAttribute('aria-label'), '到着まで あと 17 マス');
  assert.match(panel.querySelector('.av-arrival-view').getAttribute('src'), /versailles/);
  assert.equal(panel.querySelectorAll('.av-hop-stone').length, 10);
  assert.deepEqual(panel.querySelector('.av-hop-digits').children.map(n => Number(n.textContent)), [0,1,2,3,4,5,6,7,8,9,10]);
  assert.equal(panel.querySelector('.av-welcome'), null);
  assert.doesNotMatch(panel.textContent, /問|XP/);
  assert.equal(panel.querySelector('[data-round-map]'), null);
  assert.equal(JSON.stringify(p), saved);
  p.adventure.effectsMode = 'calm';
  h.view.renderRoundTravel(panel, p, options);
  assert.equal(panel.querySelector('.av-route-strip').matches('.is-advancing'), false);
  assert.equal(panel.querySelector('[data-replay-road]'), null);
  h.view.renderRoundTravel(panel, p, { ...options, earned: 0 });
  assert.equal(panel.querySelector('.av-route-key'), null, 'no new travel is claimed during a parked round');
  assert.equal(panel.querySelectorAll('.av-hop-stone').length, 0);
});

test('the moving close-up follows the equipped ride and lights only this round’s numbered spaces', () => {
  const p = profile(), h = harness(), panel = h.container();
  Adventure.selectPath(p, 'trocadero--strasbourg', NOW);
  correct(p, 17, 'earlier-steps');
  Adventure.setVehicle(p, 'bicycle');
  correct(p, 10, 'new-steps');
  const saved = JSON.stringify(p);
  for (const animate of [true, false]) {
    h.view.renderRoundTravel(panel, p, { startEdgeId: 'trocadero--strasbourg', earned: 10, animate });
    const actor = panel.querySelector('.av-follow-actor');
    assertMountedPicture(actor.querySelector('.av-mounted'), 'bicycle');
    const closeup = panel.querySelector('.av-follow-road');
    assert.deepEqual(closeup.querySelectorAll('.av-hop-stone').map(s => Number(s.textContent)), [18,19,20,21,22,23,24,25,26,27]);
    assert.equal(closeup.querySelector('.is-ahead').textContent, '28');
    assert.equal(panel.querySelector('[role="progressbar"]').getAttribute('aria-valuenow'), '56');
    const transit = panel.querySelector('.av-in-transit');
    assert.equal(transit.querySelector('h3').getAttribute('aria-label'), '到着まで あと 21 マス');
    assert.deepEqual(transit.querySelector('.av-hop-digits').children.map(s => Number(s.textContent)), [31,30,29,28,27,26,25,24,23,22,21]);
    assert.equal(JSON.stringify(p), saved);
  }
});

test('unspent learning leaves the traveler at the actual stop and offers a route on the map', () => {
  const p = profile(), h = harness(), panel = h.container(), map = [];
  correct(p, 10, 'banked-round');
  const saved = JSON.stringify(p);
  h.view.renderRoundTravel(panel, p, { earned: 10, onMap: id => map.push(id) });
  assert.ok(panel.querySelector('[data-journey="preview"]'));
  assert.equal(panel.querySelector('.av-distance-label').textContent, '現在地');
  assert.match(panel.querySelector('h3').textContent, /トロカデロ/);
  assert.match(panel.querySelector('[data-round-map]').textContent, /セーヌ川/);
  assert.match(panel.querySelector('.av-distance-scene').getAttribute('src'), /trocadero/);
  assert.equal(panel.querySelector('[role="progressbar"]'), null);
  assert.doesNotMatch(panel.textContent, /到着|問|XP/);
  assert.deepEqual(map, []);
  click(panel, '[data-round-map="seine"]');
  assert.deepEqual(map, ['seine']);
  assert.equal(JSON.stringify(p), saved);
});

test('arriving partway through a round fills only the chosen road and does not start the next', () => {
  const p = profile(), h = harness(), panel = h.container(), map = [];
  Adventure.selectPath(p, 'trocadero--seine', NOW);
  correct(p, 2, 'before-arrival');
  correct(p, 10, 'through-arrival');
  const saved = JSON.stringify(p);
  h.view.renderRoundTravel(panel, p, { earned: 10, arrivals: ['seine'], startEdgeId: 'trocadero--seine', onMap: id => map.push(id) });
  assert.ok(panel.querySelector('[data-journey="arrival"]'));
  assert.equal(panel.querySelector('h3').textContent, 'おめでとう！' + WorldData.getNode('seine').name + 'に到着！');
  assert.equal(panel.querySelector('.av-follow-actor').querySelector('img').getAttribute('src'), 'img/adventure/lumo/arrival.png');
  assert.match(panel.querySelector('.av-arrival-view').getAttribute('src'), /seine/);
  assert.equal(panel.querySelector('.av-hop-total').getAttribute('aria-label'), '1マス');
  assert.equal(panel.querySelectorAll('.av-hop-stone').length, 1);
  assert.match(panel.querySelector('.av-distance-status').textContent, /9 マス持ち越し/);
  const track = panel.querySelector('[role="progressbar"]');
  assert.equal(track.getAttribute('aria-valuenow'), '100');
  assert.match(track.getAttribute('aria-valuetext'), /セーヌ川.*に到着/);
  const strip = panel.querySelector('.av-route-strip');
  assert.match(strip.getAttribute('style'), /^--av-before:66\.6[0-9]+%;--av-now:100%$/);
  assert.match(panel.querySelector('.av-route-stops').textContent, /出発地トロカデロ.*到着地セーヌ川/);
  assert.doesNotMatch(panel.textContent, /問|XP/);
  const next = panel.querySelector('[data-round-map]');
  assert.match(next.textContent, /次の行き先/);
  click(panel, '[data-round-map]');
  assert.deepEqual(map, [next.dataset.roundMap]);
  h.view.renderRoundTravel(panel, p, { earned: 10, arrivals: ['seine'], startEdgeId: 'trocadero--seine', guided: true });
  assert.match(panel.querySelector('.av-distance-status').textContent, /残りの9マス.*地図/);
  assert.equal(JSON.stringify(p), saved);
});

test('each landing cues one sound, arrival waits for Lumo, and replay cannot award or play sounds again', () => {
  const p = profile(), h = harness(), panel = h.container(), sounds = [], map = [];
  Adventure.selectPath(p, 'trocadero--seine', NOW);
  correct(p, 3, 'welcome');
  const saved = JSON.stringify(p);
  const options = { startEdgeId: 'trocadero--seine', earned: 3, arrivals: ['seine'], guided: true, animate: true,
    onStep: (n, total) => sounds.push(n + '/' + total), onArrival: () => sounds.push('arrived'), onMap: id => map.push(id) };
  h.view.renderRoundTravel(panel, p, options);
  function start(el, animationName) {
    for (const listener of el.listeners.animationstart || []) listener({ target: el, animationName });
  }
  const welcome = panel.querySelector('.av-welcome');
  assert.deepEqual(sounds, []);
  panel.querySelectorAll('.av-hop-stone').forEach(stone => start(stone, 'av-hop-land'));
  assert.deepEqual(sounds, ['1/3', '2/3', '3/3']);
  start(welcome, 'av-welcome-pop');
  assert.deepEqual(sounds, ['1/3', '2/3', '3/3', 'arrived']);
  click(panel, '[data-replay-road]');
  assert.ok(panel.querySelector('.is-walking'));
  assert.equal(h.document.activeElement, panel.querySelector('[data-replay-road]'));
  assert.notEqual(welcome, panel.querySelector('.av-welcome'));
  panel.querySelectorAll('.av-hop-stone').forEach(stone => start(stone, 'av-hop-land'));
  start(panel.querySelector('.av-welcome'), 'av-welcome-pop');
  assert.equal(sounds.length, 4);
  click(panel, '[data-round-map]');
  assert.deepEqual(map, [Adventure.getGuidedRoad(p).to]);
  assert.equal(JSON.stringify(p), saved);
});

test('guided previews, map steps, quiz and recap use the thirty-space road without spending free travel', () => {
  const p = profile(), h = harness(), panel = h.container(), map = [];
  p.adventure.introCompleted = true;
  correct(p, 3, 'banked-for-free');
  const guidedRoad = Adventure.getGuidedRoad(p);
  const calls = [];
  const handlers = { guidedRoad, onStudy: () => calls.push('study'), onChoose: () => calls.push('free') };
  const before = JSON.stringify(p);
  h.view.renderHomePreview(panel, p, handlers);
  assert.match(panel.querySelector('[data-guided-depart]').textContent, /セーヌ川.*30マス/);
  assert.deepEqual(panel.querySelectorAll('.av-step-stone').map(s => s.dataset.step), ['0','1','2','3','4','5','6']);
  assert.equal(panel.querySelector('.av-whole-road').getAttribute('style'), '--av-now:0%');
  click(panel, '[data-guided-depart]');
  h.view.renderMap(panel, p, handlers);
  const ticket = panel.querySelector('.av-map-ticket');
  assert.equal(panel.querySelector('.av-map-close').querySelector('.av-step-board').getAttribute('aria-valuenow'), '0');
  assert.match(ticket.textContent, /すごろく.*セーヌ川.*30 マス/);
  const road = () => panel.querySelector('[data-board-edge="trocadero--seine"]');
  const dots = road().querySelectorAll('[data-board-step]').map(space => Number(space.dataset.boardStep));
  assert.ok(dots.some(n => n > 10 && n < 30), 'the preview is longer than the original three-space road');
  click(ticket, '[data-action="study"]');
  assert.deepEqual(calls, ['study', 'study']);
  assert.equal(JSON.stringify(p), before, 'a preview does not depart or allocate saved steps');
  Adventure.startGuidedRoad(p, NOW);
  const reached = dots.at(-1);
  correct(p, reached, 'guided-prefix');
  h.view.renderMap(panel, p, handlers);
  const dot = road().querySelector('[data-board-step="' + reached + '"]');
  assert.ok(dot.matches('.is-passed'));
  const position = /left:([\d.]+)%;top:([\d.]+)%/.exec(panel.querySelector('.av-traveler').getAttribute('style'));
  assert.equal(Number(position[1]), Number(dot.getAttribute('cx')));
  assert.equal(Number(position[2]), Number(dot.getAttribute('cy')));
  h.view.renderScene(panel, p, { reaction: 'idle' });
  assert.doesNotMatch(panel.textContent, /持ち越し/);
  correct(p, 30 - reached, 'guided-rest');
  const saved = JSON.stringify(p);
  const options = { startEdgeId: guidedRoad.id, earned: 10, arrivals: ['seine'], startGuided: true, startRequiredUnits: 30, startProgress: 20,
    guided: true, animate: true, onMap: id => map.push(id) };
  h.view.renderRoundTravel(panel, p, options);
  assert.equal(panel.querySelector('.av-hop-total').getAttribute('aria-label'), '10マス');
  assert.doesNotMatch(panel.textContent, /持ち越し/);
  assert.equal(panel.querySelectorAll('.av-hop-stone').length, 10);
  h.view.renderNextStep(panel, p, options);
  assert.match(panel.querySelector('.av-next-message').textContent, /次の10問へ.*次の道/);
  click(panel, '[data-next-action="map"]');
  assert.deepEqual(map, [Adventure.getGuidedRoad(p).to]);
  assert.equal(JSON.stringify(p), saved);
});

test('verb journeys show the completed sentences on arrival, encounter, map and journal cards', () => {
  const VerbPractice = require('../verb-practice.js');
  const p = profile(), h = harness({ VerbPractice }), panel = h.container();
  const road = Adventure.edges.find(edge => edge.from === p.adventure.currentNodeId && edge.to === 'eiffel');
  assert.ok(Adventure.selectPath(p, road.id, NOW).changed);
  const keys = ['verb:savoir:perfect:4', 'verb:parler:present:1', 'verb:avoir:conditional:4'];
  for (let i = 0; i < road.cost; ++i) {
    const w = VerbPractice.get(keys[i % keys.length]);
    Adventure.addCorrect(p, 'verbs-' + i, NOW + i, {level:w.lv, wordKey:w.key, review:false});
  }
  const saved = JSON.stringify(p);
  const check = () => {
    assert.doesNotMatch(panel.textContent, /verb:/);
    const trails = panel.querySelectorAll('.av-learning-trail');
    assert.ok(trails.length);
    for (const trail of trails) {
      assert.equal(trail.querySelector('.av-learning-chips').textContent, '文法 ' + road.cost);
      assert.ok(trail.textContent.includes('Vous avez su la réponse.'));
    }
  };
  h.view.renderResult(panel, p, {earned:road.cost, arrivals:['eiffel']});
  assert.ok(panel.querySelector('.av-result-encounters'));
  check();
  h.view.renderMap(panel, p, {});
  check();
  for (const tab of ['places', 'characters']) {
    h.view.renderJournal(panel, p, {tab});
    check();
  }
  assert.equal(JSON.stringify(p), saved);
});

test('guided revisits welcome Lumo back without issuing the original stamp, encounter or learning record', () => {
  const p = profile(), h = harness(), panel = h.container();
  p.adventure.introCompleted = true;
  for (let i = 0; i < WorldData.nodes.length; i++) {
    const road = Adventure.getGuidedRoad(p);
    Adventure.startGuidedRoad(p, NOW);
    correct(p, road.cost, 'tour-' + i);
  }
  assert.deepEqual(nextStep(p, { guided: true }), [['finale-details']], 'the loop cannot hide the unlocked treasure');
  Adventure.returnTo(p, 'seine');
  const road = Adventure.getGuidedRoad(p);
  assert.equal(road.to, 'eiffel');
  assert.ok(p.adventure.characters.lumie);
  const previous = JSON.stringify(p.adventure.visited.eiffel);
  Adventure.startGuidedRoad(p, NOW);
  h.view.renderScene(panel, p, { reaction: 'idle' });
  correct(p, road.cost, 'repeat-visit');
  h.view.renderScene(panel, p, { reaction: 'arrival' });
  assert.equal(panel.querySelector('.av-place-seal'), null);
  const options = { startEdgeId: road.id, earned: 10, arrivals: [road.to], startGuided: true, startRequiredUnits: road.cost,
    startProgress: 0, guided: true, revisit: true };
  h.view.renderRoundTravel(panel, p, options);
  assert.match(panel.querySelector('.av-welcome').textContent, /おかえり.*エッフェル塔/);
  h.view.renderResult(panel, p, options);
  assert.match(panel.textContent, /BON RETOUR.*再訪/);
  for (const selector of ['.av-place-seal', '.av-result-encounters', '.av-learning-trail']) {
    assert.equal(panel.querySelector(selector), null);
  }
  assert.equal(JSON.stringify(p.adventure.visited.eiffel), previous);
});

test('reduced motion, calm mode and restored results show a static welcome with no automatic sound', () => {
  const p = profile();
  Adventure.selectPath(p, 'trocadero--seine', NOW);
  correct(p, 3, 'calm');
  for (const mode of ['reduce', 'calm', 'restore']) {
    const h = harness({ matchMedia: () => ({ matches: mode === 'reduce' }) }), panel = h.container();
    p.adventure.effectsMode = mode === 'calm' ? 'calm' : 'rich';
    const before = JSON.stringify(p);
    h.view.renderRoundTravel(panel, p, { startEdgeId: 'trocadero--seine', earned: 3, arrivals: ['seine'],
      animate: mode !== 'restore', onStep: assert.fail, onArrival: assert.fail });
    assert.ok(panel.querySelector('.av-welcome'));
    assert.equal(panel.querySelector('.is-walking'), null);
    assert.equal(panel.querySelector('.is-advancing'), null);
    assert.equal(panel.querySelector('.av-welcome').listeners.animationstart, undefined);
    assert.equal(panel.querySelector('.av-hop-stone').listeners.animationstart, undefined);
    assert.equal(!!panel.querySelector('[data-replay-road]'), mode === 'restore');
    assert.equal(JSON.stringify(p), before);
  }
});

test('treasure and memories show the scene and activity, without treating learning as a physical route', () => {
  const p = readyForFinale(), h = harness(), panel = h.container();
  Adventure.startFinale(p, NOW);
  correct(p, 7, 'castle-result');
  h.view.renderRoundTravel(panel, p, { earned: 7 });
  assert.ok(panel.querySelector('[data-journey="finale"]'));
  assert.match(panel.querySelector('h3').textContent, /星あかりの城/);
  assert.match(panel.querySelector('.av-distance-scene').getAttribute('src'), /sky-castle/);
  assert.equal(panel.querySelector('[role="progressbar"]'), null);
  correct(p, 3, 'castle-finish');
  h.view.renderRoundTravel(panel, p, { earned: 3, finaleCompleted: true });
  assert.equal(panel.querySelector('.av-distance-status').textContent, '宝箱を開けたよ！');
  Adventure.startMemory(p, 'eiffel--dawn', NOW);
  correct(p, 4, 'memory-result');
  h.view.renderRoundTravel(panel, p, { earned: 4 });
  assert.ok(panel.querySelector('[data-journey="memory"]'));
  assert.match(panel.querySelector('h3').textContent, /エッフェル塔の朝の思い出/);
  assert.match(panel.querySelector('.av-distance-scene').getAttribute('src'), /eiffel/);
  assert.equal(panel.querySelector('[role="progressbar"]'), null);
  correct(p, 6, 'memory-finish');
  const saved = JSON.stringify(p);
  h.view.renderRoundTravel(panel, p, { earned: 6, memoryCompleted: ['eiffel--dawn'] });
  assert.equal(panel.querySelector('.av-distance-status').textContent, '図鑑に新しい思い出ができたよ！');
  assert.equal(panel.querySelector('[data-round-map]'), null);
  assert.equal(JSON.stringify(p), saved);
  Adventure.startMemory(p, 'eiffel--dawn', NOW);
  correct(p, 10, 'memory-revisit');
  h.view.renderRoundTravel(panel, p, { earned: 10, memoryCompleted: ['eiffel--dawn'] });
  assert.equal(panel.querySelector('.av-distance-status').textContent, 'またこの景色を楽しめたよ！');
  h.view.renderRoundTravel(panel, { adventure: { schemaVersion: 999 } }, { earned: 10 });
  assert.equal(panel.innerHTML, '');
});

test('a candidate reached from another visited place opens that departure; the last visit ends distance estimates', () => {
  const p = profile(), h = harness(), panel = h.container(), map = [];
  for (const edge of Adventure.edges.filter(edge => edge.from === 'trocadero')) {
    Adventure.selectPath(p, edge.id, NOW);
    correct(p, edge.cost, edge.id);
    Adventure.returnTo(p, 'trocadero');
  }
  const candidate = Adventure.getRoundTravel(p, {});
  assert.equal(candidate.to, 'champ-de-mars');
  const originName = WorldData.getNode(candidate.from).name;
  const options = { onMap: id => map.push(id) };
  h.view.renderRoundTravel(panel, p, options);
  assert.ok(panel.querySelector('[data-round-map]').textContent.includes(originName + 'から出発'));
  assert.match(panel.querySelector('h3').textContent, /トロカデロ/, 'free transfers from another town are only suggestions');
  assert.equal(panel.querySelector('[role="progressbar"]'), null);
  click(panel, '[data-round-map]');
  assert.deepEqual(map, [candidate.from]);
  assert.equal(p.adventure.currentNodeId, 'trocadero');
  Adventure.returnTo(p, candidate.from);
  const edge = Adventure.edges.find(item => item.from === candidate.from && item.to === candidate.to);
  Adventure.selectPath(p, edge.id, NOW);
  correct(p, edge.cost, edge.id);
  h.view.renderRoundTravel(panel, p, options);
  assert.ok(panel.querySelector('[data-journey="complete"]'));
  assert.match(panel.querySelector('h3').textContent, /シャン・ド・マルス/);
  assert.match(panel.textContent, /すべての名所を訪ねたよ/);
  assert.equal(panel.querySelector('[role="progressbar"]'), null);
});

test("arrival and an unselected route lead to the map without choosing a new road", () => {
  const p = profile();
  assert.deepEqual(nextStep(p), [["map"]]);
  Adventure.selectPath(p, "trocadero--seine", NOW);
  correct(p, 4);
  assert.deepEqual(nextStep(p, { arrivals: ["seine"] }), [["map"]]);
  assert.equal(p.adventure.activeLeg, null);
  assert.equal(p.adventure.pendingUnits, 1);
});

test("a ready finale opens its introduction without starting it or spending carryover", () => {
  const p = readyForFinale();
  correct(p, 5, "carryover");
  assert.deepEqual(nextStep(p, { arrivals: ["marseille"] }), [["finale-details"]]);
  assert.equal(p.adventure.finale, undefined);
  assert.equal(p.adventure.pendingUnits, 5);
});

test("an active finale continues learning, including when a stale completion hint is passed", () => {
  const p = readyForFinale();
  Adventure.startFinale(p, NOW);
  correct(p, 2, "treasure");
  assert.deepEqual(nextStep(p), [["study"]]);
  assert.deepEqual(nextStep(p, { finaleCompleted: true }), [["study"]]);
  assert.equal(p.adventure.finale.correctCount, 2);
});

test("a confirmed finale completion opens memories and keeps the postgame available later", () => {
  const p = readyForFinale();
  Adventure.startFinale(p, NOW);
  correct(p, WorldData.finale.requiredCorrect, "treasure");
  assert.equal(Adventure.getFinaleStatus(p).completed, true);
  assert.deepEqual(nextStep(p, { finaleCompleted: true }), [["journal", "memories"]]);
  assert.deepEqual(nextStep(p), [["journal", "memories"]], "past completion keeps the new journey available without replaying the crown reward");
});

test("home preview shows the actual next vehicle and does not invent another reward after all four", () => {
  for (const amount of [0, 2, 3, 23, 24, 71, 72, 119, 120]) {
    const p = profile(); correct(p, amount);
    const h = harness(), container = h.container(), calls = [], before = JSON.stringify(p);
    h.view.renderHomePreview(container, p, {
      onJournal: tab => calls.push(["journal", tab]), onFinaleDetails: () => calls.push(["finale-details"])
    });
    const card = container.querySelector(".av-home-vehicle");
    assert.ok(card);
    const expected = WorldData.vehicles.find(vehicle => vehicle.requiredUnits > amount);
    const picture = card.querySelector("img");
    if (expected) {
      assert.equal(picture && picture.getAttribute("src").split('?')[0], expected.asset);
      assert.match(card.textContent, new RegExp("あと\\s*" + (expected.requiredUnits - amount) + "\\s*問"));
      assert.doesNotMatch(card.textContent, /全部そろった/);
    } else {
      assert.equal(picture, null, "there is no fictional fifth vehicle preview");
      assert.doesNotMatch(card.textContent, /あと|次は/);
      assert.match(card.textContent, /全部そろった/);
    }
    assert.deepEqual(calls, []);
    click(container, "[data-home-vehicles]");
    click(container, "[data-finale-details]");
    assert.deepEqual(calls, [["journal", "vehicles"], ["finale-details"]]);
    assert.equal(JSON.stringify(p), before);
  }
});

test("Lumo speaks each new French line once and the speaker replays it without advancing", () => {
  const h = harness(), home = h.container(), p = profile();
  const spoken = [];
  p.adventure.introCompleted = true;
  for (let i = 0; i < WorldData.nodes.length - 1; i++) {
    const road = Adventure.getGuidedRoad(p);
    Adventure.startGuidedRoad(p, NOW);
    correct(p, road.cost, 'talk-' + i);
  }
  for (const place of [...WorldData.nodes, WorldData.finale]) {
    if (place === WorldData.finale) Adventure.startFinale(p, NOW);
    else Adventure.returnTo(p, place.id);
    const saved = JSON.stringify(p);
    spoken.length = 0;
    h.view.renderHomePreview(home, p, {onSpeak: line => spoken.push(line)});
    assert.deepEqual(spoken, [], 'rendering the home screen stays silent');
    const picture = home.querySelector('.av-scene-art').getAttribute('src').split('?')[0];
    assert.equal(picture, place.postcard || place.illustration);
    const expected = WorldData.sceneryLines[place.id];
    for (const line of [...expected, expected[0]]) {
      const before = spoken.length;
      click(home, '[data-lumo-hello]');
      assert.equal(home.querySelector('.av-quote-text').querySelector('strong').textContent, line[0]);
      assert.deepEqual(spoken.slice(before), [line[0]]);
      click(home, '[data-lumo-speak]');
      assert.deepEqual(spoken.slice(before), [line[0], line[0]]);
    }
    assert.equal(JSON.stringify(p), saved);
  }
});

test("a landscape detour can be explored at home and in unvisited places without choosing a route", () => {
  const TravelDiscoveries = require('../travel-discoveries'), scenes = TravelDiscoveries.get;
  const h = harness({TravelDiscoveries}), home = h.container(), map = h.container(), p = profile();
  const spoken = [], cards = [], before = JSON.stringify(p);
  const handlers = {onSpeak: fr => spoken.push(fr), onPostcard: id => cards.push(id), onChoose: () => assert.fail('preview must not choose a route')};
  h.view.renderHomePreview(home, p, handlers);
  assert.equal(home.querySelector('[data-detour-place]').tagName, 'DETAILS');
  assert.equal(home.querySelector('[data-detour-place]').getAttribute('open'), null);
  assert.equal(home.querySelector('[data-detour-postcard]'), null);
  h.view.renderMap(map, p, {...handlers, focusPlaceId: 'caen'});
  for (const [container, id] of [[home, 'trocadero'], [map, 'caen']]) {
    assert.ok(container.querySelector('[data-detour-place="' + id + '"]'));
    for (const index of [0, 1, 0]) {
      const current = '[data-detour-action="' + index + '"]';
      click(container, current);
      assert.equal(container.querySelector(current).getAttribute('aria-pressed'), 'true');
      assert.equal(container.querySelector('[data-detour-action="' + (1 - index) + '"]').getAttribute('aria-pressed'), 'false');
      const note = container.querySelector('[data-detour-reveal]');
      assert.equal(note.querySelector('p').textContent, scenes(id)[index].story);
      assert.equal(note.querySelector('strong').textContent, scenes(id)[index].fr);
      assert.equal(note.querySelector('small').textContent, scenes(id)[index].meaning);
    }
    assert.equal(spoken.length, cards.length);
    click(container, '[data-detour-speak]');
    assert.equal(spoken.at(-1), scenes(id)[0].fr);
    click(container, '[data-detour-postcard]');
    assert.equal(cards.at(-1), id);
  }
  h.view.renderMap(map, p, {...handlers, focusPlaceId: 'louvre'});
  assert.ok(map.querySelector('[data-detour-place="louvre"]'));
  assert.equal(map.querySelector('[data-detour-reveal]').textContent, '');
  assert.equal(map.querySelector('[data-detour-speak]'), null);
  assert.deepEqual(spoken, [scenes('trocadero')[0].fr, scenes('caen')[0].fr]);
  assert.deepEqual(cards, ['trocadero', 'caen']);
  assert.equal(JSON.stringify(p), before);
  const unlocked = readyForFinale();
  Adventure.startFinale(unlocked, NOW);
  h.view.renderHomePreview(home, unlocked, handlers);
  click(home, '[data-detour-action="1"]');
  assert.ok(home.querySelector('[data-detour-place="sky-castle"]'));
  assert.equal(home.querySelector('[data-detour-postcard]'), null);
});

test("Lumo resumes the right place's line, including its French audio, without advancing on redraw", () => {
  const h = harness(), home = h.container(), p = profile(), place = WorldData.getNode('trocadero');
  const lines = WorldData.sceneryLines[place.id], spoken = [], updates = [];
  const show = () => h.view.renderHomePreview(home, p, {
    onSpeak: text => spoken.push(text),
    onTalk: (placeId, index) => updates.push([placeId, index])
  });
  p.lumoTalk = { [place.id]: lines.length - 1 };
  show();
  assert.deepEqual(spoken, []);
  click(home, '[data-lumo-speak]');
  assert.equal(spoken.at(-1), lines.at(-1)[0]);
  assert.deepEqual(updates, []);
  click(home, '[data-lumo-hello]');
  assert.deepEqual(updates, [[place.id, 0]]);
  click(home, '[data-lumo-speak]');
  assert.deepEqual(spoken, [lines.at(-1)[0], lines[0][0], lines[0][0]]);
  assert.deepEqual(updates, [[place.id, 0]], 'replay does not change the saved position');
  for (const invalid of [-1, lines.length, '1']) {
    p.lumoTalk[place.id] = invalid;
    show();
    click(home, '[data-lumo-hello]');
    assert.deepEqual(updates.at(-1), [place.id, 0]);
  }
});

test("a new guide gesture cancels the last one and calm mode only sets the pose", () => {
  const h = harness();
  let running = [], count = 0;
  const image = {
    getAnimations: () => running,
    animate(frames, options) {
      count++;
      assert.equal(frames.at(-1).transform, 'none');
      running = [{id:options.id, cancel() { running = []; }}];
    }
  };
  h.view.reactLumo(image, 'arrival', 'wave', true);
  assert.equal(count, 1);
  h.view.reactLumo(image, 'look-up', 'look', false);
  assert.equal(count, 1);
  assert.deepEqual(running, []);
  assert.match(image.src, /look-up\.png$/);
});

test("home preview follows the chosen destination and the active imaginary finale without changing location", () => {
  const p = profile(), h = harness(), container = h.container();
  Adventure.selectPath(p, "trocadero--versailles", NOW);
  let before = JSON.stringify(p);
  h.view.renderHomePreview(container, p);
  assert.equal(container.querySelector(".av-scene-art").getAttribute("src").split('?')[0], WorldData.getNode("versailles").postcard);
  assert.equal(JSON.stringify(p), before);
  const ready = readyForFinale();
  Adventure.startFinale(ready, NOW);
  before = JSON.stringify(ready);
  h.view.renderHomePreview(container, ready);
  assert.equal(container.querySelector(".av-scene-art").getAttribute("src").split('?')[0], WorldData.finale.illustration);
  assert.equal(JSON.stringify(ready), before);
  assert.equal(ready.adventure.currentNodeId, "marseille");
});

test("unsupported saved journeys offer ordinary study without claiming progress or rewriting the data", () => {
  for (const adventure of [
    { schemaVersion: 999, payload: { retain: true } },
    { schemaVersion: 1, currentNodeId: "paris-start", privateOldField: [1, 2] },
    { schemaVersion: 2, currentNodeId: "unknown-place", earnedUnits: -4 }
  ]) {
    const p = { id: 77, adventure, words: { retained: { c: 2, w: 1 } } };
    assert.equal(Adventure.status(p).ok, false);
    const before = JSON.stringify(p), h = harness(), container = h.container();
    assert.doesNotThrow(() => h.view.renderHomePreview(container, p));
    assert.equal(container.querySelector(".av-home-vehicle"), null);
    assert.equal(container.querySelector("[data-finale-details]"), null);
    assert.deepEqual(nextStep(p, { finaleCompleted: true }), [["study"]]);
    assert.equal(JSON.stringify(p), before);
  }
});

test("rendering a learning-only profile does not create optional journey state", () => {
  const p = { id: 9, words: { "bonjour::こんにちは": { c: 500, w: 0 } }, daily: {}, stock: [] };
  const before = JSON.stringify(p), h = harness();
  h.view.renderHomePreview(h.container(), p);
  const pocket = h.container();
  h.view.renderScene(h.container(), p, { reaction: 'idle', pocket });
  assert.equal(pocket.hidden, true);
  assert.deepEqual(nextStep(p), [["map"]]);
  assert.equal(JSON.stringify(p), before);
  assert.equal(Object.hasOwn(p, "adventure"), false);
});

test("finale focus is explicit and consumed before internal map redraws", () => {
  const p = profile(), before = JSON.stringify(p), h = harness(), container = h.container();
  const finaleFocuses = () => h.document.focusCalls.filter(call => call.target.getAttribute("id") === "av-finale-details");
  h.view.renderMap(container, p);
  assert.equal(finaleFocuses().length, 0);
  assert.equal(h.document.scrollCalls.length, 0);
  h.view.renderMap(container, p, { focusFinale: true });
  assert.equal(finaleFocuses().length, 1);
  assert.equal(h.document.scrollCalls.length, 1);
  assert.equal(h.document.scrollCalls[0].target.getAttribute("id"), "av-finale-details");
  assert.equal(h.document.scrollCalls[0].options.behavior, "auto");
  click(container, '[data-scope="france"]');
  click(container, '[data-region="provence"]');
  assert.equal(finaleFocuses().length, 1, "changing the map does not steal focus back to the finale");
  assert.equal(h.document.scrollCalls.length, 1);
  click(container, "[data-finale-details]");
  assert.equal(finaleFocuses().length, 2, "an explicit local details click can focus the card");
  assert.equal(h.document.scrollCalls.length, 2);
  assert.equal(JSON.stringify(p), before);
});

test("an explicit map details callback takes precedence over local focus and does not start the finale", () => {
  const p = readyForFinale(), before = JSON.stringify(p), h = harness(), container = h.container(), calls = [];
  h.view.renderMap(container, p, { onFinaleDetails: () => calls.push("details"), onFinale: () => calls.push("start") });
  assert.deepEqual(calls, []);
  click(container, "[data-finale-details]");
  assert.deepEqual(calls, ["details"]);
  assert.equal(h.document.scrollCalls.length, 0);
  assert.equal(JSON.stringify(p), before);
});

function assertMountedPicture(mount, id) {
  assert.ok(mount, id + ' is mounted');
  assert.match(mount.getAttribute('aria-label'), /ルモ/);
  assert.equal(mount.querySelectorAll('img').length, 1, 'the passenger and the vehicle are painted together');
  assert.equal(mount.querySelector('.av-vehicle-art').getAttribute('src').split('?')[0], WorldData.getVehicle(id).mountedAsset);
  assert.equal(mount.querySelector('.av-rider'), null);
}

test("the integrated bicycle illustration stays intact throughout every quiz reaction and home gesture", () => {
  const p = profile(), h = harness(), container = h.container();
  correct(p, 3);
  Adventure.setVehicle(p, "bicycle");
  p.words["bonjour::こんにちは"] = { c: 2, w: 1 };
  p.daily["2026-10-06"] = { q: 3, c: 2 };
  p.stock.push("bonjour::こんにちは");
  const before = JSON.stringify(p);
  for (const reaction of ["idle", "correct", "wrong", "arrival"]) {
    h.view.renderScene(container, p, { reaction });
    assertMountedPicture(container.querySelector('.av-vehicle-bicycle'), 'bicycle');
    assert.equal(JSON.stringify(p), before, "posing never changes learning or the selected vehicle");
  }
  h.view.renderHomePreview(container, p);
  const mount = container.querySelector('.av-home-hello').querySelector('.av-mounted');
  let gestures = 0;
  mount.animate = () => { gestures++; };
  click(container, '[data-lumo-hello]');
  assert.equal(gestures, 1);
  assertMountedPicture(mount, 'bicycle');
  assert.equal(JSON.stringify(p), before);
});

test("a new learner can inspect every vehicle in color without changing equipment or unlocking anything", () => {
  const h = harness(), container = h.container(), p = profile();
  const saved = JSON.stringify(p), calls = [];
  h.view.renderJournal(container, p, { tab: "vehicles", onVehicle: id => calls.push(id) });
  const buttons = container.querySelectorAll("[data-inspect-vehicle]");
  assert.deepEqual(buttons.map(b => b.dataset.inspectVehicle), ["walk", ...WorldData.vehicles.map(v => v.id)]);
  assert.equal(container.querySelector('[data-inspect-vehicle="walk"]').getAttribute("aria-pressed"), "true");
  const descriptions = new Set();
  for (const vehicle of WorldData.vehicles) {
    const selector = '[data-inspect-vehicle="' + vehicle.id + '"]';
    assert.equal(container.querySelector(selector).getAttribute("disabled"), null);
    click(container, selector);
    assert.equal(container.querySelector(selector).getAttribute("aria-pressed"), "true");
    const detail = container.querySelector("#av-transport-detail");
    assert.equal(detail.querySelector(".av-transport-sample").getAttribute("src").split("?")[0], vehicle.asset);
    assert.match(detail.querySelector(".av-home-location").textContent, /いまの旅支度 · 徒歩/);
    assert.ok(detail.querySelector(".av-transport-unlock").textContent.includes("あと" + vehicle.requiredUnits + "問正解"));
    descriptions.add(detail.querySelector("p").textContent);
    assert.equal(container.querySelector("[data-vehicle]"), null, "locked artwork has no equip action");
    assert.equal(container.querySelector(".av-mounted"), null, "looking at a locked ride never places Lumo on it");
  }
  assert.equal(descriptions.size, WorldData.vehicles.length);
  click(container, '[data-inspect-vehicle="walk"]');
  assert.deepEqual(calls, []);
  const currentPlace = WorldData.getNode(p.adventure.currentNodeId);
  assert.match(container.querySelector(".av-home-location").textContent, new RegExp(currentPlace.name));
  assert.equal(container.querySelector(".av-scene-art").getAttribute("src").split("?")[0], currentPlace.postcard);
  assert.equal(container.querySelector(".is-boarding"), null);
  assert.equal(JSON.stringify(p), saved);
  correct(p, 2);
  click(container, '[data-inspect-vehicle="bicycle"]');
  assert.match(container.querySelector(".av-transport-unlock").textContent, /あと1問正解/);
  correct(p, 1, "bicycle-unlock");
  h.view.renderJournal(container, p, { tab: "vehicles", onVehicle: id => calls.push(id) });
  assert.ok(container.querySelector('[data-vehicle="bicycle"]'), "the existing threshold turns the sample into an equip choice");
  assert.equal(p.adventure.vehicleId, undefined, "earning a ride does not equip it automatically");
  const secondProfile = profile(); secondProfile.id = 2;
  h.view.renderJournal(container, secondProfile, { tab: "vehicles" });
  assert.equal(container.querySelector('[data-inspect-vehicle="walk"]').getAttribute("aria-pressed"), "true");
  assert.equal(container.querySelector(".av-transport-sample"), null, "inspected art belongs to the active journal");
});

test("vehicle portraits open on demand before and after earning or equipping a ride", () => {
  const h = harness(), book = h.container(), p = profile();
  const frenchNames = ["un vélo", "une voiture", "une montgolfière", "un dragon"];
  h.view.renderJournal(book, p, { tab: "vehicles" });
  assert.equal(book.querySelector("[data-vehicle-portrait]"), null, "walking has no vehicle portrait");

  for (const phase of ["locked", "owned", "equipped"]) {
    if (phase === "owned") correct(p, 120);
    for (const [index, vehicle] of WorldData.vehicles.entries()) {
      if (phase === "equipped") Adventure.setVehicle(p, vehicle.id);
      h.view.renderJournal(book, p, { tab: "vehicles" });
      click(book, '[data-inspect-vehicle="' + vehicle.id + '"]');
      const saved = JSON.stringify(p), dialog = book.querySelector("dialog");
      const trigger = book.querySelector('[data-vehicle-portrait="' + vehicle.id + '"]');
      const equip = book.querySelector("[data-vehicle]");
      assert.equal(Boolean(equip), phase === "owned", "equipping is independent of inspection");
      assert.equal(trigger.getAttribute("aria-haspopup"), "dialog");
      assert.equal(dialog.getAttribute("open"), null);
      assert.equal(dialog.querySelector("img"), null, "the large picture only loads after opening");
      dialog.showModal = () => { dialog.open = true; dialog.querySelector("[autofocus]").focus(); };
      dialog.close = () => { dialog.open = false; dialog.listeners.close.forEach(listener => listener()); };
      trigger.click();
      assert.ok(dialog.open);
      assert.equal(dialog.querySelector("h2").textContent, vehicle.name);
      assert.equal(dialog.querySelector('[lang="fr"]').textContent, frenchNames[index]);
      assert.equal(dialog.querySelector("figcaption").textContent, book.querySelector("#av-transport-detail").querySelector("p").textContent);
      assert.equal(dialog.querySelectorAll("img").length, 1, "the enlarged picture uses the same single illustration as the scene");
      const thumbnail = book.querySelector('[data-inspect-vehicle="' + vehicle.id + '"]').querySelector("img");
      const expected = phase === 'equipped' ? book.querySelector('.av-vehicle-art') : thumbnail;
      assert.equal(dialog.querySelector("img").getAttribute("src"), expected.getAttribute("src"));
      assert.equal(h.document.activeElement, dialog.querySelector(".av-postcard-close"));
      if (index % 2 === 0) click(dialog, ".av-postcard-close");
      else dialog.close(); // native Escape issues the same close event
      assert.equal(h.document.activeElement, trigger);
      assert.equal(dialog.open, false);
      assert.equal(JSON.stringify(p), saved);
    }
  }
});

test("boarding animates each actual change once, preserves the passenger artwork and respects the calm setting", () => {
  const h = harness(), container = h.container(), p = profile();
  correct(p, 120);
  const before = JSON.parse(JSON.stringify(p));
  const calls = [];
  const handlers = { tab: "vehicles", onVehicle(id) {
    calls.push(id);
    assert.equal(Adventure.setVehicle(p, id).changed, true);
    h.view.renderJournal(container, p, handlers);
  } };
  h.view.renderJournal(container, p, handlers);
  for (const id of ["bicycle", "car", "balloon", "dragon", "walk"]) {
    const selector = '[data-inspect-vehicle="' + id + '"]';
    click(container, selector);
    assert.equal(container.querySelector(".is-boarding"), null, "looking does not trigger a ride");
    click(container, '[data-vehicle="' + id + '"]');
    const scene = container.querySelector(".is-boarding");
    assert.ok(scene.matches(".av-boarding-" + id));
    if (id === 'walk') assert.ok(scene.querySelector(".av-companion"));
    else assertMountedPicture(scene.querySelector(".av-vehicle-" + id), id);
    assert.equal(container.querySelector(selector).getAttribute("aria-pressed"), "true");
    click(container, selector);
    h.view.renderJournal(container, p, handlers);
    assert.equal(container.querySelector(".is-boarding"), null, "ordinary redraw does not replay");
  }
  assert.deepEqual(calls, ["bicycle", "car", "balloon", "dragon", "walk"]);
  assert.deepEqual(p, before, "return to walking restores the exact state without advancing learning or travel");
  assert.equal(h.document.scrollCalls.length, 0);
  p.adventure.effectsMode = "calm";
  click(container, '[data-inspect-vehicle="bicycle"]');
  click(container, '[data-vehicle="bicycle"]');
  assertMountedPicture(container.querySelector(".av-boarding-bicycle").querySelector(".av-mounted"), 'bicycle');
  assert.equal(container.querySelector(".is-boarding"), null);
  const persisted = JSON.parse(JSON.stringify(p)), otherScreen = h.container();
  h.view.renderJournal(otherScreen, persisted, { tab: "vehicles" });
  assert.equal(otherScreen.querySelector('[data-inspect-vehicle="bicycle"]').getAttribute("aria-pressed"), "true");
  assert.equal(otherScreen.querySelector(".is-boarding"), null);
  p.adventure.schemaVersion = 999;
  const unknown = JSON.stringify(p);
  h.view.renderJournal(container, p, handlers);
  assert.equal(container.querySelector("[data-vehicle]"), null);
  assert.equal(container.querySelector("[data-inspect-vehicle]"), null);
  assert.equal(JSON.stringify(p), unknown);
});

test("switching from the bicycle removes its basket passenger from every shared journey view", () => {
  const p = profile(), h = harness();
  correct(p, 120);
  const screens = [
    { render: container => h.view.renderScene(container, p, { reaction: "idle" }) },
    { render: container => h.view.renderHomePreview(container, p) },
    { render: container => h.view.renderMap(container, p) },
    { render: container => h.view.renderResult(container, p, { earned: 0, arrivals: [] }) }
  ].map(screen => ({ ...screen, container: h.container() }));
  for (const destination of ["car", "balloon", "dragon", "walk"]) {
    for (const vehicleId of ["bicycle", destination]) {
      assert.equal(Adventure.setVehicle(p, vehicleId).changed, true);
      const before = JSON.stringify(p);
      for (const { render, container } of screens) {
        render(container);
        if (vehicleId === "walk") {
          assert.equal(container.querySelector(".av-mounted"), null);
          const sprite = container.querySelector(".av-companion").getAttribute("src");
          assert.match(sprite, /^img\/adventure\/lumo\/(idle|arrival)\.png$/, "walking restores Lumo's full-body pose");
        } else {
          const mounts = container.querySelectorAll(".av-mounted");
          assert.ok(mounts.length);
          for (const mount of mounts) assertMountedPicture(mount, vehicleId);
        }
        assert.equal(JSON.stringify(p), before, "redrawing does not change the saved profile");
      }
    }
  }
});

const newParisPlaceIds = ['arc-de-triomphe', 'louvre', 'notre-dame'];

function postcard(container, placeId) {
  const card = container.querySelectorAll('.av-postcard').find(item => item.querySelector('[data-open-place="' + placeId + '"]'));
  assert.ok(card, 'the journal contains a postcard for ' + placeId);
  return card;
}

test('each added Paris landmark is selectable before earning progress and exposes its real route and recommendations', () => {
  const p = profile(), h = harness(), container = h.container(), calls = [];
  p.words['bonjour::こんにちは'] = { c: 2, w: 1 };
  p.stock.push('bonjour::こんにちは');
  const before = JSON.stringify(p);
  h.view.renderMap(container, p, {
    onChoose: edgeId => calls.push(['choose', edgeId]),
    onRecommend: recommendationId => calls.push(['recommend', recommendationId])
  });
  const parisIds = WorldData.nodes.filter(place => place.regionId === 'paris').map(place => place.id);
  assert.deepEqual(new Set(container.querySelectorAll('[data-place]').map(button => button.dataset.place)), new Set(parisIds));
  for (const id of newParisPlaceIds) {
    const place = WorldData.getNode(id);
    assert.ok(place, id + ' is present in the actual catalog');
    const edge = Adventure.edges.find(item => item.from === 'trocadero' && item.to === id);
    assert.ok(edge, 'the new destination has a route from the initial location');
    calls.length = 0;
    click(container, '[data-place="' + id + '"]');
    assert.deepEqual(calls, [], 'looking at a landmark neither chooses its route nor starts learning');
    const markers = container.querySelectorAll('[data-place]');
    assert.deepEqual(markers.filter(button => button.getAttribute('aria-pressed') === 'true').map(button => button.dataset.place), [id]);
    const detail = container.querySelector('.av-place-detail');
    assert.equal(detail.querySelector('h3').textContent, place.name);
    assert.equal(detail.querySelector('img').getAttribute('src').split('?')[0], place.postcard);
    assert.match(detail.querySelector('.av-discovery-status').textContent, /訪問.*スタンプ/);
    const choose = detail.querySelector('[data-action="choose"]');
    assert.ok(choose, 'an unvisited landmark remains available without level or vehicle requirements');
    assert.equal(choose.getAttribute('disabled'), null);
    assert.equal(choose.dataset.edge, edge.id);
    click(container, '[data-edge="' + edge.id + '"]');
    assert.deepEqual(calls, [['choose', edge.id]]);
    assert.ok(place.recommendations.length > 0);
    assert.deepEqual(detail.querySelectorAll('[data-recommendation]').map(button => button.dataset.recommendation), place.recommendations.map(item => item.id));
    for (const recommendation of place.recommendations) click(container, '[data-recommendation="' + recommendation.id + '"]');
    assert.deepEqual(calls, [['choose', edge.id], ...place.recommendations.map(item => ['recommend', item.id])]);
    assert.equal(JSON.stringify(p), before, 'view callbacks leave route selection and learning changes to the app');
  }
  click(container, '[data-scope="france"]');
  assert.equal(container.querySelectorAll('[data-region]').length, WorldData.regions.length);
  click(container, '[data-scope="paris"]');
  assert.deepEqual(new Set(container.querySelectorAll('[data-place]').map(button => button.dataset.place)), new Set(parisIds));
  assert.equal(JSON.stringify(p), before);
});

test('the national map opens both Normandy stops and Alsace and plots travel within Normandy', () => {
  const h = harness(), map = h.container(), p = profile();
  const handlers = { onChoose: id => Adventure.selectPath(p, id, NOW) };
  h.view.renderMap(map, p, handlers);
  click(map, '[data-scope="france"]');
  const canvas = () => map.querySelector('.av-map-canvas');
  const positions = {};
  const before = JSON.stringify(p);
  for (const id of ['mont-saint-michel', 'caen']) {
    click(canvas(), '[data-board-place="' + id + '"]');
    const pin = canvas().querySelector('[data-board-pin="' + id + '"]');
    positions[id] = [Number(pin.getAttribute('cx')), Number(pin.getAttribute('cy'))];
    assert.equal(canvas().querySelector('[data-board-place="' + id + '"]').getAttribute('aria-pressed'), 'true');
    assert.equal(map.querySelector('.av-map-ticket').querySelector('[data-action="choose"]').dataset.edge, 'trocadero--' + id);
    assert.equal(map.querySelector('.av-place-detail').querySelector('h3').textContent, WorldData.getNode(id).name);
    assert.equal(JSON.stringify(p), before, 'tapping either landmark previews it without moving');
  }
  const [mx, my] = positions['mont-saint-michel'], [cx, cy] = positions.caen;
  assert.ok(mx < cx && my > cy, 'on a north-up map Mont-Saint-Michel lies southwest of Caen');
  click(canvas(), '[data-board-pin="mont-saint-michel"]');
  assert.equal(map.querySelector('.av-map-ticket').querySelector('[data-action="choose"]').dataset.edge, 'trocadero--mont-saint-michel');
  click(canvas(), '[data-board-pin="caen"]');
  click(map, '[data-action="choose"]');
  assert.equal(p.adventure.activeLeg.to, 'caen');
  correct(p, p.adventure.activeLeg.requiredUnits, 'to-caen');
  h.view.renderMap(map, p, handlers);
  click(map, '[data-place="mont-saint-michel"]');
  click(map, '[data-action="choose"]');
  correct(p, 1, 'normandy-road');
  h.view.renderMap(map, p, handlers);
  assert.ok(map.querySelector('.av-path-traveled'));
  const path = map.querySelector('[data-board-edge="caen--mont-saint-michel"]').querySelector('.av-path').getAttribute('d');
  const coords = path.match(/-?[\d.]+/g).map(Number);
  assert.deepEqual(coords.slice(0, 2), positions.caen);
  assert.deepEqual(coords.slice(-2), positions['mont-saint-michel']);
  assert.match(map.querySelector('.av-traveler').getAttribute('aria-label'), /カーン城.*モン・サン・ミシェル/);
  click(map, '[data-region="alsace"]');
  assert.ok(map.querySelector('[data-national-dot="strasbourg"]'));
  assert.equal(map.querySelector('.av-place-detail').querySelector('h3').textContent, WorldData.getNode('strasbourg').name);
  assert.equal(map.querySelectorAll('[data-recommendation]').length, 3);
});

test('unvisited journal cards include every catalog place and repeatedly open the requested Paris detail', () => {
  const p = profile(), h = harness(), journal = h.container(), map = h.container(), calls = [];
  const before = JSON.stringify(p);
  h.view.renderJournal(journal, p, { tab: 'places', onMap: id => calls.push(id) });
  assert.equal(journal.querySelectorAll('.av-postcard').length, WorldData.nodes.length);
  assert.match(journal.querySelector('[data-tab="places"]').textContent, new RegExp('1 / ' + WorldData.nodes.length + '$'));
  for (const id of newParisPlaceIds) {
    const place = WorldData.getNode(id), card = postcard(journal, id);
    assert.ok(card.matches('.is-unfound'));
    assert.equal(card.querySelector('img').getAttribute('src').split('?')[0], place.postcard);
    assert.ok(card.querySelector('[data-preview-place]'));
    assert.equal(card.querySelector('.av-place-seal'), null);
    assert.equal(card.querySelector('.av-learning-trail'), null);
    assert.match(card.textContent, /未訪問/);
    click(journal, '[data-open-place="' + id + '"]');
    assert.equal(calls.at(-1), id);
    h.view.renderMap(map, p, { focusPlaceId: id });
    assert.equal(map.querySelector('.av-place-detail').querySelector('h3').textContent, place.name);
    click(map, '[data-place="seine"]');
    h.view.renderMap(map, p, { focusPlaceId: id });
    assert.equal(map.querySelector('.av-place-detail').querySelector('h3').textContent, place.name, 'opening the same journal link again consumes the new explicit focus');
    assert.equal(map.querySelector('[data-place="' + id + '"]').getAttribute('aria-pressed'), 'true');
    assert.equal(JSON.stringify(p), before);
  }
});

test('travel to each new landmark previews its own scene and awards its postcard only after arrival', () => {
  for (const id of newParisPlaceIds) {
    const p = profile(), h = harness(), scene = h.container(), journal = h.container(), result = h.container();
    const place = WorldData.getNode(id), start = WorldData.getNode(p.adventure.currentNodeId);
    const edge = Adventure.edges.find(item => item.from === start.id && item.to === id);
    h.view.renderScene(scene, p, { reaction: 'idle' });
    assert.equal(Adventure.selectPath(p, edge.id, NOW).changed, true);
    let before = JSON.stringify(p);
    h.view.renderScene(scene, p, { reaction: 'correct' });
    assert.equal(scene.querySelector('.av-scene-art').getAttribute('src').split('?')[0], start.postcard, 'answer feedback keeps the existing scenery until the next idle question');
    h.view.renderScene(scene, p, { reaction: 'idle' });
    assert.equal(scene.querySelector('.av-scene-art').getAttribute('src').split('?')[0], place.postcard);
    assert.match(scene.querySelector('.av-scene-location').textContent, /出発地/);
    assert.equal(scene.querySelector('.av-route-panorama').querySelector('img').getAttribute('src').split('?')[0], start.postcard);
    h.view.renderScene(scene, p, { reaction: 'wrong' });
    assert.equal(scene.querySelector('.av-scene-art').getAttribute('src').split('?')[0], place.postcard);
    h.view.renderJournal(journal, p, { tab: 'places' });
    assert.ok(postcard(journal, id).matches('.is-unfound'));
    assert.equal(JSON.stringify(p), before);
    correct(p, edge.cost, id);
    assert.equal(p.adventure.currentNodeId, id);
    before = JSON.stringify(p);
    h.view.renderScene(scene, p, { reaction: 'arrival' });
    assert.equal(scene.querySelector('.av-scene-art').getAttribute('src').split('?')[0], place.postcard);
    assert.match(scene.querySelector('.av-scene-location').textContent, /現在地/);
    h.view.renderJournal(journal, p, { tab: 'places' });
    const card = postcard(journal, id);
    assert.ok(card.matches('.is-found'));
    assert.equal(card.querySelector('img').getAttribute('src').split('?')[0], place.postcard);
    assert.equal(card.querySelector('.av-landmark-silhouette'), null);
    assert.ok(card.querySelector('.av-learning-trail'), 'the place retains the learning footprint used to arrive');
    assert.match(journal.querySelector('[data-tab="places"]').textContent, new RegExp('2 / ' + WorldData.nodes.length + '$'));
    h.view.renderResult(result, p, { earned: edge.cost, arrivals: [id] });
    assert.equal(result.querySelector('.av-scene-art').getAttribute('src').split('?')[0], place.postcard);
    assert.ok(result.textContent.includes(place.name + 'に到着'));
    assert.equal(readFileSync(join(__dirname, '..', place.postcard)).toString('ascii', 8, 12), 'WEBP');
    assert.equal(JSON.stringify(p), before, 'scene, journal and result rendering never modify the saved arrival');
  }
});

test('new Paris postcards do not expand the existing five-character and four-vehicle finale requirements', () => {
  const p = readyForFinale(), h = harness(), container = h.container(), calls = [];
  assert.deepEqual(WorldData.finale.requiredCharacterIds, ['lumie', 'mare', 'plume', 'sol', 'miro']);
  assert.equal(WorldData.finale.requiredVehicleIds.length, 4);
  assert.ok(newParisPlaceIds.every(id => !p.adventure.visited[id]));
  const before = JSON.stringify(p);
  h.view.renderMap(container, p, { onChoose: id => calls.push(id) });
  assert.match(container.querySelector('.av-goal-compact').textContent, /キャラ 5 \/ 5/);
  assert.match(container.querySelector('.av-goal-compact').textContent, /乗り物 4 \/ 4/);
  assert.ok(container.querySelector('[data-action="finale"]'), 'the castle stays ready without visiting the optional new landmarks');
  for (const id of newParisPlaceIds) {
    h.view.renderMap(container, p, { focusPlaceId: id, onChoose: edgeId => calls.push(edgeId) });
    const edge = Adventure.edges.find(item => item.from === p.adventure.currentNodeId && item.to === id);
    click(container, '[data-edge="' + edge.id + '"]');
    assert.equal(calls.at(-1), edge.id, 'ordinary travel stays available when the castle is ready');
  }
  assert.equal(JSON.stringify(p), before);
  assert.equal(Adventure.getFinaleStatus(p).unlocked, true);
});

test('memory filters show one theme at a time, conceal unearned stories, and reset across profiles', () => {
  const p = profile(), h = harness(), container = h.container(), calls = [], before = JSON.stringify(p);
  const handlers = { tab: 'memories', onMap: id => calls.push(['map', id]), onMemory: id => calls.push(['start', id]) };
  h.view.renderJournal(container, p, handlers);
  assert.equal(container.querySelectorAll('[data-tab]').length, 4);
  assert.equal(container.querySelectorAll('[data-memory-theme]').length, 3);
  assert.equal(container.querySelectorAll('[data-memory-card]').length, WorldData.nodes.length);
  assert.equal(container.querySelectorAll('[data-memory-start]').length, 0, 'the crown must be completed before starting a memory');
  assert.equal(container.querySelectorAll('.av-memory-message').length, 0, 'completion stories stay hidden until earned');
  assert.equal(container.querySelectorAll('.av-learning-trail').length, 0);
  assert.equal(container.querySelectorAll('[data-memory-display]').length, 0);
  assert.ok(container.querySelectorAll('.av-memory-friend').every(image => image.getAttribute('src') === 'img/adventure/lumo/arrival.png'), 'Lumo accompanies locked memories without exposing unmet collectible characters');
  for (const theme of WorldData.memoryThemes) {
    click(container, '[data-memory-theme="' + theme.id + '"]');
    assert.ok(container.querySelectorAll('[data-memory-card]').every(card => WorldData.getMemory(card.dataset.memoryCard).themeId === theme.id));
    assert.equal(container.querySelector('[data-memory-theme="' + theme.id + '"]').getAttribute('aria-pressed'), 'true');
    assert.equal(h.document.activeElement.dataset.memoryTheme, theme.id, 'the activated filter retains keyboard focus after redraw');
  }
  click(container, '[data-open-place="louvre"]');
  assert.deepEqual(calls, [['map', 'louvre']]);
  assert.equal(JSON.stringify(p), before);
  const another = profile(); another.id = 2;
  h.view.renderJournal(container, another, handlers);
  assert.equal(container.querySelector('[data-memory-theme="dawn"]').getAttribute('aria-pressed'), 'true', 'another profile does not inherit the previous filter');
});

test('real ruby labels stay together in the four journal tab controls', () => {
  const h = harness({ UIJa: require('../ui-ja.js') }), container = h.container();
  h.view.renderJournal(container, profile(), { tab: 'memories' });
  for (const tab of container.querySelectorAll('[data-tab]')) {
    const parts = tab.children.filter(child => typeof child !== 'string');
    assert.equal(parts.length, 2, 'the label and count are the only direct flex children');
    assert.ok(parts[0].matches('.av-tab-label'));
    const rubyCount = parts[0].querySelectorAll('ruby').length;
    if (tab.dataset.tab === 'characters') assert.equal(rubyCount, 0, 'the katakana label does not gain unnecessary readings');
    else assert.ok(rubyCount > 0, 'kanji readings remain inside the complete label');
    assert.ok(parts[1].matches('.av-tab-count'));
  }
});

test('home and map memory guidance keep a whole ruby sentence inside one flex item', () => {
  const p = readyForMemories(), h = harness({ UIJa: require('../ui-ja.js') }), container = h.container();
  for (const active of [false, true]) {
    if (active) { Adventure.startMemory(p, 'eiffel--dawn', NOW); correct(p, 1, 'single-memory-answer'); }
    const before = JSON.stringify(p);
    for (const render of [h.view.renderHomePreview, h.view.renderMap]) {
      render(container, p);
      const paragraph = container.querySelector('.av-memory-invitation').querySelector('p');
      assert.equal(paragraph.children.length, 1, 'ruby and plain text must not become separate spaced flex items');
      const sentence = paragraph.children[0];
      assert.ok(sentence.matches('.av-goal-detail'));
      assert.ok(sentence.querySelectorAll('ruby').length > 0, 'readings remain part of the sentence');
      if (active) assert.match(sentence.textContent, /^あと9/);
      assert.equal(JSON.stringify(p), before);
    }
  }
});

test('available memories expose explicit start, continue, pause, and resume callbacks without changing records', () => {
  const p = readyForMemories(), h = harness(), container = h.container(), calls = [];
  const handlers = { tab: 'memories', onMemory: id => calls.push(['start', id]), onStudy: () => calls.push(['study']), onPauseMemory: () => calls.push(['pause']), onMap: id => calls.push(['map', id]) };
  let before = JSON.stringify(p);
  h.view.renderJournal(container, p, handlers);
  click(container, '[data-memory-start="eiffel--dawn"]');
  assert.deepEqual(calls, [['start', 'eiffel--dawn']]);
  const missing = container.querySelector('[data-memory-card="louvre--dawn"]');
  assert.equal(missing.querySelector('[data-memory-start]'), null);
  click(missing, '[data-open-place="louvre"]');
  assert.deepEqual(calls.at(-1), ['map', 'louvre']);
  assert.equal(JSON.stringify(p), before, 'navigation and start requests are not persistence mutations');
  Adventure.startMemory(p, 'eiffel--dawn', NOW);
  correct(p, 3, 'dawn-partial');
  before = JSON.stringify(p);
  h.view.renderJournal(container, p, handlers);
  const active = container.querySelector('[data-memory-card="eiffel--dawn"]');
  assert.match(active.querySelector('.av-progress-line').textContent, /3 \/ 10/);
  click(active, '[data-memory-study]');
  click(active, '[data-memory-pause]');
  assert.deepEqual(calls.slice(-2), [['study'], ['pause']]);
  assert.deepEqual(nextStep(p), [['study']]);
  assert.equal(JSON.stringify(p), before);
  Adventure.pauseMemory(p);
  before = JSON.stringify(p);
  h.view.renderJournal(container, p, handlers);
  assert.match(container.querySelector('[data-memory-start="eiffel--dawn"]').textContent, /再開/);
  assert.match(container.querySelector('[data-memory-card="eiffel--dawn"]').textContent, /3 \/ 10/);
  assert.equal(JSON.stringify(p), before);
});

test('collected memories reveal their own story and learning, then offer display and another visit', () => {
  const p = readyForMemories(), h = harness(), journal = h.container(), result = h.container(), home = h.container(), map = h.container(), calls = [];
  Adventure.startMemory(p, 'eiffel--dawn', NOW);
  correct(p, 10, 'first-card');
  Adventure.startMemory(p, 'trocadero--dawn', NOW);
  for (let i = 0; i < 10; i++) Adventure.addCorrect(p, 'second-card:' + i, NOW + i, { level: 'B2', wordKey: 'souvenir::思い出', review: true });
  const before = JSON.stringify(p), definition = WorldData.getMemory('trocadero--dawn');
  const handlers = { tab: 'memories', onDisplayMemory: id => calls.push(['display', id]), onMemory: id => calls.push(['start', id]), onJournal: tab => calls.push(['journal', tab]), wordLabel: key => key === 'souvenir::思い出' ? 'souvenir / 思い出' : '' };
  h.view.renderJournal(journal, p, handlers);
  const card = journal.querySelector('[data-memory-card="trocadero--dawn"]');
  assert.equal(card.querySelector('.av-memory-message').textContent, definition.message);
  assert.match(card.querySelector('.av-learning-trail').textContent, /B2 10/);
  assert.match(card.querySelector('.av-word-samples').textContent, /souvenir \/ 思い出/);
  assert.equal(journal.querySelector('[data-memory-card="chambord--dawn"]').querySelector('.av-memory-message'), null);
  assert.match(card.querySelector('[data-memory-start]').textContent, /もう一度/);
  click(card, '[data-memory-display="trocadero--dawn"]');
  h.view.renderResult(result, p, { ...handlers, earned: 10, memoryCompleted: [definition.id, definition.id, 'not-a-memory'] });
  assert.equal(result.querySelectorAll('[data-memory-card]').length, 1, 'only confirmed distinct rewards appear');
  assert.equal(result.querySelector('.av-memory-message').textContent, definition.message);
  assert.ok(result.querySelector('.av-theme-dawn'));
  click(result, '[data-memory-display="trocadero--dawn"]');
  click(result, '[data-result-memories]');
  assert.deepEqual(calls, [['display', definition.id], ['display', definition.id], ['journal', 'memories']]);
  assert.deepEqual(nextStep(p, { memoryCompleted: [definition.id] }), [['journal', 'memories']]);
  h.view.renderHomePreview(home, p, handlers);
  assert.equal(home.querySelector('.av-home-memory').querySelector('.av-memory-art').getAttribute('src').split('?')[0], WorldData.getNode('eiffel').postcard, 'a later reward does not replace the existing displayed memory');
  click(home, '[data-home-memories]');
  h.view.renderMap(map, p, handlers);
  click(map, '[data-home-memories]');
  assert.deepEqual(calls.slice(-2), [['journal', 'memories'], ['journal', 'memories']]);
  assert.equal(JSON.stringify(p), before, 'all journal, home, map, and result rendering is read-only');
  Adventure.startMemory(p, definition.id, NOW);
  correct(p, 10, 'same-card-again');
  h.view.renderJournal(journal, p, handlers);
  assert.match(journal.querySelector('[data-memory-card="' + definition.id + '"]').textContent, /2回訪ねた景色/);
  assert.equal(Adventure.getMemoryStatus(p).collectedCount, 2, 'revisits do not invent another unique card');
});

test('memory scene keeps its theme through retries and completion without leaking it to the next profile', () => {
  const p = readyForMemories(), h = harness(), scene = h.container(), map = h.container();
  Adventure.startMemory(p, 'eiffel--starlight', NOW);
  correct(p, 3, 'stars-start');
  let before = JSON.stringify(p);
  for (const reaction of ['idle', 'wrong', 'correct']) {
    h.view.renderScene(scene, p, { reaction, animate: false });
    assert.ok(scene.querySelector('.av-theme-starlight'));
    assert.equal(scene.querySelector('.av-scene-art').getAttribute('src').split('?')[0], WorldData.getNode('eiffel').postcard);
    assert.match(scene.querySelector('.av-scene-footer').textContent, /あと7問正解/);
    assert.match(scene.querySelector('.av-scene-footer').textContent, /3 \/ 10/);
    assert.equal(scene.querySelector('.av-memory-sky').getAttribute('aria-hidden'), 'true');
  }
  h.view.renderMap(map, p);
  assert.match(map.querySelector('.av-travel-summary').textContent, /3 \/ 10/);
  assert.equal(JSON.stringify(p), before);
  correct(p, 7, 'stars-finish');
  before = JSON.stringify(p);
  h.view.renderScene(scene, p, { reaction: 'correct', memoryCompletedId: 'eiffel--starlight' });
  assert.ok(scene.querySelector('.av-theme-starlight'), 'completion does not flash back to ordinary daylight');
  assert.match(scene.querySelector('.av-scene-footer').textContent, /思い出ができた！10 \/ 10/);
  assert.equal(JSON.stringify(p), before);
  h.view.renderScene(scene, p, { reaction: 'idle' });
  assert.equal(scene.querySelector('.av-theme-starlight'), null, 'the next question no longer claims the finished tour is active');
  const other = profile(); other.id = 2;
  h.view.renderScene(scene, other, { reaction: 'wrong' });
  assert.equal(scene.querySelector('.av-scene-art').getAttribute('src').split('?')[0], WorldData.getNode('trocadero').postcard);
  assert.equal(scene.querySelector('.av-theme-starlight'), null);
});

test('all thirty-nine memories celebrate completion while every collected card remains revisitable', () => {
  const p = readyForMemories(), h = harness(), container = h.container(), calls = [];
  for (const place of WorldData.nodes) {
    if (p.adventure.visited[place.id]) continue;
    const edge = Adventure.edges.find(edge => edge.from === p.adventure.currentNodeId && edge.to === place.id);
    Adventure.selectPath(p, edge.id, NOW);
    if (p.adventure.activeLeg) correct(p, p.adventure.activeLeg.requiredUnits - p.adventure.activeLeg.progressUnits, 'visit-all-' + place.id);
  }
  for (const memory of WorldData.memories) {
    Adventure.startMemory(p, memory.id, NOW);
    correct(p, memory.requiredCorrect, 'collect-all-' + memory.id);
  }
  Adventure.startMemory(p, 'trocadero--dawn', NOW);
  correct(p, 10, 'full-collection-revisit');
  const before = JSON.stringify(p);
  h.view.renderJournal(container, p, { tab: 'memories', onMemory: id => calls.push(id) });
  assert.match(container.querySelector('.av-memory-complete').textContent, /39枚そろった！/);
  assert.match(container.querySelector('.av-memory-complete').textContent, /再訪 1 回/);
  assert.equal(container.querySelectorAll('[data-memory-start]').length, WorldData.nodes.length);
  click(container, '[data-memory-start="trocadero--dawn"]');
  assert.deepEqual(calls, ['trocadero--dawn']);
  assert.equal(JSON.stringify(p), before);
});

test('home departures quote real routes and carryover, and require an explicit choice', () => {
  const h = harness(), home = h.container(), p = profile(), choices = [];
  correct(p, 3, 'carried');
  const before = JSON.stringify(p), options = { onChoose: id => choices.push(id) };
  h.view.renderHomePreview(home, p, options);
  const offered = home.querySelectorAll('[data-depart]');
  assert.equal(offered.length, 2);
  for (const offer of offered) {
    const edge = Adventure.edges.find(item => item.id === offer.dataset.depart);
    assert.equal(offer.querySelector('img').getAttribute('src').split('?')[0], WorldData.getNode(edge.to).postcard);
  }
  assert.deepEqual(choices, []);
  assert.match(offered[0].textContent, /すぐ到着/);
  assert.match(offered[1].textContent, /あと27問正解/);
  click(home, '[data-depart="trocadero--chambord"]');
  assert.deepEqual(choices, ['trocadero--chambord']);
  assert.equal(JSON.stringify(p), before, 'a route preview never deducts earned progress');
  Adventure.selectPath(p, choices[0], NOW);
  h.view.renderHomePreview(home, p, options);
  assert.equal(home.querySelector('[data-depart]'), null);
  assert.equal(home.querySelector('[role="progressbar"]').getAttribute('aria-valuenow'), '3');
  assert.match(home.querySelector('.av-itinerary-stops').textContent, /トロカデロ.*シャンボール/);
  const finale = readyForFinale();
  Adventure.startFinale(finale, NOW);
  h.view.renderHomePreview(home, finale, options);
  assert.equal(home.querySelector('.av-departures'), null);
  assert.equal(home.querySelector('.av-itinerary'), null);
});

test('route scenery and mapped distance follow answers, and arrival earns the pictured postmark', () => {
  const h = harness(), quiz = h.container(), map = h.container(), journal = h.container(), p = profile();
  Adventure.selectPath(p, 'trocadero--versailles', NOW);
  h.view.renderScene(quiz, p, { reaction: 'idle' });
  correct(p, 15, 'first-half');
  h.view.renderScene(quiz, p, { reaction: 'correct' });
  assert.match(quiz.querySelector('.av-route-panorama').getAttribute('style'), /--av-camera:-25%;--av-camera-before:0%/);
  assert.ok(quiz.querySelector('.av-itinerary').matches('.is-advancing'));
  assert.match(quiz.querySelector('.av-scene-location').textContent, /この先の景色.*ヴェルサイユ/);
  for (const reaction of ['wrong', 'correct', 'idle']) {
    h.view.renderScene(quiz, p, { reaction });
    assert.equal(quiz.querySelector('.av-itinerary').matches('.is-advancing'), false);
    assert.equal(quiz.querySelector('[role="progressbar"]').getAttribute('aria-valuenow'), '15');
  }
  h.view.renderMap(map, p);
  assert.equal(map.querySelector('.av-path-traveled').getAttribute('stroke-dasharray'), '50 100');
  assert.match(map.querySelector('[data-region="paris"]').textContent, /出発地/);
  assert.match(map.querySelector('[data-region="versailles"]').textContent, /行き先/);
  p.adventure.effectsMode = 'calm';
  correct(p, 1, 'quiet');
  h.view.renderScene(quiz, p, { reaction: 'correct' });
  assert.equal(quiz.querySelector('.av-route-panorama').matches('.is-advancing'), false);
  h.view.renderJournal(journal, p);
  assert.equal(postcard(journal, 'versailles').querySelector('.av-place-seal'), null);
  correct(p, 14, 'finish');
  const before = JSON.stringify(p);
  h.view.renderScene(quiz, p, { reaction: 'arrival' });
  assert.equal(quiz.querySelector('[role="progressbar"]').getAttribute('aria-valuenow'), '30');
  assert.match(quiz.querySelector('.av-place-seal').textContent, /ARRIVÉE/);
  h.view.renderJournal(journal, p);
  assert.match(postcard(journal, 'versailles').querySelector('.av-place-seal').textContent, /ARRIVÉE/);
  h.view.renderScene(quiz, p, { reaction: 'idle' });
  assert.equal(quiz.querySelector('.av-itinerary'), null, 'the completed route ends before the next question');
  assert.equal(JSON.stringify(p), before);
});

test('home, scene and pocket show the same numbered spaces from saved learning through arrival', () => {
  const h = harness(), scene = h.container(), pocket = h.container(), home = h.container(), p = profile();
  correct(p, 17, 'saved');
  h.view.renderScene(scene, p, { reaction: 'idle', pocket });
  assert.equal(pocket.querySelector('.av-step-board'), null);
  assert.match(pocket.querySelector('.av-pocket-saved').textContent, /17マス/);

  Adventure.selectPath(p, 'trocadero--strasbourg', NOW);
  function expectBoard(container, current) {
    const board = container.querySelector('.av-step-board');
    assert.equal(board.getAttribute('aria-valuenow'), String(current));
    assert.equal(board.getAttribute('aria-valuemax'), '48');
    assert.equal(board.querySelector('.is-here').dataset.step, String(current));
    const steps = board.querySelectorAll('[data-step]').map(space => Number(space.dataset.step));
    assert.ok(steps.length <= 7 && steps.length >= 3);
    for (const [index, unit] of steps.entries()) {
      if (index) assert.equal(unit, steps[index - 1] + 1);
      assert.ok(board.querySelector('[data-step="' + unit + '"]').matches(unit < current ? '.is-past' : unit > current ? '.is-ahead' : '.is-here'));
    }
    return board;
  }
  h.view.renderHomePreview(home, p);
  expectBoard(home, 17);
  for (const reaction of ['idle', 'wrong']) {
    h.view.renderScene(scene, p, { reaction, pocket });
    expectBoard(scene, 17);
    assert.equal(expectBoard(pocket, 17).matches('.is-advancing'), false);
  }
  correct(p, 1, 'chosen-correctly');
  h.view.renderScene(scene, p, { reaction: 'correct', pocket });
  assert.ok(expectBoard(scene, 18).matches('.is-advancing'));
  expectBoard(pocket, 18);
  correct(p, 30, 'rest-of-road');
  const saved = JSON.stringify(p);
  h.view.renderScene(scene, p, { reaction: 'arrival', pocket });
  assert.ok(expectBoard(pocket, 48).matches('.is-arrived'));
  h.view.renderScene(scene, p, { reaction: 'idle', pocket });
  assert.equal(pocket.querySelector('.av-step-board'), null);
  assert.match(pocket.textContent, /ストラスブール/);
  const nextRoad = Adventure.getGuidedRoad(p);
  h.view.renderScene(scene, p, { reaction: 'idle', pocket, nextRoad });
  assert.match(pocket.textContent, /次の行き先/);
  assert.equal(pocket.querySelector('strong').getAttribute('title'), WorldData.getNode(nextRoad.to).name);
  assert.ok(scene.querySelector('.av-scene-footer').textContent.includes(WorldData.getNode(nextRoad.to).name));
  assert.equal(JSON.stringify(p), saved);
});

test('Paris and cross-country maps put the traveler and cleared spaces on the same road', () => {
  for (const destination of ['louvre', 'strasbourg', 'versailles']) {
    const h = harness(), map = h.container(), p = profile();
    const edge = Adventure.edges.find(item => item.from === 'trocadero' && item.to === destination);
    Adventure.selectPath(p, edge.id, NOW);
    h.view.renderMap(map, p);
    const art = map.querySelector('.av-map-art').getAttribute('src').split('?')[0];
    assert.equal(art, 'img/adventure/board-' + (destination === 'louvre' ? 'paris' : 'france') + '.webp');
    assert.equal(readFileSync(join(__dirname, '..', art)).toString('ascii', 8, 12), 'WEBP');
    const road = () => map.querySelector('[data-board-edge="' + edge.id + '"]');
    const start = map.querySelector('.av-traveler').getAttribute('style');
    const spaces = road().querySelectorAll('[data-board-step]').map(space => Number(space.dataset.boardStep));
    assert.ok(spaces.length > 0 && spaces.every((value, i) => value > (spaces[i - 1] || 0) && value < edge.cost));
    const reached = spaces[Math.floor(spaces.length / 2)];
    correct(p, reached);
    const saved = JSON.stringify(p);
    h.view.renderMap(map, p);
    for (const space of road().querySelectorAll('[data-board-step]')) {
      assert.ok(space.matches(Number(space.dataset.boardStep) <= reached ? '.is-passed' : '.is-ahead'));
    }
    const dot = road().querySelector('[data-board-step="' + reached + '"]');
    const position = /left:([\d.]+)%;top:([\d.]+)%/.exec(map.querySelector('.av-traveler').getAttribute('style'));
    assert.ok(position);
    assert.equal(Number(position[1]), Number(dot.getAttribute('cx')));
    assert.equal(Number(position[2]), Number(dot.getAttribute('cy')));
    assert.notEqual(map.querySelector('.av-traveler').getAttribute('style'), start);
    assert.equal(JSON.stringify(p), saved, 'opening the map never spends another answer');
  }
});

test('choosing a pin previews the fare and only a confirmed departure plays once', () => {
  const h = harness(), map = h.container(), p = profile();
  correct(p, 3, 'banked');
  Adventure.setVehicle(p, 'bicycle');
  const handlers = { onChoose(id) { Adventure.selectPath(p, id, NOW); h.view.renderMap(map, p, handlers); } };
  h.view.renderMap(map, p, handlers);
  const before = JSON.stringify(p);
  click(map, '[data-place="louvre"]');
  const preview = map.querySelector('.av-map-ticket');
  assert.ok(preview.matches('.is-preview'));
  assert.ok(map.querySelector('.av-map-routes').querySelector('.is-preview'));
  assert.match(preview.textContent, /自転車.*トロカデロ.*ルーヴル.*あと27問/);
  assert.equal(JSON.stringify(p), before, 'browsing spends none of the three banked answers');
  click(preview, '[data-action="choose"]');
  assert.ok(map.querySelector('.av-map-canvas').matches('.is-departing'));
  assert.match(map.querySelector('.av-map-ticket').textContent, /出発！/);
  const closeup = map.querySelector('.av-map-close');
  assert.match(closeup.textContent, /ルーヴル.*3 \/ 30/);
  assert.equal(closeup.querySelector('.is-here').dataset.step, '3');
  assertMountedPicture(closeup.querySelector('.av-mounted'), 'bicycle');
  assert.ok(map.querySelector('.av-traveler').querySelector('.av-vehicle-bicycle'));
  const saved = JSON.stringify(p);
  const reopened = JSON.parse(saved);
  h.view.renderMap(map, reopened);
  assert.equal(map.querySelector('.is-departing'), null);
  assert.equal(map.querySelector('.is-replaying'), null);
  const style = map.querySelector('.av-traveler').getAttribute('style');
  click(map, '[data-map-replay]');
  assert.ok(map.querySelector('.av-traveler').matches('.is-replaying'));
  assert.ok(map.querySelector('.av-traveler').getAttribute('style').startsWith(style + ';--leg-x0:'));
  assert.match(map.querySelector('.av-map-ticket').textContent, /3問分を進んだ/);
  assert.equal(JSON.stringify(reopened), saved);
  const other = profile(); other.id = 2;
  h.view.renderMap(map, other);
  assert.equal(map.querySelector('.av-map-ticket'), null);
  assert.match(map.querySelector('.av-traveler').getAttribute('aria-label'), /トロカデロ、徒歩/);
});

test('a saved interregional journey entering Paris opens on the national map, while banked arrivals finish immediately', () => {
  const h = harness(), map = h.container(), p = profile();
  correct(p, 30, 'pending');
  const handlers = { onChoose(id) { Adventure.selectPath(p, id, NOW); h.view.renderMap(map, p, handlers); } };
  h.view.renderMap(map, p, { ...handlers, focusPlaceId: 'caen' });
  click(map.querySelector('.av-map-ticket'), '[data-action="choose"]');
  assert.equal(p.adventure.activeLeg, null);
  assert.match(map.querySelector('.av-map-ticket').textContent, /到着！.*カーン城/);
  Adventure.selectPath(p, 'caen--eiffel', NOW);
  correct(p, 5, 'paris');
  p.adventure.effectsMode = 'calm';
  const saved = JSON.stringify(p), freshMap = h.container();
  h.view.renderMap(freshMap, p);
  assert.ok(freshMap.querySelector('.av-map-france'));
  assert.ok(freshMap.querySelector('.av-mode-calm'));
  click(freshMap, '[data-scope="paris"]');
  click(freshMap, '[data-map-replay]');
  assert.ok(freshMap.querySelector('.av-map-france'));
  assert.match(freshMap.querySelector('.av-map-ticket').textContent, /5問分を進んだ.*あと25問/);
  assert.equal(JSON.stringify(p), saved);
});

test('all unvisited scenery can be inspected without collecting a postcard or changing the route', () => {
  const h = harness(), journal = h.container(), map = h.container(), p = profile();
  const saved = JSON.stringify(p);
  h.view.renderJournal(journal, p, { tab: 'places' });
  const dialog = journal.querySelector('dialog');
  dialog.showModal = () => { dialog.open = true; };
  dialog.close = () => { dialog.open = false; dialog.listeners.close.forEach(listener => listener()); };
  for (const place of WorldData.nodes.filter(place => !p.adventure.visited[place.id])) {
    const card = postcard(journal, place.id);
    const imagePath = place.postcard;
    assert.ok(readFileSync(join(__dirname, '..', imagePath)).length > 1000);
    assert.equal(card.querySelector('img').getAttribute('src').split('?')[0], imagePath);
    assert.ok(card.textContent.includes(place.description));
    assert.equal(card.querySelector('[data-postcard]'), null);
    assert.equal(card.querySelector('.av-place-seal'), null);
    click(card, '[data-preview-place]');
    assert.equal(dialog.open, true);
    assert.equal(dialog.querySelector('img').getAttribute('src').split('?')[0], imagePath);
    assert.equal(dialog.querySelector('.av-postcard-voice'), null);
    click(dialog, '.av-postcard-close');
    assert.equal(h.document.activeElement, card.querySelector('[data-preview-place]'));
    h.view.renderMap(map, p, { focusPlaceId: place.id });
    assert.equal(map.querySelector('.av-detail-picture').querySelector('img').getAttribute('src').split('?')[0], imagePath);
  }
  assert.equal(JSON.stringify(p), saved);
});

test('journal counts the saved stamps and only refreshes its marker on a successful save', () => {
  const workshop = require('../postcard-workshop.js');
  let mounted;
  const h = harness({ PostcardWorkshop: { ...workshop, mount(_, options) { mounted = options; } } });
  const journal = h.container(), p = profile();
  p.postcardStamps = {trocadero: 'sun', caen: ['croissant', 'heart']};
  let writable = false;
  h.view.renderJournal(journal, p, {tab:'places', onStamp: () => writable});
  const card = postcard(journal, 'caen'), marker = card.querySelector('.av-my-stamp');
  const other = postcard(journal, 'trocadero').querySelector('.av-my-stamp');
  assert.equal(marker.textContent, 'マイスタンプ 2/3');
  assert.equal(other.textContent, 'マイスタンプ 1/3');
  const dialog = journal.querySelector('dialog');
  dialog.showModal = () => { dialog.open = true; };
  click(card, '[data-preview-place]');
  assert.deepEqual(mounted.savedStamp, p.postcardStamps.caen);
  assert.equal(mounted.onSave([]), false);
  assert.equal(marker.textContent, 'マイスタンプ 2/3');
  writable = true;
  assert.equal(mounted.onSave(['croissant','heart','balloon']), true);
  assert.equal(marker.textContent, 'マイスタンプ 3/3');
  assert.equal(mounted.onSave([]), true);
  assert.equal(marker.hidden, true);
  assert.equal(mounted.onSave('paw'), true);
  assert.equal(marker.hidden, false);
  assert.equal(marker.textContent, 'マイスタンプ 1/3');
  assert.equal(other.textContent, 'マイスタンプ 1/3');
});

test('collected panoramas open on demand and a native close returns focus to the postcard that was opened', () => {
  const h = harness(), journal = h.container(), p = profile();
  Adventure.selectPath(p, 'trocadero--eiffel', NOW);
  correct(p, 30, 'postcard');
  const saved = JSON.stringify(p);
  h.view.renderJournal(journal, p, { tab: 'places' });
  const dialog = journal.querySelector('dialog');
  assert.equal(dialog.getAttribute('open'), null);
  assert.equal(dialog.querySelector('img'), null, 'opening the journal does not load an enlarged image');
  assert.equal(postcard(journal, 'caen').querySelector('[data-postcard]'), null);
  // The host browser implements modal focus containment and Escape. Exercise the
  // view's open/close integration at that native dialog boundary.
  dialog.showModal = () => { dialog.open = true; dialog.querySelector('[autofocus]').focus(); };
  dialog.close = () => { dialog.open = false; dialog.listeners.close.forEach(listener => listener()); };
  for (const id of ['trocadero', 'eiffel']) {
    const card = postcard(journal, id), button = card.querySelector('[data-postcard]'), place = WorldData.getNode(id);
    assert.equal(button.getAttribute('aria-haspopup'), 'dialog');
    click(card, '[data-postcard]');
    assert.ok(dialog.open);
    const url = dialog.querySelector('.av-postcard-panorama').getAttribute('src');
    assert.equal(url.split('?')[0], place.postcard);
    assert.equal(card.querySelector('img').getAttribute('src'), url);
    assert.equal(dialog.querySelector('h2').textContent, place.name);
    assert.equal(dialog.querySelector('figcaption').querySelector('[lang="fr"]').textContent, WorldData.sceneryLines[id][0][0]);
    assert.equal(h.document.activeElement, dialog.querySelector('.av-postcard-close'));
    if (id === 'trocadero') click(dialog, '.av-postcard-close');
    else dialog.close();
    assert.equal(h.document.activeElement, button);
    assert.equal(dialog.open, false);
  }
  assert.equal(JSON.stringify(p), saved);
});

function openResultPicture(h, panel, place) {
  const selector = '[data-result-picture="' + place.id + '"]';
  const opener = panel.querySelector(selector), dialog = panel.querySelector('dialog');
  assert.ok(opener && opener.matches('.av-postcard-open') && opener.matches('.av-result-open'));
  assert.equal(opener.getAttribute('aria-haspopup'), 'dialog');
  assert.ok(dialog.matches('.av-postcard-dialog') && dialog.matches('.av-trip-dialog'));
  assert.equal(dialog.getAttribute('aria-labelledby'), 'av-trip-title');
  assert.equal(dialog.querySelector('img'), null, 'the large picture only loads after opening');
  dialog.showModal = () => { dialog.open = true; dialog.querySelector('[autofocus]').focus(); };
  dialog.close = () => { dialog.open = false; dialog.listeners.close.forEach(listener => listener()); };
  click(panel, selector);
  assert.ok(dialog.open);
  assert.equal(dialog.querySelector('#av-trip-title').textContent, place.name);
  assert.equal(dialog.querySelector('.av-postcard-panorama').src.split('?')[0], place.postcard || place.illustration);
  assert.equal(h.document.activeElement, dialog.querySelector('.av-postcard-close'));
  return { opener, dialog };
}

test('the result panorama follows the tap, cycles local bilingual lines, zooms and restores the stamped card', () => {
  const p = profile(), place = WorldData.getNode('eiffel'), mounts = [], spoken = [], saves = [];
  const h = harness({ PostcardWorkshop: { mount: (target, options) => mounts.push({ target, options }) } });
  const panel = h.container(), road = Adventure.edges.find(edge => edge.id === 'trocadero--eiffel');
  Adventure.selectPath(p, road.id, NOW);
  correct(p, road.cost, 'trip');
  p.postcardStamps = { eiffel: 'heart', trocadero: 'sun' };
  const before = JSON.stringify(p.adventure);
  const onSpeak = line => spoken.push(line);
  h.view.renderResult(panel, p, {
    earned: road.cost, arrivals: [place.id], onSpeak,
    onStamp(id, stamp) {
      saves.push([id, stamp]);
      if (saves.length === 1) return false;
      p.postcardStamps[id] = stamp;
      return true;
    }
  });
  assert.equal(mounts.length, 0);
  const { opener, dialog } = openResultPicture(h, panel, place);
  assert.deepEqual(spoken, []);
  assert.deepEqual(saves, []);
  assert.equal(mounts.length, 1);
  const { target, options } = mounts[0];
  assert.ok(target && target === dialog.querySelector('[data-postcard-workshop]'));
  assert.equal(options.art, dialog.querySelector('.av-postcard-panorama'));
  assert.equal(options.place.id, place.id);
  assert.equal(options.savedStamp, 'heart');
  assert.equal(options.onSpeak, onSpeak);
  assert.equal(options.animated, true);
  assert.equal(options.quickStamp, true);
  const stage = dialog.querySelector('.av-trip-stage'), zoom = dialog.querySelector('[data-trip-zoom]');
  assert.equal(zoom.getAttribute('aria-pressed'), 'false');
  for (const wide of [true, false]) {
    click(dialog, '[data-trip-zoom]');
    assert.equal(zoom.getAttribute('aria-pressed'), String(wide));
    assert.equal(stage.matches('.is-wide'), wide);
  }
  assert.deepEqual(spoken, [], 'changing the view does not speak or advance');
  const play = dialog.querySelector('[data-trip-play]'), sprite = play.querySelector('.av-companion');
  play.getBoundingClientRect = () => ({ left: 80, width: 400 });
  const lines = WorldData.sceneryLines[place.id];
  for (const [fr, ja] of [...lines, lines[0]]) {
    const previous = sprite.src, count = spoken.length;
    if (!count) {
      play.click({ detail: 1, clientX: 180 });
      assert.equal(play.style['--trip-x'], '25%');
    } else click(dialog, '[data-trip-play]');
    assert.notEqual(sprite.src, previous);
    const speech = dialog.querySelector('[data-trip-speech]');
    assert.equal(speech.querySelector('[lang="fr"]').textContent, fr);
    assert.ok(speech.textContent.includes(ja));
    assert.deepEqual(spoken.slice(count), [fr]);
  }
  options.onPrint('star');
  assert.match(sprite.src, /\/correct\.png$/);
  assert.deepEqual(saves, [], 'the pose alone does not save the stamp');
  assert.equal(options.onSave('star'), false, 'a failed save is reported to the workshop');
  assert.equal(options.onSave('star'), true);
  assert.deepEqual(saves, [['eiffel', 'star'], ['eiffel', 'star']]);
  click(dialog, '.av-postcard-close');
  assert.equal(dialog.open, false);
  assert.equal(h.document.activeElement, opener);
  dialog.scrollTop = 320;
  click(panel, '.av-result-open');
  assert.equal(dialog.scrollTop, 0);
  assert.equal(mounts.length, 2);
  assert.equal(mounts[1].options.savedStamp, 'star');
  assert.equal(saves.length, 2);
  assert.equal(spoken.length, lines.length + 1);
  dialog.close(); // Escape
  assert.equal(h.document.activeElement, opener);
  assert.equal(JSON.stringify(p.adventure), before);
});

test('calm and reduced-motion result pictures keep speech and poses without animating Lumo or stamps', () => {
  for (const mode of ['calm', 'reduce']) {
    const p = profile(), spoken = [];
    p.adventure.effectsMode = mode === 'calm' ? 'calm' : 'rich';
    const h = harness({ matchMedia: () => ({ matches: mode === 'reduce' }),
      PostcardWorkshop: { mount: (_, options) => assert.equal(options.animated, false) } });
    const panel = h.container(), place = WorldData.getNode(p.adventure.currentNodeId);
    h.view.renderResult(panel, p, { onSpeak: line => spoken.push(line) });
    const { dialog } = openResultPicture(h, panel, place);
    assert.ok(!dialog.querySelector('.av-trip-stage').matches('.is-animated'));
    const sprite = dialog.querySelector('.av-companion'), start = sprite.src;
    sprite.animate = () => assert.fail('Lumo should not move');
    click(dialog, '[data-trip-play]');
    assert.notEqual(sprite.src, start);
    assert.deepEqual(spoken, [WorldData.sceneryLines[place.id][0][0]]);
  }
});

test('the sky castle result remains playable without offering a real-world stamp', () => {
  const p = readyForFinale(), spoken = [], place = WorldData.finale;
  Adventure.startFinale(p, NOW);
  correct(p, place.requiredCorrect, 'trip-castle');
  const h = harness({ PostcardWorkshop: { mount: assert.fail } }), panel = h.container();
  h.view.renderResult(panel, p, { finaleCompleted: true, onStamp: assert.fail, onSpeak: line => spoken.push(line) });
  const { dialog } = openResultPicture(h, panel, place);
  assert.equal(dialog.querySelector('[data-postcard-workshop]'), null);
  click(dialog, '[data-trip-play]');
  assert.deepEqual(spoken, [WorldData.sceneryLines[place.id][0][0]]);
});

function openParty(panel) {
  const dialog = panel.querySelector('.party-dialog');
  assert.equal(panel.querySelector('[data-party-open]').getAttribute('aria-haspopup'), 'dialog');
  dialog.showModal = () => { dialog.open = true; dialog.querySelector('[autofocus]').focus(); };
  dialog.close = () => { dialog.open = false; dialog.listeners.close.forEach(listener => listener()); };
  click(panel, '[data-party-open]');
  assert.ok(dialog.open);
  return dialog;
}

test('the home wardrobe and journal share saved choices, keep locked items disabled and allow a failed change to be retried', () => {
  const h = harness({ TravelParty }), home = h.container(), book = h.container(), p = profile();
  const saves = [];
  let canSave = false;
  const handlers = { onParty(choice) {
    assert.ok(TravelParty.canSelect(p, choice));
    saves.push({...choice});
    if (canSave) p.travelParty = {...choice};
    return canSave;
  } };
  h.view.renderHomePreview(home, p, handlers);
  assert.match(home.querySelector('.party-entry').textContent, /Lv\.1.*あと3問正解で旅のベレー帽/);
  assert.equal(home.querySelector('[data-friend-hello]'), null);
  let dialog = openParty(home);
  assert.equal(dialog.querySelectorAll('.party-tile').length, 12);
  assert.equal(dialog.querySelectorAll('[disabled]').length, 11);
  assert.match(dialog.querySelector('[data-pick="picoli"]').textContent, /？？？.*セーヌ川/);
  click(dialog, '[data-pick="picoli"]');
  click(dialog, '[data-pick="beret"]');
  click(dialog, '[data-party-close]');
  assert.deepEqual(saves, []);

  Adventure.selectPath(p, 'trocadero--seine', NOW);
  correct(p, 3);
  const journey = JSON.stringify(p.adventure);
  h.view.renderHomePreview(home, p, handlers);
  assert.match(home.querySelector('.party-entry').textContent, /Lv\.2.*ピコリ.*あと27問正解で森のランタン/);
  dialog = openParty(home);
  click(dialog, '[data-pick="classic"]');
  assert.match(dialog.querySelector('.party-caption').textContent, /保存できません/);
  assert.equal(dialog.querySelector('.party-hero').src, 'img/adventure/party-beret.webp');
  assert.equal(p.travelParty, undefined);
  canSave = true;
  dialog.scrollTop = 90;
  click(dialog, '[data-pick="classic"]');
  assert.equal(dialog.scrollTop, 90);
  assert.equal(h.document.activeElement, dialog.querySelector('[data-pick="classic"]'));
  assert.equal(dialog.querySelector('.party-hero').src, 'img/adventure/lumo/idle.png');
  click(dialog, '[data-pick="solo"]');
  assert.equal(dialog.querySelector('.party-friend'), null);
  click(dialog, '[data-party-close]');
  assert.equal(home.querySelector('[data-friend-hello]'), null);
  assert.equal(home.querySelector('.av-home-hello').querySelector('.av-companion').src, 'img/adventure/lumo/idle.png');

  h.view.renderJournal(book, p, { tab:'characters', ...handlers });
  dialog = openParty(book);
  for (const id of ['classic', 'solo']) assert.equal(dialog.querySelector('[data-pick="' + id + '"]').getAttribute('aria-pressed'), 'true');
  click(dialog, '[data-pick="beret"]');
  click(dialog, '[data-pick="picoli"]');
  assert.equal(dialog.querySelector('.party-friend').src, 'img/adventure/party-picoli.webp');
  dialog.close();
  assert.match(book.querySelector('.party-entry').textContent, /ピコリ/);
  assert.deepEqual(saves.at(-1), {outfitId:'beret', friendId:'picoli'});
  h.view.renderHomePreview(home, p, handlers);
  assert.equal(home.querySelector('[data-outfit]').dataset.outfit, 'beret');
  assert.equal(home.querySelector('[data-friend-hello]').getAttribute('aria-label'), 'ピコリと話す');
  assert.equal(JSON.stringify(p.adventure), journey);
});

test('all eight friends cycle through their own spoken lines independently of Lumo and preserve the walking outfit', () => {
  const h = harness({ TravelParty }), home = h.container();
  for (const friend of TravelParty.status(profile()).friends) {
    const p = profile(), spoken = [], talk = [];
    Adventure.selectPath(p, 'trocadero--' + friend.placeId, NOW);
    correct(p, p.adventure.activeLeg.requiredUnits);
    const before = JSON.stringify(p);
    h.view.renderHomePreview(home, p, {
      onSpeak: text => spoken.push(text),
      onTalk: (place, index) => talk.push([place, index])
    });
    const actor = home.querySelector('[data-friend-hello]');
    assert.equal(actor.querySelector('img').src, friend.asset);
    const outfit = home.querySelector('[data-outfit]').src;
    for (const [fr, ja] of [...friend.lines, friend.lines[0]]) {
      click(home, '[data-friend-hello]');
      const quote = home.querySelector('.av-quote-text');
      assert.equal(quote.querySelector('strong').textContent, fr);
      assert.equal(quote.querySelector('small').textContent, ja);
      assert.ok(home.querySelector('[data-lumo-speak]').getAttribute('aria-label').includes(friend.name));
      click(home, '[data-lumo-speak]');
      assert.deepEqual(spoken.splice(0), [fr, fr]);
    }
    assert.deepEqual(talk, []);
    click(home, '[data-lumo-hello]');
    assert.deepEqual(talk, [[friend.placeId, 0]]);
    assert.deepEqual(spoken, [WorldData.sceneryLines[friend.placeId][0][0]]);
    assert.match(home.querySelector('[data-lumo-speak]').getAttribute('aria-label'), /ルモ/);
    assert.equal(home.querySelector('[data-outfit]').src, outfit);
    assert.equal(JSON.stringify(p), before);
  }
});

test('new visit companions appear on the map, in the journal and on first arrival without lighting a castle key', () => {
  const h = harness({ TravelParty }), book = h.container(), map = h.container(), result = h.container();
  for (const [id, placeId, name] of [['picoli', 'seine', 'ピコリ'], ['lilane', 'louvre', 'リラネ'], ['cielo', 'strasbourg', 'シエロ']]) {
    const p = profile(), opened = [], tab = [];
    const journal = {tab:'characters', onMap: place => opened.push(place)};
    h.view.renderJournal(book, p, journal);
    assert.equal(book.querySelector('#av-tab-characters').querySelector('.av-tab-count').textContent, '0 / 8');
    const hidden = book.querySelector('.av-hue-' + id);
    assert.ok(hidden.matches('.is-unmet'));
    assert.ok(!hidden.textContent.includes(name));
    assert.ok(hidden.querySelector('.party-mystery'));
    click(hidden, '[data-open-place]');
    assert.deepEqual(opened, [placeId]);
    h.view.renderMap(map, p, { focusPlaceId: placeId });
    const preview = map.querySelector('.av-meeting-teaser');
    assert.equal(preview.querySelector('strong').textContent, hidden.querySelector('h3').textContent);
    assert.ok(preview.querySelector('.party-mystery'));
    assert.equal(p.adventure.visited[placeId], undefined);

    Adventure.selectPath(p, 'trocadero--' + placeId, NOW);
    correct(p, p.adventure.activeLeg.requiredUnits);
    const saved = JSON.stringify(p);
    h.view.renderJournal(book, p, journal);
    const met = book.querySelector('.av-hue-' + id);
    assert.ok(met.matches('.is-met'));
    assert.equal(met.querySelector('h3').textContent, name);
    assert.equal(book.querySelector('#av-tab-characters').querySelector('.av-tab-count').textContent, '1 / 8');
    h.view.renderMap(map, p, { focusPlaceId: placeId });
    const teaser = map.querySelector('.av-meeting-teaser');
    assert.equal(teaser.querySelector('strong').textContent, name);
    assert.equal(teaser.querySelector('.party-mystery'), null);
    assert.equal(teaser.querySelector('img').src, met.querySelector('img').src);
    assert.equal(map.querySelector('.av-traveler').querySelector('[data-outfit]').src, TravelParty.status(p).outfit.asset);
    assert.equal(map.querySelector('.av-castle-chart').querySelectorAll('.is-lit').length, 0);

    const arrival = {arrivals:[placeId], newVisits:[placeId], onJournal: key => tab.push(key)};
    h.view.renderResult(result, p, arrival);
    assert.equal(result.querySelectorAll('.av-character-card').length, 1);
    assert.equal(result.querySelector('.av-character-card').querySelector('h3').textContent, name);
    assert.equal(result.querySelector('.av-result-landscape').querySelector('.party-friend').getAttribute('alt'), name);
    click(result, '[data-result-party]');
    assert.deepEqual(tab, ['characters']);
    h.view.renderResult(result, p, {...arrival, revisit:true, newVisits:[]});
    assert.equal(result.querySelector('.av-result-encounters'), null);
    assert.equal(result.querySelector('[data-result-party]'), null);
    assert.equal(JSON.stringify(p), saved);
  }
});

test('the first arrival celebrates both discoveries; boarding a bicycle keeps the friend and walking outfit', () => {
  const h = harness({ TravelParty }), p = profile(), panel = h.container();
  Adventure.selectPath(p, 'trocadero--seine', NOW);
  correct(p, 3);
  const options = { startEdgeId:'trocadero--seine', startUnits:0, earned:3,
    arrivals:['seine'], newVisits:['seine'], onJournal() {} };
  h.view.renderResult(panel, p, options);
  assert.equal(panel.querySelectorAll('.party-unlock').length, 1);
  assert.equal(panel.querySelector('.av-character-card').querySelector('h3').textContent, 'ピコリ');
  assert.equal(panel.querySelectorAll('[data-result-party]').length, 1);
  Adventure.setVehicle(p, 'bicycle');
  h.view.renderRoundTravel(panel, p, options);
  const actor = panel.querySelector('.av-follow-actor');
  assertMountedPicture(actor.querySelector('.av-mounted'), 'bicycle');
  assert.equal(actor.querySelector('.party-friend').getAttribute('alt'), 'ピコリ');
  h.view.renderHomePreview(panel, p, { onParty() { assert.fail('previewing must not change equipment'); } });
  assertMountedPicture(panel.querySelector('.av-home-hello').querySelector('.av-mounted'), 'bicycle');
  const dialog = openParty(panel);
  assert.match(dialog.textContent, /乗り物を降りると/);
  assert.equal(dialog.querySelector('.party-hero').src, 'img/adventure/party-beret.webp');
  dialog.close();
  Adventure.setVehicle(p, 'walk');
  h.view.renderHomePreview(panel, p);
  assert.equal(panel.querySelector('[data-outfit]').dataset.outfit, 'beret');
  assert.equal(panel.querySelector('.party-friend').getAttribute('alt'), 'ピコリ');
});

test('only newly crossed outfit thresholds celebrate growth, even if an earlier outfit is pinned', () => {
  const h = harness({ TravelParty }), result = h.container();
  for (const [end, level, id] of [[3, 2, 'beret'], [30, 3, 'lantern'], [90, 4, 'starlight']]) {
    const p = profile(), opened = [];
    p.travelParty = {outfitId:'classic', friendId:'solo'};
    correct(p, end);
    const saved = JSON.stringify(p);
    const options = {startUnits:end - 1, earned:1, newVisits:[], onJournal: tab => opened.push(tab)};
    h.view.renderResult(result, p, options);
    const rewards = result.querySelectorAll('.party-unlock');
    assert.equal(rewards.length, 1);
    assert.equal(rewards[0].querySelector('img').src, 'img/adventure/party-' + id + '.webp');
    assert.equal(rewards[0].querySelector('small').textContent, 'ルモ Lv.' + level);
    assert.equal(result.querySelector('.av-result-landscape').querySelector('[data-outfit]'), null);
    click(result, '[data-result-party]');
    assert.deepEqual(opened, ['characters']);
    h.view.renderResult(result, p, {...options, startUnits:end, earned:0});
    assert.equal(result.querySelector('.party-unlock'), null);
    assert.equal(result.querySelector('[data-result-party]'), null);
    assert.equal(JSON.stringify(p), saved);
  }
});

test('unmet companions reveal five different illustrated clues and only a real encounter reveals a portrait and name', () => {
  const h = harness(), book = h.container(), map = h.container(), p = profile();
  const before = JSON.stringify(p);
  h.view.renderJournal(book, p, { tab: 'characters' });
  const titles = new Set();
  for (const person of WorldData.characters) {
    const card = book.querySelector('.av-hue-' + person.id);
    const title = card.querySelector('h3').textContent;
    titles.add(title);
    assert.ok(card.matches('.is-unmet'));
    assert.equal(card.textContent.includes(person.name), false);
    const clue = card.querySelector('.av-encounter-picture');
    assert.equal(clue.getAttribute('alt'), title);
    const src = clue.getAttribute('src').split('?')[0];
    assert.equal(src, 'img/adventure/char-' + person.id + '-clue.svg');
    assert.match(readFileSync(join(__dirname, '..', src), 'utf8'), /<svg/);
    h.view.renderMap(map, p, { focusPlaceId: person.placeId });
    const teaser = map.querySelector('.av-meeting-teaser');
    assert.equal(teaser.querySelector('strong').textContent, title);
    assert.equal(teaser.querySelector('img').getAttribute('src'), clue.getAttribute('src'));
    assert.equal(map.querySelector('[data-finale-place="' + person.placeId + '"]').textContent.includes(person.name), false);
  }
  assert.equal(titles.size, 5);
  click(map, '[data-finale-place="eiffel"]');
  assert.equal(h.document.activeElement, map.querySelector('.av-place-detail'));
  assert.equal(h.document.scrollCalls.at(-1).target, map.querySelector('.av-place-detail'));
  assert.equal(JSON.stringify(p), before);
  Adventure.selectPath(p, 'trocadero--eiffel', NOW);
  correct(p, 30, 'meet-lumie');
  h.view.renderJournal(book, p, { tab: 'characters' });
  const met = book.querySelector('.av-hue-lumie');
  assert.ok(met.matches('.is-met'));
  assert.equal(met.querySelector('img').getAttribute('src').split('?')[0], WorldData.getCharacter('lumie').asset);
  assert.equal(met.querySelector('h3').textContent, 'ルミエ');
  h.view.renderMap(map, p);
  assert.equal(map.querySelector('.av-castle-chart').querySelectorAll('.is-lit').length, 1);
});

test('the castle chart reflects actual unlocks and the treasure requires a confirmed finale completion', () => {
  const h = harness(), map = h.container(), result = h.container();
  const fresh = profile(), ready = readyForFinale();
  h.view.renderMap(map, fresh);
  const chart = map.querySelector('.av-castle-chart');
  assert.equal(chart.querySelectorAll('.av-star-socket').length, 5);
  assert.equal(chart.querySelectorAll('.is-lit').length, 0);
  assert.equal(map.querySelector('[data-action="finale"]'), null);
  h.view.renderMap(map, ready);
  assert.equal(map.querySelector('.av-castle-chart'), null);
  assert.ok(map.querySelector('[data-action="finale"]'));
  h.view.renderResult(result, ready, { finaleCompleted: true });
  assert.equal(result.querySelector('.av-result-treasure'), null, 'a stale hint never opens the treasure');
  Adventure.startFinale(ready, NOW);
  correct(ready, WorldData.finale.requiredCorrect, 'crown');
  h.view.renderMap(map, ready);
  h.view.renderResult(result, ready, { finaleCompleted: true });
  assert.ok(map.querySelector('.av-finale-card').matches('.is-complete'));
  assert.equal(result.querySelector('.av-result-treasure').querySelector('img').getAttribute('src').split('?')[0], WorldData.finale.treasureAsset);
});

test('pocket destinations use short familiar names and retain the full landmark and exact progress through retries', () => {
  const h = harness({ UIJa: require('../ui-ja.js') });
  const scene = h.container(), pocket = h.container();
  for (const [id, label] of Object.entries({
    strasbourg: 'ストラスブール', caen: 'カーン', marseille: 'マルセイユ', louvre: 'ルーヴル',
    versailles: 'ヴェルサイユ', 'notre-dame': 'ノートルダム', 'champ-de-mars': 'シャン・ド・マルス',
    'mont-saint-michel': 'モン・サン・ミシェル'
  })) {
    const p = profile(), place = WorldData.getNode(id);
    Adventure.selectPath(p, 'trocadero--seine', NOW);
    correct(p, 3, 'intro');
    Adventure.setVehicle(p, 'bicycle');
    assert.ok(Adventure.selectPath(p, 'seine--' + id, NOW).changed);
    correct(p, 3, 'pocket');
    const saved = JSON.stringify(p);
    for (const reaction of ['idle', 'wrong']) {
      h.view.renderScene(scene, p, { reaction, pocket });
      assert.ok(scene.querySelector('.av-mounted-scene').querySelector('.av-vehicle-bicycle'));
      assert.equal(pocket.querySelector('strong').textContent, label + 'へ');
      assert.equal(pocket.querySelector('strong').getAttribute('title'), place.name);
      const progress = pocket.querySelector('[role="progressbar"]');
      assert.ok(progress.getAttribute('aria-label').includes(place.name));
      assert.equal(progress.getAttribute('aria-valuenow'), '3');
      assert.equal(progress.querySelectorAll('.av-step-stone').length, 7);
    }
    assert.equal(JSON.stringify(p), saved);
  }
});
