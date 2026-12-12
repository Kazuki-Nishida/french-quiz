"use strict";

const assert = require("node:assert/strict");
const { test } = require("node:test");
const { readFileSync } = require("node:fs");
const { createHash } = require("node:crypto");
const { join } = require("node:path");
const vm = require("node:vm");
const Adventure = require("../adventure.js");
const WorldData = require("../world-data.js");
const ProfileStore = require("../profile-store.js");
const StudyGuide = require("../study-guide.js");
const VerbPractice = require("../verb-practice.js");
const NumberPractice = require("../number-practice.js");
const PostcardWorkshop = require("../postcard-workshop.js");
const TravelParty = require("../travel-party.js");
const curriculum = require("../words.js");
const page = readFileSync(join(__dirname, "../index.html"), "utf8");
const directionButtons = page.match(/<button\b[^>]*\bdata-dir="[^"]+"[^>]*>/g);
const studyTools = [...page.matchAll(/<button type="button" id="(tool-[^"]+)" class="study-tool" aria-controls="([^"]+)"/g)];
const studyPanels = [...page.matchAll(/<div class="study-courses" id="([^"]+)"[^>]*>([\s\S]+?)<\/div>/g)];
const KEY = "frquiz-v1";
const json = value => JSON.parse(JSON.stringify(value));
let nextHarness = 0;

// A small, deliberately non-rendering DOM boundary. The production quiz,
// selection, feedback, result, navigation, and persistence functions run intact.
class Element {
  constructor(tag = "div") {
    this.tagName = tag.toUpperCase(); this.children = []; this.style = {};
    this.dataset = {}; this.listeners = {}; this.className = ""; this.hidden = false;
    this.value = ""; this.textContent = ""; this.parentNode = null;
    this.classList = {
      contains: name => this.className.split(/\s+/).includes(name),
      add: (...names) => { this.className = [...new Set([...this.className.split(/\s+/).filter(Boolean), ...names])].join(" "); },
      remove: (...names) => { this.className = this.className.split(/\s+/).filter(n => !names.includes(n)).join(" "); },
      toggle: (name, force) => {
        const enabled = force === undefined ? !this.classList.contains(name) : force;
        enabled ? this.classList.add(name) : this.classList.remove(name);
        return enabled;
      }
    };
  }
  set innerHTML(value) { this.html = String(value); this.children = []; this.selectorNodes = new Map(); }
  get innerHTML() { return this.html || ""; }
  appendChild(child) { child.parentNode = this; child.ownerDocument = this.ownerDocument; this.children.push(child); return child; }
  prepend(child) { child.parentNode = this; child.ownerDocument = this.ownerDocument; this.children.unshift(child); }
  insertAdjacentHTML(_where, value) { this.html = this.innerHTML + value; }
  querySelector(selector) {
    const child = this.querySelectorAll(selector)[0];
    if (child) return child;
    if (selector === '.reveal' || selector === '.ospeak' || selector === '.sel') return null;
    this.selectorNodes ||= new Map();
    if (!this.selectorNodes.has(selector)) {
      const child = new Element("button"); child.ownerDocument = this.ownerDocument;
      this.selectorNodes.set(selector, child);
    }
    return this.selectorNodes.get(selector);
  }
  querySelectorAll(selector) {
    return this.children.flatMap(el => [
      ...(selector[0] === "." && el.classList.contains(selector.slice(1)) ? [el] : []),
      ...el.querySelectorAll(selector)
    ]);
  }
  addEventListener(type, callback) { (this.listeners[type] ||= []).push(callback); }
  setAttribute(name, value) {
    if (name === 'class') this.className = String(value);
    else this[name] = String(value);
  }
  getAttribute(name) {
    if (name === 'class') return this.className;
    return Object.hasOwn(this, name) ? this[name] : null;
  }
  removeAttribute(name) { if (name === 'class') this.className = ''; else delete this[name]; }
  remove() { if (this.parentNode) this.parentNode.children = this.parentNode.children.filter(el => el !== this); }
  matches(selector) {
    if (selector.startsWith('#')) return this.id === selector.slice(1);
    if (selector.startsWith('.')) return this.classList.contains(selector.slice(1));
    const attribute = /^\[([^=\]]+)(?:="([^"]*)")?\]$/.exec(selector);
    if (attribute) return this.getAttribute(attribute[1]) !== null && (attribute[2] === undefined || this.getAttribute(attribute[1]) === attribute[2]);
    assert.match(selector, /^[\w-]+$/, 'unsupported test DOM selector: ' + selector);
    return this.tagName.toLowerCase() === selector.toLowerCase();
  }
  closest(selector) {
    const choices = selector.split(',').map(value => value.trim());
    for (let element = this; element; element = element.parentNode) if (choices.some(choice => element.matches(choice))) return element;
    return null;
  }
  focus() { if (this.ownerDocument) this.ownerDocument.activeElement = this; }
  scrollIntoView() {}
  click() {
    if (this.disabled) return;
    if (this.ownerDocument) this.ownerDocument.dispatchClick(this);
    else for (const callback of this.listeners.click || []) callback({ target: this, stopPropagation() {}, preventDefault() {} });
  }
}

function legacyProfile(id = 1) {
  return { id, name: `テスト${id}`, avatar: "🦊", daily: {}, words: {}, stock: [], tut: 1 };
}

function harness(initial, options = {}) {
  const elements = new Map(), createdElements = [], downloads = [], alerts = [], windowListeners = {};
  const document = {
    body: new Element("body"), listeners: {},
    getElementById(id) {
      if (!elements.has(id)) {
        const element = new Element(); element.id = id; element.ownerDocument = this;
        elements.set(id, element);
      }
      return elements.get(id);
    },
    createElement(tag) { const element = new Element(tag); element.ownerDocument = this; createdElements.push(element); return element; },
    querySelector(selector) { return this.getElementById('selector:' + selector); },
    querySelectorAll(selector) {
      if (selector === "#opts .opt") return this.getElementById("opts").querySelectorAll('.opt');
      if (selector === "#dirchoices .choice") return this.getElementById("dirchoices").children;
      if (selector === "#scr-setup .study-tool") return this.getElementById('lvchoices').querySelectorAll('.study-tool');
      if (selector === "#lvchoices .choice") return this.getElementById('lvchoices').querySelectorAll('.choice');
      if (selector === ".confetti") return this.body.querySelectorAll(selector);
      return [];
    },
    addEventListener(type, callback) { (this.listeners[type] ||= []).push(callback); }
  };
  document.body.ownerDocument = document;
  const toolShelf = document.getElementById('lvchoices');
  for (const [, id, panelId] of studyTools) {
    const tool = document.createElement('button');
    tool.id = id; tool.className = 'study-tool'; tool.setAttribute('aria-controls', panelId);
    elements.set(id, tool); toolShelf.appendChild(tool);
  }
  for (const [, id, contents] of studyPanels) {
    const panel = document.getElementById(id);
    toolShelf.appendChild(panel);
    for (const [, cls, lv] of contents.matchAll(/<button[^>]*class="([^"]+)" data-lv="([^"]+)"/g)) {
      const option = document.createElement('button');
      option.className = cls; option.dataset.lv = lv; panel.appendChild(option);
    }
  }
  for (const tag of directionButtons) {
    const button = document.createElement('button');
    button.className = tag.match(/\bclass="([^"]+)"/)[1];
    button.dataset.dir = tag.match(/\bdata-dir="([^"]+)"/)[1];
    document.getElementById('dirchoices').appendChild(button);
  }
  document.dispatchClick = (target = document.body, options = {}) => {
    let stopped = false;
    const event = { target, button: 0, defaultPrevented: false, ...options,
      stopPropagation() { stopped = true; }, preventDefault() { this.defaultPrevented = true; } };
    for (let element = target; element && !stopped; element = element.parentNode) {
      for (const listener of element.listeners.click || []) listener(event);
    }
    if (!stopped) for (const listener of document.listeners.click || []) listener(event);
  };
  let now = Date.now(), selectedText = '';
  class HarnessDate extends Date {
    constructor(...args) { super(...(args.length ? args : [now])); }
    static now() { return now; }
  }
  const storage = { raw: initial === undefined ? JSON.stringify({ profiles: [legacyProfile()], active: 1, settings: {} }) : initial, fail: false, readFail: false, writes: 0 };
  const localStorage = {
    getItem(key) { assert.equal(key, KEY); if (storage.readFail) throw new Error('simulated read failure'); return storage.raw; },
    setItem(key, value) {
      assert.equal(key, KEY);
      if (storage.fail) throw new Error("simulated storage failure");
      storage.raw = value; storage.writes++;
    }
  };
  const timers = new Map(); let nextTimer = 0;
  const speech = [], utterances = [];
  const audio = { contexts: [], oscillators: [], resumeRequests: [] };
  class FakeAudioContext {
    constructor() {
      this.currentTime = 12.5; this.state = options.audioState || 'running';
      this.destination = {}; this.resumeCalls = 0; audio.contexts.push(this);
    }
    createOscillator() {
      const number = audio.oscillators.length + 1;
      const node = {
        context: this, frequency: { value: 0 }, starts: [], stops: [], disconnected: false,
        connect(target) { this.output = target; },
        disconnect() { this.disconnected = true; },
        start(time) {
          if (options.audioStartThrowAt === number) throw new Error('simulated oscillator start failure');
          this.starts.push(time);
        },
        stop(time) { this.stops.push(time); }
      };
      audio.oscillators.push(node); return node;
    }
    createGain() {
      return {
        disconnected: false,
        gain: {
          starts: [], ramps: [],
          setValueAtTime(value, time) { this.starts.push({ value, time }); },
          exponentialRampToValueAtTime(value, time) { this.ramps.push({ value, time }); }
        },
        connect(target) { this.output = target; },
        disconnect() { this.disconnected = true; }
      };
    }
    resume() {
      this.resumeCalls++;
      return new Promise((resolve, reject) => {
        audio.resumeRequests.push({
          resolve: () => { this.state = 'running'; resolve(); }, reject
        });
      });
    }
  }
  let availableVoices = options.voices || [{ name: "Audrey", lang: "fr-FR", voiceURI: "Audrey", localService: true }];
  const id = ++nextHarness; let round = 0;
  const context = vm.createContext({
    ...curriculum, Adventure, WorldData, ProfileStore, StudyGuide, VerbPractice, NumberPractice, PostcardWorkshop, TravelParty, document, localStorage,
    StoryBook: require('../story-book.js'),
    LumoChat: require('../lumo-chat.js'), LumoTopics: require('../lumo-topics.js'),
    Crossword: require('../crossword.js'), CrosswordClues: require('../crossword-clues.js'),
    CrosswordBoards: require('../crossword-boards.js'),
    GrammarReader: require('../grammar-reader.js'), GrammarLessons: require('../grammar-lessons.js'),
    UIJa: { apply() {}, ruby: (base, reading) => `<ruby>${base}<rt>${reading}</rt></ruby>`, level: value => value },
    AdventureView: { renderMap() {}, renderScene() {}, renderResult() {}, renderRoundTravel() {}, renderJournal() {}, renderHomePreview() {}, renderNextStep() {}, reactLumo() {} },
    crypto: { randomUUID: () => `harness-${id}-round-${++round}` },
    console, Date: HarnessDate, Set, Map, Blob, AudioContext: FakeAudioContext,
    URL: { createObjectURL(blob) { downloads.push(blob); return 'blob:test-' + downloads.length; }, revokeObjectURL() {} },
    FileReader: class { readAsText(file) { this.result = file.text; this.onload(); } },
    alert(message) { alerts.push(message); }, confirm: () => true,
    addEventListener(type, callback) { (windowListeners[type] ||= []).push(callback); },
    setTimeout(callback, delay) { const timer = ++nextTimer; timers.set(timer, { callback, delay }); return timer; },
    clearTimeout(timer) { timers.delete(timer); },
    SpeechSynthesisUtterance: class { constructor(text) { this.text = text; } },
    speechSynthesis: { getVoices: () => availableVoices, cancel() {}, speak(value) { speech.push(value.text); utterances.push(value); } },
    matchMedia: () => ({ matches: false }), scrollTo() {},
    getSelection: () => ({ isCollapsed: !selectedText, toString: () => selectedText })
  });
  context.window = context;
  const source = readFileSync(join(__dirname, "../app.js"), "utf8");
  const entry = "\n(function init(){";
  const entryAt = source.lastIndexOf(entry);
  assert.ok(entryAt > 0, "the known terminal UI entrypoint is present");
  assert.match(source.slice(entryAt), /^\n\(function init\(\)\{[\s\S]*\}\)\(\);\s*$/);
  // Skip only the terminal initial-screen bootstrap, not any application function.
  vm.runInContext(source.slice(0, entryAt), context, { filename: "app.js" });
  const run = code => vm.runInContext(code, context);
  const inspect = code => JSON.parse(run(`JSON.stringify(${code})`));
  const state = () => inspect("({db:DB,quiz:quiz,current:current,storageProblem:storageProblem})");
  function answer(ok = true) { run(ok ? "answer(quiz.qs[quiz.i].ansIdx)" : "answer((quiz.qs[quiz.i].ansIdx+1)%quiz.qs[quiz.i].opts.length)"); }
  function finish(correct = true) {
    const n = inspect("quiz.qs.length");
    for (let i = 0; i < n; i++) {
      if (!(typeof correct === "function" ? correct(i) : correct)) answer(false);
      answer(true); run("nextQ()");
    }
  }
  function flushTimers() {
    const pending = [...timers.values()]; timers.clear();
    for (const timer of pending) timer.callback();
  }
  function dispatchStorage(event = {}) {
    for (const listener of windowListeners.storage || []) listener({ key: KEY, storageArea: localStorage, ...event });
  }
  function importText(text) {
    const target = { files: [{ text }], value: 'selected.json' };
    for (const listener of document.getElementById('importfile').listeners.change || []) listener({ target });
  }
  function setVoices(voices) {
    availableVoices = voices;
    context.speechSynthesis.onvoiceschanged();
  }
  const pendingTimerDelays = () => [...timers.values()].map(timer => timer.delay);
  const advanceTime = milliseconds => { assert.ok(Number.isFinite(milliseconds) && milliseconds >= 0); now += milliseconds; };
  const selectText = text => { selectedText = String(text); };
  return { context, document, storage, speech, utterances, setVoices, audio, run, inspect, state, answer, finish, flushTimers, pendingTimerDelays, dispatchStorage, importText, downloads, createdElements, alerts, advanceTime, selectText };
}

function frenchVoice(name, lang = 'fr-FR', extras = {}) {
  return { name, lang, voiceURI: name, localService: true, ...extras };
}

test('café replies, spoken previews, side questions, transcript and undo preserve the quiz and travel records', () => {
  const h = harness(), el = id => h.document.getElementById(id);
  h.run("renderHome();go('scr-home');Math.random=()=>0.99999");
  const initial = h.inspect('DB'), raw = h.storage.raw, writes = h.storage.writes;
  const [fruit,crepe] = h.context.LumoTopics.snacks;
  const option = (i,j=0) => el('chat-replies').children[i].children[j];
  el('btnchat').click();
  assert.equal(h.inspect('current'),'scr-chat');
  assert.equal(h.speech.at(-1),fruit.open[0]);
  assert.equal(el('chat-replies').children.length,3);
  assert.ok(el('chat-undo').hidden);
  const stale = option(1);
  option(0,1).click();
  assert.equal(h.speech.at(-1),fruit.branches[0][0][0]);
  assert.ok(el('chat-line').innerHTML.includes(fruit.open[0].replace(' ?', '\u202f?')));
  option(0).click();
  stale.click();
  assert.equal(h.speech.at(-1),fruit.branches[0][1][0]);
  option(2).click();
  assert.equal(h.speech.at(-1),fruit.ask[1][0]);
  assert.equal(el('chat-replies').children.length,2);
  el('chat-prompt').children[0].click();
  assert.equal(h.speech.at(-1),fruit.branches[0][1][0]);
  option(0).click();
  assert.equal(h.speech.at(-1),fruit.branches[0][2][0][1][0]);
  assert.equal(el('chat-transcript').children.length,7);
  el('chat-transcript').children[1].click();
  assert.equal(h.speech.at(-1),fruit.branches[0][0][0]);
  el('chat-undo').click();
  option(1).click();
  assert.equal(h.speech.at(-1),fruit.branches[0][2][1][1][0]);
  assert.ok(el('chat-next').hidden);
  const turn = el('chat-line').innerHTML;
  option(0).click();
  assert.equal(h.speech.at(-1),crepe.ask[1][0]);
  assert.equal(el('chat-transcript').children.length,10);
  el('chat-transcript').children[9].click();
  assert.equal(h.speech.at(-1),crepe.open[0]);
  el('chat-undo').click();
  assert.equal(el('chat-line').innerHTML,turn);
  const prompt = option(1).innerHTML;
  option(1).click();
  assert.equal(h.speech.at(-1),crepe.open[0]);
  assert.ok(el('chat-transcript').children[7].innerHTML.includes(prompt));
  el('chat-undo').click();
  assert.equal(option(1).innerHTML,prompt);
  el('btnback').click();
  assert.equal(h.inspect('current'),'scr-home');
  assert.deepEqual(h.inspect('DB'),initial);
  assert.equal(h.storage.raw,raw);
  assert.equal(h.storage.writes,writes);
  el('btntut').click();
  assert.equal(h.inspect('current'),'scr-tutorial');
});

test('a child can lead straight into a new conversation and play phrases while autoplay is off', () => {
  const h = harness(), el = id => h.document.getElementById(id);
  h.run("DB.settings.sound=false;renderHome();go('scr-home');Math.random=()=>0.99999");
  el('btnchat').click();
  assert.equal(el('chat-auto').getAttribute('aria-pressed'),'false');
  assert.equal(h.speech.length,0);
  const topics = Object.values(h.context.LumoTopics).flat();
  const caen = topics.find(t => t.id==='caen');
  for(let i=0;i<topics.indexOf(caen)-1;i++){
    if(topics[i].id === 'france'){
      el('chat-replies').children[2].children[0].click();
      assert.equal(el('chat-scene').src,WorldData.getNode('marseille').postcard);
      el('chat-replies').children[0].children[0].click();
      assert.equal(el('chat-scene').src,WorldData.getNode('eiffel').postcard);
    }
    el('chat-next').click();
  }
  el('chat-replies').children[0].children[0].click();
  el('chat-replies').children[0].children[0].click();
  const selected = el('chat-replies').children[1].children[0];
  assert.ok(selected.innerHTML.replaceAll('\u202f',' ').includes(caen.ask[0][0]));
  selected.click();
  assert.equal(h.speech.length,0);
  assert.equal(el('chat-scene').src,WorldData.getNode('caen').postcard);
  assert.ok(el('chat-line').innerHTML.includes('CHU'));
  el('chat-play').click();
  assert.equal(h.speech.at(-1),caen.ask[1][0]);
  el('chat-auto').click();
  el('chat-replies').children[0].children[0].click();
  assert.equal(h.speech.at(-1),caen.branches[0][1][0]);
  assert.ok(el('chat-scene').classList.contains('castle-side'));
  const count = h.speech.length;
  el('chat-auto').click();
  el('chat-undo').click();
  assert.equal(h.speech.length,count);
  assert.ok(!el('chat-scene').classList.contains('castle-side'));
  assert.equal(h.inspect('DB.settings.sound'),false);
});

test('conversation shuffles from the first line with no menu, avoids repeats across laps and separates travelers', () => {
  assert.doesNotMatch(page,/id="chat-(?:menu|library|themes|topic|direction)"|話題を選ぶ/);
  const h = harness(JSON.stringify({profiles:[legacyProfile(1),legacyProfile(2)],active:1}));
  const el = id => h.document.getElementById(id);
  h.run("renderHome();go('scr-home');Math.random=()=>0");
  el('btnchat').click();
  const lines = Object.values(h.context.LumoTopics).flat().map(t=>t.open[0]);
  assert.equal(h.speech.at(-1),lines[1]);
  // With these two deterministic draws, the last item in the first shuffle
  // would also be the first of the next. The app must rotate it out.
  h.run("Math.random=()=>0.99999");
  const seen = [];
  for(let i=0;i<lines.length*2;i++){
    const line = h.speech.at(-1);
    seen.push(line);
    el('chat-next').click();
    assert.notEqual(h.speech.at(-1),line);
    assert.ok(el('chat-transcript').children.length<=3);
  }
  assert.deepEqual(new Set(seen.slice(0,lines.length)),new Set(lines));
  assert.deepEqual(new Set(seen.slice(lines.length)),new Set(lines));
  el('whochip').click();
  assert.equal(h.inspect('current'),'scr-profile');
  h.run("DB.active=2;renderHome();go('scr-home')");
  el('btnchat').click();
  assert.equal(h.speech.at(-1),lines[0]);
  assert.ok(el('chat-log').hidden);
  assert.equal(h.inspect('prof().xp'),0);
  el('btnback').click();
  el('btnchat').click();
  assert.equal(h.speech.at(-1),lines[1]);
  assert.ok(el('chat-log').hidden);
});

test('only reply buttons are needed for two full laps, including detours and changing who asks', () => {
  const h = harness(), el = id => h.document.getElementById(id);
  h.run("renderHome();go('scr-home')");
  const initial = h.inspect('DB'), writes = h.storage.writes;
  const reply = i => el('chat-replies').children.at(i).children[0].click();
  const all = Object.values(h.context.LumoTopics).flat();
  const seen = [];
  el('btnchat').click();
  for(let turn=0;turn<all.length*2;turn++){
    const current = all.find(t=>[t.open[0],t.ask[1][0]].includes(h.speech.at(-1)));
    assert.ok(current);
    assert.notEqual(current,seen.at(-1));
    seen.push(current);
    const i = turn%2, j = (turn>>1)%2;
    reply(i);
    assert.equal(h.speech.at(-1),current.branches[i][1][0]);
    if(turn%3===0 && el('chat-replies').children.length===3){
      reply(2);
      assert.equal(h.speech.at(-1),current.ask[1][0]);
    }
    reply(j);
    assert.equal(h.speech.at(-1),current.branches[i][2][j][1][0]);
    assert.ok(el('chat-next').hidden);
    assert.ok(el('chat-transcript').children.length<=24);
    reply(turn%2 ? -1 : -2);
  }
  assert.equal(new Set(seen.slice(0,all.length)).size,all.length);
  assert.equal(new Set(seen.slice(all.length)).size,all.length);
  assert.deepEqual(h.inspect('DB'),initial);
  assert.equal(h.storage.writes,writes);
});

test('mini crossword: selecting clues, hinting and retrying through completion leaves quiz data intact',()=>{
  const h=harness(), get=id=>h.document.getElementById(id);
  h.run("renderHome();go('scr-home');Math.random=()=>0.99999");
  const before=h.inspect("DB"), raw=h.storage.raw, writes=h.storage.writes;
  get('btncrossword').click();
  assert.equal(h.inspect('current'),'scr-crossword');
  const grid=()=>get('cw-grid').children, choices=()=>get('cw-choices').children;
  const progress=()=>get('cw-progress').textContent;
  const first=get('cw-clue').innerHTML;
  assert.equal(get('cw-level').value,'A1');
  assert.equal(progress(),'0 / 5');
  get('cw-next').click();
  assert.notEqual(get('cw-clue').innerHTML,first);
  get('cw-prev').click();
  assert.equal(get('cw-clue').innerHTML,first);
  const shared=grid().findIndex(tile=>tile['aria-label'].includes('、'));
  grid()[shared].click();
  const axis=get('cw-direction').textContent;
  grid()[shared].click();
  assert.notEqual(get('cw-direction').textContent,axis);
  get('cw-hint').click();
  assert.equal(grid().filter(tile=>tile.classList.contains('hint')).length,1);
  const miss=choices()[1];
  miss.click();
  assert.equal(progress(),'0 / 5');
  assert.ok(choices()[1].disabled);
  assert.ok(get('cw-message').children[0].innerHTML.includes('もういちど'));
  assert.equal(h.speech.length,1);
  for(let i=1;i<=5;i++){
    const correct=choices()[0];
    correct.click();
    correct.click();
    h.flushTimers();
    assert.equal(progress(),i+' / 5');
    assert.equal(h.speech.length,i+1);
  }
  assert.ok(get('cw-play').hidden && !get('cw-finish').hidden);
  assert.ok(grid().every(tile=>tile.classList.contains('set')));
  const list=get('cw-list').children;
  assert.equal(list.length,5);
  list[0].click();
  assert.equal(h.speech.length,7);
  const completed=grid().map(t=>t.innerHTML);
  get('cw-again').click();
  assert.equal(progress(),'0 / 5');
  assert.notDeepEqual(grid().map(t=>t.innerHTML),completed);
  assert.ok(get('cw-finish').hidden);
  get('btnback').click();
  assert.equal(h.inspect('current'),'scr-home');
  assert.deepEqual(h.inspect("DB"),before);
  assert.equal(h.storage.raw,raw);
  assert.equal(h.storage.writes,writes);
});

test('crossword levels resume independently in this visit, profiles remain separate, reload starts fresh',()=>{
  const initial=JSON.stringify({profiles:[legacyProfile(1),legacyProfile(2)],active:1});
  const h=harness(initial), get=id=>h.document.getElementById(id);
  const open=id=>{
    h.run("DB.active="+id+";renderHome();go('scr-home');Math.random=()=>0.99999");
    get('btncrossword').click();
  };
  open(1);
  const selector=get('cw-level');
  const change=level=>{selector.value=level;selector.listeners.change[0]();};
  for(const level of ['C2','A2','B1','B2','C1','A1']){
    change(level);
    assert.equal(get('cw-progress').textContent,'0 / 5');
    get('cw-choices').children[0].click();
    assert.equal(get('cw-progress').textContent,'1 / 5');
  }
  change('C2');
  assert.equal(get('cw-progress').textContent,'1 / 5');
  get('cw-choices').children[0].click();
  const clue=get('cw-clue').innerHTML;
  get('whochip').click();
  h.flushTimers();
  assert.equal(h.speech.length,0);
  open(2);
  assert.equal(selector.value,'A1');
  change('C2');
  assert.equal(get('cw-progress').textContent,'0 / 5');
  get('whochip').click();
  open(1);
  assert.equal(selector.value,'C2');
  assert.equal(get('cw-progress').textContent,'2 / 5');
  assert.equal(get('cw-clue').innerHTML,clue);
  const fresh=harness(h.storage.raw);
  fresh.run("renderHome();go('scr-home')");
  fresh.document.getElementById('btncrossword').click();
  assert.equal(fresh.document.getElementById('cw-progress').textContent,'0 / 5');
});

test('the v63 badge migration uses exactly the original level keys, including completed laps', () => {
  const baseline = [
    ['A1',350,'13ae10a3fdb86ed2da2055703c24159624c05b462c2e6cfeeedba983a5aa380e'],
    ['A2',268,'bbbee100a69df22fa3520e9d7f929de43447c2a0f7a5678aa4196c2990585e0a'],
    ['はなし',101,'388b4c07e6082fe8856dd66821b7f85ec0d89db172f94e23760ba6eccf249f52'],
    ['ぶんぽう1',100,'46ff7a944eeb732117702993ab5fad753f55011202a30e2332bf5ec8b4f7ddb7']
  ];
  const p = legacyProfile();
  for (const [lv, count, digest] of baseline) {
    const keys = curriculum.WORDS.filter(w => w.lv === lv).slice(0, count).map(w => w.fr+'::'+w.ja);
    assert.equal(createHash('sha256').update(JSON.stringify(keys)).digest('hex'), digest, lv+' v63 word identities');
    for (const key of keys) p.words[key] = {c:lv === 'A2' ? 2 : 1, w:0};
  }
  const raw = JSON.stringify({profiles:[p,legacyProfile(2)], active:1});
  const h = harness(raw);
  assert.deepEqual(h.inspect('prof().badgeFloorV63'), {A1:10,A2:20,'はなし':10,'ぶんぽう1':10});
  assert.deepEqual(h.inspect('DB.profiles[1].badgeFloorV63'), {});
  assert.equal(h.inspect('lvlStats(prof(),"A1").lap'), 1);
  assert.equal(h.inspect('lvlStats(prof(),"A1").pct'), Math.floor(35000 / curriculum.WORDS.filter(w=>w.lv==='A1').length));
  assert.equal(h.inspect('badgeCount(prof())'),50);
  assert.equal(h.storage.raw,raw);
  assert.deepEqual(h.inspect('prof().words'),p.words);
  const receiver = harness();
  receiver.importText(raw);
  assert.deepEqual(receiver.alerts,[]);
  assert.equal(harness(receiver.storage.raw).inspect('badgeCount(prof())'),50);
  assert.deepEqual(receiver.inspect('newProfile("新規","🦊").badgeFloorV63'),{});
});

test('the 32 original grammar units keep their records, bookmarks and badges when 16 units are added', () => {
  const baseline = [
    ['ぶんぽう1',120,'eecaa542d320aac64705e3af371e8dfa1b3826028de2db39c6967dd2972266b5'],
    ['ぶんぽう2',100,'5c9a019a47c175f0f86fc65797e1b8fe47f05763647dcb79463c3eaa5f061ed6'],
    ['ぶんぽう3',100,'48a7ca1ecbae716f009c22dda1ad4be63b9263e852ff87a863ac41b3fb54e481']
  ];
  const p = legacyProfile();
  p.badgeFloorV63 = {};
  p.studyGuide = {schemaVersion:1,lastGrammarUnitId:'grammar-3-emphasis',readerUnitId:'grammar-2-imperfect'};
  for (const [lv, count, digest] of baseline) {
    const keys = curriculum.WORDS.filter(w => w.lv === lv).slice(0, count).map(w => w.fr+'::'+w.ja);
    assert.equal(createHash('sha256').update(JSON.stringify(keys)).digest('hex'), digest);
    for (const key of keys) p.words[key] = {c:1, w:0};
  }
  const raw = JSON.stringify({profiles:[p],active:1});
  const h = harness(raw), el = id => h.document.getElementById(id);
  assert.equal(h.storage.raw,raw);
  assert.deepEqual(h.inspect('prof().badgeFloorV96'), {'ぶんぽう1':10,'ぶんぽう2':10,'ぶんぽう3':10});
  assert.equal(h.inspect('badgeCount(prof())'),30);
  assert.equal(h.inspect('StudyGuide.course(prof(), WORDS).completed'),32);
  assert.deepEqual(h.inspect('newProfile("新規","🦊").badgeFloorV96'),{});
  h.run("renderHome();go('scr-home')");
  el('btngrammar').click();
  el('reader-levels').children.find(b => b.dataset.lv === 'new').click();
  assert.equal(el('reader-list').children.length,16);
  el('reader-list').children.at(-1).click();
  assert.equal(el('reader-list').children.length,16);
  assert.equal(el('reader-list').children.at(-1).dataset.unit,'grammar-3-future-perfect');
  assert.deepEqual(h.inspect('prof().studyGuide'),p.studyGuide);
  const receiver = harness();
  receiver.importText(raw);
  assert.deepEqual(receiver.alerts,[]);
  const restored = harness(receiver.storage.raw);
  assert.equal(restored.inspect('badgeCount(prof())'),30);
  assert.deepEqual(restored.inspect('prof().words'),p.words);
  assert.deepEqual(restored.inspect('prof().studyGuide'),p.studyGuide);
});

test('new learners use the expanded denominator and an old 100% badge is not awarded again', () => {
  const h = harness();
  const old = legacyProfile();
  const words = curriculum.WORDS.filter(w=>w.lv==='A1');
  for(const w of words.slice(0,350)) old.words[w.fr+'::'+w.ja] = {c:1,w:0};
  h.importText(JSON.stringify({profiles:[old],active:1}));
  const fresh = h.run('newProfile("新規","🦊")');
  fresh.words = structuredClone(old.words);
  h.context.freshLearner = fresh;
  assert.equal(h.inspect('badgeCount(freshLearner)'), Math.floor(3500 / words.length));
  for(const w of words.slice(350,-1)) h.run('prof().words['+JSON.stringify(w.fr+'::'+w.ja)+']={c:1,w:0}');
  h.run('setup.lv="A1"; startQuiz(false)');
  assert.equal(h.inspect('quiz.preM.A1'),10);
  h.finish();
  assert.equal(h.inspect('current'),'scr-result');
  assert.equal(h.inspect('badgeCount(prof())'),10);
  assert.equal(h.document.getElementById('rbadges').style.display,'none');
  assert.match(h.document.getElementById('rnext').textContent,/110%/);
  const saved = h.storage.raw;
  const malformed = JSON.parse(saved);
  malformed.profiles[0].badgeFloorV63.A1 = 9999;
  h.importText(JSON.stringify(malformed));
  assert.equal(h.storage.raw,saved);
  assert.equal(h.inspect('badgeCount(prof())'),10);
});

function assertSpokenWith(h, voice, text) {
  const utterance = h.utterances.at(-1);
  assert.ok(utterance, 'the real speakText function sends an utterance to speechSynthesis');
  assert.equal(utterance.text, text);
  assert.strictEqual(utterance.voice, voice, 'the selected browser voice object reaches the utterance');
  assert.equal(utterance.lang, voice.lang);
}

test('automatic speech prefers available Audrey quality and falls back to the best local Amélie', () => {
  const audrey = frenchVoice('Audrey');
  const audreyEnhanced = frenchVoice('Audrey (Enhanced)', 'fr-FR', { default: true });
  const audreyPremium = frenchVoice('Audrey (Premium)');
  const compact = frenchVoice('Amélie', 'fr-CA', { voiceURI: 'com.apple.voice.compact.fr-CA.Amelie' });
  const enhanced = frenchVoice('Amélie', 'fr-CA', { voiceURI: 'com.apple.voice.enhanced.fr-CA.Amelie' });
  const premium = frenchVoice('Amélie', 'fr-CA', { voiceURI: 'com.apple.voice.premium.fr-CA.Amelie' });
  const alternatives = [frenchVoice('Jacques'), frenchVoice('Thomas')];
  for (const [voices, expected] of [
    [[audrey, audreyEnhanced, premium, ...alternatives, audreyPremium], audreyPremium],
    [[premium, ...alternatives, audreyEnhanced, audrey], audreyEnhanced],
    [[premium, ...alternatives, audrey], audrey],
    [[...alternatives, compact], compact],
    [[compact, ...alternatives, enhanced], enhanced],
    [[enhanced, premium, ...alternatives, compact], premium]
  ]) {
    const h = harness(undefined, { voices });
    assert.equal(h.inspect('DB.settings.voiceGender'), 'f');
    assert.strictEqual(h.run('FRVOICE'), expected);
    h.run("speakText('bonjour')");
    assertSpokenWith(h, expected, 'bonjour');
    assert.equal(h.inspect('DB.settings.voiceName'), null, 'automatic selection does not become a saved manual override');
    assert.equal(h.storage.writes, 0);
  }
});

test('automatic fallback favors an available female voice and excludes non-French language tags', () => {
  const invalid = [frenchVoice('Amélie English', 'en-US'), frenchVoice('Audrey Premium', 'frank'), frenchVoice('Amélie Missing', '')];
  const french = [frenchVoice('Audrey', 'fr_CA'), frenchVoice('Julie', 'fr'), frenchVoice('Marie', 'fr-FR')];
  const male = [frenchVoice('Jacques Premium'), frenchVoice('Thomas Enhanced')];
  for (const expected of french) {
    const h = harness(undefined, { voices: [...invalid, ...male, expected] });
    assert.strictEqual(h.run('FRVOICE'), expected);
    assert.deepEqual(new Set(h.document.getElementById('voicesel').children.map(option => option.value)), new Set(['', ...male.map(voice => voice.name), expected.name]));
    h.run("speakText('merci')");
    assertSpokenWith(h, expected, 'merci');
  }
});

test('manual male and novelty French voices remain selectable, persist, and are actually spoken', () => {
  const preferred = frenchVoice('Amélie', 'fr-CA');
  for (const manual of [frenchVoice('Jacques'), frenchVoice('Eloquence', 'fr_CA')]) {
    const voices = [manual, preferred];
    const h = harness(undefined, { voices });
    const selector = h.document.getElementById('voicesel');
    assert.ok(selector.children.some(option => option.value === manual.name));
    selector.value = manual.name;
    for (const listener of selector.listeners.change) listener({ target: selector });
    assert.strictEqual(h.run('FRVOICE'), manual);
    assert.equal(JSON.parse(h.storage.raw).settings.voiceName, manual.name);
    assertSpokenWith(h, manual, 'bonjour, merci');
    const fresh = harness(h.storage.raw, { voices });
    assert.strictEqual(fresh.run('FRVOICE'), manual);
    assert.equal(fresh.document.getElementById('voicesel').value, manual.name);
    fresh.run("speakText('au revoir')");
    assertSpokenWith(fresh, manual, 'au revoir');
    assert.equal(fresh.storage.writes, 0);
  }
});

test('late voiceschanged selects available Audrey Premium and speaks a waiting request only once', () => {
  const h = harness(undefined, { voices: [] });
  h.run("speakText('bonjour en retard')");
  assert.equal(h.run('FRVOICE'), null);
  assert.equal(h.utterances.length, 0);
  const preferred = frenchVoice('Audrey Premium');
  const voices = [frenchVoice('Amélie', 'fr-CA'), frenchVoice('Thomas'), preferred];
  h.setVoices(voices);
  assert.strictEqual(h.run('FRVOICE'), preferred);
  assertSpokenWith(h, preferred, 'bonjour en retard');
  assert.equal(h.run('pendingSpeak'), null);
  h.setVoices(voices); h.flushTimers();
  assert.equal(h.utterances.length, 1, 'subsequent voice notifications and startup retries do not repeat speech');
  assert.equal(h.storage.writes, 0);
});

test('a temporarily missing manual voice survives saving and is restored when its voice list arrives', () => {
  const manual = frenchVoice('Jacques');
  const fallback = frenchVoice('Amélie', 'fr-CA');
  const initial = JSON.stringify({ profiles: [legacyProfile()], active: 1, settings: { voiceName: manual.name } });
  const h = harness(initial, { voices: [fallback] });
  assert.strictEqual(h.run('FRVOICE'), fallback);
  assert.equal(h.inspect('DB.settings.voiceName'), manual.name);
  h.run("speakText('bonjour'); save()");
  assertSpokenWith(h, fallback, 'bonjour');
  assert.equal(JSON.parse(h.storage.raw).settings.voiceName, manual.name);
  const fresh = harness(h.storage.raw, { voices: [fallback] });
  const saved = fresh.storage.raw;
  fresh.setVoices([fallback, manual]);
  assert.strictEqual(fresh.run('FRVOICE'), manual);
  assert.equal(fresh.document.getElementById('voicesel').value, manual.name);
  fresh.run("speakText('me revoilà')");
  assertSpokenWith(fresh, manual, 'me revoilà');
  assert.equal(fresh.storage.raw, saved);
  assert.equal(fresh.storage.writes, 0, 'restoring a temporarily unavailable voice does not rewrite learning records');
});

test('an existing male automatic preference is retained over the female automatic default', () => {
  const initial = JSON.stringify({ profiles: [legacyProfile()], active: 1, settings: { voiceGender: 'm' } });
  for (const male of [frenchVoice('Jacques'), frenchVoice('Thomas')]) {
    const h = harness(initial, { voices: [frenchVoice('Audrey Premium'), frenchVoice('Amélie', 'fr-CA'), male] });
    assert.strictEqual(h.run('FRVOICE'), male);
    assert.equal(h.inspect('DB.settings.voiceGender'), 'm');
    h.run("speakText('bonsoir'); save()");
    assertSpokenWith(h, male, 'bonsoir');
    assert.equal(JSON.parse(h.storage.raw).settings.voiceGender, 'm');
    assert.equal(JSON.parse(h.storage.raw).settings.voiceName, null);
  }
});

const regularCorrectNotes = [[784, 0, .18, 'sine', .25], [1175, .13, .35, 'sine', .25]];
const incorrectNotes = [[140, 0, .22, 'square', .12], [110, .24, .32, 'square', .12]];
function soundNotes(nodes) {
  const rounded = number => Number(number.toFixed(6));
  return nodes.map(node => [node.frequency.value, rounded(node.starts[0] - node.context.currentTime),
    rounded(node.stops[0] - node.starts[0]), node.type, node.output.gain.starts[0].value]);
}
function answerSound(h, correct = true) {
  const before = h.audio.oscillators.length;
  h.answer(correct);
  return h.audio.oscillators.slice(before);
}
function beginSoundRound(h) {
  h.run("prof().adventure.introCompleted=true; setup.dir='jf'; startQuiz(false)");
}
function assertShortCelebration(nodes) {
  assert.ok(nodes.length > 2, 'a milestone plays a short melody rather than the ordinary two notes');
  const notes = soundNotes(nodes);
  assert.ok(notes.every(([frequency, start, duration, , volume]) => frequency > 0 && start >= 0 && duration > 0 && start + duration <= .58 && volume > 0 && volume <= .30));
  assert.ok(Math.max(...notes.map(note => note[4])) >= .18, 'the milestone keeps a clearly audible main note');
}

test('real correct answers play the old two notes except distinct short celebrations at three, six and nine', () => {
  const h = harness(); beginSoundRound(h);
  let stars, balloons;
  for (let count = 1; count <= 10; count++) {
    const nodes = answerSound(h), notes = soundNotes(nodes);
    if ([3, 6, 9].includes(count)) {
      assertShortCelebration(nodes);
      if (count === 3) stars = notes;
      if (count === 6) {
        balloons = notes; assert.notDeepEqual(balloons, stars);
        assert.ok(Math.max(...notes.map(note => note[4])) >= .28, 'the balloon fanfare keeps its strengthened main melody');
      }
      if (count === 9) assert.deepEqual(notes, stars);
    } else assert.deepEqual(notes, regularCorrectNotes);
    assert.equal(h.run('activeCorrectTones.size'), nodes.length);
    assert.ok(h.pendingTimerDelays().includes(650), 'answer pronunciation remains scheduled at 650 ms');
    assert.equal(h.document.getElementById('nextwrap').style.display, 'block', 'sound never blocks the next question');
    for (const node of nodes) node.onended();
    assert.equal(h.run('activeCorrectTones.size'), 0, 'naturally ended tones release their tracked nodes');
    assert.ok(nodes.every(node => node.disconnected && node.output.disconnected));
    if (count < 10) h.run('nextQ()');
  }
  assert.equal(h.inspect('quiz.correct'), 10);
  assert.equal(h.inspect('prof().adventure.earnedUnits'), 10);
});

test('incorrect answer sounds keep their original notes and do not reset the next correct celebration', () => {
  const h = harness(); beginSoundRound(h);
  const answers = [true, false, true, true, false, true];
  let correct = 0;
  answers.forEach((ok, index) => {
    if (!ok) {
      const nodes = answerSound(h, false);
      assert.deepEqual(soundNotes(nodes), incorrectNotes);
      assert.equal(h.run('activeCorrectTones.size'), 0, 'wrong-answer tones are not tracked as a correct effect');
      assert.equal(h.inspect('quiz.correct'), correct, 'an unsuccessful retry does not advance the celebration count');
      h.run('stopCorrectSound()');
      assert.ok(nodes.every(node => node.stops.length === 1 && !node.disconnected), 'correct-sound cleanup leaves the existing wrong-answer sound alone');
    }
    const nodes = answerSound(h);
    correct++;
    if (correct === 3 || correct === 6) assertShortCelebration(nodes);
    else assert.deepEqual(soundNotes(nodes), regularCorrectNotes);
    if (index < answers.length - 1) h.run('nextQ()');
  });
  assert.equal(h.inspect('quiz.correct'), 6);
  assert.equal(h.inspect('prof().stock.length'), 2);
});

test('sound off suppresses correct, incorrect, milestone and result tones without muting French speech', () => {
  const h = harness(); h.run('DB.settings.sound=false'); beginSoundRound(h);
  h.finish(index => index !== 2 && index !== 5);
  assert.equal(h.audio.oscillators.length, 0);
  assert.equal(h.audio.contexts.length, 0);
  assert.equal(h.run('activeCorrectTones.size'), 0);
  assert.equal(h.inspect('quiz.correct'), 10);
  assert.equal(h.inspect('prof().daily[todayKey()].c'), 8, 'only first-choice answers count as learned correctly');
  h.run("speakText('merci')");
  assert.equal(h.utterances.at(-1).text, 'merci');
});

test('calm and reduced motion retain only the ordinary correct notes at every milestone', () => {
  for (const mode of ['calm', 'reduced']) {
    const h = harness();
    if (mode === 'calm') h.run("Adventure.ensure(prof()).effectsMode='calm'");
    else h.context.matchMedia = () => ({ matches: true });
    beginSoundRound(h);
    for (let count = 1; count <= 9; count++) {
      assert.deepEqual(soundNotes(answerSound(h)), regularCorrectNotes, mode + ' at correct ' + count);
      if (count < 9) h.run('nextQ()');
    }
    assert.equal(h.inspect('quiz.correct'), 9);
    assert.equal(h.inspect('prof().adventure.earnedUnits'), 9);
  }
});

test('next question, manual pronunciation and navigation stop correct tones without replaying repeated answers', () => {
  for (const action of ['nextQ()', 'speak(quiz.qs[quiz.i].w)', "go('scr-home')"]) {
    const h = harness(); beginSoundRound(h);
    h.answer(); h.run('nextQ()'); h.answer(); h.run('nextQ()');
    const nodes = answerSound(h);
    assertShortCelebration(nodes);
    const total = h.audio.oscillators.length, saved = h.storage.raw;
    h.answer(); h.answer(false);
    assert.equal(h.audio.oscillators.length, total, 'a second tap cannot play another cue');
    assert.equal(h.storage.raw, saved);
    h.run(action);
    assert.equal(h.run('activeCorrectTones.size'), 0, action);
    assert.ok(nodes.every(node => node.stops.length === 2 && node.stops.at(-1) === undefined && node.disconnected && node.output.disconnected));
    h.flushTimers();
    assert.equal(h.audio.oscillators.length, total, 'cleared callbacks never restart a sound');
    assert.equal(h.storage.raw, saved);
  }
});

test('suspended audio resumes safely and cannot replay a stopped cue after resolve or rejection', async () => {
  for (const outcome of ['resolve', 'reject']) {
    const h = harness(undefined, { audioState: 'suspended' }); beginSoundRound(h);
    const nodes = answerSound(h);
    assert.deepEqual(soundNotes(nodes), regularCorrectNotes);
    assert.equal(h.audio.contexts[0].resumeCalls, 1);
    assert.equal(h.audio.resumeRequests.length, 1);
    const saved = h.storage.raw;
    h.run('nextQ()');
    assert.equal(h.run('activeCorrectTones.size'), 0);
    h.audio.resumeRequests[0][outcome](new Error('simulated autoplay rejection'));
    await Promise.resolve(); await Promise.resolve();
    assert.equal(h.audio.oscillators.length, 2, 'finishing resume does not create late notes');
    assert.ok(nodes.every(node => node.disconnected && node.stops.at(-1) === undefined));
    assert.equal(h.inspect('quiz.i'), 1);
    assert.equal(h.inspect('quiz.correct'), 1);
    assert.equal(h.storage.raw, saved);
  }
});

test('a synchronous failure starting the second correct tone stops every created node and leaves learning usable', () => {
  const h = harness(undefined, { audioStartThrowAt: 2 }); beginSoundRound(h);
  assert.doesNotThrow(() => h.answer());
  const nodes = h.audio.oscillators;
  assert.equal(nodes.length, 2);
  assert.equal(nodes[0].starts.length, 1, 'the first tone began before the second failed');
  assert.equal(nodes[1].starts.length, 0);
  assert.equal(h.run('activeCorrectTones.size'), 0);
  assert.ok(nodes.every(node => node.stops.length > 0 && node.stops.at(-1) === undefined && node.disconnected && node.output.disconnected));
  assert.equal(h.document.getElementById('nextwrap').style.display, 'block');
  assert.equal(JSON.parse(h.storage.raw).profiles[0].adventure.earnedUnits, 1);
  h.answer();
  assert.equal(nodes.length, 2, 'retrying the already answered question cannot restart the failed cue');
  h.run('nextQ()');
  assert.deepEqual(soundNotes(answerSound(h)), regularCorrectNotes, 'a later answer can play normally after cleanup');
  assert.equal(h.inspect('quiz.correct'), 2);
  assert.equal(JSON.parse(h.storage.raw).profiles[0].adventure.earnedUnits, 2);
});

test('treasure on either sound milestone keeps the ordinary correct sound and its saved reward', () => {
  for (const finalAnswer of [3, 6]) {
    const h = harness(); readyForTreasure(h);
    h.run('Adventure.startFinale(prof())');
    for (let i = 0; i < 10 - finalAnswer; i++) h.run(`Adventure.addCorrect(prof(), 'sound-treasure-${i}')`);
    beginSoundRound(h);
    let nodes;
    for (let count = 1; count <= finalAnswer; count++) {
      nodes = answerSound(h);
      if (count < finalAnswer) h.run('nextQ()');
    }
    assert.equal(h.inspect('quiz.finaleCompleted'), true);
    assert.deepEqual(soundNotes(nodes), regularCorrectNotes);
    assert.equal(h.inspect('prof().adventure.finale.correctCount'), 10);
    const total = h.audio.oscillators.length, saved = h.storage.raw;
    h.answer();
    assert.equal(h.audio.oscillators.length, total);
    assert.equal(h.storage.raw, saved);
  }
});

test("actual quiz starts with three questions, saves intro completion before results, then starts ten", () => {
  const h = harness();
  h.run("Adventure.selectPath(prof(), 'trocadero--seine'); startQuiz(false)");
  assert.equal(h.inspect("quiz.qs.length"), 3);
  h.answer(); h.run("nextQ()"); h.answer(); h.run("nextQ()"); h.answer();
  const persisted = JSON.parse(h.storage.raw).profiles[0];
  assert.equal(persisted.adventure.introCompleted, true);
  assert.equal(persisted.adventure.currentNodeId, "seine");
  assert.equal(persisted.adventure.earnedUnits, 3);
  assert.equal(h.inspect("current"), "scr-quiz", "the last explanation remains visible");
  h.run("nextQ(); startQuiz(false)");
  assert.equal(h.inspect("quiz.qs.length"), 10);
  assert.equal(h.inspect("quiz.intro"), false);
});

test("answer, next and result repetition do not duplicate learning or travel", () => {
  const h = harness();
  h.run("startQuiz(false)");
  h.answer();
  const once = h.storage.raw;
  h.answer(); h.answer(false);
  assert.equal(h.storage.raw, once);
  h.run("nextQ(); nextQ()");
  assert.equal(h.inspect("quiz.i"), 1, "unanswered next question is not skipped");
  h.answer(); h.run("nextQ()"); h.answer(); h.run("nextQ()");
  const finished = h.storage.raw;
  h.run("showResult(); showResult(); nextQ(); answer(0)");
  assert.equal(h.storage.raw, finished);
  assert.equal(h.inspect("prof().adventure.earnedUnits"), 3);
  assert.equal(h.inspect("totalAnswered(prof())"), 3);
  assert.equal(h.inspect("quiz.results.length"), 3);
});

test('outside-page clicks advance only a solved question after 600 ms and cannot skip the next question or results', () => {
  const h = harness(); h.run("setup.dir='jf'; startQuiz(false)");
  assert.ok((h.document.listeners.click || []).length > 0, 'the actual page listener covers gutters outside the quiz element');
  h.document.body.click(); h.advanceTime(1000); h.document.body.click();
  assert.equal(h.inspect('quiz.i'), 0);
  h.answer(false); h.advanceTime(1000); h.document.body.click();
  assert.equal(h.inspect('quiz.i'), 0, 'a revealed distractor never counts as a solved question');
  h.answer();
  const saved = h.storage.raw;
  h.document.body.click(); h.advanceTime(599); h.document.body.click();
  assert.equal(h.inspect('quiz.i'), 0, 'the original 600 ms accidental-tap guard still applies');
  h.advanceTime(1); h.document.body.click();
  assert.equal(h.inspect('quiz.i'), 1, 'the body gutter is outside the quiz but advances the solved question');
  h.document.body.click(); h.advanceTime(1000); h.document.body.click();
  assert.equal(h.inspect('quiz.i'), 1, 'repeated background clicks cannot skip a fresh question');
  assert.equal(h.storage.raw, saved, 'navigation itself awards no learning, XP or travel');
  h.answer(); h.advanceTime(600); h.document.body.click();
  assert.equal(h.inspect('quiz.i'), 2);
  h.answer(); h.advanceTime(600); h.document.body.click();
  assert.equal(h.inspect('current'), 'scr-result');
  const result = h.state(), completed = h.storage.raw;
  h.advanceTime(1000); h.document.body.click(); h.document.body.click();
  assert.deepEqual(h.state(), result, 'the same page handler does nothing on the result screen');
  assert.equal(h.storage.raw, completed);
  assert.equal(h.inspect('prof().xp'), 5);
  assert.equal(h.inspect('prof().adventure.earnedUnits'), 3);
  for (const screen of ['scr-home', 'scr-setup', 'scr-profile']) {
    h.run('go(' + JSON.stringify(screen) + ')');
    const before = h.state(); h.document.body.click();
    assert.deepEqual(h.state(), before, screen + ' background must not navigate');
  }
});

test('background navigation excludes controls and their children, explanations, selected text and cancelled clicks', () => {
  const h = harness(); h.run("setup.dir='jf'; startQuiz(false)"); h.answer(); h.advanceTime(600);
  const before = h.state(), saved = h.storage.raw;
  const excluded = [
    ['button'], ['select'], ['input'], ['textarea'], ['label'], ['a'], ['summary'],
    ['div', 'role', 'button'], ['div', 'role', 'dialog'], ['div', 'contenteditable', 'true'],
    ['div', 'data-no-next', ''], ['div', 'id', 'nextwrap'], ['div', 'id', 'topbar'], ['div', 'id', 'save-warning'],
    ['div', 'class', 'expl'], ['div', 'class', 'ospeak'], ['div', 'class', 'speakbtn'], ['div', 'class', 'gnote']
  ];
  for (const [tag, attribute, value] of excluded) {
    const parent = h.document.createElement(tag), child = h.document.createElement('span');
    if (attribute) parent.setAttribute(attribute, value);
    parent.appendChild(child); h.document.body.appendChild(parent);
    child.click();
    assert.deepEqual(h.state(), before, tag + ' ' + (attribute || '') + '=' + (value || '') + ' excludes its descendants');
  }
  h.selectText('bonjour'); h.document.body.click();
  assert.deepEqual(h.state(), before, 'selecting a word to read or copy must not advance');
  h.selectText('');
  for (const event of [{ defaultPrevented: true }, { button: 1 }, { button: 2 }]) h.document.dispatchClick(h.document.body, event);
  assert.deepEqual(h.state(), before, 'cancelled and non-primary clicks do not navigate');
  assert.equal(h.storage.raw, saved);
  h.document.body.click();
  assert.equal(h.inspect('quiz.i'), 1, 'ordinary unselected background clicks still work after excluded interactions');
});

test("incorrect answers add stock without travel; one-question review clears it and preserves intro status", () => {
  const h = harness();
  h.run("startQuiz(false)");
  const key = h.inspect("wkey(quiz.qs[0].w)");
  h.answer(false);
  assert.deepEqual(h.inspect("prof().stock"), [key]);
  assert.equal(h.inspect("prof().adventure.earnedUnits"), 0);
  h.run("go('scr-home'); startQuiz(true)");
  assert.equal(h.inspect("quiz.qs.length"), 1);
  assert.equal(h.inspect("quiz.intro"), false);
  h.answer();
  assert.deepEqual(h.inspect("prof().stock"), []);
  assert.equal(h.inspect("prof().adventure.earnedUnits"), 1);
  assert.equal(h.inspect("prof().adventure.introCompleted"), false);
  assert.deepEqual(h.state().db.profiles[0].words[key], { c: 1, w: 1 });
  h.run("nextQ(); startQuiz(false)");
  assert.equal(h.inspect("quiz.qs.length"), 3);
});

test('wrong choices stay on the question, reject duplicate taps and record only the first attempt', () => {
  const h = harness(); h.run("setup.dir='jf'; startQuiz(false)");
  const key = h.inspect('wkey(quiz.qs[0].w)'), answerIndex = h.inspect('quiz.qs[0].ansIdx');
  const buttons = h.document.querySelectorAll('#opts .opt');
  const wrongIndices = buttons.map((_, index) => index).filter(index => index !== answerIndex);
  const originalQuestion = h.document.getElementById('qarea').innerHTML;
  const meanings = buttons.map(button => button.querySelector('.reveal'));
  const mobileMeanings = h.document.getElementById('choice-meanings');
  assert.equal(mobileMeanings.children.length, 0);
  assert.equal(h.document.getElementById('retry-feedback').hidden, true);
  assert.ok(h.document.getElementById('retry-feedback').innerHTML, 'the concealed retry instruction reserves its own space');
  for (const [index, button] of buttons.entries()) {
    assert.equal(button.querySelectorAll('.reveal').length, 1);
    assert.equal(meanings[index].hidden, true);
    assert.equal(meanings[index].getAttribute('aria-hidden'), 'true');
    const speaker = button.parentNode.querySelector('.ospeak');
    assert.equal(speaker.hidden, false, 'Japanese-to-French choices can be heard before answering');
    assert.notEqual(speaker.disabled, true);
  }
  for (let attempt = 0; attempt < wrongIndices.length; attempt++) {
    const chosen = wrongIndices[attempt];
    const spokenBefore = h.speech.length;
    h.run('answer(' + chosen + ')');
    assert.equal(h.inspect('quiz.answered'), false);
    assert.equal(h.inspect('quiz.results.length'), 0);
    assert.equal(h.inspect('quiz.correct'), 0);
    assert.equal(h.inspect('prof().adventure.earnedUnits'), 0);
    assert.equal(h.document.getElementById('nextwrap').style.display, 'none');
    assert.equal(buttons[chosen].disabled, true);
    assert.equal(mobileMeanings.children.length, attempt + 1);
    assert.ok(mobileMeanings.children[0].innerHTML.includes(h.run('esc(quiz.qs[0].opts[' + chosen + '].ja)')));
    assert.ok(buttons[chosen].classList.contains('tried'));
    assert.equal(buttons.filter(button => button.disabled).length, attempt + 1);
    assert.equal(h.document.getElementById('retry-feedback').hidden, false);
    assert.match(h.document.getElementById('retry-feedback').innerHTML, new RegExp('あと' + (buttons.length - attempt - 1) + 'つ'));
    assert.notEqual(buttons[answerIndex].disabled, true, 'the correct choice stays available');
    assert.ok(buttons.every(button => !button.classList.contains('good')));
    for (const [index, button] of buttons.entries()) {
      const revealed = wrongIndices.slice(0, attempt + 1).includes(index);
      assert.equal(button.querySelectorAll('.reveal').length, 1);
      assert.equal(button.querySelector('.reveal'), meanings[index], 'answering reuses the reserved translation');
      assert.equal(meanings[index].hidden, !revealed, 'only choices already tried reveal their meaning');
      assert.equal(meanings[index].getAttribute('aria-hidden'), revealed ? null : 'true');
      if (revealed) assert.ok(meanings[index].innerHTML.includes(h.run('esc(quiz.qs[0].opts[' + index + '].ja)')));
      assert.equal(button.parentNode.querySelectorAll('.ospeak').length, 1, 'Japanese-to-French pronunciation remains a single independent control');
      assert.equal(button.getAttribute('aria-describedby'), null, 'an earlier wrong choice does not point at another choice’s retry translation');
    }
    assert.equal(h.document.getElementById('qarea').innerHTML, originalQuestion);
    assert.equal(h.document.getElementById('expl').style.display, 'none');
    assert.deepEqual(h.inspect('prof().words[' + JSON.stringify(key) + ']'), { c: 0, w: 1 });
    assert.deepEqual(h.inspect('prof().daily[todayKey()]'), { q: 1, c: 0 });
    assert.deepEqual(h.inspect('prof().stock'), [key]);
    const afterWrong = h.state(), saved = h.storage.raw, writes = h.storage.writes, tones = h.audio.oscillators.length;
    h.run('answer(' + chosen + '); answer(-1); answer(99); answer(1.5); nextQ(); showResult()');
    h.document.getElementById('btnnext').click();
    for (const listener of h.document.listeners.keydown || []) listener({ key: 'Enter', repeat: false, target: h.document.body, preventDefault() {} });
    h.document.getElementById('scr-quiz').click();
    assert.deepEqual(h.state(), afterWrong, 'disabled, invalid and next-question input cannot bypass a pending retry');
    assert.equal(h.storage.raw, saved);
    assert.equal(h.storage.writes, writes);
    assert.equal(h.audio.oscillators.length, tones, 'duplicate wrong taps do not repeat the error sound');
    assert.equal(h.speech.length, spokenBefore, 'the error chime precedes pronunciation');
    h.flushTimers();
    assert.deepEqual(h.speech.slice(spokenBefore), [h.run('frDisplay(quiz.qs[0].opts[' + chosen + '])')], 'only the selected French is spoken, once');
  }
  h.answer();
  assert.equal(h.document.getElementById('retry-feedback').hidden, true);
  assert.equal(h.inspect('quiz.answered'), true);
  assert.equal(h.inspect('quiz.correct'), 1);
  assert.equal(h.inspect('quiz.results.length'), 1);
  assert.equal(h.inspect('quiz.results[0].ok'), true);
  assert.equal(h.inspect('quiz.results[0].retried'), true);
  assert.equal(h.inspect('prof().adventure.earnedUnits'), 1);
  assert.deepEqual(h.inspect('prof().words[' + JSON.stringify(key) + ']'), { c: 0, w: 1 });
  assert.deepEqual(h.inspect('prof().daily[todayKey()]'), { q: 1, c: 0 });
  assert.deepEqual(h.inspect('prof().stock'), [key]);
  for (const [index, button] of buttons.entries()) {
    assert.equal(button.querySelectorAll('.reveal').length, 1, 'completion reuses the earlier meaning instead of duplicating it');
    assert.equal(button.querySelector('.reveal'), meanings[index]);
    assert.equal(meanings[index].hidden, false);
    assert.equal(meanings[index].getAttribute('aria-hidden'), null);
    assert.equal(button.parentNode.querySelectorAll('.ospeak').length, 1);
    assert.equal(button.getAttribute('aria-describedby'), null, 'solved choices do not retain a stale retry instruction');
  }
  const saved = h.storage.raw, toneCount = h.audio.oscillators.length;
  h.answer(); h.answer(false);
  assert.equal(h.storage.raw, saved);
  assert.equal(h.audio.oscillators.length, toneCount);
  h.run('nextQ()');
  assert.equal(h.inspect('quiz.i'), 1);
  assert.deepEqual(h.inspect('quiz.qs[1].rejectedIndices'), []);
  assert.equal(mobileMeanings.children.length, 0);
  assert.equal(h.inspect('quiz.qs[1].firstAttempt'), null);
  for (const button of h.document.querySelectorAll('#opts .opt')) {
    assert.equal(button.querySelectorAll('.reveal').length, 1);
    assert.equal(button.querySelector('.reveal').hidden, true, 'a new question starts with concealed meanings');
    assert.equal(button.querySelector('.reveal').getAttribute('aria-hidden'), 'true');
    assert.ok(!meanings.includes(button.querySelector('.reveal')));
  }
  assert.equal(h.document.getElementById('retry-feedback').hidden, true);
});

test('French-to-Japanese wrong choices reveal only their own French with one usable audio control, then complete without duplicates', () => {
  for (const kana of [true, false]) {
    const h = harness(); h.run("DB.settings.kana=" + kana + "; setup.dir='fj'; startQuiz(false)");
    const buttons = h.document.querySelectorAll('#opts .opt');
    const answerIndex = h.inspect('quiz.qs[0].ansIdx');
    const wrongIndices = buttons.map((_, i) => i).filter(i => i !== answerIndex);
    const originalQuestion = h.document.getElementById('qarea').innerHTML;
    const initialSpeech = h.utterances.length;
    const meanings = buttons.map(button => button.querySelector('.reveal'));
    const speakers = buttons.map(button => button.parentNode.querySelector('.ospeak'));
    for (const [index, button] of buttons.entries()) {
      assert.equal(button.querySelectorAll('.reveal').length, 1);
      assert.equal(meanings[index].hidden, true);
      assert.equal(meanings[index].getAttribute('aria-hidden'), 'true');
      assert.equal(button.parentNode.querySelectorAll('.ospeak').length, 1);
      assert.equal(speakers[index].hidden, true);
      assert.equal(speakers[index].disabled, true);
      assert.equal(speakers[index].getAttribute('aria-hidden'), 'true');
      speakers[index].click();
    }
    assert.equal(h.utterances.length, initialSpeech, 'reserved pronunciation controls cannot reveal French before answering');
    for (let attempt = 0; attempt < 2; attempt++) {
      const index = wrongIndices[attempt];
      const spokenBefore = h.speech.length;
      h.run('answer(' + index + ')');
      h.flushTimers();
      for (let i = 0; i < buttons.length; i++) {
        const revealed = wrongIndices.slice(0, attempt + 1).includes(i);
        assert.equal(buttons[i].querySelectorAll('.reveal').length, 1);
        assert.equal(buttons[i].querySelector('.reveal'), meanings[i]);
        assert.equal(meanings[i].hidden, !revealed);
        assert.equal(meanings[i].getAttribute('aria-hidden'), revealed ? null : 'true');
        assert.equal(buttons[i].parentNode.querySelectorAll('.ospeak').length, 1);
        assert.equal(buttons[i].parentNode.querySelector('.ospeak'), speakers[i]);
        assert.equal(speakers[i].hidden, !revealed);
        assert.equal(speakers[i].disabled, !revealed);
        assert.equal(speakers[i].getAttribute('aria-hidden'), revealed ? null : 'true');
      }
      const chosen = buttons[index];
      const displayed = h.run('esc(frDisplay(quiz.qs[0].opts[' + index + ']))');
      const pronunciation = h.inspect('frDisplay(quiz.qs[0].opts[' + index + '])');
      assert.deepEqual(h.speech.slice(spokenBefore), [pronunciation], 'the French meaning of the chosen Japanese option is spoken automatically');
      const reading = h.run('esc(quiz.qs[0].opts[' + index + '].kana)');
      assert.ok(meanings[index].innerHTML.replaceAll('\u202f', ' ').includes(displayed));
      if (kana) assert.ok(meanings[index].innerHTML.includes('<br>' + reading));
      else assert.ok(!meanings[index].innerHTML.includes('<br>'), 'kana-off does not reveal a hidden reading');
      assert.equal(chosen.disabled, true);
      const state = h.state(), html = meanings[index].innerHTML;
      h.advanceTime(1000);
      chosen.click(); h.run('answer(' + index + ')');
      const speaker = chosen.parentNode.querySelectorAll('.ospeak')[0];
      assert.equal(speaker.disabled, false);
      speaker.click();
      assert.deepEqual(h.speech.slice(spokenBefore), [pronunciation, pronunciation], 'the learner can play the same word again');
      assert.deepEqual(h.state(), state, 'pronunciation does not score or advance the unresolved question');
      assert.equal(meanings[index].innerHTML, html);
    }
    assert.equal(h.document.getElementById('qarea').innerHTML, originalQuestion);
    assert.equal(h.document.getElementById('expl').style.display, 'none');
    assert.equal(h.inspect('quiz.results.length'), 0);
    h.answer();
    for (const [index, button] of buttons.entries()) {
      assert.equal(button.querySelectorAll('.reveal').length, 1);
      assert.equal(button.querySelector('.reveal'), meanings[index]);
      assert.equal(meanings[index].hidden, false);
      assert.equal(meanings[index].getAttribute('aria-hidden'), null);
      assert.equal(button.parentNode.querySelectorAll('.ospeak').length, 1, 'completion reuses the reserved audio control');
      assert.equal(button.parentNode.querySelector('.ospeak'), speakers[index]);
      assert.equal(speakers[index].hidden, false);
      assert.equal(speakers[index].disabled, false);
      assert.equal(speakers[index].getAttribute('aria-hidden'), null);
    }
    const saved = h.storage.raw, state = h.state();
    h.advanceTime(600);
    buttons[wrongIndices[0]].parentNode.querySelectorAll('.ospeak')[0].click();
    assert.deepEqual(h.state(), state, 'audio remains excluded from background navigation after completion');
    assert.equal(h.storage.raw, saved);
    h.document.body.click(); assert.equal(h.inspect('quiz.i'), 1);
    for (const button of h.document.querySelectorAll('#opts .opt')) {
      const meaning = button.querySelector('.reveal'), speaker = button.parentNode.querySelector('.ospeak');
      assert.equal(button.querySelectorAll('.reveal').length, 1);
      assert.equal(meaning.hidden, true);
      assert.equal(meaning.getAttribute('aria-hidden'), 'true');
      assert.equal(button.parentNode.querySelectorAll('.ospeak').length, 1);
      assert.equal(speaker.hidden, true);
      assert.equal(speaker.disabled, true);
      assert.equal(speaker.getAttribute('aria-hidden'), 'true');
      assert.ok(!meanings.includes(meaning));
      assert.ok(!speakers.includes(speaker));
    }
  }
});

test('an incorrect conversation choice speaks the selected French immediately when effect sounds are off', () => {
  const audrey = frenchVoice('Audrey Premium');
  for (const direction of ['jf', 'fj']) {
    const h = harness(undefined, { voices: [audrey] });
    h.run("DB.settings.sound=false; setup.lv='はなし'; setup.dir='" + direction + "'; startQuiz(false)");
    const buttons = h.document.querySelectorAll('#opts .opt');
    const index = (h.run('quiz.qs[0].ansIdx') + 1) % buttons.length;
    const french = h.run('quiz.qs[0].opts[' + index + '].fr');
    const spokenBefore = h.speech.length;
    buttons[index].click();
    assertSpokenWith(h, audrey, french);
    h.flushTimers();
    assert.deepEqual(h.speech.slice(spokenBefore), [french]);
    assert.equal(h.audio.oscillators.length, 0);
  }
});

test('a new choice, manual pronunciation or leaving the quiz cancels pending incorrect-choice speech', () => {
  for (const action of ['retry', 'solve', 'listen', 'leave']) {
    const h = harness();
    h.run("setup.dir='jf'; startQuiz(false)");
    const buttons = h.document.querySelectorAll('#opts .opt');
    const correct = h.run('quiz.qs[0].ansIdx');
    const rejected = buttons.map((_, index) => index).filter(index => index !== correct);
    buttons[rejected[0]].click();
    assert.deepEqual(h.speech, [], 'the wrong-answer sound has just begun');
    let expected = [];
    if (action === 'leave') {
      h.run("go('scr-home')");
    } else {
      const next = action === 'solve' ? correct : rejected[1];
      expected = [h.run('frDisplay(quiz.qs[0].opts[' + next + '])')];
      if (action === 'listen') buttons[next].parentNode.querySelector('.ospeak').click();
      else buttons[next].click();
    }
    h.flushTimers();
    assert.deepEqual(h.speech, expected, action + ' must supersede the first rejected choice');
  }
});

test('grammar retries speak only the chosen fragment and keep the completed sentence until the answer is correct', () => {
  const h = harness();
  h.run("setup={dir:'jf',lv:'ぶんぽう3',unitId:'grammar-3-subjunctive'}; startQuiz(false)");
  const originalQuestion = h.document.getElementById('qarea').innerHTML;
  const expectedSpeech = h.inspect('frDisplay(quiz.qs[0].w)');
  const rejected = h.run('(quiz.qs[0].ansIdx + 1) % quiz.qs[0].opts.length');
  const fragment = h.run('quiz.qs[0].opts[' + rejected + '].fr');
  h.document.querySelectorAll('#opts .opt')[rejected].click();
  h.flushTimers();
  assert.equal(h.document.getElementById('qarea').innerHTML, originalQuestion);
  assert.doesNotMatch(h.document.getElementById('qarea').innerHTML, /gramfull/);
  assert.equal(h.document.getElementById('answer-detail').hidden, true);
  assert.equal(h.document.getElementById('answer-detail').innerHTML, '');
  assert.equal(h.document.getElementById('expl').style.display, 'none');
  assert.deepEqual(h.speech, [fragment]);
  assert.equal(h.inspect('quiz.results.length'), 0);
  for (const button of h.document.querySelectorAll('#opts .opt')) {
    assert.equal(button.querySelectorAll('.reveal').length, 0, 'grammar distractors have no fabricated standalone translations');
    assert.equal(button.parentNode.querySelectorAll('.ospeak').length, 0);
  }
  h.answer();
  assert.equal(h.document.getElementById('qarea').innerHTML, originalQuestion, 'the completed sentence cannot grow the prompt above the choices');
  assert.equal(h.document.getElementById('answer-detail').hidden, false);
  assert.match(h.document.getElementById('answer-detail').innerHTML, /gramfull/);
  if (h.inspect('Boolean(quiz.qs[0].w.note)')) assert.equal(h.document.getElementById('expl').style.display, 'block');
  assert.ok(h.pendingTimerDelays().includes(650));
  h.flushTimers();
  assert.equal(h.utterances.at(-1).text, expectedSpeech);
  assert.equal(h.inspect('quiz.results[0].retried'), true);
});

test('French display keeps punctuation with the word and escapes markup', () => {
  const h = harness();
  assert.equal(h.run('frenchHTML("« Un mot ? » <ici>")'), '«\u202fUn mot\u202f?\u202f» &lt;ici&gt;');
});

test('correct answers preserve the prompt and reveal separate learning details once, then clear them for the next question', () => {
  for (const lv of ['A1', 'はなし', 'ぶんぽう1']) for (const dir of ['jf', 'fj']) for (const kana of [true, false]) {
    const h = harness();
    h.run(`setup.lv=${JSON.stringify(lv)}; setup.dir=${JSON.stringify(dir)}; DB.settings.kana=${kana}; startQuiz(false)`);
    const question = h.document.getElementById('qarea'), detail = h.document.getElementById('answer-detail');
    const original = question.innerHTML, grammar = h.inspect('quiz.qs[0].dir') === 'gram';
    assert.equal(detail.hidden, true);
    assert.equal(detail.innerHTML, '', 'a new question cannot expose the previous answer');
    h.answer();
    assert.equal(question.innerHTML, original, `${lv}/${dir}: completion must not insert content above the choices`);
    assert.equal(detail.hidden, false);
    assert.equal((detail.innerHTML.match(/class="qlv"/g) || []).length, 1);
    if (grammar) {
      assert.ok(detail.innerHTML.replaceAll('\u202f', ' ').includes(h.run('esc(quiz.qs[0].w.full)')));
      assert.equal(/class="qkana"/.test(detail.innerHTML), kana);
    } else assert.doesNotMatch(detail.innerHTML, /gramfull/);
    const shown = detail.innerHTML;
    h.answer(); h.answer(false);
    assert.equal(detail.innerHTML, shown, 'repeated taps cannot duplicate the solved sentence or curriculum chip');
    h.run('nextQ()');
    assert.equal(detail.hidden, true);
    assert.equal(detail.innerHTML, '');
    h.answer(false);
    assert.equal(detail.hidden, true, 'a wrong choice cannot reveal the new correct answer');
    assert.equal(detail.innerHTML, '');
  }
});

test('a corrected mistake remains in review until a later question is right on the first choice', () => {
  const h = harness(); h.run("setup.dir='jf'; startQuiz(false)");
  const key = h.inspect('wkey(quiz.qs[0].w)');
  h.answer(false); h.answer();
  assert.equal(h.inspect('quiz.results[0].stocked'), true);
  assert.equal(h.inspect('quiz.results[0].unstocked'), false);
  assert.deepEqual(h.inspect('prof().stock'), [key]);
  h.run("go('scr-home'); startQuiz(true)");
  assert.equal(h.inspect('quiz.qs.length'), 1);
  h.answer(false); h.answer(); h.run('nextQ()');
  assert.deepEqual(h.inspect('prof().stock'), [key]);
  assert.deepEqual(h.inspect('prof().words[' + JSON.stringify(key) + ']'), { c: 0, w: 2 });
  assert.equal(h.inspect('quiz.results[0].unstocked'), false);
  h.run('startQuiz(true)'); h.answer();
  assert.equal(h.inspect('quiz.results[0].retried'), false);
  assert.equal(h.inspect('quiz.results[0].unstocked'), true);
  assert.deepEqual(h.inspect('prof().stock'), []);
  assert.deepEqual(h.inspect('prof().words[' + JSON.stringify(key) + ']'), { c: 1, w: 2 });
  assert.deepEqual(h.inspect('prof().daily[todayKey()]'), { q: 3, c: 1 });
  assert.equal(h.inspect('prof().adventure.earnedUnits'), 3);
});

test('an unfinished retry survives reload as a mistake and cannot score for a different active profile', () => {
  const initial = JSON.stringify({ profiles: [legacyProfile(1), legacyProfile(2)], active: 1, settings: {} });
  const h = harness(initial); h.run("setup.dir='jf'; startQuiz(false)");
  const key = h.inspect('wkey(quiz.qs[0].w)');
  h.answer(false);
  const saved = h.storage.raw;
  h.run('DB.active=2');
  const before = h.state(), tones = h.audio.oscillators.length;
  h.answer(); h.answer(false); h.run('nextQ(); showResult()');
  assert.deepEqual(h.state(), before);
  assert.equal(h.audio.oscillators.length, tones);
  assert.equal(h.storage.raw, saved);
  const fresh = harness(saved);
  assert.equal(fresh.inspect('quiz'), null);
  assert.deepEqual(fresh.inspect('prof().words[' + JSON.stringify(key) + ']'), { c: 0, w: 1 });
  assert.deepEqual(fresh.inspect('prof().stock'), [key]);
  assert.equal(fresh.inspect('prof().adventure.earnedUnits'), 0);
  fresh.run('startQuiz(true)'); fresh.answer();
  assert.deepEqual(fresh.inspect('prof().words[' + JSON.stringify(key) + ']'), { c: 1, w: 1 });
  assert.equal(fresh.inspect('prof().adventure.earnedUnits'), 1);
  assert.deepEqual(fresh.inspect('DB.profiles[1].words'), {});
  assert.equal(fresh.inspect('DB.profiles[1].adventure.earnedUnits'), 0);
});

test('a save failure during retry can recover the original mistake and one travel reward without rescoring', () => {
  const h = harness(); h.run("setup.dir='jf'; startQuiz(false); save()");
  const initial = h.storage.raw, key = h.inspect('wkey(quiz.qs[0].w)');
  h.storage.fail = true;
  h.answer(false); h.answer(false); h.answer();
  assert.equal(h.storage.raw, initial);
  assert.ok(h.inspect('storageProblem'));
  assert.equal(h.inspect('quiz.results.length'), 1);
  assert.equal(h.document.getElementById('nextwrap').style.display, 'block');
  assert.deepEqual(h.inspect('prof().words[' + JSON.stringify(key) + ']'), { c: 0, w: 1 });
  assert.equal(h.inspect('prof().adventure.earnedUnits'), 1);
  h.storage.fail = false; h.run('save(); save()');
  const persisted = JSON.parse(h.storage.raw).profiles[0];
  assert.deepEqual(persisted.words[key], { c: 0, w: 1 });
  assert.deepEqual(persisted.stock, [key]);
  assert.equal(persisted.adventure.earnedUnits, 1);
  assert.equal(Object.values(persisted.daily).reduce((sum, day) => sum + day.q, 0), 1);
  assert.equal(h.inspect('storageProblem'), null);
});

test('results distinguish first-choice mastery from retry completion and reserve perfect for first-choice success', () => {
  for (const mistakes of [0, 1, 3]) {
    const h = harness(); h.run('startQuiz(false)');
    h.finish(index => index >= mistakes);
    assert.equal(h.inspect('quiz.correct'), 3);
    assert.equal(h.inspect('quiz.results.length'), 3);
    assert.equal(h.inspect('quiz.results.filter(result=>result.retried).length'), mistakes);
    assert.equal(h.inspect('quiz.results.every(result=>result.ok)'), true);
    assert.equal(h.inspect('prof().adventure.introCompleted'), true);
    assert.equal(h.inspect('prof().adventure.earnedUnits'), 3);
    assert.deepEqual(h.inspect('prof().daily[todayKey()]'), { q: 3, c: 3 - mistakes });
    const plain = html => html.replace(/<rt>[\s\S]*?<\/rt>/g, '').replace(/<[^>]+>/g, '');
    const summary = h.document.getElementById('rscore').innerHTML + h.document.getElementById('rmsg').innerHTML;
    assert.match(plain(h.document.getElementById('rscore').innerHTML), /3\s*\/\s*3\s*問クリア/);
    const detail = plain(h.document.getElementById('rscore-detail').innerHTML);
    assert.match(detail, new RegExp('はじめに正解\\s*' + (3 - mistakes) + '\\s*問'));
    assert.match(detail, new RegExp('選び直して正解\\s*' + mistakes + '\\s*問'));
    if (mistakes) assert.doesNotMatch(summary, /パーフェクト/);
    else assert.match(summary, /パーフェクト/);
    const saved = h.storage.raw, tones = h.audio.oscillators.length;
    h.run('showResult(); nextQ()');
    assert.equal(h.storage.raw, saved);
    assert.equal(h.audio.oscillators.length, tones, 'result revisits never repeat the completion sound');
  }
});

function visibleMarkup(html) {
  return html.replace(/<rt>[\s\S]*?<\/rt>/g, '').replace(/<[^>]+>/g, '');
}

for(const total of [1,3,7,10]){
  test('the question number stays put through hints and retries, then marks each completion once in a set of '+total, () => {
    const h = harness(), el = id => h.document.getElementById(id);
    const track = el('qprog'), label = el('quiz-position');
    hintDialogStub(el);
    if(total === 3) h.run('startQuiz(false)');
    else if(total === 10) h.run("setup.lv='verbs';startQuiz(false)");
    else h.run('prof().stock=WORDS.slice(0,'+total+').map(wkey);startQuiz(true)');
    const check = (number, answered) => {
      const done = number - (answered ? 0 : 1);
      assert.equal(visibleMarkup(label.innerHTML),number+'問目 / '+total+'問');
      assert.equal(track.getAttribute('aria-valuenow'),String(done));
      assert.equal(track.getAttribute('aria-valuemax'),String(total));
      assert.equal(track.children.length,total);
      track.children.forEach((s,i) => {
        assert.equal(s.classList.contains('done'),i < done);
        assert.equal(s.classList.contains('current'),!answered && i === number-1);
      });
    };
    for(let n=1;n<=total;n++){
      check(n,false);
      if(n===1){
        h.answer(false);
        el('quiz-hint').click();
        el('hint-close').click();
        h.run("setEffects('calm')");
        check(n,false);
      }
      h.answer(); h.answer();
      check(n,true);
      h.run('nextQ()');
    }
    assert.equal(h.inspect('current'),'scr-result');
  });
}

test('new and legacy profiles start at zero XP without estimating it from earlier learning or travel', () => {
  const fresh = harness(null);
  fresh.document.getElementById('nameinput').value = 'XPの確認';
  fresh.document.getElementById('btnpcreate').click();
  assert.equal(fresh.inspect('prof().xp'), 0);
  assert.equal(JSON.parse(fresh.storage.raw).profiles[0].xp, 0);
  fresh.run('renderHome()');
  assert.equal(fresh.document.getElementById('home-xp-total').textContent, '0');

  const old = legacyProfile(), word = curriculum.WORDS[0], key = word.fr + '::' + word.ja;
  old.words[key] = { c: 40, w: 5 };
  old.daily['2026-10-05'] = { q: 45, c: 40 };
  Adventure.ensure(old);
  for (let i = 0; i < 40; i++) Adventure.addCorrect(old, 'old-xp:' + i);
  const source = JSON.stringify({ profiles: [old], active: old.id, settings: { voiceName: 'Thomas' } });
  const h = harness(source);
  h.run('renderHome()');
  assert.equal(h.inspect('prof().xp'), 0);
  assert.equal(h.document.getElementById('home-xp-total').textContent, '0');
  assert.equal(h.inspect('prof().adventure.earnedUnits'), 40);
  assert.deepEqual(h.inspect('prof().words'), old.words);
  assert.deepEqual(h.inspect('prof().daily'), old.daily);
  assert.equal(h.inspect('DB.settings.voiceName'), 'Thomas');
  assert.equal(h.storage.raw, source, 'viewing an older profile does not silently overwrite its source');
});

test('the three-question intro awards six XP for first choices or three XP for corrected mistakes', () => {
  for (const retry of [false, true]) {
    const h = harness(); h.run("setup.dir='jf'; startQuiz(false)");
    const gain = retry ? 1 : 2;
    for (let index = 0; index < 3; index++) {
      if (retry) {
        h.answer(false);
        assert.equal(h.inspect('prof().xp'), index * gain);
        assert.equal(h.inspect('quiz.xpEarned'), index * gain);
        assert.match(h.document.getElementById('quiz-xp').innerHTML, /class="xp-gain" hidden aria-hidden="true">\+2 XP<\/span>/, 'an unearned gain remains concealed in its reserved slot');
      }
      h.answer();
      assert.equal(h.inspect('quiz.results.at(-1).xp'), gain);
      assert.equal(h.inspect('quiz.xpEarned'), (index + 1) * gain);
      assert.equal(JSON.parse(h.storage.raw).profiles[0].xp, (index + 1) * gain);
      assert.match(h.document.getElementById('quiz-xp').innerHTML, new RegExp('class="xp-gain">\\+' + gain + ' XP<\\/span>'), 'only the actual earned gain is exposed after completion');
      assert.match(visibleMarkup(h.document.getElementById('quiz-xp').innerHTML), new RegExp('\\+' + gain + ' XP'));
      assert.match(visibleMarkup(h.document.getElementById('quiz-xp').innerHTML), new RegExp('今回\\s*' + ((index + 1) * gain) + ' XP'));
      h.run('nextQ()');
      if (index < 2) assert.match(h.document.getElementById('quiz-xp').innerHTML, /class="xp-gain" hidden aria-hidden="true">\+2 XP<\/span>/, 'the previous reward is concealed again when the next question begins');
    }
    const earned = 3 * gain;
    assert.equal(h.document.getElementById('result-xp-earned').textContent, '+' + earned);
    assert.equal(h.document.getElementById('result-xp-total').textContent, String(earned));
    const breakdown = visibleMarkup(h.document.getElementById('result-xp-breakdown').innerHTML);
    assert.match(breakdown, new RegExp('一発正解 ' + (retry ? 0 : 3) + '問 × 2 XP'));
    assert.match(breakdown, new RegExp('選び直して正解 ' + (retry ? 3 : 0) + '問 × 1 XP'));
    const saved = h.storage.raw, writes = h.storage.writes;
    h.run('showResult(); showResult(); nextQ(); answer(0); renderHome()');
    assert.equal(h.document.getElementById('home-xp-total').textContent, String(earned));
    assert.equal(h.storage.raw, saved);
    assert.equal(h.storage.writes, writes);
    assert.equal(h.inspect('prof().adventure.earnedUnits'), 3, 'XP does not accelerate travel');
  }
});

test('eight first answers plus two retries earn eighteen XP and completed and interrupted rounds accumulate', () => {
  const h = harness(); beginSoundRound(h);
  h.finish(index => index !== 2 && index !== 7);
  assert.equal(h.inspect('quiz.xpEarned'), 18);
  assert.equal(h.inspect('prof().xp'), 18);
  assert.equal(h.document.getElementById('result-xp-earned').textContent, '+18');
  assert.equal(h.inspect('quiz.results.reduce((sum,result)=>sum+result.xp,0)'), 18);
  h.run('startQuiz(false)');
  assert.equal(h.inspect('quiz.xpEarned'), 0);
  h.finish();
  assert.equal(h.inspect('prof().xp'), 38);
  assert.equal(h.document.getElementById('result-xp-total').textContent, '38');
  h.run('startQuiz(false)'); h.answer();
  assert.equal(h.inspect('prof().xp'), 40);
  h.run("go('scr-home'); renderHome()");
  assert.equal(h.inspect('quiz'), null);
  assert.equal(h.document.getElementById('home-xp-total').textContent, '40');
  const reloaded = harness(h.storage.raw);
  reloaded.run('renderHome(); startQuiz(false)');
  assert.equal(reloaded.inspect('prof().xp'), 40, 'leaving an unfinished round retains XP already earned');
  assert.equal(reloaded.inspect('quiz.xpEarned'), 0);
  assert.equal(reloaded.inspect('prof().adventure.earnedUnits'), 21);
});

test('wrong attempts and duplicate inputs never add XP and switching profiles keeps separate totals', () => {
  const h = harness(JSON.stringify({ profiles: [legacyProfile(1), legacyProfile(2)], active: 1, settings: {} }));
  h.run("setup.dir='jf'; startQuiz(false)");
  for (const offset of [1, 2, 3]) {
    h.run('answer((quiz.qs[quiz.i].ansIdx+' + offset + ')%quiz.qs[quiz.i].opts.length)');
    assert.equal(h.inspect('prof().xp'), 0);
    assert.equal(h.inspect('quiz.xpEarned'), 0);
  }
  h.answer(false); h.run('nextQ(); showResult()');
  assert.equal(h.inspect('prof().xp'), 0);
  h.answer();
  const saved = h.storage.raw;
  assert.equal(h.inspect('prof().xp'), 1);
  h.answer(); h.answer(false);
  assert.equal(h.storage.raw, saved);
  h.run("go('scr-profile'); renderProfiles()");
  h.document.getElementById('pgrid').children[1].click();
  assert.equal(h.inspect('DB.active'), 2);
  assert.equal(h.document.getElementById('home-xp-total').textContent, '0');
  h.run('startQuiz(false)'); h.answer();
  assert.equal(h.inspect('prof().xp'), 2);
  h.run("go('scr-profile'); renderProfiles()");
  h.document.getElementById('pgrid').children[0].click();
  assert.equal(h.document.getElementById('home-xp-total').textContent, '1');
  const reloaded = harness(h.storage.raw);
  assert.deepEqual(reloaded.inspect('DB.profiles.map(p=>p.xp)'), [1, 2]);
  assert.equal(reloaded.inspect('prof().id'), 1);
});

test('saving after an XP write failure recovers the latest total without repeating awards', () => {
  const h = harness(); h.run("setup.dir='jf'; startQuiz(false); save()");
  const initial = h.storage.raw;
  h.storage.fail = true;
  h.answer(false); h.answer();
  h.run('nextQ()'); h.answer();
  assert.equal(h.inspect('prof().xp'), 3);
  assert.equal(h.inspect('quiz.xpEarned'), 3);
  assert.equal(h.storage.raw, initial);
  assert.equal(JSON.parse(h.storage.raw).profiles[0].xp, 0);
  assert.ok(h.inspect('storageProblem'));
  h.storage.fail = false; h.run('save()');
  assert.equal(JSON.parse(h.storage.raw).profiles[0].xp, 3);
  const saved = h.storage.raw, writes = h.storage.writes;
  h.answer(); h.run('save(); save()');
  assert.equal(h.storage.raw, saved);
  assert.equal(h.storage.writes, writes);
  assert.equal(h.inspect('storageProblem'), null);
  const fresh = harness(saved);
  assert.equal(fresh.inspect('prof().xp'), 3);
  assert.equal(fresh.inspect('prof().adventure.earnedUnits'), 2);
  assert.equal(fresh.inspect('totalAnswered(prof())'), 2);
});

test('home speech cancels the last line and only reads the newest request when voices load', () => {
  const h = harness(undefined, { voices: [] });
  let say, cancels = 0;
  h.context.AdventureView.renderHomePreview = (_container, _profile, actions) => { say = actions.onSpeak; };
  h.context.speechSynthesis.cancel = () => { cancels++; };
  h.run('renderHome()');
  const lines = WorldData.sceneryLines.trocadero;
  say(lines[0][0]);
  say(lines[1][0]);
  assert.deepEqual(h.speech, []);
  const voice = frenchVoice('Audrey (Premium)');
  h.setVoices([voice]);
  h.flushTimers();
  assert.deepEqual(h.speech, [lines[1][0]]);
  const before = cancels;
  say(lines[2][0]);
  assert.equal(cancels, before + 1);
  assertSpokenWith(h, voice, lines[2][0]);
});

test('talking saves only the current profile’s place-specific conversation and includes it in the backup', async () => {
  const h = harness();
  let onTalk;
  h.context.AdventureView.renderHomePreview = (_container, _profile, actions) => { onTalk = actions.onTalk; };
  h.run('renderHome()');
  const before = h.inspect('prof()');
  onTalk('trocadero', 3);
  onTalk('seine', 0);
  const after = JSON.parse(h.storage.raw).profiles[0];
  assert.deepEqual(after, { ...before, lumoTalk: { trocadero: 3, seine: 0 } });
  h.document.getElementById('btnexport').click();
  const restored = harness(null);
  restored.importText(await h.downloads[0].text());
  assert.deepEqual(restored.inspect('DB.profiles[0].lumoTalk'), after.lumoTalk);
  assert.equal(restored.run("newProfile('別の旅人','🐰').lumoTalk"), undefined);
});

test('only the current traveler and screen can equip earned companions and outfits, including after backup', async () => {
  const h = harness(JSON.stringify({profiles:[legacyProfile(), legacyProfile(2)], active:1}));
  const homes = [], journals = [];
  h.context.AdventureView.renderHomePreview = (_, p, handlers) => homes.push(handlers.onParty);
  h.context.AdventureView.renderJournal = (_, p, handlers) => journals.push(handlers.onParty);
  h.run('startQuiz(false)');
  h.finish();
  h.run("renderHome(); go('scr-home')");
  const before = h.inspect('DB.profiles'), raw = h.storage.raw;
  assert.match(h.document.getElementById('journal-count').innerHTML, /キャラ 1\/8/);
  for (const invalid of [null, {}, {outfitId:'beret', friendId:'cielo'}, {outfitId:'lantern', friendId:'picoli'},
    {outfitId:'unknown', friendId:'solo'}, {outfitId:'classic', friendId:'unknown'}]) {
    assert.equal(homes[0](invalid), false);
  }
  assert.deepEqual(h.inspect('DB.profiles'), before);
  assert.equal(h.storage.raw, raw);
  const choice = {outfitId:'beret', friendId:'picoli'};
  assert.equal(homes[0](choice), true);
  choice.friendId = 'solo';
  assert.deepEqual(h.inspect('prof().travelParty'), {outfitId:'beret', friendId:'picoli'});
  assert.equal(homes.length, 1, 'saving the choice does not redraw the rest of the home screen');
  h.run("showJournal('characters')");
  assert.equal(homes[0](choice), false);
  const first = {outfitId:'auto', friendId:'picoli'};
  assert.equal(journals[0](first), true);
  assert.equal(journals.length, 1);
  assert.deepEqual(h.inspect('DB.profiles'), [{...before[0], travelParty:first}, before[1]]);

  h.run("go('scr-profile'); renderProfiles()");
  h.document.getElementById('pgrid').children[1].click();
  assert.match(h.document.getElementById('journal-count').innerHTML, /キャラ 0\/8/);
  const second = {outfitId:'classic', friendId:'solo'};
  assert.equal(homes[0](second), false, 'a previous traveler cannot change the active selection');
  assert.equal(homes[1](first), false, 'the second traveler has not met Picoli');
  assert.equal(homes[1](second), true);
  h.run("showJournal('characters')");
  assert.equal(journals[0]({outfitId:'auto', friendId:'auto'}), false);
  const expected = [{...before[0], travelParty:first}, {...before[1], travelParty:second}];
  assert.deepEqual(JSON.parse(h.storage.raw).profiles, expected);
  h.document.getElementById('btnexport').click();
  const imported = harness(null);
  imported.importText(await h.downloads[0].text());
  assert.deepEqual(imported.alerts, []);
  const restored = harness(imported.storage.raw);
  assert.deepEqual(restored.inspect('DB.profiles'), expected);
  assert.equal(restored.run('TravelParty.status(prof()).friend'), null);
  assert.equal(restored.run('TravelParty.status(DB.profiles[0]).friend.id'), 'picoli');
});

test('failed travel party writes restore both unset and existing choices before retry', () => {
  const h = harness();
  let select;
  h.context.AdventureView.renderHomePreview = (_, p, handlers) => { select = handlers.onParty; };
  h.run("renderHome(); go('scr-home')");
  const initial = h.inspect('prof()'), first = {outfitId:'classic', friendId:'solo'};
  h.storage.fail = true;
  assert.equal(select(first), false);
  assert.equal(h.run("Object.hasOwn(prof(), 'travelParty')"), false);
  assert.deepEqual(h.inspect('prof()'), initial);
  h.storage.fail = false;
  assert.equal(select(first), true);
  const previous = h.run('prof().travelParty'), raw = h.storage.raw;
  const next = {outfitId:'auto', friendId:'auto'};
  h.storage.fail = true;
  assert.equal(select(next), false);
  assert.equal(h.storage.raw, raw);
  assert.strictEqual(h.run('prof().travelParty'), previous);
  assert.ok(h.inspect('storageProblem'));
  h.storage.fail = false;
  assert.equal(select(next), true);
  assert.equal(h.inspect('storageProblem'), null);
  assert.deepEqual(harness(h.storage.raw).inspect('prof()'), {...initial, travelParty:next});
});

test('result rewards use correct answers before the first question and newly reached places, independent of XP', () => {
  const h = harness(), results = [];
  h.context.AdventureView.renderResult = (_, p, actions) => {
    const party = TravelParty.status(p);
    results.push([actions.startUnits, json(actions.newVisits), party.units, party.level]);
  };
  h.run('startQuiz(false)');
  assert.deepEqual(h.inspect('[quiz.startUnits, quiz.newVisits]'), [0, []]);
  h.finish(i => i !== 0);
  assert.deepEqual(results[0], [0, ['seine'], 3, 2]);
  assert.deepEqual(h.inspect('[prof().xp, quiz.earned, quiz.newVisits]'), [5, 3, ['seine']]);
  const raw = h.storage.raw;
  h.run('showResult()');
  assert.deepEqual(results[1], results[0]);
  assert.equal(h.storage.raw, raw);
  h.document.getElementById('btnagain').click();
  assert.deepEqual(h.inspect('[quiz.startUnits, quiz.newVisits]'), [3, []]);
  h.finish();
  assert.deepEqual(results[2], [3, [], 13, 2]);
  h.document.getElementById('btnagain').click(); h.finish();
  assert.deepEqual(results[3], [13, [], 23, 2]);
  h.document.getElementById('btnagain').click(); h.finish();
  assert.deepEqual(results[4], [23, ['eiffel'], 33, 3]);
  assert.equal(h.run("Object.hasOwn(prof(), 'travelParty')"), false, 'earning a choice does not save a preference');
});

test('a short review can reach the next Lumo outfit without inventing a first visit', () => {
  for (const [threshold, outfitId] of [[30,'lantern'], [90,'starlight']]) {
    const p = legacyProfile();
    for (let i=1; i<threshold; i++) Adventure.addCorrect(p, 'earlier-' + i);
    const h = harness(JSON.stringify({profiles:[p], active:1}));
    let reward;
    h.context.AdventureView.renderResult = (_, profile, actions) => {
      reward = [actions.startUnits, json(actions.newVisits), TravelParty.status(profile).outfit.id];
    };
    h.run("prof().stock=[wkey(WORDS[0])]; startQuiz(true)");
    h.finish();
    assert.deepEqual(reward, [threshold-1, [], outfitId]);
    assert.deepEqual(h.inspect('[prof().adventure.earnedUnits, quiz.earned, prof().xp]'), [threshold, 1, 2]);
    assert.equal(harness(h.storage.raw).run('TravelParty.status(prof()).outfit.id'), outfitId);
  }
});

function openStampWorkshop(h) {
  let onStamp;
  h.context.AdventureView.renderJournal = (_container, _profile, actions) => { onStamp = actions.onStamp; };
  h.run("showJournal('places')");
  return onStamp;
}

test('arrival postcards share journal stamps and speech without replaying a round or delaying the next ten', () => {
  const h = harness(JSON.stringify({profiles:[legacyProfile(), legacyProfile(2)], active:1}));
  const results = [];
  h.context.AdventureView.renderResult = (_container, profile, actions) => {
    results.push({ stamp:profile.postcardStamps?.seine, ...actions });
  };
  assert.equal(openStampWorkshop(h)('seine', 'sun'), true);
  h.run('startQuiz(false)');
  h.finish();
  const first = results[0];
  assert.equal(first.stamp, 'sun');
  assert.deepEqual(json(first.arrivals), ['seine']);
  const before = h.inspect('DB.profiles'), round = h.inspect('quiz');
  first.onSpeak('Bonjour, la Seine !');
  assert.equal(h.speech.at(-1), 'Bonjour, la Seine !');
  assert.equal(first.onStamp('sky-castle', 'star'), false);
  assert.equal(first.onStamp('seine', 'unknown'), false);
  assert.equal(first.onStamp('seine', 'heart'), true);
  const expected = [{...before[0], postcardStamps:{seine:'heart'}}, before[1]];
  assert.deepEqual(JSON.parse(h.storage.raw).profiles, expected);
  assert.deepEqual(h.inspect('quiz'), round);
  assert.equal(h.inspect('current'), 'scr-result');
  const trio = ['paw', 'balloon', 'croissant'];
  assert.equal(first.onStamp('seine', trio), true);
  assert.deepEqual(h.inspect('prof().postcardStamps'), {seine:trio});
  assert.deepEqual(h.inspect('quiz'), round);

  h.document.getElementById('btnagain').click();
  assert.deepEqual(h.inspect('[current, quiz.qs.length, quiz.i, quiz.startEdgeId, prof().xp, prof().adventure.earnedUnits]'),
    ['scr-quiz', 10, 0, 'seine--eiffel', 6, 3]);
  assert.equal(first.onStamp('seine', 'star'), false);
  h.finish();
  assert.equal(first.onStamp('seine', []), false, 'a previous round must stay inactive on a later result screen');
  assert.deepEqual(h.inspect('[prof().xp, prof().adventure.earnedUnits, prof().postcardStamps]'),
    [26, 13, {seine:trio}]);
  assert.equal(results[1].onStamp('eiffel', 'star'), true);
  const journal = openStampWorkshop(h);
  assert.equal(results[1].onStamp('eiffel', 'sun'), false);
  assert.equal(journal('seine', 'sun'), true);
  assert.deepEqual(h.inspect('prof().postcardStamps'), {seine:'sun', eiffel:'star'});
});

test('retrying a preview stamp after a failed result save never marks the destination visited', () => {
  const h = harness();
  let stamp;
  h.context.AdventureView.renderResult = (_container, _profile, actions) => { stamp = actions.onStamp; };
  h.run("prof().adventure.introCompleted=true; Adventure.selectPath(prof(),'trocadero--caen'); startQuiz(false)");
  h.finish();
  const before = h.inspect('prof()'), round = h.inspect('quiz');
  assert.deepEqual(round.arrivals, []);
  assert.equal(before.adventure.activeLeg.progressUnits, 10);
  assert.equal(before.adventure.visited.caen, undefined);
  const raw = h.storage.raw, writes = h.storage.writes;
  h.storage.fail = true;
  assert.equal(stamp('caen', 'heart'), false);
  assert.equal(h.storage.raw, raw);
  assert.deepEqual(h.inspect('prof()'), before);
  assert.ok(h.inspect('storageProblem'));
  h.storage.fail = false;
  assert.equal(stamp('caen', 'heart'), true);
  assert.equal(stamp('caen', 'heart'), true);
  assert.equal(h.storage.writes, writes + 1);
  assert.equal(h.inspect('storageProblem'), null);
  assert.deepEqual(h.inspect('quiz'), round);
  assert.deepEqual(harness(h.storage.raw).inspect('prof()'), {...before, postcardStamps:{caen:'heart'}});
});

test('postcard stamps stay with the right traveler through switching, backup, import and reload', async () => {
  const h = harness(JSON.stringify({profiles:[legacyProfile(), legacyProfile(2)], active:1}));
  h.run("prof().adventure.introCompleted=true; Adventure.selectPath(prof(),'trocadero--seine'); startQuiz(false)");
  h.answer();
  const before = h.inspect('DB.profiles');
  const first = openStampWorkshop(h);
  for (const [place, stamp] of [['sky-castle','sun'], ['__proto__','heart'], ['seine','unknown']]) {
    assert.equal(first(place, stamp), false);
  }
  assert.deepEqual(h.inspect('DB.profiles'), before);
  assert.equal(first('seine', 'sun'), true);
  assert.equal(first('eiffel', 'heart'), true);
  assert.equal(first('seine', 'star'), true);
  const trio = ['sun', 'paw', 'croissant'];
  assert.equal(first('caen', trio), true);
  const expectedFirst = {...before[0], postcardStamps:{seine:'star', eiffel:'heart', caen:trio}};
  assert.deepEqual(h.inspect('DB.profiles'), [expectedFirst, before[1]]);

  h.run("go('scr-profile'); renderProfiles()");
  h.document.getElementById('pgrid').children[1].click();
  const second = openStampWorkshop(h);
  const raw = h.storage.raw;
  assert.equal(first('seine', 'heart'), false);
  assert.equal(first('caen', []), false);
  assert.equal(first('caen', ['heart', 'balloon']), false);
  assert.equal(h.storage.raw, raw);
  assert.equal(second('seine', 'sun'), true);
  const pair = ['balloon', 'star'];
  assert.equal(second('caen', pair), true);
  const expected = [expectedFirst, {...before[1], postcardStamps:{seine:'sun', caen:pair}}];
  assert.deepEqual(h.inspect('DB.profiles'), expected);
  h.document.getElementById('btnexport').click();
  const backup = await h.downloads[0].text();
  assert.deepEqual(JSON.parse(backup).profiles, expected);
  const receiver = harness(null);
  receiver.importText(backup);
  assert.deepEqual(receiver.alerts, []);
  const reloaded = harness(receiver.storage.raw);
  assert.deepEqual(reloaded.inspect('DB.profiles'), expected);
  assert.equal(reloaded.inspect('prof().id'), 2);
});

test('only canonical postcard selections are saved and the workshop cannot mutate them later', () => {
  const legacy = {...legacyProfile(), postcardStamps:{eiffel:'sun'}};
  const h = harness(JSON.stringify({profiles:[legacy], active:1}));
  const stamp = openStampWorkshop(h);
  const before = h.inspect('prof()'), raw = h.storage.raw, writes = h.storage.writes;
  assert.deepEqual(before.postcardStamps, {eiffel:'sun'});
  for (const invalid of [null, undefined, false, 1, '', 'unknown', {0:'sun', length:2},
    ['sun'], ['heart', 'heart'], ['sun', 'star', 'sun'], ['star', 'unknown'],
    ['paw', ['heart']], ['sun', 'star', 'paw', 'croissant'], ['sun', , 'paw'], new Array(2)]) {
    assert.equal(stamp('eiffel', invalid), false, JSON.stringify(invalid));
  }
  assert.equal(stamp('sky-castle', ['sun', 'star']), false);
  assert.equal(stamp('__proto__', []), false);
  assert.equal(stamp('caen', []), true, 'clearing a blank card is a no-op');
  assert.deepEqual(h.inspect('prof()'), before);
  assert.equal(h.storage.raw, raw);
  assert.equal(h.storage.writes, writes);

  const selection = ['paw', 'star'];
  assert.equal(stamp('eiffel', selection), true);
  selection.reverse();
  assert.deepEqual(h.inspect('prof().postcardStamps.eiffel'), ['paw', 'star']);
  assert.equal(stamp('eiffel', selection), true);
  selection.push('balloon');
  assert.deepEqual(h.inspect('prof().postcardStamps.eiffel'), ['star', 'paw']);
  assert.equal(stamp('eiffel', selection), true);
  selection.length = 0;
  assert.deepEqual(h.inspect('prof().postcardStamps.eiffel'), ['star', 'paw', 'balloon']);
  assert.deepEqual(harness(h.storage.raw).inspect('prof()'), h.inspect('prof()'));
  assert.equal(stamp('eiffel', 'croissant'), true);
  assert.deepEqual(JSON.parse(h.storage.raw).profiles[0].postcardStamps, {eiffel:'croissant'});
});

test('postcard deletion only clears one place and failed replacements and deletions roll back intact', () => {
  const h = harness(), stamp = openStampWorkshop(h);
  const before = h.inspect('prof()'), original = ['sun', 'heart', 'balloon'];
  assert.equal(stamp('caen', original), true);
  assert.equal(stamp('seine', 'paw'), true);
  const saved = h.run('prof().postcardStamps'), raw = h.storage.raw;
  h.storage.fail = true;
  for (const selection of [['star', 'croissant'], []]) {
    assert.equal(stamp('caen', selection), false);
    assert.strictEqual(h.run('prof().postcardStamps'), saved);
    assert.deepEqual(h.inspect('prof().postcardStamps'), {caen:original, seine:'paw'});
    assert.equal(h.storage.raw, raw);
    assert.ok(h.inspect('storageProblem'));
  }
  h.storage.fail = false;
  assert.equal(stamp('caen', []), true);
  assert.equal(h.inspect('storageProblem'), null);
  assert.deepEqual(harness(h.storage.raw).inspect('prof()'), {...before, postcardStamps:{seine:'paw'}});
  h.storage.fail = true;
  assert.equal(stamp('seine', []), false);
  assert.deepEqual(h.inspect('prof().postcardStamps'), {seine:'paw'});
  h.storage.fail = false;
  assert.equal(stamp('seine', []), true);
  assert.deepEqual(harness(h.storage.raw).inspect('prof()'), before);
});

test('retrying a postcard stamp after a storage failure saves it exactly once', () => {
  const h = harness();
  const stamp = openStampWorkshop(h);
  h.storage.fail = true;
  assert.equal(stamp('trocadero', 'sun'), false);
  assert.equal(h.run("Object.hasOwn(prof(), 'postcardStamps')"), false);
  h.storage.fail = false;
  assert.equal(stamp('trocadero', 'sun'), true);
  const raw = h.storage.raw, writes = h.storage.writes;
  const savedStamps = h.run('prof().postcardStamps');
  h.storage.fail = true;
  h.run('startQuiz(false)');
  h.answer();
  const before = h.inspect('prof()');
  assert.equal(before.xp, 2);
  assert.equal(stamp('trocadero', 'heart'), false);
  assert.equal(h.storage.raw, raw);
  assert.ok(h.inspect('storageProblem'));
  const reopened = openStampWorkshop(h);
  assert.strictEqual(h.run('prof().postcardStamps'), savedStamps);
  assert.deepEqual(h.inspect('prof()'), before);
  h.storage.fail = false;
  assert.equal(reopened('trocadero', 'heart'), true);
  assert.equal(reopened('trocadero', 'heart'), true);
  assert.equal(h.storage.writes, writes + 1);
  assert.equal(h.inspect('storageProblem'), null);
  assert.deepEqual(harness(h.storage.raw).inspect('prof()'), {...before, postcardStamps:{trocadero:'heart'}});
});

const animalPortraits = [
  ['🦊', 'fox', 'キツネ'], ['🐰', 'rabbit', 'ウサギ'],
  ['🐻', 'bear', 'クマ'], ['🐼', 'panda', 'パンダ'],
  ['🐸', 'frog', 'カエル'], ['🦁', 'lion', 'ライオン'],
  ['🐱', 'cat', 'ネコ'], ['🐶', 'dog', 'イヌ'],
  ['🦄', 'unicorn', 'ユニコーン'], ['🐧', 'penguin', 'ペンギン'],
  ['🐹', 'hamster', 'ハムスター'], ['🐨', 'koala', 'コアラ']
];

function assertPortrait(element, animal) {
  const images = element.innerHTML.match(/<img\b[^>]*\bclass="animal-portrait"[^>]*>/g) || [];
  assert.equal(images.length, 1, 'one animal portrait per traveler');
  assert.equal(images[0].match(/\bsrc="([^"]+)"/)[1].split('?')[0], 'img/animals/' + animal + '.webp');
}

test('all twelve legacy avatar keys keep the same animal on tickets, active profile and records', () => {
  for (const batch of [animalPortraits.slice(0, 6), animalPortraits.slice(6)]) {
    const profiles = batch.map(([avatar], index) => ({...legacyProfile(index + 1), avatar}));
    const h = harness(JSON.stringify({profiles, active:1}));
    const before = h.inspect('DB.profiles');
    assert.deepEqual(h.inspect('AVATARS'), animalPortraits.map(([key]) => key));
    h.run('renderProfiles(); renderStats()');
    assert.equal(h.storage.writes, 0, 'displaying a legacy avatar does not migrate the saved profile');
    const tickets = h.document.getElementById('pgrid').children;
    const rows = h.document.getElementById('ptable').children;
    batch.forEach(([key, animal], i) => {
      assertPortrait(tickets[i], animal);
      assertPortrait(rows[i], animal);
      tickets[i].click();
      assert.equal(h.inspect('prof().avatar'), key);
      assertPortrait(h.document.getElementById('whoav'), animal);
    });
    assert.deepEqual(h.inspect('DB.profiles'), before);
  }
});

test('animal picker labels and pressed state follow selection, edits and backup restore without changing learning', async () => {
  const h = harness(), get = id => h.document.getElementById(id);
  h.run('startQuiz(false)');
  h.finish(i => i !== 0);
  const original = h.inspect('prof()');
  assert.equal(original.xp, 5);
  h.run("go('scr-profile'); renderProfiles()");
  const grid = get('pgrid'), picker = get('avpick');
  function checkPicker(selected) {
    assert.equal(picker.children.length, animalPortraits.length);
    animalPortraits.forEach(([key, animal, label], index) => {
      const button = picker.children[index];
      assert.equal(button.tagName, 'BUTTON');
      assertPortrait(button, animal);
      assert.equal(button.getAttribute('aria-label'), label);
      assert.equal(button.getAttribute('aria-pressed'), String(selected === key));
      assert.equal(button.classList.contains('sel'), selected === key);
      if (selected === key) assert.equal(get('animal-name').textContent, label);
    });
  }
  grid.children[0].querySelector('.pedit').click();
  checkPicker('🦊');
  picker.children[8].click();
  checkPicker('🦄');
  get('btnpcancel').click();
  assert.deepEqual(h.inspect('prof()'), original);
  grid.children[0].querySelector('.pedit').click();
  checkPicker('🦊');
  picker.children[9].click();
  checkPicker('🐧');
  get('btnpcreate').click();
  assert.deepEqual(h.inspect('prof()'), {...original, avatar:'🐧'});
  assertPortrait(grid.children[0], 'penguin');
  grid.querySelector('.empty').click();
  checkPicker('🦊');
  picker.children[11].click();
  checkPicker('🐨');
  get('nameinput').value = 'ふたりめ';
  get('btnpcreate').click();
  assertPortrait(get('whoav'), 'koala');
  const saved = h.inspect('DB.profiles');
  assert.deepEqual(saved.map(p => p.avatar), ['🐧', '🐨']);
  assert.deepEqual(saved[0], {...original, avatar:'🐧'});
  get('btnexport').click();
  const receiver = harness(null);
  receiver.importText(await h.downloads[0].text());
  assert.deepEqual(receiver.alerts, []);
  const restored = harness(receiver.storage.raw);
  assert.deepEqual(restored.inspect('DB.profiles'), saved);
  restored.run("renderProfiles(); go('scr-home'); renderStats()");
  assertPortrait(restored.document.getElementById('whoav'), 'koala');
  for (const [index, animal] of ['penguin', 'koala'].entries()) {
    assertPortrait(restored.document.getElementById('pgrid').children[index], animal);
    assertPortrait(restored.document.getElementById('ptable').children[index], animal);
  }
});

test('a new traveler starts on the first unused animal but may share one with an existing traveler', () => {
  const profiles = ['🐰','🦊','🐼'].map((avatar, index) => ({...legacyProfile(index + 1), avatar}));
  const h = harness(JSON.stringify({profiles, active:1}));
  h.run('window.matchMedia = query => ({matches:query === "(pointer:coarse)"}); renderProfiles()');
  h.document.getElementById('pgrid').querySelector('.empty').click();
  const buttons = h.document.getElementById('avpick').children;
  assert.equal(h.document.activeElement, buttons[2], 'focus starts on the bear before opening the keyboard');
  assert.equal(buttons[2].getAttribute('aria-pressed'), 'true');
  assert.equal(h.storage.writes, 0);
  buttons[1].click();
  h.document.getElementById('nameinput').value = 'もうひとり';
  h.document.getElementById('btnpcreate').click();
  assert.deepEqual(h.inspect('DB.profiles.map(p => p.avatar)'), ['🐰','🦊','🐼','🐰']);
  assertPortrait(h.document.getElementById('whoav'), 'rabbit');
});

test('unknown imported avatar values only display the fox and never supply markup or a path', () => {
  const keys = ['🦝', '__proto__', 'constructor', '../not-an-animal.webp', '"><span data-untrusted="1">'];
  const profiles = keys.map((avatar, index) => ({...legacyProfile(index + 1), avatar}));
  const h = harness(null);
  h.importText(JSON.stringify({profiles, active:1}));
  assert.deepEqual(h.alerts, []);
  h.run('renderProfiles(); renderStats()');
  const grid = h.document.getElementById('pgrid');
  keys.forEach((key, index) => {
    const ticket = grid.children[index];
    ticket.click();
    assert.equal(h.run('avatarImage(prof().avatar)'), h.run('avatarImage(AVATARS[0])'));
    for (const surface of [ticket, h.document.getElementById('whoav'), h.document.getElementById('ptable').children[index]]) {
      assertPortrait(surface, 'fox');
      assert.ok(!surface.innerHTML.includes(key));
      assert.doesNotMatch(surface.innerHTML, /data-untrusted|not-an-animal/);
    }
  });
  h.run("go('scr-profile'); renderProfiles()");
  grid.children[0].querySelector('.pedit').click();
  const fallback = h.document.getElementById('avpick').children[0];
  assertPortrait(fallback, 'fox');
  assert.equal(fallback.getAttribute('aria-pressed'), 'true');
  h.document.getElementById('nameinput').value = '改名';
  h.document.getElementById('btnpcreate').click();
  assert.deepEqual(JSON.parse(h.storage.raw).profiles.map(p => p.avatar), keys, 'renaming preserves even an unknown key');
});

test('four existing travellers can add a fifth and sixth, edit at capacity, and restore all six from backup', async () => {
  const profiles = [1, 2, 3, 4].map(id => ({ ...legacyProfile(id), xp: id * 10 }));
  const h = harness(JSON.stringify({profiles, active: 2, settings: {sound: false}}));
  const original = h.inspect('DB.profiles');
  const grid = h.document.getElementById('pgrid');
  const input = h.document.getElementById('nameinput');
  const register = h.document.getElementById('btnpcreate');
  for (const name of ['旅人五', '旅人六']) {
    h.run('renderProfiles()');
    const [add] = grid.querySelectorAll('.empty');
    assert.ok(add, 'a place is available for ' + name);
    add.click();
    input.value = name;
    h.advanceTime(1000);
    register.click();
    assert.equal(h.inspect('prof().name'), name);
  }
  h.run('renderProfiles()');
  assert.equal(grid.querySelectorAll('.profile-ticket').length, 6);
  assert.equal(grid.querySelectorAll('.empty').length, 0);
  const full = h.storage.raw;
  register.click();
  assert.equal(h.storage.raw, full, 'a repeated submit at capacity preserves the saved profiles');
  assert.equal(h.inspect('DB.profiles.length'), 6);
  grid.children[5].querySelector('.pedit').click();
  input.value = '六人目';
  register.click();
  assert.deepEqual(h.inspect('DB.profiles.slice(0,4)'), original);
  assert.deepEqual(h.inspect('DB.profiles.slice(4).map(p=>p.name)'), ['旅人五', '六人目']);

  h.document.getElementById('btnexport').click();
  const receiver = harness(null);
  receiver.importText(await h.downloads[0].text());
  assert.deepEqual(receiver.alerts, []);
  const restored = harness(receiver.storage.raw);
  assert.deepEqual(restored.inspect('DB'), harness(h.storage.raw).inspect('DB'));
  restored.run('renderProfiles()');
  const tickets = restored.document.getElementById('pgrid').querySelectorAll('.profile-ticket');
  tickets[4].click();
  assert.equal(restored.inspect('prof().name'), '旅人五');
  tickets[5].click();
  assert.equal(restored.inspect('prof().name'), '六人目');
});

test('the real export and import controls preserve XP with every profile and the existing records', async () => {
  const data = { profiles: [legacyProfile(1), { ...legacyProfile(2), xp: 1234 }], active: 1, settings: { voiceName: 'Thomas', sound: false } };
  const h = harness(JSON.stringify(data));
  h.run('startQuiz(false)'); h.finish(index => index !== 1);
  assert.equal(h.inspect('prof().xp'), 5);
  h.document.getElementById('btnexport').click();
  assert.equal(h.downloads.length, 1);
  const backup = await h.downloads[0].text();
  assert.deepEqual(JSON.parse(backup).profiles.map(p => p.xp), [5, 1234]);
  const receiver = harness(null);
  receiver.importText(backup);
  assert.deepEqual(receiver.alerts, []);
  assert.deepEqual(receiver.inspect('DB'), JSON.parse(backup), 'import keeps learning, travel and settings alongside XP');
  assert.deepEqual(JSON.parse(receiver.storage.raw).profiles.map(p => p.xp), [5, 1234]);
  receiver.run('renderProfiles()');
  receiver.document.getElementById('pgrid').children[1].click();
  assert.equal(receiver.document.getElementById('home-xp-total').textContent, '1,234');
  assert.equal(receiver.inspect('DB.settings.voiceName'), 'Thomas');
  assert.equal(receiver.inspect('DB.settings.sound'), false);
  const reloaded = harness(receiver.storage.raw);
  assert.equal(reloaded.inspect('prof().xp'), 1234);
  assert.deepEqual(reloaded.inspect('DB.profiles[0].stock'), h.inspect('DB.profiles[0].stock'));
});

test("a saved interrupted round retains partial travel but starts a new question sequence", () => {
  const h = harness();
  h.run("prof().adventure.introCompleted=true; Adventure.selectPath(prof(),'trocadero--seine'); startQuiz(false)");
  h.answer(); h.run("nextQ()"); h.answer(false); h.run("nextQ()"); h.answer();
  const fresh = harness(h.storage.raw);
  assert.equal(fresh.inspect("quiz"), null);
  assert.equal(fresh.inspect("prof().adventure.activeLeg.progressUnits"), 2);
  assert.equal(fresh.inspect("totalAnswered(prof())"), 2, 'correcting the same question does not add a second learning attempt');
  assert.equal(fresh.inspect("prof().stock.length"), 1);
  fresh.run("startQuiz(false)");
  assert.equal(fresh.inspect("quiz.i"), 0);
  assert.equal(fresh.inspect("quiz.qs.length"), 10);
  fresh.answer();
  assert.equal(fresh.inspect("prof().adventure.currentNodeId"), "seine");
});

test("profile ownership and screen guards reject stale answers without mutating either profile", () => {
  const data = { profiles: [legacyProfile(1), legacyProfile(2)], active: 1, settings: {} };
  const h = harness(JSON.stringify(data));
  h.run("startQuiz(false); DB.active=2");
  const before = h.inspect("DB");
  h.answer(); h.run("nextQ(); showResult()");
  assert.deepEqual(h.inspect("DB"), before);
  assert.equal(h.inspect("quiz.results.length"), 0);
  h.run("DB.active=1; go('scr-home'); answer(0)");
  assert.equal(h.inspect("quiz"), null);
  assert.deepEqual(h.inspect("DB.profiles"), before.profiles);
});

test("save failure leaves feedback available and retries the newest DB without re-scoring", () => {
  const h = harness();
  h.run("startQuiz(false); save()");
  const before = h.storage.raw;
  h.storage.fail = true;
  h.answer();
  assert.equal(h.storage.raw, before);
  assert.ok(h.inspect("storageProblem"));
  assert.equal(h.document.getElementById("nextwrap").style.display, "block");
  h.run("nextQ()"); h.answer(false); h.run("setEffects('calm')");
  assert.equal(h.inspect("totalAnswered(prof())"), 2);
  assert.equal(h.inspect("prof().adventure.earnedUnits"), 1);
  h.storage.fail = false;
  h.run("save(); save()");
  const persisted = JSON.parse(h.storage.raw).profiles[0];
  assert.equal(persisted.adventure.earnedUnits, 1);
  assert.equal(persisted.adventure.effectsMode, "calm");
  assert.equal(persisted.stock.length, 1);
  assert.equal(Object.values(persisted.daily).reduce((sum, day) => sum + day.q, 0), 2);
  assert.equal(h.inspect("storageProblem"), null);
});

test("advanced grammar is immediately selectable and a three-question intro does not complete its ten-question unit", () => {
  const h = harness();
  h.run("setup={dir:'jf',lv:'ぶんぽう3',unitId:'grammar-3-subjunctive'}; startQuiz(false)");
  assert.equal(h.inspect("quiz.qs.length"), 3);
  assert.ok(h.inspect("quiz.qs.every(q=>q.w.lv==='ぶんぽう3' && q.w.cat==='せつぞくほう' && q.dir==='gram')"));
  h.finish(false);
  assert.equal(h.inspect("prof().adventure.earnedUnits"), 3, 'clearing each question after retry still advances the journey');
  assert.deepEqual(h.inspect("StudyGuide.progress(prof(),'grammar-3-subjunctive',WORDS)"), { attempted: 3, total: 10, complete: false });
  h.run("startQuiz(false)");
  assert.equal(h.inspect("quiz.qs.length"), 10);
});

test("changing visual intensity never redraws or re-scores the current question", () => {
  for (const correct of [false, true]) {
    const h = harness();
    h.run("startQuiz(false)");
    h.answer(correct);
    const question = h.inspect("({i:quiz.i,correct:quiz.correct,results:quiz.results,qs:quiz.qs,answered:quiz.answered})");
    const disabled = h.document.querySelectorAll('#opts .opt').map(button => !!button.disabled);
    h.run("setEffects('calm'); setEffects('rich')");
    assert.deepEqual(h.inspect("({i:quiz.i,correct:quiz.correct,results:quiz.results,qs:quiz.qs,answered:quiz.answered})"), question);
    assert.deepEqual(h.document.querySelectorAll('#opts .opt').map(button => !!button.disabled), disabled);
    assert.equal(h.inspect("prof().adventure.earnedUnits"), correct ? 1 : 0);
  }
});

test("leaving the quiz cancels the previous answer's pending pronunciation", () => {
  const h = harness();
  h.run("setup.dir='jf'; startQuiz(false)"); h.answer();
  h.run("go('scr-home')");
  h.flushTimers();
  assert.deepEqual(h.speech, []);
});

test("unsupported adventure data is preserved while ordinary quiz learning still works", () => {
  const p = legacyProfile(); p.adventure = { schemaVersion: 99, future: { preserve: true } };
  const h = harness(JSON.stringify({ profiles: [p], active: p.id, settings: {} }));
  h.run("startQuiz(false)");
  assert.equal(h.inspect("quiz.qs.length"), 10);
  h.answer();
  assert.equal(h.inspect("totalAnswered(prof())"), 1);
  assert.deepEqual(JSON.parse(h.storage.raw).profiles[0].adventure, p.adventure);
});

test("review labels do not inherit the unrelated grammar unit selected before review", () => {
  const h = harness();
  h.run("setup={dir:'jf',lv:'ぶんぽう3',unitId:'grammar-3-subjunctive'}; prof().stock=[wkey(WORDS.find(w=>w.lv==='A1'))]; startQuiz(true)");
  const label = h.document.getElementById("quiz-subject").innerHTML;
  assert.ok(label.includes("A1"));
  assert.equal(label.includes("接続法"), false);
});

test("unsupported adventure formats default to restrained visual effects without rewriting them", () => {
  const p = legacyProfile(); p.adventure = { schemaVersion: 99, effectsMode: "rich", future: true };
  const h = harness(JSON.stringify({ profiles: [p], active: p.id, settings: {} }));
  assert.equal(h.run("richEffects()"), false);
  assert.deepEqual(h.inspect("prof().adventure"), p.adventure);
});

test("place recommendation selects only its real curriculum topic without changing the destination", () => {
  const h=harness();
  h.run("Adventure.selectPath(prof(),'trocadero--eiffel'); prof().adventure.introCompleted=true; selectRecommendation('eiffel-numbers'); startQuiz(false)");
  assert.equal(h.inspect("quiz.qs.length"),10);
  assert.ok(h.inspect("quiz.qs.every(q=>q.w.lv==='A1' && q.w.cat==='かず')"));
  assert.equal(h.inspect("prof().adventure.activeLeg.to"),'eiffel');
  h.run("selectUnit(StudyGuide.getUnit('grammar-3-conditional')); startQuiz(false)");
  assert.equal(h.inspect("setup.recommendationId"),null);
  assert.ok(h.inspect("quiz.qs.every(q=>q.w.lv==='ぶんぽう3')"));
  assert.equal(h.inspect("prof().adventure.activeLeg.to"),'eiffel');
});

test("actual answers register a character and curriculum footprint once, and survive reload", () => {
  const h=harness();
  h.run("prof().adventure.introCompleted=true; Adventure.selectPath(prof(),'trocadero--eiffel'); startQuiz(false)");
  h.finish(); h.run("startQuiz(false)"); h.finish();
  h.run("startQuiz(false)");
  for(let i=0;i<10;i++){h.answer();if(i<9)h.run('nextQ()');}
  assert.equal(h.inspect("prof().adventure.currentNodeId"),'eiffel');
  assert.deepEqual(h.inspect("Object.keys(prof().adventure.characters)"),['lumie']);
  const footprint=h.inspect("Adventure.summarizeLearning(prof().adventure.visited.eiffel.learning)");
  assert.equal(footprint.total,30);
  assert.equal(footprint.countsByLevel.A1,30);
  assert.equal(footprint.reviewCount,0);
  assert.ok(footprint.sampleKeys.length>0 && footprint.sampleKeys.length<=6);
  const saved=h.storage.raw;
  h.answer();
  assert.equal(h.storage.raw,saved);
  const fresh=harness(saved);
  assert.deepEqual(fresh.inspect('prof().adventure'),h.inspect('prof().adventure'));
  const before=fresh.inspect('DB');
  fresh.run("showJournal('characters'); showJournal('places'); showMap('eiffel')");
  assert.deepEqual(fresh.inspect('DB'),before,'opening a collection or location never grants progress');
});

test("mixing a grammar stage clears the place topic and restores the complete stage", () => {
  const h=harness();
  h.run("prof().adventure.introCompleted=true; selectRecommendation('trocadero-aller')");
  const mixed=h.document.getElementById('grammar-guide').children.find(b=>b.classList.contains('unit-choice'));
  assert.ok(mixed);
  assert.equal(mixed.classList.contains('selected'),false);
  mixed.click();
  assert.equal(h.inspect('setup.recommendationId'),null);
  h.run('var selectedPoolSize=0; var originalPickQuestions=pickQuestions; pickQuestions=(pool,n)=>{selectedPoolSize=pool.length; return originalPickQuestions(pool,n);}; startQuiz(false)');
  assert.equal(h.inspect('quiz.qs.length'),10);
  assert.ok(h.inspect("quiz.qs.every(q=>q.w.lv==='ぶんぽう1')"));
  assert.equal(h.inspect('selectedPoolSize'),curriculum.WORDS.filter(w=>w.lv==='ぶんぽう1').length);
});

test("review contributes a subset of the actual curriculum footprint", () => {
  const h=harness();
  h.run("prof().stock=[wkey(WORDS.find(w=>w.lv==='ぶんぽう3'))]; startQuiz(true)");
  h.answer();
  const footprint=h.inspect("Adventure.summarizeLearning(prof().adventure.pendingLearning)");
  assert.equal(footprint.total,1);
  assert.equal(footprint.countsByLevel['ぶんぽう3'],1);
  assert.equal(footprint.reviewCount,1);
});

test("place recommendations never leak into a review's heading or question pool", () => {
  const h=harness();
  h.run("selectRecommendation('eiffel-numbers'); prof().stock=[wkey(WORDS.find(w=>w.lv==='C2'))]; startQuiz(true)");
  assert.ok(h.inspect("quiz.qs.every(q=>q.w.lv==='C2')"));
  assert.equal(h.document.getElementById('quiz-subject').innerHTML.includes('数の言葉'),false);
});

test("rich correct feedback is immediate, cancellable, and never delays the next question", () => {
  const h=harness();
  h.run("startQuiz(false)"); h.answer();
  const panel=h.document.getElementById('correct-celebration');
  assert.equal(panel.hidden,false);
  assert.match(panel.innerHTML,/BRAVO/);
  assert.equal(h.document.body.querySelectorAll('.confetti').length,18);
  const saved=h.storage.raw;
  h.run("setEffects('calm')");
  assert.equal(panel.hidden,true);
  assert.equal(h.document.body.querySelectorAll('.confetti').length,0);
  assert.equal(h.inspect('quiz.results.length'),1);
  assert.equal(JSON.parse(saved).profiles[0].adventure.earnedUnits,h.inspect('prof().adventure.earnedUnits'));
  h.run("setEffects('rich'); nextQ()");
  assert.equal(h.inspect('quiz.i'),1,"the next button has no animation wait");
  assert.equal(panel.hidden,true);
  h.answer(); assert.equal(panel.hidden,false);
  h.run("go('scr-home')");
  assert.equal(panel.hidden,true); h.flushTimers(); assert.equal(panel.hidden,true);
});

test("calm and reduced-motion settings suppress the richer correct effect without changing scoring", () => {
  for(const mode of ['calm','reduced']){
    const h=harness();
    h.run(mode==='calm' ? "Adventure.ensure(prof()).effectsMode='calm'" : "window.matchMedia=()=>({matches:true})");
    h.run("startQuiz(false)"); h.answer();
    assert.equal(h.document.getElementById('correct-celebration').hidden,true,mode);
    assert.equal(h.document.body.querySelectorAll('.confetti').length,0,mode);
    assert.equal(h.inspect('prof().adventure.earnedUnits'),1,mode);
  }
});

test('ordinary reactions rotate around the existing 3, 6 and 9 correct milestones without changing scoring', () => {
  const h = harness();
  h.run('prof().adventure.introCompleted=true; startQuiz(false)');
  const panel = h.document.getElementById('correct-celebration');
  panel.className = 'correct-celebration';
  const expected = ['peek', 'clap', 'stars', 'hop', 'peek', 'balloons', 'clap', 'hop', 'stars', 'peek'];
  for (let total = 1; total <= 10; total++) {
    h.answer();
    const special = total % 3 === 0;
    assert.equal(panel.hidden, false);
    assert.equal(panel.classList.contains('correct-celebration'), true, 'the existing overlay class remains available');
    assert.match(panel.innerHTML, new RegExp('data-variant="' + expected[total - 1] + '"'));
    assert.match(panel.innerHTML, new RegExp('correct-cheer-' + expected[total - 1]));
    assert.match(panel.innerHTML, /<img\b/, 'every reaction includes character artwork');
    for (const image of panel.innerHTML.matchAll(/<img\b[^>]*\bsrc="([^"]+)"/g)) {
      const asset = image[1].split('?')[0];
      assert.match(asset, /^img\/adventure\/lumo\/[\w-]+\.png$/);
      const png = readFileSync(join(__dirname, '..', asset));
      assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', 'each celebration displays a supplied Lumo pose');
    }
    if (special) {
      assert.match(panel.innerHTML, new RegExp(total === 6 ? 'correct-special-balloons' : 'correct-special-stars'));
      assert.doesNotMatch(panel.innerHTML, new RegExp(total === 6 ? 'correct-special-stars' : 'correct-special-balloons'));
      assert.equal(h.document.body.querySelectorAll('.confetti').length, 0, 'special visuals do not stack the ordinary confetti');
    } else {
      assert.match(panel.innerHTML, /BRAVO/);
      assert.doesNotMatch(panel.innerHTML, /correct-special-(stars|balloons)/);
    }
    assert.ok(h.pendingTimerDelays().includes(special ? 1350 : 1100), 'the celebration schedules its short cleanup');
    assert.equal(h.inspect('quiz.correct'), total);
    assert.equal(h.inspect('totalAnswered(prof())'), total);
    assert.equal(JSON.parse(h.storage.raw).profiles[0].adventure.earnedUnits, total);
    h.run('nextQ()');
    assert.equal(panel.hidden, true, 'next question/result never waits for the effect');
    assert.equal(panel.innerHTML, '');
    assert.equal(h.pendingTimerDelays().includes(1100), false, 'ordinary cleanup is cancelled on navigation');
    assert.equal(h.pendingTimerDelays().includes(1350), false, 'the special cleanup timer is cancelled on navigation');
  }
});

test('a chosen friend joins only star and balloon celebrations without replacing any Lumo pose', () => {
  const h = harness();
  let select;
  h.context.AdventureView.renderHomePreview = (_, p, handlers) => { select = handlers.onParty; };
  h.run('startQuiz(false)');
  h.finish();
  h.run("renderHome(); go('scr-home')");
  assert.equal(select({outfitId:'beret', friendId:'picoli'}), true);
  const friend = h.inspect('TravelParty.status(prof()).friend');
  assert.equal(friend.id, 'picoli');
  h.run('startQuiz(false)');
  const panel = h.document.getElementById('correct-celebration');
  const poses = ['look-left', 'arrival', 'run', 'correct', 'look-left', 'arrival', 'arrival', 'correct', 'run', 'look-left'];
  for (let n = 1; n <= 10; n++) {
    h.answer();
    assert.ok(panel.innerHTML.includes('class="correct-buddy" src="img/adventure/lumo/' + poses[n-1] + '.png"'));
    const friends = [...panel.innerHTML.matchAll(/class="party-cheer-friend" src="([^"]+)"/g)];
    assert.deepEqual(friends.map(match => match[1]), n % 3 === 0 ? [friend.asset] : []);
    h.run('nextQ()');
    assert.equal(panel.innerHTML, '');
  }
  assert.deepEqual(h.inspect('[prof().xp, prof().adventure.earnedUnits, quiz.newVisits]'), [26, 13, []]);
  h.run("renderHome(); go('scr-home')");
  assert.equal(select({outfitId:'auto', friendId:'solo'}), true);
  h.run('startQuiz(false)');
  for (let i=0; i<3; i++) {
    if (i) h.run('nextQ()');
    h.answer();
  }
  assert.match(panel.innerHTML, /correct-special-stars/);
  assert.doesNotMatch(panel.innerHTML, /party-cheer-friend/);
});

test('incorrect answers neither trigger a milestone nor reset the accumulated correct total', () => {
  const h = harness();
  h.run('prof().adventure.introCompleted=true; startQuiz(false)');
  const panel = h.document.getElementById('correct-celebration');
  const answers = [true, true, false, true, false, true, true, true];
  const expected = ['peek', 'clap', 'stars', 'hop', 'peek', 'balloons', 'clap', 'hop'];
  let correct = 0;
  for (const ok of answers) {
    if (!ok) {
      h.answer(false);
      assert.equal(h.inspect('quiz.correct'), correct);
      assert.equal(panel.hidden, true);
      assert.equal(panel.innerHTML, '');
      assert.equal(h.pendingTimerDelays().includes(1350), false);
    }
    h.answer(); correct++;
    assert.equal(h.inspect('quiz.correct'), correct);
    assert.match(panel.innerHTML, new RegExp('data-variant="' + expected[correct - 1] + '"'));
    if (correct === 3 || correct === 6) {
      assert.match(panel.innerHTML, new RegExp(correct === 3 ? 'correct-special-stars' : 'correct-special-balloons'));
    } else assert.doesNotMatch(panel.innerHTML, /correct-special-(stars|balloons)/);
    h.run('nextQ()');
  }
  assert.equal(h.inspect('totalAnswered(prof())'), 8);
  assert.equal(h.inspect('prof().adventure.earnedUnits'), 8);
  assert.equal(h.inspect('prof().stock.length'), 2);
});

test('repeating a milestone answer cannot duplicate or restart its celebration or saved reward', () => {
  const h = harness(); h.run('startQuiz(false)');
  h.answer(); h.run('nextQ()'); h.answer(); h.run('nextQ()'); h.answer();
  const panel = h.document.getElementById('correct-celebration');
  assert.match(panel.innerHTML, /correct-special-stars/);
  const saved = h.storage.raw, html = panel.innerHTML, delays = h.pendingTimerDelays();
  const confetti = h.document.body.querySelectorAll('.confetti').length;
  h.answer(); h.answer(false);
  assert.equal(panel.innerHTML, html);
  assert.deepEqual(h.pendingTimerDelays(), delays);
  assert.equal(h.document.body.querySelectorAll('.confetti').length, confetti);
  assert.equal(h.storage.raw, saved);
  assert.equal(h.inspect('quiz.correct'), 3);
  h.flushTimers();
  assert.equal(panel.hidden, true);
  assert.equal(panel.innerHTML, '');
  h.answer();
  assert.equal(panel.hidden, true, 'an expired celebration cannot be replayed by repeating the answer');
  assert.equal(h.storage.raw, saved);
});

test('the first-use tap hint stays with its completed question and never covers the next one', () => {
  const h = harness();
  h.run('startQuiz(false)');
  const screen = h.document.getElementById('scr-quiz');
  const hint = h.document.getElementById('quiz-tap-hint');
  const next = h.document.getElementById('btnnext');
  for (let i = 0; i < 3; i++) {
    assert.equal(screen.dataset.answered, 'false');
    assert.ok(hint.hidden);
    h.answer(false);
    assert.equal(screen.dataset.answered, 'false');
    const hintLine = h.document.getElementById('qarea').querySelector('.qhint');
    assert.equal(hintLine.dataset.retry, '');
    assert.equal(Number(hintLine.querySelector('.retry-remaining').textContent), 3);
    assert.ok(hint.hidden);
    h.answer();
    assert.equal(screen.dataset.answered, 'true');
    assert.equal(hintLine.dataset.retry, undefined);
    assert.equal(hint.hidden, i >= 2);
    assert.notEqual(h.document.getElementById('toast').style.display, 'block');
    next.click();
  }
  assert.equal(h.inspect('current'), 'scr-result');
  assert.equal(h.inspect('DB.settings.tapHint'), 2);
});

test('the setup road picker spends banked steps only after a choice and starts the chosen lesson on that road', () => {
  const h = harness();
  h.run("setup.lv='B2'; Adventure.addCorrect(prof(),'saved-1'); Adventure.addCorrect(prof(),'saved-2'); go('scr-setup')");
  const picker = h.document.getElementById('setup-departure');
  const start = h.document.getElementById('btnstart');
  const roads = h.document.getElementById('setup-roads');
  const seine = roads.children.find(button => button.dataset.road === 'trocadero--seine');
  assert.equal(picker.hidden, false);
  assert.match(seine.innerHTML, /あと1マス/);
  assert.equal(h.inspect('prof().adventure.activeLeg'), null);
  seine.click();
  assert.equal(h.inspect('current'), 'scr-setup');
  assert.equal(picker.hidden, true);
  assert.equal(h.document.activeElement, start);
  assert.equal(h.inspect('prof().adventure.activeLeg.progressUnits'), 2);
  assert.equal(h.inspect('setup.lv'), 'B2');
  start.click();
  assert.equal(h.inspect('quiz.startEdgeId'), 'trocadero--seine');
  h.answer();
  assert.equal(h.inspect('prof().adventure.currentNodeId'), 'seine');
});

test('after a manual instant arrival, starting a lesson takes the next road and retains leftover steps', () => {
  const h = harness();
  const roads = h.document.getElementById('setup-roads');
  const picker = h.document.getElementById('setup-departure');
  h.run("for(let i=0;i<4;i++) Adventure.addCorrect(prof(),'stored-'+i); go('scr-setup')");
  const seine = roads.children.find(button => button.dataset.road === 'trocadero--seine');
  assert.match(seine.innerHTML, /すぐ/);
  seine.click();
  assert.equal(picker.open, false);
  assert.equal(h.inspect('prof().adventure.currentNodeId'), 'seine');
  assert.equal(h.inspect('prof().adventure.pendingUnits'), 1);
  assert.ok(roads.children.length > 0);
  assert.ok(roads.children.every(button => button.dataset.road.startsWith('seine--')));
  h.document.getElementById('btnstart').click();
  assert.deepEqual(h.inspect('[quiz.startEdgeId,quiz.guided,quiz.startGuided,prof().adventure.pendingUnits]'),
    ['seine--eiffel',false,true,1]);
});

test('special trips keep the manual road picker hidden', () => {
  const special = harness();
  readyForTreasure(special);
  special.run("Adventure.startFinale(prof()); go('scr-setup')");
  assert.equal(special.document.getElementById('setup-departure').hidden, true);
  special.run("for(let i=0;i<10;i++) Adventure.addCorrect(prof(),'castle-'+i); startMemory('eiffel--dawn')");
  assert.equal(special.document.getElementById('setup-departure').hidden, true);
});

test('a fresh profile starts in mixed mode and a resumed grammar profile keeps its unit with the mixed default', () => {
  const second = {...legacyProfile(2), studyGuide:{schemaVersion:1, lastGrammarUnitId:'grammar-3-subjunctive'}};
  const h = harness(JSON.stringify({profiles:[legacyProfile(), second], active:1}));
  const buttons = h.document.querySelectorAll('#dirchoices .choice');
  const selected = () => buttons.filter(b => b.classList.contains('sel')).map(b => b.dataset.dir);
  assert.deepEqual(selected(), ['mix'], 'the initial HTML agrees with the active mode');
  assert.equal(h.inspect('setup.dir'), 'mix');
  h.run('renderProfiles()');
  const profiles = h.document.getElementById('pgrid').children;
  profiles[0].click();
  h.run('renderSetup()');
  assert.deepEqual(selected(), ['mix']);
  const directions = new Set();
  for (const random of [0.25, 0.75]) {
    h.run('Math.random = () => ' + random);
    h.document.getElementById('btnstart').click();
    assert.equal(h.inspect('quiz.settings.dir'), 'mix');
    for (const dir of h.inspect('quiz.qs.map(q => q.dir)')) directions.add(dir);
  }
  assert.deepEqual(directions, new Set(['jf', 'fj']));
  h.run("go('scr-profile'); renderProfiles()");
  h.document.getElementById('pgrid').children[1].click();
  h.run('renderSetup()');
  assert.deepEqual(h.inspect('[setup.dir, setup.unitId]'), ['mix', 'grammar-3-subjunctive']);
  assert.deepEqual(selected(), ['mix']);
  h.document.getElementById('btnstart').click();
  assert.ok(h.inspect("quiz.qs.every(q => q.dir === 'gram')"));
});

test('a legacy traveler previews the same route everywhere and keeps a chosen level across departures', () => {
  const h = harness();
  const el = id => h.document.getElementById(id);
  let home, map, result;
  h.context.AdventureView.renderHomePreview = (_, p, options) => { home = options; };
  h.context.AdventureView.renderMap = (_, p, options) => { map = options; };
  h.context.AdventureView.renderRoundTravel = (_, p, options) => { result = options; };
  const initial = h.inspect('prof().adventure');
  h.run('renderHome(); showMap()');
  assert.equal(home.extras, el('home-journey-extras'));
  assert.equal(home.guidedRoad.id, 'trocadero--seine');
  assert.deepEqual(map.guidedRoad, home.guidedRoad);
  map.onStudy();
  h.document.querySelectorAll('#lvchoices .choice').find(c => c.dataset.lv === 'B2').click();
  for (const id of ['home-journey-status', 'setup-journey']) {
    assert.match(visibleMarkup(el(id).innerHTML), /トロカデロ.*セーヌ川.*3.*マス/);
  }
  assert.deepEqual(h.inspect('prof().adventure'), initial, 'previews never depart or spend steps');
  el('btnstart').click();
  for (const [place, next] of [['seine','eiffel'], ['eiffel','champ-de-mars'], ['champ-de-mars','arc-de-triomphe']]) {
    assert.deepEqual(h.inspect('[quiz.guided,quiz.startGuided,prof().adventure.activeLeg.to]'), [false,true,place]);
    assert.ok(h.inspect('quiz.qs.every(q => q.w.lv === "B2")'));
    if (place !== 'seine') {
      for (const before of [0,10]) {
        h.finish();
        const trip = Adventure.getRoundTravel(h.inspect('prof()'), result);
        assert.deepEqual([trip.kind,trip.beforeUnits,trip.progressUnits,trip.requiredUnits], ['travel',before,before+10,30]);
        el('btnagain').click();
        assert.ok(h.inspect('quiz.qs.every(q => q.w.lv === "B2")'));
      }
    }
    h.finish();
    assert.equal(result.guided, true, 'the travel view shows the next road even for a hand-picked lesson');
    assert.equal(Adventure.getRoundTravel(h.inspect('prof()'), result).nextStop.to, next);
    assert.equal(h.inspect('Object.hasOwn(prof(), "tour")'), false);
    assert.equal(h.inspect('prof().adventure.pendingUnits'), 0);
    el('btnagain').click();
  }
  assert.equal(h.inspect('prof().xp'), 126);
});

test('changing lessons and reloading resume an unfinished road without moving the automatic lesson sequence', () => {
  const h = harness();
  h.run("prof().tour={mode:'normal',stage:2}; prof().adventure.introCompleted=true; startQuiz(false)");
  for (let i=0; i<4; i++) { h.answer(); h.run('nextQ()'); }
  h.run("go('scr-setup'); selectUnit(StudyGuide.getUnit('grammar-3-subjunctive')); startQuiz(false)");
  assert.deepEqual(h.inspect('[quiz.guided,quiz.challenge,quiz.startProgress,quiz.startEdgeId]'),
    [false,false,4,'trocadero--seine']);
  h.answer();
  const fresh = harness(h.storage.raw);
  fresh.run('renderProfiles()');
  fresh.document.getElementById('pgrid').children[0].click();
  fresh.run("go('scr-setup'); startQuiz(false)");
  assert.deepEqual(fresh.inspect('[quiz.settings.unitId,quiz.startProgress,quiz.startEdgeId]'),
    ['grammar-3-subjunctive',5,'trocadero--seine']);
  for (const progress of [15,25]) {
    fresh.finish();
    assert.equal(fresh.inspect('prof().adventure.activeLeg.progressUnits'),progress);
    fresh.document.getElementById('btnagain').click();
  }
  fresh.finish();
  assert.deepEqual(fresh.inspect('[quiz.arrivals,quiz.bonusXP,prof().tour.stage,prof().adventure.pendingUnits]'),
    [['seine'],0,2,5]);
  fresh.document.getElementById('btnagain').click();
  assert.deepEqual(fresh.inspect('[quiz.startEdgeId,quiz.startProgress,quiz.settings.unitId]'),
    ['seine--eiffel',0,'grammar-3-subjunctive']);
});

test('a traveler with every stop visited can loop back to Paris with a chosen course, preserving first visits', () => {
  const p = legacyProfile();
  Adventure.ensure(p).introCompleted = true;
  p.tour = {mode:'free',stage:1};
  for (let i=1; i<Adventure.nodes.length; i++) {
    const road = Adventure.getGuidedRoad(p);
    Adventure.startGuidedRoad(p);
    for (let n=0; n<road.cost; n++) Adventure.addCorrect(p, road.id + ':' + n);
  }
  assert.equal(Object.keys(p.adventure.visited).length, Adventure.nodes.length);
  const h = harness(JSON.stringify({profiles:[p], active:1}));
  h.run("renderHome(); go('scr-setup')");
  assert.match(visibleMarkup(h.document.getElementById('setup-journey').innerHTML), /マルセイユ.*トロカデロ.*30.*マス/);
  assert.match(h.document.getElementById('journal-count').innerHTML, /キャラ 8\/8/);
  assert.equal(h.document.getElementById('setup-departure').hidden, true);
  h.run("setup.lv='はなし'; startQuiz(false)");
  for (const progress of [0,10,20]) {
    assert.deepEqual(h.inspect('[quiz.startEdgeId,quiz.revisit,quiz.startProgress,quiz.settings.lv]'),
      ['marseille--trocadero',true,progress,'はなし']);
    h.finish();
    assert.deepEqual(h.inspect('[quiz.startUnits, quiz.newVisits]'), [p.adventure.earnedUnits + progress, []]);
    h.document.getElementById('btnagain').click();
  }
  assert.deepEqual(h.inspect('[quiz.startEdgeId,prof().adventure.repeatUnits,prof().tour.stage]'),
    ['trocadero--seine',30,1]);
  assert.deepEqual(h.inspect('prof().adventure.visited'), p.adventure.visited);
  assert.deepEqual(h.inspect('prof().adventure.characters'), p.adventure.characters);
});

test('guided trip starts with three, then advances A1, conversation, bonus and the next A1 without banking Paris answers', () => {
  const h = harness(null);
  const el = id => h.document.getElementById(id);
  el('nameinput').value = 'ルモと旅';
  el('btnpcreate').click();
  h.run("go('scr-setup')");
  assert.equal(el('tour-normal').getAttribute('aria-pressed'),'true');
  assert.equal(h.inspect('prof().adventure.activeLeg'),null);
  assert.match(visibleMarkup(el('setup-journey').innerHTML),/セーヌ川.*3.*マス/);
  el('btnstart').click();
  const levelList = () => h.inspect('quiz.qs.map(q=>q.w.lv)');
  for(const [arrivals, n, lv, before, next] of [
    [['seine'],3,'A1',0,/A1/], [[],10,'A1',0,/会話/], [[],10,'はなし',10,/B1.*\+2 XP/]
  ]){
    assert.deepEqual(levelList(),Array(n).fill(lv));
    assert.deepEqual(h.inspect('[quiz.startGuided,quiz.startRequiredUnits,quiz.startProgress]'),[true,n === 3 ? 3 : 30,before]);
    h.finish();
    assert.deepEqual(h.inspect('[quiz.arrivals,prof().adventure.pendingUnits]'),[arrivals,0]);
    assert.match(visibleMarkup(el('btnagain').innerHTML),next);
    el('btnagain').click();
  }
  assert.deepEqual(levelList(),[...Array(7).fill('A1'),'A2','A2','B1']);
  assert.equal(el('qprog').children[9].textContent,'★');
  assert.ok(h.inspect('quiz.qs.every(q=>q.opts.length===4 && q.opts.every(w=>w.lv===q.w.lv))'));
  for(let i=0;i<9;i++){h.answer(); h.run('nextQ()');}
  assert.match(visibleMarkup(el('quiz-subject').innerHTML),/B1.*★ \+2 XP/);
  h.answer(false);
  assert.deepEqual(h.inspect('[quiz.xpEarned,prof().tour.stage,quiz.arrivals]'),[18,2,[]]);
  h.answer(); h.answer();
  const raw = h.storage.raw;
  assert.deepEqual(h.inspect('[quiz.xpEarned,quiz.bonusXP,prof().xp,prof().tour.stage,quiz.arrivals]'),[21,2,67,0,['eiffel']]);
  h.run('nextQ();showResult()');
  assert.match(visibleMarkup(el('result-xp-breakdown').innerHTML),/B1 ボーナス \+2 XP/);
  assert.equal(el('result-xp-earned').textContent,'+21');
  assert.equal(h.storage.raw,raw);
  const restored = harness(raw);
  restored.run("go('scr-setup');startQuiz(false)");
  assert.deepEqual(restored.inspect('[quiz.startEdgeId,prof().xp,quiz.qs.every(q=>q.w.lv==="A1")]'),['eiffel--champ-de-mars',67,true]);
});

test('guided A1 time questions can fill four choices without borrowing A2 words', () => {
  const h = harness();
  const choices = h.inspect(`WORDS.filter(w=>w.lv==='A1' && w.pos==='time').map(w=>
    [w,...distractorsFor(w,WORDS.filter(o=>o.lv==='A1'),true)])`);
  assert.ok(choices.length);
  for(const options of choices){
    assert.equal(new Set(options.map(w=>w.ja)).size,4);
    assert.ok(options.every(w=>w.lv==='A1' && w.cat===options[0].cat));
  }
});

test('easy never escalates, and manually choosing a course or review leaves the guided sequence alone', () => {
  const h = harness();
  const el = id => h.document.getElementById(id);
  h.run("prof().adventure.introCompleted=true; go('scr-setup')");
  assert.equal(el('tour-free').getAttribute('aria-pressed'),'true');
  el('tour-easy').click();
  el('btnstart').click();
  for(const level of ['A1','はなし','A1']){
    assert.ok(h.inspect('quiz.qs.every(q=>q.w.lv==='+JSON.stringify(level)+')'));
    h.finish();
    assert.equal(h.inspect('quiz.xpEarned'),20);
    el('btnagain').click();
  }
  h.run("go('scr-setup'); prof().stock=[wkey(WORDS.find(w=>w.lv==='C2'))]; startQuiz(true)");
  assert.equal(h.inspect('quiz.guided'),false);
  h.finish();
  assert.deepEqual(h.inspect('prof().tour'),{mode:'easy',stage:0});
  h.run("go('scr-setup')");
  h.document.querySelectorAll('#lvchoices .choice').find(c=>c.dataset.lv==='B2').click();
  el('btnstart').click();
  assert.deepEqual(h.inspect('[prof().tour.mode,quiz.guided,quiz.qs.every(q=>q.w.lv==="B2")]'),['free',false,true]);
  h.run("go('scr-setup')");
  el('tour-normal').click();
  h.run("selectUnit(StudyGuide.getUnit('grammar-3-subjunctive')); startQuiz(false)");
  assert.ok(h.inspect('!quiz.guided && quiz.qs.every(q=>q.dir==="gram")'));
});

test('guided travel does not spend the free map balance or replace a special destination', () => {
  const h = harness();
  h.run("prof().adventure.introCompleted=true; for(let n=0;n<18;n++)Adventure.addCorrect(prof(),'saved-'+n); go('scr-setup')");
  h.document.getElementById('tour-normal').click();
  const saved = h.inspect('prof().adventure.pendingLearning');
  h.run("startQuiz(false)");
  assert.deepEqual(h.inspect('[quiz.startProgress,quiz.startRequiredUnits,quiz.arrivals]'),[0,30,[]]);
  h.finish();
  assert.deepEqual(h.inspect('prof().adventure.pendingLearning'),saved);
  assert.equal(h.inspect('prof().adventure.pendingUnits'),18);
  const special = harness();
  readyForTreasure(special);
  special.run("prof().tour={mode:'normal',stage:2}; Adventure.startFinale(prof()); go('scr-setup'); startQuiz(false)");
  assert.equal(special.document.getElementById('tour').hidden,true);
  assert.equal(special.inspect('quiz.guided'),false);
  special.finish();
  assert.deepEqual(special.inspect('[quiz.finaleCompleted,quiz.xpEarned,prof().tour.stage]'),[true,20,2]);
  special.run("startMemory('eiffel--dawn'); startQuiz(false)");
  assert.deepEqual(special.inspect('[quiz.guided,quiz.challenge,Adventure.getMemoryStatus(prof()).activeId]'),[false,false,'eiffel--dawn']);
});

test('guided course choices, a road in progress, and the next lesson survive export and switching travelers', async () => {
  const h = harness(JSON.stringify({profiles:[legacyProfile(1),legacyProfile(2)],active:1}));
  h.run("prof().adventure.introCompleted=true; go('scr-setup')");
  h.document.getElementById('tour-normal').click();
  h.document.getElementById('btnstart').click();
  h.finish();
  h.document.getElementById('btnagain').click();
  h.answer(); h.run("go('scr-profile'); renderProfiles()");
  const first = h.inspect('prof()');
  assert.deepEqual(first.tour,{mode:'normal', stage:1});
  assert.equal(first.adventure.activeLeg.progressUnits,11);
  h.document.getElementById('pgrid').children[1].click();
  h.run("go('scr-setup')");
  assert.equal(h.document.getElementById('tour-free').getAttribute('aria-pressed'),'true');
  h.document.getElementById('tour-easy').click();
  h.document.getElementById('btnexport').click();
  const restored = harness(null);
  restored.importText(await h.downloads.at(-1).text());
  assert.deepEqual(restored.inspect('DB.profiles[0]'),first);
  assert.deepEqual(restored.inspect('DB.profiles[1].tour'),{mode:'easy',stage:0});
  restored.run('renderProfiles()');
  restored.document.getElementById('pgrid').children[0].click();
  restored.run("go('scr-setup');startQuiz(false)");
  assert.deepEqual(restored.inspect('[quiz.startProgress,quiz.startRequiredUnits,quiz.qs[0].w.lv]'),[11,30,'はなし']);
});

test('arrival fanfare waits for the greeting, and leaving early cancels landing sounds', () => {
  const h = harness();
  h.run("AdventureView.renderRoundTravel=(el,p,travel)=>window.trip=travel; setTourMode('normal'); startQuiz(false)");
  h.finish();
  assert.equal(h.inspect("trip.animate"),true);
  const atFinish = h.audio.oscillators.length;
  assert.equal(h.document.querySelectorAll('.confetti').length,0);
  h.run("trip.onStep(1); trip.onStep(2)");
  assert.equal(h.audio.oscillators.length,atFinish+2);
  h.run('trip.onArrival()');
  assert.equal(h.audio.oscillators.length,atFinish+8);
  assert.equal(h.document.querySelectorAll('.confetti').length,18);
  h.document.getElementById('btnagain').click();
  const left = h.audio.oscillators.length;
  h.run('trip.onStep(3); trip.onArrival()');
  assert.equal(h.audio.oscillators.length,left);
  assert.equal(h.document.querySelectorAll('.confetti').length,0);
});

test('either one-way choice applies to every question in the current and next set', () => {
  for (const direction of ['jf', 'fj']) {
    const h = harness();
    h.run('renderSetup()');
    const buttons = h.document.querySelectorAll('#dirchoices .choice');
    buttons.find(b => b.dataset.dir === direction).click();
    assert.deepEqual(buttons.filter(b => b.classList.contains('sel')).map(b => b.dataset.dir), [direction]);
    h.document.getElementById('btnstart').click();
    for (const size of [3, 10]) {
      assert.deepEqual(h.inspect('quiz.qs.map(q => q.dir)'), Array(size).fill(direction));
      if (size === 3) { h.finish(); h.document.getElementById('btnagain').click(); }
    }
  }
});

test('the result shows one continue button between the trip and the XP summary', () => {
  const sections = [...page.matchAll(/\bid="(result-travel|btnagain|result-xp)"/g)];
  assert.deepEqual(sections.map(match => match[1]), ['result-travel', 'btnagain', 'result-xp']);
});

test('the primary result action starts the next ten with the finished settings and saves only the new departure', () => {
  const h = harness();
  h.run("setup.dir='fj'; selectRecommendation('eiffel-numbers'); startQuiz(false)");
  const button = h.document.getElementById('btnagain');
  const selected = h.inspect('quiz.settings');
  for (const [size,progress,next] of [[3,0,"eiffel"],[10,10,"eiffel"],[10,20,"eiffel"],[10,0,"champ-de-mars"]]) {
    assert.equal(h.inspect('quiz.qs.length'), size);
    h.finish();
    assert.equal(h.inspect('current'), 'scr-result');
    assert.match(visibleMarkup(button.innerHTML), /次の10問へ/);
    const previousId = h.inspect('quiz.roundId'), saved = h.storage.raw;
    h.run("setup.dir='jf'; setup.lv='B2'; setup.recommendationId=null");
    button.click();
    assert.equal(h.inspect('current'), 'scr-quiz');
    assert.deepEqual(h.inspect('quiz.settings'), selected);
    assert.ok(h.inspect("quiz.qs.every(q=>q.dir==='fj' && q.w.cat===WorldData.getRecommendation('eiffel-numbers').cat)"));
    assert.deepEqual(h.inspect('[quiz.qs.length, quiz.i, quiz.xpEarned, quiz.results.length]'), [10, 0, 0, 0]);
    const newId = h.inspect('quiz.roundId');
    assert.notEqual(newId, previousId);
    // The automatic departure now persists immediately, before any answers.
    const departure = h.storage.raw;
    const expected = JSON.parse(saved);
    const leg = h.inspect('prof().adventure.activeLeg');
    assert.equal(leg.progressUnits, progress);
    assert.equal(leg.edgeId, next === 'eiffel' ? 'seine--eiffel' : 'eiffel--champ-de-mars');
    expected.profiles[0].adventure.activeLeg = leg;
    assert.deepEqual(JSON.parse(departure), expected);
    button.click();
    assert.equal(h.inspect('quiz.roundId'), newId, 'a repeated tap must not start a second round');
    assert.equal(h.storage.raw, departure);
  }
});

test('a previously saved eight-step manual road keeps its surplus and the next ten travel a new road automatically', () => {
  const h = harness();
  const reports = [];
  h.context.AdventureView.renderRoundTravel = (element, profile, options) => {
    assert.equal(element, h.document.getElementById('result-travel'));
    reports.push(Adventure.getRoundTravel(profile, options));
  };
  h.run("prof().adventure.introCompleted=true; Adventure.selectPath(prof(),'trocadero--eiffel'); prof().adventure.activeLeg.requiredUnits=8; save()");
  h.run("startQuiz(false)");
  h.finish(i => i !== 0);
  const saved = h.storage.raw;
  assert.equal(h.inspect('quiz.xpEarned'), 19);
  assert.equal(h.inspect('prof().adventure.pendingUnits'), 2);
  assert.equal(reports.at(-1).kind, 'arrival');
  assert.equal(reports.at(-1).to, 'eiffel');
  assert.equal(reports.at(-1).progressUnits, 8);
  h.run('showResult()');
  assert.deepEqual(reports.at(-1), reports[0]);
  assert.equal(h.storage.raw, saved);
  h.document.getElementById('btnagain').click();
  assert.equal(h.inspect('quiz.startEdgeId'), 'eiffel--seine');
  assert.equal(h.inspect('quiz.startProgress'), 0);
  h.finish();
  assert.equal(reports.at(-1).kind, 'travel');
  assert.equal(h.inspect('prof().adventure.currentNodeId'), 'eiffel');
  assert.equal(reports.at(-1).progressUnits, 10);
  assert.equal(reports.at(-1).requiredUnits, 30);
  assert.equal(h.inspect('prof().adventure.pendingUnits'), 2);
});

test('illustrated tools switch between real courses, remember the level and keep the question direction independent', () => {
  const h = harness();
  h.run("go('scr-setup')");
  const tools = h.document.querySelectorAll('#scr-setup .study-tool');
  const directions = h.document.querySelectorAll('#dirchoices .choice');
  function choose(kind) { h.document.getElementById('tool-' + kind).click(); }
  function active(kind, level) {
    assert.equal(h.inspect('setup.lv'), level);
    for (const button of tools) {
      const selected = button.id === 'tool-' + kind;
      assert.equal(button.getAttribute('aria-pressed'), String(selected));
      const panel = h.document.getElementById(button.getAttribute('aria-controls'));
      assert.equal(panel.hidden, !selected);
      if (selected) assert.equal(panel.querySelector('.sel').dataset.lv, level);
    }
  }
  assert.equal(tools.length, 5);
  assert.match(page, /<button[^>]*\bdata-dir="mix"[^>]*aria-label="ミックス（両方の向きで遊ぶ）"[^>]*>[\s\S]*?<\/span>ミックス<\/button>/);
  assert.match(page, /id="tool-mixed"[^>]+>[\s\S]*?<span><ruby>教材<rt>きょうざい<\/rt><\/ruby>ミックス<\/span><\/button>/);
  active('vocabulary', 'A1');
  const courses = h.document.querySelectorAll('#lvchoices .choice');
  courses.find(option => option.dataset.lv === 'C2').click();
  directions.find(option => option.dataset.dir === 'jf').click();
  choose('conversation'); active('conversation', 'はなし');
  choose('grammar'); active('grammar', 'ぶんぽう1');
  choose('numbers'); active('numbers', 'numbers');
  choose('mixed'); active('mixed', 'abc');
  assert.equal(h.inspect('setup.dir'), 'jf');
  directions.find(option => option.dataset.dir === 'mix').click();
  active('mixed', 'abc');
  choose('vocabulary'); active('vocabulary', 'C2');
  assert.equal(h.inspect('setup.dir'), 'mix');
  const saved = h.state().db;
  h.run('resetSetupForProfile(prof()); renderSetup()');
  active('vocabulary', 'A1');
  choose('grammar'); choose('vocabulary'); active('vocabulary', 'A1');
  assert.deepEqual(h.state().db, saved);
});

const countingCourses = ['numbers','numerals','quantities'];
function startPractice(h, course) {
  const tool = countingCourses.includes(course) ? 'numbers' : course === 'vocab-mix' ? 'vocabulary' : 'grammar';
  h.run("go('scr-setup')");
  h.document.getElementById('tool-' + tool).click();
  const panel = h.document.getElementById('courses-' + tool);
  assert.equal(panel.hidden, false);
  const choice = panel.querySelectorAll('.choice').find(button => button.dataset.lv === course);
  choice.click();
  assert.equal(choice.getAttribute('aria-pressed'), 'true');
  const limit = visibleMarkup(h.document.getElementById('question-limit-note').innerHTML);
  assert.match(limit, /10問/);
  assert.doesNotMatch(limit, /3問/);
  h.document.getElementById('btnstart').click();
}

function assertBalanced(values, expected) {
  assert.deepEqual(new Set(values), new Set(expected));
  const counts = expected.map(value => values.filter(v => v === value).length);
  assert.ok(Math.max(...counts) - Math.min(...counts) <= 1, JSON.stringify(counts));
}

const practiceTenses = ['現在形', '複合過去', '半過去', '単純未来', '条件法現在'];
for (const course of ['verbs', 'grammar-mix', 'vocab-mix', ...countingCourses]) {
  test(course + ' starts with ten balanced questions and continues on the same thirty-space road without repeats', () => {
    const h = harness(null);
    h.document.getElementById('btnpcreate').click();
    assert.equal(h.inspect('prof().adventure.introCompleted'), false);
    // Repeat the exact draws so the second set must actively exclude the first.
    h.run("DB.settings.quizMode='random'; Math.random = () => 0");
    startPractice(h, course);
    const seen = new Set();
    for (let round = 1; round <= 2; round++) {
      assert.deepEqual(h.inspect('[current, quiz.settings.lv, quiz.intro, quiz.qs.length, quiz.i]'),
        ['scr-quiz', course, false, 10, 0]);
      const questions = h.inspect('quiz.qs');
      for (const q of questions) {
        assert.equal(q.opts.length, 4);
        assert.equal(q.dir === 'gram', course !== 'vocab-mix');
        assert.equal(Boolean(q.w.verb), course === 'verbs');
      }
      for (const key of h.inspect('quiz.qs.map(q => wkey(q.w))')) {
        assert.ok(!seen.has(key), 'repeated question: ' + key);
        seen.add(key);
      }
      if (course === 'verbs') {
        assertBalanced(questions.map(q => q.w.tense), practiceTenses);
        assertBalanced(questions.map(q => q.w.person), [0, 1, 2, 3, 4, 5]);
        assert.equal(new Set(questions.map(q => q.w.verb)).size, 10);
      } else if (countingCourses.includes(course)) {
        const digits = questions.filter(q => q.w.numberKind === 'numeral').map(q => Number(q.w.ja));
        assert.equal(digits.length, course === 'numbers' ? 5 : course === 'numerals' ? 10 : 0);
        if (digits.length) {
          assert.ok(digits.some(n => n < 20));
          assert.ok(digits.some(n => n >=20 && n < 70));
          assert.ok(digits.some(n => n >=70 && n < 100));
          assert.ok(digits.some(n => n >=100));
        }
        const nouns = questions.filter(q => q.w.numberKind !== 'numeral');
        assert.equal(new Set(nouns.map(q => q.w.key.split(':')[2])).size, nouns.length);
        if (nouns.length) assertBalanced(nouns.map(q => q.w.numberKind), ['direct','unit']);
      } else {
        assertBalanced(questions.map(q => q.w.lv), course === 'grammar-mix'
          ? ['ぶんぽう1', 'ぶんぽう2', 'ぶんぽう3'] : ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']);
      }
      h.finish();
      assert.equal(h.inspect('current'), 'scr-result');
      const saved = JSON.parse(h.storage.raw).profiles[0];
      assert.equal(saved.xp, 20 * round);
      assert.equal(saved.adventure.earnedUnits, 10 * round);
      assert.equal(saved.adventure.introCompleted, true);
      assert.equal(saved.adventure.currentNodeId, 'trocadero');
      assert.equal(saved.adventure.activeLeg.to, 'seine');
      assert.equal(saved.adventure.activeLeg.requiredUnits, 30);
      assert.equal(saved.adventure.activeLeg.progressUnits, round * 10);
      assert.equal(saved.adventure.pendingUnits, 0);
      const again = h.document.getElementById('btnagain');
      assert.match(visibleMarkup(again.innerHTML), /次の10問へ/);
      if (round === 1) again.click();
    }
  });
}

test('counting teaches the selected meaning, scores retries once and restores the original question after a backup', async () => {
  const h = harness();
  startPractice(h, 'numbers');
  const {w,opts,ansIdx} = h.inspect('quiz.qs[0]');
  const wrong = opts[(ansIdx+1)%4].fr;
  const area = h.document.getElementById('qarea');
  assert.equal(area.dataset.kind, 'number');
  assert.ok(visibleMarkup(area.innerHTML).includes(w.ja));
  assert.equal(h.document.querySelectorAll('#opts .opt').length, 4);
  h.answer(false);
  h.flushTimers();
  const feedback = visibleMarkup(h.document.getElementById('retry-feedback').innerHTML);
  assert.ok(feedback.includes(NumberPractice.questions.find(q => q.fr === wrong).ja));
  assert.ok(feedback.includes(w.retryHint));
  assert.equal(h.speech.at(-1), wrong);
  assert.deepEqual(h.inspect('[quiz.i, quiz.answered, prof().xp, prof().stock]'), [0,false,0,[w.key]]);
  h.answer();
  h.flushTimers();
  assert.equal(h.speech.at(-1), w.fr);
  assert.equal(area.querySelector('.count-prompt').textContent, w.cue);
  assert.match(h.document.getElementById('expl-heading').textContent, /かぞえかた/);
  assert.equal(h.document.getElementById('expltext').textContent, w.note);
  h.run('nextQ()');
  for(let i=1;i<10;i++) { h.answer(); h.run('nextQ()'); }
  assert.deepEqual(h.inspect('[quiz.xpEarned, quiz.earned, prof().stock, lvlProgress(prof(),"A1")]'), [19,10,[w.key],0]);
  const recap = visibleMarkup(h.document.getElementById('result-guide').innerHTML);
  assert.match(recap, /numerals [45] \/ 5.*もの・人.*入れ物・単位/);
  const reload = harness(h.storage.raw);
  reload.document.getElementById('btnexport').click();
  const restored = harness(null);
  restored.importText(await reload.downloads[0].text());
  restored.document.getElementById('pgrid').children[0].click();
  restored.document.getElementById('btnstock').click();
  assert.ok(visibleMarkup(restored.document.getElementById('stocklist').children[0].innerHTML).includes(w.ja));
  restored.document.getElementById('btnreview').click();
  assert.deepEqual(restored.inspect('quiz.qs[0].w'), w);
  restored.finish();
  assert.deepEqual(restored.inspect('prof().stock'), []);
});

function assertVerbTranslation(h, w) {
  const html = h.document.getElementById('qarea').innerHTML;
  assert.match(w.jaSentence, /。$/, w.key);
  assert.match(html, /class="verb-translation"/);
  assert.ok(visibleMarkup(html).includes(w.jaSentence), w.key);
}

function assertVerbPrompt(h, w) {
  const area = h.document.getElementById('qarea');
  assert.equal(area.dataset.kind, 'verb');
  assert.match(area.innerHTML, new RegExp('<ruby>' + w.tense + '<rt>[ぁ-ん]+</rt>'));
  assertVerbTranslation(h, w);
  // The full sentence may itself contain the verb gloss. Both labels must remain.
  const prompt = visibleMarkup(area.innerHTML).replace(w.jaSentence, '').replaceAll('&#39;', "'");
  for (const part of [w.verb, w.ja, w.q]) assert.ok(prompt.includes(part), part);
  assert.equal(h.document.querySelectorAll('#opts .opt').length, 4);
}

test('all verb distractors teach a matching subject or the contrasting tense without giving away the solution', () => {
  const h = harness();
  const explain = h.run('verbRetryHTML');
  for (const w of VerbPractice.questions) {
    for (const form of w.d) {
      const feedback = visibleMarkup(explain(w, form)).replaceAll('&#39;', "'");
      assert.ok(feedback.startsWith(form + ' は '), w.key);
      const subjects = w.tbl.r.filter(row => row[1] === form).map(row => row[0]);
      if (subjects.length) assert.ok(feedback.includes(subjects.join(' / ')), w.key);
      else {
        const other = VerbPractice.questions.filter(q => q.verb === w.verb && q.person === w.person && q.fr === form);
        assert.equal(other.length, 1, w.key);
        assert.ok(feedback.includes(other[0].tense), w.key);
      }
      assert.ok(!feedback.includes(w.full));
    }
  }
});

test('verb retries speak the chosen form and keep the exact verb, tense and person in saved review', async () => {
  const h = harness();
  startPractice(h, 'verbs');
  const { w, opts, ansIdx } = h.inspect('quiz.qs[0]');
  assert.match(w.key, /^verb:/);
  assertVerbPrompt(h, w);
  const wrong = (ansIdx + 1) % 4;
  const choices = h.document.querySelectorAll('#opts .opt');
  const filled = h.document.getElementById('qarea').querySelector('.verb-filled');
  choices[wrong].click();
  h.flushTimers();
  assertVerbTranslation(h, w);
  assert.equal(filled.innerHTML, '');
  assert.ok(h.document.getElementById('retry-feedback').innerHTML.includes(opts[wrong].fr));
  assert.deepEqual(h.speech, [opts[wrong].fr]);
  assert.deepEqual(h.inspect('[quiz.i, quiz.answered, prof().xp, prof().adventure.earnedUnits]'), [0, false, 0, 0]);
  assert.deepEqual(JSON.parse(h.storage.raw).profiles[0].stock, [w.key]);
  choices[ansIdx].click();
  h.flushTimers();
  assertVerbTranslation(h, w);
  assert.equal(visibleMarkup(filled.innerHTML).replaceAll('&#39;', "'"), w.full);
  assert.equal(h.speech.at(-1), w.full);
  h.document.getElementById('answer-detail').querySelector('.speakbtn').click();
  assert.deepEqual(h.speech.slice(-2), [w.full, w.full]);
  assert.equal(h.document.getElementById('expltext').textContent, w.note);
  assert.match(h.document.getElementById('expltbl').innerHTML, /class="hirow"/);
  h.run('nextQ()');
  for (let i = 1; i < 10; i++) {
    assertVerbPrompt(h, h.inspect('quiz.qs[quiz.i].w'));
    h.answer();
    h.run('nextQ()');
  }
  assert.deepEqual(h.inspect('[quiz.xpEarned, quiz.earned, prof().stock]'), [19, 10, [w.key]]);
  const results = h.document.getElementById('rlist').children;
  assert.equal(results.length, 10);
  h.inspect('quiz.qs').forEach(({ w: word }, i) => {
    assert.ok(visibleMarkup(results[i].innerHTML).includes(word.jaSentence), word.key);
  });
  const recap = visibleMarkup(h.document.getElementById('result-guide').innerHTML);
  for (const tense of practiceTenses) {
    assert.ok(recap.includes(tense + (tense === w.tense ? ' 1 / 2' : ' 2 / 2')), recap);
  }
  assert.deepEqual(h.inspect("['ぶんぽう1','ぶんぽう2','ぶんぽう3'].map(lv => lvlProgress(prof(), lv))"), [0, 0, 0]);
  const reloaded = harness(h.storage.raw);
  assert.deepEqual(reloaded.inspect('prof().words')[w.key], { c: 0, w: 1 });
  reloaded.document.getElementById('btnexport').click();
  const restored = harness(null);
  restored.importText(await reloaded.downloads[0].text());
  restored.document.getElementById('pgrid').children[0].click();
  restored.document.getElementById('btnstock').click();
  const rows = restored.document.getElementById('stocklist').children;
  assert.equal(rows.length, 1);
  const caption = visibleMarkup(rows[0].innerHTML);
  for (const part of [w.verb, w.ja, w.tense, w.jaSentence]) assert.ok(caption.includes(part), part);
  restored.document.getElementById('btnreview').click();
  assert.deepEqual(restored.inspect('[quiz.review, quiz.qs.length, quiz.qs[0].w]'), [true, 1, w]);
  assertVerbPrompt(restored, w);
  restored.finish();
  const reviewed = restored.document.getElementById('rlist').children[0];
  assert.ok(visibleMarkup(reviewed.innerHTML).includes(w.jaSentence), w.key);
  const saved = JSON.parse(restored.storage.raw).profiles[0];
  assert.deepEqual(saved.stock, []);
  assert.deepEqual(saved.words[w.key], { c: 1, w: 1 });
  assert.equal(saved.xp, 21);
  assert.equal(saved.adventure.earnedUnits, 11);
});

test('external topics and units select their illustrated group and survive a detour to another tool', () => {
  const h = harness();
  h.run("selectRecommendation('carnet-where')");
  const selected = h.inspect('setup');
  assert.equal(h.document.getElementById('tool-vocabulary').getAttribute('aria-pressed'), 'true');
  h.run("selectUnit(StudyGuide.forLevel('ぶんぽう2')[0])");
  const unitId = h.inspect('setup.unitId');
  assert.equal(h.document.getElementById('tool-grammar').getAttribute('aria-pressed'), 'true');
  h.document.getElementById('tool-vocabulary').click();
  assert.deepEqual(h.inspect('setup'), selected);
  h.document.getElementById('tool-grammar').click();
  assert.equal(h.inspect('setup.unitId'), unitId);
  h.document.getElementById('btnstart').click();
  assert.equal(h.inspect('quiz.settings.unitId'), unitId);
});

test('the nine phrasebook choices start full rounds in the advertised curriculum category', () => {
  const h = harness();
  h.run('prof().adventure.introCompleted=true');
  const topics = h.inspect('phrasebookGroups.flatMap(([,lessons])=>lessons.map(item=>({id:item.id,lv:item.lv,cat:item.cat})))');
  assert.equal(topics.length, 9);
  const select = h.document.getElementById('phrasebook-topic');
  for (const topic of topics) {
    select.value = topic.id;
    select.listeners.change[0]();
    assert.equal(h.document.getElementById('phrasebook-sample').hidden, false);
    h.run('startQuiz(false)');
    const questions = h.inspect('quiz.qs');
    assert.equal(questions.length, 10);
    assert.equal(new Set(questions.map(q => q.w.fr + '::' + q.w.ja)).size, 10);
    assert.ok(questions.every(q => q.w.lv === topic.lv && q.w.cat === topic.cat && q.opts.length === 4), topic.id);
  }
});

test('a spoken example is revealed after a successful retry and is cleared for the next word', () => {
  const h = harness();
  h.run("prof().adventure.introCompleted=true; selectRecommendation('carnet-where'); startQuiz(false)");
  const example = h.document.getElementById('question-example');
  const text = h.inspect('quiz.qs[0].w.example.fr');
  assert.ok(example.hidden);
  h.answer(false);
  assert.ok(example.hidden);
  h.answer(true);
  assert.equal(example.hidden, false);
  const speakers = example.querySelectorAll('.example-audio');
  assert.equal(speakers.length, 1);
  speakers[0].click();
  assert.equal(h.speech.at(-1), text);
  assert.equal(h.inspect('quiz.xpEarned'), 1);
  h.run('nextQ()');
  assert.ok(example.hidden);
  assert.equal(example.querySelectorAll('.example-audio').length, 0);
});

test('review continues with the remaining count, then offers the selected study set once the box is empty', () => {
  const h = harness();
  h.run("prof().adventure.introCompleted=true; setup.lv='ぶんぽう3'; setup.unitId='grammar-3-subjunctive'; prof().stock=WORDS.filter(w=>w.lv==='A1').slice(0,12).map(wkey); startQuiz(true)");
  const button = h.document.getElementById('btnagain');
  h.finish();
  assert.match(visibleMarkup(button.innerHTML), /復習の次の2問へ/);
  button.click();
  assert.deepEqual(h.inspect('[quiz.review, quiz.qs.length]'), [true, 2]);
  h.finish();
  assert.match(visibleMarkup(button.innerHTML), /通常クイズへ/);
  button.click();
  assert.deepEqual(h.inspect('[current, quiz.review, quiz.qs.length]'), ['scr-quiz', false, 10]);
  assert.ok(h.inspect("quiz.qs.every(q => q.w.cat==='せつぞくほう' && q.dir==='gram')"));
  assert.equal(h.alerts.length, 0);
});

test('a new round restarts celebration milestones while lifetime travel remains cumulative', () => {
  const h = harness(); h.run('startQuiz(false)'); h.finish();
  h.document.getElementById('btnagain').click();
  const panel = h.document.getElementById('correct-celebration');
  assert.equal(h.inspect('quiz.correct'), 0);
  for (let total = 1; total <= 3; total++) {
    h.answer();
    assert.match(panel.innerHTML, new RegExp('data-variant="' + ['peek', 'clap', 'stars'][total - 1] + '"'));
    if (total === 3) {
      assert.match(panel.innerHTML, /correct-special-stars/);
      assert.doesNotMatch(panel.innerHTML, /correct-special-balloons/);
    } else assert.doesNotMatch(panel.innerHTML, /correct-special-(stars|balloons)/);
    if (total < 3) h.run('nextQ()');
  }
  assert.equal(h.inspect('prof().adventure.earnedUnits'), 6);
  assert.equal(h.inspect('quiz.correct'), 3);
});

test('calm and reduced motion suppress all five reactions while preserving the six correct answers', () => {
  for (const mode of ['calm', 'reduced']) {
    const h = harness();
    h.run("prof().adventure.introCompleted=true; " + (mode === 'calm' ? "prof().adventure.effectsMode='calm'" : "window.matchMedia=()=>({matches:true})"));
    h.run('startQuiz(false)');
    const panel = h.document.getElementById('correct-celebration');
    for (let total = 1; total <= 6; total++) {
      h.answer();
      assert.equal(panel.hidden, true, mode);
      assert.equal(panel.innerHTML, '', mode);
      assert.equal(h.document.body.querySelectorAll('.confetti').length, 0, mode);
      assert.equal(h.pendingTimerDelays().includes(1100), false, mode);
      assert.equal(h.pendingTimerDelays().includes(1350), false, mode);
      h.run('nextQ()');
    }
    assert.equal(h.inspect('quiz.correct'), 6, mode);
    assert.equal(JSON.parse(h.storage.raw).profiles[0].adventure.earnedUnits, 6, mode);
  }
});

test('mode changes and profile navigation cancel special effects without replaying them', () => {
  const h = harness();
  h.run('prof().adventure.introCompleted=true; startQuiz(false)');
  h.answer(); h.run('nextQ()'); h.answer(); h.run('nextQ()'); h.answer();
  const panel = h.document.getElementById('correct-celebration');
  assert.match(panel.innerHTML, /correct-special-stars/);
  h.run("setEffects('calm')");
  assert.equal(panel.hidden, true);
  assert.equal(panel.innerHTML, '');
  assert.equal(h.pendingTimerDelays().includes(1350), false);
  h.run("setEffects('rich')"); h.flushTimers();
  assert.equal(panel.hidden, true, 'restoring rich mode does not replay the answered question');
  for (let i = 0; i < 3; i++) { h.run('nextQ()'); h.answer(); }
  assert.match(panel.innerHTML, /correct-special-balloons/);
  h.document.getElementById('btnback').click();
  h.document.getElementById('whochip').click();
  assert.equal(h.inspect('current'), 'scr-profile');
  assert.equal(panel.hidden, true);
  assert.equal(panel.innerHTML, '');
  assert.equal(h.pendingTimerDelays().includes(1350), false);
  assert.equal(h.document.body.querySelectorAll('.confetti').length, 0);
  h.run("DB.profiles.push(newProfile('別の人','🐰')); renderProfiles()");
  h.document.getElementById('pgrid').children[1].click();
  h.run('startQuiz(false)'); h.answer();
  assert.match(panel.innerHTML, /data-variant="peek"/, 'a different profile starts with its own first reaction');
  assert.doesNotMatch(panel.innerHTML, /correct-special-(stars|balloons)/);
  h.flushTimers();
  assert.equal(panel.hidden, true);
  assert.equal(h.inspect('DB.profiles[0].adventure.earnedUnits'), 6);
  assert.equal(h.inspect('prof().adventure.earnedUnits'), 1);
});

test('treasure completion takes priority over each ordinary reaction and both milestone reactions', () => {
  for (const correctTotal of [1, 2, 3, 4, 6, 9]) {
    const h = harness(); readyForTreasure(h);
    h.run("Adventure.startFinale(prof()); for(let i=0;i<" + (10 - correctTotal) + ";i++) Adventure.addCorrect(prof(),'prior-treasure-'+i); save(); startQuiz(false)");
    for (let total = 1; total <= correctTotal; total++) {
      h.answer();
      if (total < correctTotal) h.run('nextQ()');
    }
    const panel = h.document.getElementById('correct-celebration');
    assert.equal(h.inspect('quiz.correct'), correctTotal);
    assert.equal(h.inspect('quiz.finaleCompleted'), true);
    assert.equal(h.inspect('prof().adventure.finale.correctCount'), 10);
    assert.match(panel.innerHTML, /TRÉSOR/);
    assert.match(panel.innerHTML, /data-variant="treasure"/);
    assert.match(panel.innerHTML, /src="img\/adventure\/lumo\/correct\.png"/);
    assert.doesNotMatch(panel.innerHTML, /party-cheer-friend/);
    assert.doesNotMatch(panel.innerHTML, /correct-special-(stars|balloons)/);
    assert.ok(h.pendingTimerDelays().includes(1100));
    const saved = h.storage.raw;
    h.answer();
    assert.equal(h.storage.raw, saved);
  }
});

test('each ordinary reaction expires without advancing, scoring again or replaying on a repeated answer', () => {
  for (const [correctTotal, variant] of [[1, 'peek'], [2, 'clap'], [4, 'hop']]) {
    const h = harness();
    h.run('prof().adventure.introCompleted=true; startQuiz(false)');
    for (let total = 1; total <= correctTotal; total++) {
      h.answer();
      if (total < correctTotal) h.run('nextQ()');
    }
    const panel = h.document.getElementById('correct-celebration');
    assert.match(panel.innerHTML, new RegExp('data-variant="' + variant + '"'));
    const before = h.state(), saved = h.storage.raw, writes = h.storage.writes;
    h.flushTimers();
    assert.equal(panel.hidden, true);
    assert.equal(panel.innerHTML, '');
    assert.equal(h.document.body.querySelectorAll('.confetti').length, 0);
    assert.deepEqual(h.state(), before, 'finishing the animation does not advance or change the question');
    h.answer(); h.answer(false);
    assert.equal(panel.hidden, true, 'an answered question cannot start another entrance');
    assert.equal(panel.innerHTML, '');
    assert.equal(h.storage.raw, saved);
    assert.equal(h.storage.writes, writes);
  }
});

test("the third real correct answer unlocks a bicycle once and its selection survives reload", () => {
  const h=harness(); h.run('startQuiz(false)'); h.finish();
  assert.deepEqual(h.inspect('quiz.vehicleUnlocks'),['bicycle']);
  assert.equal(h.inspect("Adventure.getVehicles(prof()).find(v=>v.id==='bicycle').unlocked"),true);
  h.run("Adventure.setVehicle(prof(),'bicycle'); save()");
  const fresh=harness(h.storage.raw);
  assert.equal(fresh.inspect('prof().adventure.vehicleId'),'bicycle');
  fresh.run('startQuiz(false)'); fresh.answer();
  assert.deepEqual(fresh.inspect('quiz.vehicleUnlocks'),[]);
});

function readyForTreasure(h){
  h.run(`{
    const p=prof(); Adventure.ensure(p); p.adventure.introCompleted=true;
    let event=0;
    for(const target of ['eiffel','mont-saint-michel','chambord','marseille','versailles']){
      Adventure.selectPath(p,p.adventure.currentNodeId+'--'+target);
      while(p.adventure.activeLeg) Adventure.addCorrect(p,'prepare-'+(++event));
    }
    save();
  }`);
}

function readyForMemories(h){
  readyForTreasure(h);
  h.run("Adventure.startFinale(prof()); for(let i=0;i<10;i++) Adventure.addCorrect(prof(),'memory-unlock-'+i); save(); go('scr-home')");
}

test('postgame cards advance through real retries and report a single reward with the normal XP result', () => {
  const h=harness(); readyForMemories(h);
  h.run("startMemory('eiffel--dawn'); startQuiz(false)");
  assert.equal(h.inspect('quiz.qs.length'),10);
  h.answer(false);
  assert.equal(h.inspect("Adventure.getMemoryStatus(prof()).cards.find(c=>c.id==='eiffel--dawn').progress"),0);
  h.answer();
  const savedOnce=h.storage.raw; h.answer();
  assert.equal(h.storage.raw,savedOnce);
  for(let i=1;i<10;i++){h.run('nextQ()');h.answer();}
  assert.match(h.document.getElementById('correct-celebration').innerHTML,/SOUVENIR/);
  assert.match(h.document.getElementById('correct-celebration').innerHTML, /src="img\/adventure\/lumo\/run\.png"/);
  assert.deepEqual(h.inspect('quiz.memoryCompleted'),['eiffel--dawn']);
  assert.equal(h.inspect('quiz.qs[quiz.i].memoryCompletedId'),'eiffel--dawn');
  assert.equal(h.inspect('quiz.xpEarned'),19);
  assert.equal(h.inspect('prof().xp'),19);
  h.run('nextQ()');
  assert.equal(h.inspect('current'),'scr-result');
  assert.equal(h.inspect('Adventure.getMemoryStatus(prof()).collectedCount'),1);
  const saved=h.storage.raw;
  h.run('showResult(); showResult()');
  assert.equal(h.storage.raw,saved,'showing a reward never awards it again');
  const fresh=harness(saved);
  assert.equal(fresh.inspect('Adventure.getMemoryStatus(prof()).displayId'),'eiffel--dawn');
  assert.equal(fresh.inspect('Adventure.getMemoryStatus(prof()).completedTrips'),1);
  assert.equal(fresh.inspect('prof().xp'),19);
});

test('postgame progress survives a changed destination and reload without auto-selecting another card', () => {
  const h=harness(); readyForMemories(h);
  h.run("startMemory('eiffel--dawn'); startQuiz(false)");
  for(let i=0;i<3;i++){h.answer();h.run('nextQ()');}
  h.run("go('scr-home'); startMemory('trocadero--sunset'); startQuiz(false)");
  for(let i=0;i<2;i++){h.answer();h.run('nextQ()');}
  const fresh=harness(h.storage.raw);
  assert.equal(fresh.inspect('Adventure.getMemoryStatus(prof()).activeId'),'trocadero--sunset');
  fresh.run("startMemory('eiffel--dawn'); startQuiz(false)");
  assert.equal(fresh.inspect("Adventure.getMemoryStatus(prof()).cards.find(c=>c.id==='eiffel--dawn').progress"),3);
  fresh.finish();
  const status=fresh.inspect('Adventure.getMemoryStatus(prof())');
  assert.equal(status.activeId,null);
  assert.equal(status.cards.find(c=>c.id==='eiffel--dawn').completions,1);
  assert.equal(status.cards.find(c=>c.id==='eiffel--dawn').progress,0,'remaining answers stay ordinary learning after card completion');
  assert.equal(status.cards.find(c=>c.id==='trocadero--sunset').progress,2);
});

test('postgame updates stay inside the active profile and survive the real backup controls', async () => {
  const h=harness(JSON.stringify({profiles:[legacyProfile(1),legacyProfile(2)],active:1,settings:{sound:false}}));
  readyForMemories(h);
  h.run("startMemory('eiffel--starlight'); startQuiz(false)");h.finish();
  h.run("displayMemory('eiffel--starlight'); go('scr-profile'); renderProfiles()");
  h.document.getElementById('pgrid').children[1].click();
  assert.equal(h.inspect('Adventure.getMemoryStatus(prof()).unlocked'),false);
  h.run('startQuiz(false)');h.answer();
  assert.equal(h.inspect("Object.hasOwn(prof().adventure,'postgame')"),false);
  h.document.getElementById('btnexport').click();
  const backup=await h.downloads.at(-1).text();
  const receiver=harness();receiver.importText(backup);
  assert.equal(receiver.alerts.length,0);
  const raw=JSON.parse(receiver.storage.raw);
  assert.equal(raw.profiles[0].adventure.postgame.displayId,'eiffel--starlight');
  assert.equal(raw.profiles[0].adventure.postgame.records['eiffel--starlight'].completions,1);
  assert.equal(raw.profiles[1].adventure.postgame,undefined);
  assert.deepEqual(raw.profiles.map(p=>p.xp),[20,2]);
});

test('failed saves keep the postgame award recoverable and cannot count it twice', () => {
  const h=harness();readyForMemories(h);
  h.run("startMemory('eiffel--sunset'); startQuiz(false)");
  for(let i=0;i<9;i++){h.answer();h.run('nextQ()');}
  const saved=h.storage.raw;
  h.storage.fail=true;h.answer();
  assert.equal(h.storage.raw,saved);
  assert.equal(h.inspect('Adventure.getMemoryStatus(prof()).collectedCount'),1);
  h.storage.fail=false;h.run('save(); nextQ(); showResult()');
  assert.equal(JSON.parse(h.storage.raw).profiles[0].adventure.postgame.records['eiffel--sunset'].completions,1);
  assert.equal(JSON.parse(h.storage.raw).profiles[0].xp,20);
});

test("the final treasure counts new real answers, preserves mistakes and resumes across reload", () => {
  const h=harness(); readyForTreasure(h);
  assert.equal(h.inspect('Adventure.getFinaleStatus(prof()).unlocked'),true);
  h.run('Adventure.startFinale(prof()); startQuiz(false)');
  assert.equal(h.inspect('quiz.qs.length'),10);
  for (let i = 0; i < 9; i++) { h.answer(); h.run('nextQ()'); }
  h.answer(false);
  h.run('nextQ()');
  assert.equal(h.inspect('quiz.results.length'), 9, 'the last wrong answer is not a completed question');
  assert.equal(h.inspect('prof().adventure.finale.correctCount'),9);
  assert.equal(h.inspect('prof().adventure.finale.completedAt'),null);
  assert.equal(h.inspect('prof().stock.length'),1);
  const fresh=harness(h.storage.raw);
  fresh.run('startQuiz(true)'); fresh.answer();
  assert.equal(fresh.inspect('prof().adventure.finale.correctCount'),10);
  assert.equal(fresh.inspect('quiz.finaleCompleted'),true);
  assert.equal(fresh.inspect('prof().adventure.finale.active'),false);
  assert.equal(fresh.inspect('prof().stock.length'),0);
  const saved=fresh.storage.raw;
  fresh.answer(); fresh.run('nextQ(); showResult(); showResult()');
  assert.equal(fresh.storage.raw,saved,'duplicate answer/result cannot award treasure again');
  fresh.run('startQuiz(false)'); fresh.answer();
  assert.equal(fresh.inspect('prof().adventure.finale.correctCount'),10);
  assert.equal(fresh.inspect('quiz.finaleCompleted'),false);
});

test('a stale tab cannot erase another profile’s saved answers when selecting a profile', () => {
  const initial = JSON.stringify({ profiles: [legacyProfile(1), legacyProfile(2)], active: 1, settings: {} });
  const first = harness(initial), stale = harness(initial);
  let shared = initial;
  for (const h of [first, stale]) Object.defineProperty(h.storage, 'raw', { get: () => shared, set: value => { shared = value; } });
  first.run('startQuiz(false)'); first.finish();
  const saved = shared;
  stale.run('renderProfiles()'); stale.document.getElementById('pgrid').children[1].click();
  assert.equal(shared, saved, 'profile selection must not overwrite the other tab’s completed round');
  assert.equal(stale.inspect('storageLocked'), true);
  assert.equal(stale.inspect('unreadableBackup'), saved);
  assert.equal(stale.inspect('prof().id'), 2, 'the local screen keeps its own chosen profile');
  assert.equal(stale.inspect('DB.profiles[0].adventure.earnedUnits'), 0, 'no implicit merge or reload occurs');
  stale.run('startQuiz(false)'); stale.answer();
  assert.equal(stale.inspect('prof().adventure.earnedUnits'), 1, 'local learning remains available for export');
  assert.equal(shared, saved);
  assert.match(stale.inspect('storageProblem'), /未保存/);
  assert.equal(JSON.parse(shared).profiles[0].adventure.earnedUnits, 3);
});

test('external removal is protected even before its storage event arrives', () => {
  const h = harness(); h.run('startQuiz(false)'); h.answer();
  h.storage.raw = null;
  h.run('nextQ()'); h.answer();
  assert.equal(h.storage.raw, null);
  assert.equal(h.inspect('storageLocked'), true);
  assert.equal(h.inspect('totalAnswered(prof())'), 2);
  assert.equal(h.inspect('unreadableBackup'), null);
  assert.equal(h.document.getElementById('retry-save').hidden, true);
  assert.equal(h.document.getElementById('recover-original-export').hidden, true);
  assert.equal(h.run('save()'), false, 'retry cannot recreate externally removed storage');
});

test('an initially empty tab cannot replace another tab’s first saved profile', () => {
  const h = harness(null);
  const other = harness(); other.run('save()');
  h.storage.raw = other.storage.raw;
  h.document.getElementById('nameinput').value = 'この画面';
  h.document.getElementById('btnpcreate').click();
  assert.equal(h.storage.raw, other.storage.raw);
  assert.equal(h.inspect('storageLocked'), true);
  assert.equal(h.inspect('DB.profiles.length'), 1);
  assert.equal(h.inspect('prof().name'), 'この画面');
  assert.notEqual(h.inspect('prof().id'), JSON.parse(h.storage.raw).profiles[0].id);
});

test('an identical saved value succeeds without a write; delayed events cannot lock a newer save', () => {
  const h = harness();
  h.run("DB.settings.kana=false");
  h.storage.raw = h.run('JSON.stringify(DB)');
  h.storage.fail = true;
  assert.equal(h.run('save()'), true, 'identical data does not need a storage write');
  assert.equal(h.storage.writes, 0);
  assert.equal(h.inspect('storageBaseline'), h.storage.raw);
  h.run('DB.settings.kana=true');
  h.storage.raw = h.run('JSON.stringify(DB)');
  h.dispatchStorage();
  assert.equal(h.inspect('storageLocked'), false, 'an external identical value is not a conflict');
  assert.equal(h.inspect('storageBaseline'), h.storage.raw);
  assert.equal(h.storage.writes, 0);
  h.dispatchStorage({ newValue: 'an older queued notification' });
  assert.equal(h.inspect('storageLocked'), false);
  h.storage.fail = false; h.run('startQuiz(false)'); h.answer();
  h.dispatchStorage({ newValue: null });
  assert.equal(h.inspect('storageLocked'), false);
  assert.equal(h.inspect('storageBaseline'), h.storage.raw);
});

test('storage notifications protect a snapshot and never silently unlock a conflict', () => {
  const h = harness();
  const baseline = h.storage.raw;
  const changed = JSON.parse(baseline); changed.profiles[0].name = '別の画面';
  h.storage.raw = JSON.stringify(changed);
  h.dispatchStorage({ key: 'another-key' });
  h.dispatchStorage({ storageArea: {} });
  assert.equal(h.inspect('storageLocked'), false);
  h.dispatchStorage();
  assert.equal(h.inspect('storageLocked'), true);
  assert.equal(h.inspect('prof().name'), 'テスト1');
  const protectedRaw = h.inspect('unreadableBackup');
  h.storage.raw = baseline;
  h.dispatchStorage();
  assert.equal(h.run('save()'), false);
  assert.equal(h.inspect('unreadableBackup'), protectedRaw, 'the protected snapshot is retained');
  assert.equal(h.storage.raw, baseline);
});

test('a storage clear event protects the current screen without inventing an original file', () => {
  const h = harness(); h.run('save()');
  h.storage.raw = null; h.dispatchStorage({ key: null });
  assert.equal(h.inspect('storageLocked'), true);
  h.run('exportOriginalRecords()');
  assert.equal(h.downloads.length, 0);
  assert.equal(h.inspect('DB.profiles.length'), 1);
});

test('a failed write keeps its baseline and cannot overwrite an external update on retry', () => {
  const h = harness(); h.run('save(); startQuiz(false)');
  const baseline = h.storage.raw;
  h.storage.fail = true; h.answer();
  assert.equal(h.inspect('storageBaseline'), baseline);
  assert.equal(h.inspect('storageLocked'), false);
  const external = JSON.parse(baseline); external.profiles[0].name = '保存先';
  const externalRaw = JSON.stringify(external);
  h.storage.raw = externalRaw; h.storage.fail = false;
  assert.equal(h.run('save()'), false);
  assert.equal(h.storage.raw, externalRaw);
  assert.equal(h.inspect('prof().adventure.earnedUnits'), 1);
  assert.equal(h.inspect('unreadableBackup'), externalRaw);
  assert.equal(h.inspect('storageLocked'), true);
});

test('a temporary read failure never writes blindly and can retry against the unchanged baseline', () => {
  const h = harness(); h.run('save(); startQuiz(false)');
  const baseline = h.storage.raw, writes = h.storage.writes;
  h.storage.readFail = true; h.answer();
  assert.equal(h.storage.writes, writes);
  assert.equal(h.storage.raw, baseline);
  assert.equal(h.inspect('storageBaseline'), baseline);
  assert.equal(h.inspect('storageLocked'), false);
  h.storage.readFail = false;
  assert.equal(h.run('save()'), true);
  assert.equal(JSON.parse(h.storage.raw).profiles[0].adventure.earnedUnits, 1);
});

test('a corrupted source and newly learned local records can both be exported independently', async () => {
  const original = '{broken original';
  const h = harness(original);
  h.document.getElementById('nameinput').value = '救出用';
  h.document.getElementById('btnpcreate').click();
  h.run('startQuiz(false)'); h.answer();
  h.document.getElementById('recover-export').click();
  h.document.getElementById('recover-original-export').click();
  assert.equal(h.downloads.length, 2);
  const current = JSON.parse(await h.downloads[0].text());
  assert.equal(current.profiles[0].name, '救出用');
  assert.equal(current.profiles[0].adventure.earnedUnits, 1);
  assert.equal(await h.downloads[1].text(), original);
  assert.equal(h.storage.raw, original);
  assert.equal(h.storage.writes, 0);
  assert.equal(h.document.getElementById('retry-save').hidden, true);
  assert.equal(h.document.getElementById('recover-original-export').hidden, false);
  assert.match(h.inspect('storageProblem'), /未保存/);
  assert.deepEqual(h.createdElements.filter(el => el.tagName === 'A').map(el => el.download), ['furansugo-quiz-kiroku.json', 'furansugo-quiz-original.json']);
});

test('conflicting valid storage and the current answered quiz export without merging or writes', async () => {
  const h = harness(); h.run('startQuiz(false)');
  const external = JSON.parse(h.storage.raw); external.profiles[0].name = '外部の記録';
  const externalRaw = JSON.stringify(external);
  h.storage.raw = externalRaw; h.answer();
  h.run('exportRecords(); exportOriginalRecords()');
  const current = JSON.parse(await h.downloads[0].text());
  assert.equal(current.profiles[0].name, 'テスト1');
  assert.equal(current.profiles[0].adventure.earnedUnits, 1);
  assert.equal(await h.downloads[1].text(), externalRaw);
  assert.equal(h.storage.raw, externalRaw);
});

test('an explicit successful import clears protection and sets the exact committed baseline', () => {
  const h = harness('{broken');
  const candidate = JSON.stringify({ profiles: [legacyProfile(9)], active: 9, settings: { kana: false } });
  h.importText(candidate);
  assert.equal(h.alerts.length, 0);
  assert.equal(h.inspect('storageLocked'), false);
  assert.equal(h.inspect('unreadableBackup'), null);
  assert.equal(h.inspect('storageProblem'), null);
  assert.equal(h.inspect('storageBaseline'), h.storage.raw);
  assert.equal(h.inspect('DB.active'), 9);
  assert.equal(h.inspect('current'), 'scr-profile');
  h.run('startQuiz(false)'); h.answer();
  assert.equal(JSON.parse(h.storage.raw).profiles[0].adventure.earnedUnits, 1);
  assert.equal(h.document.getElementById('recover-original-export').hidden, true);
});

test('a failed import leaves the live quiz, protected source, and baseline unchanged', () => {
  const h = harness(); h.run('save(); startQuiz(false)'); h.answer();
  const external = JSON.parse(h.storage.raw); external.profiles[0].name = '外部';
  h.storage.raw = JSON.stringify(external); h.dispatchStorage();
  const before = h.inspect('({DB,quiz,storageBaseline,unreadableBackup,storageLocked})'), raw = h.storage.raw;
  h.importText('{bad file');
  h.storage.fail = true;
  h.importText(JSON.stringify({ profiles: [legacyProfile(9)], active: 9, settings: {} }));
  assert.equal(h.alerts.length, 2);
  assert.deepEqual(h.inspect('({DB,quiz,storageBaseline,unreadableBackup,storageLocked})'), before);
  assert.equal(h.storage.raw, raw);
});

test('all story choices change the scene and ending, with working artwork and narrated French', () => {
  const h = harness(), el = id => h.document.getElementById(id);
  const images = new Set(), endings = new Set();
  function checkPage(n) {
    assert.equal(el('story-number').textContent, n + ' / 4');
    for (const id of ['story-title', 'story-copy', 'story-ja']) {
      const markup = el(id).innerHTML;
      assert.doesNotMatch(markup.replace(/<ruby>[^<]+<rt>[ぁ-ゖー]+<\/rt><\/ruby>/gu, ''), /[\p{Script=Han}\[\]{}]/u);
    }
    const art = el('story-art').src;
    assert.equal(readFileSync(join(__dirname, '..', art)).toString('ascii', 8, 12), 'WEBP');
    images.add(art);
    const phrase = el('story-fr').textContent;
    assert.ok(phrase.trim());
    el('story-read').click();
    assert.equal(h.speech.at(-1), phrase);
  }
  h.run('DB.settings.sound = false');
  el('btntut').click();
  for (const cover of el('story-books').children) {
    for (const choice of ['story-a', 'story-b']) {
      cover.click(); checkPage(1);
      el('btntutnext').click(); checkPage(2);
      const count = h.speech.length;
      el(choice).click();
      assert.equal(h.speech.length, count, 'sound off suppresses automatic choice reading');
      checkPage(3);
      el('btntutnext').click(); checkPage(4);
      endings.add(el('story-copy').innerHTML);
      el('story-library').click();
    }
  }
  assert.equal(images.size, 15);
  assert.equal(endings.size, 6);
});

test('a new traveler sees the three opening scenes before reading either branch of story one from home', () => {
  const h = harness(null), el = id => h.document.getElementById(id);
  el('nameinput').value = 'そら<&>';
  el('btnpcreate').click();
  assert.deepEqual(h.inspect('[current, prof().tut]'), ['scr-opening', 1]);
  assert.equal(JSON.parse(h.storage.raw).profiles[0].tut, 1);
  const before = h.inspect('prof()');
  assert.ok(el('opening-name').textContent.includes(before.name));
  for (let scene = 1; scene <= 3; scene++) {
    assert.equal(h.inspect('current'), 'scr-opening');
    el('opening-next').click();
  }
  assert.equal(h.inspect('current'), 'scr-home');
  assert.deepEqual(h.inspect('prof()'), before);
  el('btntut').click();
  assert.ok(!el('story-shelf').hidden && el('story-reader').hidden);
  el('story-books').children[0].click();
  assert.equal(h.inspect('current'), 'scr-tutorial');
  assert.ok(el('story-shelf').hidden && !el('story-reader').hidden);
  const first = el('story-copy').innerHTML;
  assert.ok(first);
  el('btntutnext').click();
  const choice = el('story-copy').innerHTML;
  assert.ok(choice.includes('そら&lt;&amp;&gt;'));
  assert.ok(!choice.includes(before.name));
  function readBranch(button) {
    el(button).click();
    const french = el('story-fr').textContent, count = h.speech.length;
    assert.ok(french.trim());
    el('story-read').click();
    assert.deepEqual(h.speech.slice(count), [french]);
    return el('story-copy').innerHTML;
  }
  const branchA = readBranch('story-a');
  el('story-prev').click();
  assert.equal(el('story-copy').innerHTML, choice);
  const branchB = readBranch('story-b');
  assert.notEqual(branchA, branchB);
  el('btntutnext').click();
  assert.equal(h.inspect('current'), 'scr-tutorial');
  assert.notEqual(el('story-copy').innerHTML, branchB);
  el('btntutnext').click();
  assert.equal(h.inspect('current'), 'scr-home');
  el('btntut').click();
  el('story-books').children[0].click();
  assert.equal(el('story-copy').innerHTML, first);
  el('btntutclose').click();
  assert.equal(h.inspect('current'), 'scr-home');
  assert.deepEqual(h.inspect('prof()'), before);
});

test('a returning profile without a tutorial flag can skip the opening and only sees it once', () => {
  const pending = {...legacyProfile(), xp:31};
  delete pending.tut;
  const h = harness(JSON.stringify({profiles:[pending, legacyProfile(2)], active:2}));
  const before = h.inspect('DB.profiles'), el = id => h.document.getElementById(id);
  h.run('renderProfiles()');
  el('pgrid').children[0].click();
  assert.equal(h.inspect('current'), 'scr-opening');
  assert.ok(el('opening-name').textContent.includes(pending.name));
  el('opening-next').click();
  el('opening-skip').click();
  assert.equal(h.inspect('current'), 'scr-home');
  assert.deepEqual(JSON.parse(h.storage.raw).profiles, [{...before[0], tut:1}, before[1]]);

  const restored = harness(h.storage.raw);
  restored.run('renderProfiles()');
  for (const index of [0, 1]) {
    restored.document.getElementById('pgrid').children[index].click();
    assert.deepEqual(restored.inspect('[current, prof().id]'), ['scr-home', before[index].id]);
    restored.document.getElementById('whochip').click();
  }
});

test('the painted star reveals the castle and Bonjour lights the road with optional speech', () => {
  for (const sound of [true, false]) {
    const h = harness(null), el = id => h.document.getElementById(id);
    h.run('DB.settings.sound = ' + sound);
    el('btnopening').click();
    const visible = () => ['star', 'castle', 'road'].filter(scene => {
      const art = el('flight-' + scene);
      assert.equal(art.hidden, el('flight-' + scene + '-line').hidden);
      return !art.hidden;
    });
    assert.deepEqual(visible(), ['star']);
    el('opening-star').click();
    assert.deepEqual(visible(), ['castle']);
    assert.match(el('opening-next').innerHTML, /Bonjour/);
    assert.deepEqual(h.speech, []);
    el('opening-next').click();
    assert.deepEqual(visible(), ['road']);
    assert.deepEqual(h.speech, sound ? ['Bonjour !'] : []);
    el('opening-skip').click();
    el('btnopening').click();
    assert.deepEqual(visible(), ['star']);
  }
});

test('the anonymous opening preview always returns to profile selection without saving or consuming a first visit', () => {
  const first = legacyProfile();
  delete first.tut;
  for (const initial of [null, JSON.stringify({profiles:[first], active:1})]) {
    const h = harness(initial), el = id => h.document.getElementById(id);
    h.run('renderProfiles()');
    const before = h.inspect('DB'), writes = h.storage.writes;
    for (const skip of [true, false]) {
      el('btnopening').click();
      assert.equal(h.inspect('current'), 'scr-opening');
      assert.ok(!el('opening-name').textContent.includes(first.name));
      el('opening-next').click();
      if (skip) el('opening-skip').click();
      else {
        el('opening-next').click();
        assert.equal(h.inspect('current'), 'scr-opening');
        el('opening-next').click();
      }
      assert.equal(h.inspect('current'), 'scr-profile');
      assert.deepEqual(h.inspect('DB'), before);
      assert.equal(h.storage.raw, initial);
      assert.equal(h.storage.writes, writes);
    }
  }
});

test('the home bookshelf opens all three stories and reading or closing leaves saved learning and travel intact', () => {
  const h = harness(), el = id => h.document.getElementById(id);
  h.run('startQuiz(false)');
  h.finish(i => i !== 0);
  el('btnhome2').click();
  const before = h.inspect('prof()'), raw = h.storage.raw, openings = new Set();
  el('btntut').click();
  const books = el('story-books');
  assert.equal(books.children.length, 3);
  for (let i = 0; i < 3; i++) {
    assert.equal(h.inspect('current'), 'scr-tutorial');
    assert.ok(!el('story-shelf').hidden && el('story-reader').hidden);
    assert.equal(books.children[i].tagName, 'BUTTON');
    books.children[i].click();
    assert.ok(el('story-shelf').hidden && !el('story-reader').hidden);
    openings.add(el('story-copy').innerHTML);
    el('btntutnext').click();
    el('story-a').click();
    el('btntutnext').click();
    assert.equal(h.inspect('current'), 'scr-tutorial');
    el('story-library').click();
  }
  assert.equal(openings.size, 3);
  assert.ok(!el('story-shelf').hidden && el('story-reader').hidden);
  el('btntutclose').click();
  assert.equal(h.inspect('current'), 'scr-home');
  assert.deepEqual(h.inspect('prof()'), before);
  assert.equal(h.storage.raw, raw);
});

test('grammar reader searches all levels, speaks plain French and resets local exercises without writing records', () => {
  const h = harness(), el = id => h.document.getElementById(id);
  h.run("renderHome(); go('scr-home')");
  const before = h.inspect('DB'), raw = h.storage.raw;
  el('btngrammar').click();
  assert.equal(h.inspect('current'), 'scr-grammar');
  const menu = el('reader-menu'), search = el('reader-search'), list = el('reader-list');
  const find = value => {
    search.value = value;
    for (const listener of search.listeners.input) listener({target:search});
  };
  assert.equal(list.children[0].getAttribute('aria-current'), 'page');
  menu.click();
  assert.equal(menu.getAttribute('aria-expanded'), 'true');
  find('zzzzzzzzzzzz');
  assert.equal(list.children.length, 0);
  assert.equal(el('reader-empty').hidden, false);
  find('ETRE');
  assert.ok(el('reader-empty').hidden);
  const lesson = h.context.GrammarLessons.find(item => item.id === 'grammar-2-past-etre');
  assert.ok(list.children.some(button => button.dataset.unit === 'grammar-1-etre'));
  list.children.find(button => button.dataset.unit === lesson.id).click();
  assert.equal(search.value, '');
  assert.equal(menu.getAttribute('aria-expanded'), 'false');
  assert.equal(el('reader-heading').textContent, lesson.title);
  assert.equal(h.document.activeElement, el('reader-heading'));
  const examples = el('reader-examples'), [sentence, meaning] = lesson.examples[0];
  assert.equal(examples.querySelector('.reader-ja').textContent, meaning);
  el('reader-translate').click();
  assert.equal(el('reader-translate').getAttribute('aria-pressed'), 'true');
  assert.ok(examples.classList.contains('reader-french-only'));
  examples.children[0].children.find(node => node.tagName === 'BUTTON').click();
  assert.deepEqual(h.speech, [sentence.replaceAll('*', '')]);

  const [, , correct, other, reason] = lesson.check, choices = el('reader-choices');
  const wrong = choices.children.find(b => b.textContent === other);
  const right = choices.children.find(b => b.textContent === correct);
  wrong.click();
  assert.ok(wrong.disabled && !right.disabled);
  assert.ok(el('reader-feedback').textContent.includes(reason));
  assert.match(el('reader-prompt').innerHTML, /___/);
  right.click();
  assert.ok(choices.children.every(b => b.disabled));
  assert.ok(right.classList.contains('is-right'));
  assert.match(el('reader-prompt').innerHTML, /<mark>/);
  assert.doesNotMatch(el('reader-prompt').innerHTML, /___/);
  el('reader-key').open = true;
  el('reader-answer').children[0].children.find(node => node.tagName === 'BUTTON').click();
  assert.equal(h.speech.at(-1), lesson.task[1].replaceAll('*', ''));
  el('reader-next').click();
  assert.equal(el('reader-key').open, false);
  assert.equal(el('reader-feedback').textContent, '');
  assert.ok(choices.children.every(b => !b.disabled));
  el('reader-prev').click();
  assert.equal(el('reader-heading').textContent, lesson.title);
  assert.match(el('reader-prompt').innerHTML, /___/);
  assert.deepEqual(h.inspect('DB'), before);
  assert.equal(h.storage.raw, raw);
});

test('grammar reader restores the active profile’s own unit with translations visible and a fresh check', () => {
  const second = {...legacyProfile(2), studyGuide:{schemaVersion:1, lastGrammarUnitId:'grammar-3-subjunctive'}};
  const h = harness(JSON.stringify({profiles:[legacyProfile(), second], active:1}));
  const el = id => h.document.getElementById(id), before = h.inspect('DB.profiles');
  h.run("renderHome(); go('scr-home')");
  el('btngrammar').click();
  el('reader-next').click();
  el('reader-translate').click();
  el('reader-choices').children[0].click();
  el('reader-key').open = true;
  el('whochip').click();
  el('pgrid').children[1].click();
  el('btngrammar').click();
  const active = el('reader-list').children.find(b => b.getAttribute('aria-current') === 'page');
  assert.equal(active.dataset.unit, second.studyGuide.lastGrammarUnitId);
  assert.equal(el('reader-translate').getAttribute('aria-pressed'), 'false');
  assert.ok(!el('reader-examples').classList.contains('reader-french-only'));
  assert.equal(el('reader-feedback').textContent, '');
  assert.equal(el('reader-key').open, false);
  assert.deepEqual(h.inspect('DB.profiles'), before);
});

test('grammar reader starts exactly the selected lesson despite a guided challenge and reopens it after results', () => {
  const profile = {...legacyProfile(), tour:{mode:'normal', stage:2}};
  Adventure.ensure(profile).introCompleted = true;
  const h = harness(JSON.stringify({profiles:[profile], active:1})), el = id => h.document.getElementById(id);
  const unit = StudyGuide.getUnit('grammar-3-subjunctive');
  h.run("renderHome(); go('scr-home')");
  assert.ok(h.inspect('tourPlan(prof()).challenge'));
  el('btngrammar').click();
  el('reader-levels').children.find(b => b.dataset.lv === unit.lv).click();
  el('reader-list').children.find(b => b.dataset.unit === unit.id).click();
  const heading = el('reader-heading').textContent;
  assert.ok(h.inspect('tourPlan(prof()).challenge'), 'reading alone keeps guided mode');
  el('reader-quiz').click();
  assert.deepEqual(h.inspect('[current, quiz.guided, quiz.settings.unitId, quiz.qs.length]'), ['scr-quiz', false, unit.id, 10]);
  assert.ok(h.inspect('quiz.qs').every(q => q.dir === 'gram' && q.w.lv === unit.lv && q.w.cat === unit.cat));
  h.finish(i => i !== 0);
  assert.deepEqual(h.inspect('[current, prof().studyGuide.lastGrammarUnitId, quiz.xpEarned, quiz.earned]'),
    ['scr-result', unit.id, 19, 10]);
  const saved = h.inspect('DB'), raw = h.storage.raw;
  assert.equal(el('course-result').hidden, false);
  el('course-reread').click();
  assert.equal(h.inspect('current'), 'scr-grammar');
  assert.equal(el('reader-heading').textContent, heading);
  assert.equal(el('reader-feedback').textContent, '');
  assert.deepEqual(h.inspect('DB'), saved);
  assert.equal(h.storage.raw, raw);
});

test('grammar reader moves from the three-question introduction to the next explanation and resumes per profile', () => {
  const [first, second] = StudyGuide.units;
  const h = harness(JSON.stringify({profiles:[legacyProfile(),legacyProfile(2)],active:1}));
  const el = id => h.document.getElementById(id);
  h.run("renderHome(); go('scr-home')");
  el('btngrammar').click();
  el('reader-quiz').click();
  assert.deepEqual(h.inspect('[quiz.settings.unitId, quiz.qs.length, prof().studyGuide.readerUnitId]'), [first.id, 3, first.id]);
  h.finish(i => i !== 0);
  assert.equal(el('course-result').hidden, false);
  assert.equal(el('btnagain').hidden, true);
  el('btnagain').click();
  assert.equal(h.inspect('current'), 'scr-result', 'the hidden ordinary action cannot bypass the next lesson');
  assert.match(el('course-score').textContent, /2\s*\/\s*3/);
  assert.equal(el('course-review').hidden, false);
  const [missed] = el('course-examples').children;
  assert.equal(el('course-examples').children.length, 1);
  assert.equal(missed.querySelector('.reader-ja').textContent, h.inspect('quiz.results[0].w.ja'));
  missed.children.find(child => child.tagName === 'BUTTON').click();
  assert.equal(h.speech.at(-1), h.inspect('quiz.results[0].w.full'));
  assert.ok(el('course-next').textContent.includes(second.title));
  const before = h.inspect('DB');
  el('course-next').click();
  assert.deepEqual(h.inspect('[current, quiz]'), ['scr-grammar', null]);
  assert.equal(el('reader-heading').textContent, h.context.GrammarLessons[1].title);
  assert.match(el('reader-progress').textContent, /\b0\s*\/\s*48/);
  // Following the course changes only the bookmark, not ordinary setup, XP or travel.
  before.profiles[0].studyGuide.readerUnitId = second.id;
  assert.equal(before.profiles[0].studyGuide.lastGrammarUnitId, first.id);
  assert.deepEqual(h.inspect('DB'), before);
  assert.deepEqual(JSON.parse(h.storage.raw).profiles[0].studyGuide, before.profiles[0].studyGuide);

  const resumed = harness(h.storage.raw), get = id => resumed.document.getElementById(id);
  resumed.run('renderProfiles()');
  for(const [profile, expected] of [[1, first], [0, second]]){
    get('pgrid').children[profile].click();
    get('btngrammar').click();
    const active = get('reader-list').children.find(b => b.getAttribute('aria-current') === 'page');
    assert.equal(active.dataset.unit, expected.id);
    if(profile === 1) get('whochip').click();
  }
  get('reader-quiz').click();
  assert.deepEqual(resumed.inspect('[quiz.settings.unitId, quiz.qs.length]'), [second.id, 10]);
  const restored = harness(null);
  restored.importText(h.storage.raw);
  assert.deepEqual(restored.inspect('DB.profiles.map(p => p.studyGuide)'), before.profiles.map(p => p.studyGuide));
});

test('grammar reader can repeat the lesson before progressing, without counting one unit twice', () => {
  const h = harness(), el = id => h.document.getElementById(id);
  h.run("renderHome(); go('scr-home')");
  el('btngrammar').click();
  el('reader-quiz').click();
  h.finish();
  for (const [firstTries, totalXP] of [[8, 24], [10, 44]]){
    const previous = h.inspect('quiz.roundId');
    el('course-repeat').click();
    assert.notEqual(h.inspect('quiz.roundId'), previous);
    assert.deepEqual(h.inspect('[current, quiz.settings.unitId, quiz.qs.length]'), ['scr-quiz', 'grammar-1-etre', 10]);
    h.finish(i => i < firstTries);
    assert.equal(el('course-result').hidden, false);
    assert.ok(el('course-score').textContent.includes(firstTries + ' / 10'));
    assert.equal(el('course-review').hidden, firstTries === 10);
    assert.equal(el('course-examples').children.length, 10 - firstTries);
    if(firstTries < 10) el('course-review').open = true;
    else assert.equal(el('course-review').open, false);
    assert.equal(h.inspect('prof().xp'), totalXP);
    const saved = h.storage.raw;
    h.run('showResult()');
    assert.equal(h.storage.raw, saved);
  }
  el('course-next').click();
  assert.match(el('reader-progress').textContent, /\b1\s*\/\s*48/);
  assert.equal(el('reader-heading').textContent, h.context.GrammarLessons[1].title);
});

test('grammar reader links all 48 units across levels, then revisits outstanding mistakes and offers a fresh pass', () => {
  const h = harness(), el = id => h.document.getElementById(id);
  h.run("prof().adventure.introCompleted=true; renderHome(); go('scr-home')");
  el('btngrammar').click();
  const units = StudyGuide.units;
  for (const [i, unit] of units.entries()){
    assert.equal(h.inspect('current'), 'scr-grammar');
    assert.equal(el('reader-heading').textContent, h.context.GrammarLessons[i].title);
    el('reader-quiz').click();
    assert.deepEqual(h.inspect('[quiz.settings.unitId,quiz.qs.length]'), [unit.id,10]);
    h.finish(q => i !== 1 || q !== 0);
    assert.equal(el('course-result').hidden, false);
    assert.ok(h.context.GrammarLessons[i].recap);
    assert.equal(el('course-recap').textContent, h.context.GrammarLessons[i].recap);
    const target = units[i+1] || units[1];
    assert.ok(el('course-next').textContent.includes(target.title), unit.id);
    el('course-next').click();
    assert.equal(h.inspect('prof().studyGuide.readerUnitId'), target.id);
  }
  assert.match(el('reader-progress').textContent, /48\s*\/\s*48/);
  assert.equal(h.inspect('prof().stock.length'), 1);
  assert.equal(h.inspect('prof().studyGuide.readerCatchUp'), true);
  el('reader-quiz').click();
  h.finish();
  assert.equal(h.inspect('prof().stock.length'), 0);
  assert.match(el('course-next').textContent, /最初から読む\s+être/);
  el('course-reread').click();
  el('reader-levels').children.find(b => b.dataset.lv === units.at(-1).lv).click();
  el('reader-list').children.find(b => b.dataset.unit === units.at(-1).id).click();
  el('reader-quiz').click();
  h.finish();
  el('course-next').click();
  assert.equal(el('reader-heading').textContent, h.context.GrammarLessons[0].title);
  assert.equal(h.inspect('prof().studyGuide.readerCatchUp === true'), false);
});

test('after the final chapter the reader fills gaps, then links the remaining review lessons without restarting the syllabus', () => {
  const h = harness(), units = StudyGuide.units, el = id => h.document.getElementById(id);
  h.run(`
    prof().adventure.introCompleted = true;
    for (const w of WORDS.filter(w => w.pos === 'gram')) {
      const index = StudyGuide.units.findIndex(u => w.lv === u.lv && w.cat === u.cat);
      if (index !== 2 && index !== 8) prof().words[wkey(w)] = { c:1, w:0 };
      if (index === 13 || index === 18) prof().stock.push(wkey(w));
    }
    renderHome(); go('scr-home');
  `);
  el('btngrammar').click();
  el('reader-levels').children.find(b => b.dataset.lv === units.at(-1).lv).click();
  el('reader-list').children.find(b => b.dataset.unit === units.at(-1).id).click();
  for (const [from,to] of [[units.length-1,2],[2,8],[8,13],[13,18],[18,0],[0,1]]){
    el('reader-quiz').click();
    assert.equal(h.inspect('quiz.settings.unitId'), units[from].id);
    h.finish();
    el('course-next').click();
    assert.equal(el('reader-heading').textContent, h.context.GrammarLessons[to].title);
    assert.equal(h.inspect('prof().studyGuide.readerCatchUp === true'), to > 1);
  }
});

test('grammar reader wraps to the earliest unfinished unit and leaves ordinary and review rounds alone', () => {
  const h = harness(), el = id => h.document.getElementById(id);
  h.run("prof().adventure.introCompleted=true; renderHome(); go('scr-home')");
  el('btngrammar').click();
  el('reader-quiz').click();
  h.finish();
  el('course-reread').click();
  const last = StudyGuide.units.at(-1);
  el('reader-levels').children.find(b => b.dataset.lv === last.lv).click();
  el('reader-list').children.find(b => b.dataset.unit === last.id).click();
  el('reader-quiz').click();
  h.finish(i => i !== 0);
  assert.ok(el('course-next').textContent.includes(StudyGuide.units[1].title));
  el('btnresultreview').click();
  assert.equal(h.inspect('quiz.review'), true);
  h.finish();
  assert.equal(el('course-result').hidden, true);
  assert.equal(el('btnagain').hidden, false);
  el('course-next').click();
  assert.equal(h.inspect('current'), 'scr-result', 'old course actions no longer apply');
  assert.equal(h.inspect('prof().studyGuide.readerUnitId'), last.id);
  el('btnresultstudy').click();
  el('btnstart').click();
  assert.equal(h.inspect('quiz.settings.unitId'), last.id);
  h.finish();
  assert.equal(el('course-result').hidden, true);
  assert.equal(el('btnagain').hidden, false);
  const links = el('result-guide').querySelectorAll('.reader-return');
  assert.equal(links.length, 1);
  links[0].click();
  assert.equal(el('reader-heading').textContent, h.context.GrammarLessons.at(-1).title);
});

// The test DOM does not implement native dialog or details behavior.
function hintDialogStub(el) {
  const dialog = el('quiz-hint-dialog');
  dialog.open = false;
  dialog.showModal = () => { dialog.open = true; };
  dialog.close = () => {
    dialog.open = false;
    for (const listener of dialog.listeners.close || []) listener({target:dialog});
  };
  return dialog;
}

for (const source of ['unit', 'reader', 'grammar-mix', 'review']) {
  test('grammar hints stay on the current question before an answer and during retries in ' + source, () => {
    const h = harness(), el = id => h.document.getElementById(id);
    const hint = el('quiz-hint'), dialog = hintDialogStub(el), detail = el('hint-detail');
    if(source === 'reader'){
      h.run("renderHome(); go('scr-home')");
      el('btngrammar').click();
      el('reader-quiz').click();
    }else if(source === 'review'){
      h.run("prof().stock=StudyGuide.units.slice(-2).map(u=>wkey(WORDS.find(w=>w.lv===u.lv && w.cat===u.cat))); startQuiz(true)");
    }else if(source === 'grammar-mix'){
      h.run("setup.lv='grammar-mix'; startQuiz(false)");
    }else{
      h.run("selectUnit(StudyGuide.getUnit('grammar-2-imperfect')); startQuiz(false)");
    }

    function readHint(){
      const before = h.state(), raw = h.storage.raw;
      const {w} = before.quiz.qs[before.quiz.i];
      const unit = StudyGuide.units.find(u => u.lv === w.lv && u.cat === w.cat);
      const lesson = h.context.GrammarLessons.find(l => l.id === unit.id);
      assert.ok(!hint.hidden && !hint.disabled);
      hint.click();
      assert.equal(dialog.open, true);
      assert.ok(el('hint-topic').textContent.includes(unit.title));
      assert.equal(el('hint-lead').textContent, lesson.hint);
      assert.equal(el('hint-translation').textContent, w.ja);
      detail.open = true;
      for(const listener of detail.listeners.toggle || []) listener({target:detail});
      assert.equal(el('hint-note').textContent, w.note);
      el('hint-close').click();
      assert.equal(dialog.open, false);
      assert.deepEqual(h.state(), before);
      assert.equal(h.storage.raw, raw);
    }

    readHint();
    h.answer(false);
    const rejected = h.inspect('quiz.qs[0].rejectedIndices[0]');
    readHint();
    assert.ok(h.document.querySelectorAll('#opts .opt')[rejected].disabled);
    h.answer();
    assert.equal(hint.disabled, true);
    assert.deepEqual(h.inspect('[quiz.i, quiz.results.length, quiz.results[0].retried, quiz.xpEarned]'), [0,1,true,1]);
    el('btnnext').click();
    assert.equal(h.inspect('quiz.i'), 1);
    assert.equal(detail.open, false);
    readHint();
    h.answer();
    assert.deepEqual(h.inspect('[quiz.results.length, quiz.results[1].retried, quiz.xpEarned]'), [2,false,3]);
  });
}

test('Japanese hints skip opening punctuation and avoid categories that give the answer away', () => {
  const h = harness();
  for (const w of curriculum.WORDS.filter(w => w.pos !== 'gram')) {
    if (w.ja === w.cat) assert.ok(!h.context.questionClue(w, 'fj').includes(w.ja), w.fr);
    if (/^[「(〜]/.test(w.ja)) {
      const clue = h.context.questionClue(w, 'fj');
      assert.doesNotMatch(clue, /「[「(〜]」/, w.fr);
    }
  }
});

for (const [lv, dir] of [['A1','jf'], ['A1','fj'], ['はなし','jf'], ['はなし','fj'],
                         ['verbs','gram'], ['numerals','gram'], ['quantities','gram']]) {
  test('optional hints use the active prompt, keep the answer folded and block scoring in ' + lv + '/' + dir, () => {
    const h = harness(), el = id => h.document.getElementById(id);
    const dialog = hintDialogStub(el);
    h.run(`prof().tour={mode:'free',stage:0}; setup.lv='${lv}'; setup.dir='${dir}'; startQuiz(false)`);
    const before = h.state(), writes = h.storage.writes;
    const q = before.quiz.qs[0], w = q.w;
    assert.equal(q.dir, dir);
    el('quiz-hint').click();
    assert.equal(dialog.open, true);
    assert.equal(el('hint-detail').open, false);
    assert.equal(el('hint-guide').hidden, true);
    assert.equal(el('hint-question').textContent, w.q || (dir === 'fj' ? h.run('frDisplay(quiz.qs[0].w)') : w.ja));
    const lead = el('hint-lead').textContent;
    if (w.verb) {
      assert.ok(lead.includes(w.tbl.f));
      assert.ok(lead.includes(w.tbl.r[w.person][0]));
      assert.match(el('hint-table').innerHTML, /<table/);
    } else if (w.numberKind) {
      assert.equal(lead, w.retryHint);
    } else {
      if (dir !== 'fj' || w.cat !== w.ja) assert.ok(lead.includes(w.cat));
      assert.ok(lead.includes(dir === 'fj' ? '日本語' : w.pos === 'n' ? '冠詞' : 'フランス語'));
    }
    el('hint-detail').open = true;
    assert.ok(el('hint-solution').innerHTML.includes(h.run('frenchHTML(frDisplay(quiz.qs[0].w))')));
    assert.ok(el('hint-solution').innerHTML.includes(h.run('esc(quiz.qs[0].w.jaSentence || quiz.qs[0].w.ja)')));
    assert.equal(el('hint-note').textContent, w.note || '');
    h.answer(false);
    h.answer();
    assert.deepEqual(h.state(), before);
    assert.equal(h.storage.writes, writes);
    el('hint-close').click();
    h.answer();
    assert.equal(h.inspect('quiz.xpEarned'), 2);
    el('btnnext').click();
    el('quiz-hint').click();
    assert.equal(dialog.open, true);
    assert.equal(el('hint-detail').open, false);
    h.run("go('scr-home')");
    assert.equal(dialog.open, false);
  });
}
