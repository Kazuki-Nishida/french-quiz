"use strict";

const assert = require("node:assert/strict");
const { test } = require("node:test");
const Adventure = require("../adventure.js");
const WorldData = require("../world-data.js");
const ProfileStore = require("../profile-store.js");
const NOW = Date.UTC(2026, 11, 3, 0, 0, 0);
const ISO = new Date(NOW).toISOString();
const KEY = "frquiz-v1";
const clone = value => JSON.parse(JSON.stringify(value));
const emptyLearning = () => ({ buckets: {}, samples: [] });

function profile(id = 1) {
  const p = { id, name: "旅人" + id, avatar: "🦊", xp: 91, words: { "mot::言葉": { c: 4, w: 2 } }, daily: { "2026-12-02": { q: 6, c: 4 } }, stock: ["mot::言葉"], tut: 1 };
  Adventure.ensure(p, NOW);
  return p;
}

function correct(p, count, prefix, context = { level: "A1", review: false, wordKey: "bonjour::こんにちは" }) {
  let last;
  for (let i = 0; i < count; i++) {
    last = Adventure.addCorrect(p, prefix + ":" + i, NOW + i, context);
    assert.equal(last.added, true);
    assert.deepEqual(Adventure.status(p), { ok: true, reason: null });
  }
  return last;
}

function clearedProfile(id = 1) {
  const p = profile(id);
  for (const [from, to, cost] of [["trocadero", "eiffel", 30], ["eiffel", "versailles", 30], ["versailles", "chambord", 30], ["chambord", "mont-saint-michel", 48], ["mont-saint-michel", "marseille", 48]]) {
    Adventure.selectPath(p, from + "--" + to, NOW);
    correct(p, cost, "visit-" + to);
  }
  Adventure.startFinale(p, NOW);
  assert.deepEqual(correct(p, 10, "finale"), { added: true, arrived: null, finaleCompleted: true });
  return p;
}

function storage(initial = "unchanged", fail = false) {
  return { raw: initial, writes: 0, getItem() { return this.raw; }, setItem(_key, value) {
    if (fail) throw new Error("QuotaExceededError");
    this.writes++; this.raw = value;
  } };
}

test("old cleared profiles expose visited memory choices without rewriting or backfilling any field", () => {
  for (const p of [profile(), clearedProfile()]) {
    const before = JSON.stringify(p), completed = Adventure.getFinaleStatus(p).completed;
    const view = Adventure.getMemoryStatus(p);
    assert.equal(view.unlocked, completed);
    assert.equal(view.activeId, null); assert.equal(view.displayId, null);
    assert.equal(view.collectedCount, 0); assert.equal(view.completedTrips, 0); assert.equal(view.total, 39);
    assert.equal(view.cards.length, WorldData.memories.length);
    for (const card of view.cards) {
      assert.equal(card.available, completed && Object.hasOwn(p.adventure.visited, card.placeId));
      assert.equal(card.progress, 0); assert.equal(card.completions, 0);
      assert.equal(card.collected, false); assert.equal(card.selected, false); assert.equal(card.displayed, false);
      assert.deepEqual(card.learning, emptyLearning());
      assert.equal(card.name, WorldData.getMemory(card.id).name);
    }
    Adventure.ensure(p, NOW + 100);
    assert.equal(JSON.stringify(p), before);
    assert.equal(Object.hasOwn(p.adventure, "postgame"), false);
  }
  const p = clearedProfile(), before = JSON.stringify(p);
  for (const id of ["missing", "__proto__", null, "seine--dawn"]) assert.deepEqual(Adventure.startMemory(p, id, NOW), { changed: false });
  assert.deepEqual(Adventure.startMemory(p, "eiffel--dawn", NaN), { changed: false });
  assert.deepEqual(Adventure.pauseMemory(p), { changed: false });
  assert.deepEqual(Adventure.setDisplayedMemory(p, "eiffel--dawn"), { changed: false });
  assert.equal(JSON.stringify(p), before);
  const notCleared = profile(), old = JSON.stringify(notCleared);
  assert.deepEqual(Adventure.startMemory(notCleared, "trocadero--dawn", NOW), { changed: false });
  assert.equal(JSON.stringify(notCleared), old);
});

test("starting a memory refunds unfinished travel and never spends existing carryover or XP", () => {
  const p = clearedProfile();
  Adventure.selectPath(p, "marseille--seine", NOW);
  correct(p, 2, "route", { level: "C2", review: true, wordKey: "rivière::川" });
  const old = clone(p), travelLearning = clone(p.adventure.activeLeg.learning);
  assert.deepEqual(Adventure.startMemory(p, "eiffel--dawn", NOW), { changed: true });
  assert.equal(p.adventure.currentNodeId, "eiffel");
  assert.equal(p.adventure.activeLeg, null);
  assert.equal(p.adventure.pendingUnits, old.adventure.activeLeg.progressUnits);
  assert.deepEqual(p.adventure.pendingLearning, travelLearning);
  for (const field of ["earnedUnits", "spentUnits", "visited", "characters", "finale", "lastProgressEventId"]) assert.deepEqual(p.adventure[field], old.adventure[field]);
  for (const field of ["xp", "words", "daily", "stock"]) assert.deepEqual(p[field], old[field]);
  assert.deepEqual(p.adventure.postgame, { schemaVersion: 1, activeId: "eiffel--dawn", displayId: null, records: {
    "eiffel--dawn": { progress: 0, completions: 0, firstCompletedAt: null, lastCompletedAt: null, learning: emptyLearning() }
  } });
  const started = JSON.stringify(p);
  assert.deepEqual(Adventure.startMemory(p, "eiffel--dawn", NOW + 10), { changed: false });
  assert.equal(JSON.stringify(p), started);
  assert.equal(Adventure.status(p).ok, true);
});

test("only ten new correct events collect a memory once, including across reload and duplicate completion", () => {
  let p = clearedProfile();
  correct(p, 50, "surplus");
  Adventure.startMemory(p, "eiffel--dawn", NOW);
  const before = clone(p);
  correct(p, 9, "memory", { level: "C2", review: true, wordKey: "étoile::星" });
  const afterNine = JSON.stringify(p);
  assert.deepEqual(Adventure.addCorrect(p, "memory:8", NOW + 50), { added: false, arrived: null });
  assert.equal(JSON.stringify(p), afterNine);
  p = JSON.parse(afterNine); Adventure.ensure(p, NOW);
  assert.equal(p.adventure.postgame.records["eiffel--dawn"].progress, 9);
  assert.deepEqual(Adventure.addCorrect(p, "memory:tenth", NOW + 100, { level: "B1", review: false, wordKey: "matin::朝" }), { added: true, arrived: null, memoryCompleted: "eiffel--dawn" });
  const record = p.adventure.postgame.records["eiffel--dawn"], view = Adventure.getMemoryStatus(p);
  assert.equal(record.progress, 0); assert.equal(record.completions, 1);
  assert.equal(record.firstCompletedAt, new Date(NOW + 100).toISOString());
  assert.equal(record.lastCompletedAt, record.firstCompletedAt);
  assert.equal(view.activeId, null); assert.equal(view.displayId, "eiffel--dawn");
  assert.equal(view.collectedCount, 1); assert.equal(view.completedTrips, 1);
  assert.deepEqual(Adventure.summarizeLearning(record.learning), { countsByLevel: { B1: 1, C2: 9 }, reviewCount: 9, sampleKeys: ["étoile::星", "matin::朝"], total: 10 });
  assert.equal(p.adventure.earnedUnits, before.adventure.earnedUnits + 10);
  assert.equal(p.adventure.pendingUnits, before.adventure.pendingUnits + 10);
  const saved = JSON.stringify(p);
  p = JSON.parse(saved);
  assert.deepEqual(Adventure.addCorrect(p, "memory:tenth", NOW + 200), { added: false, arrived: null });
  assert.equal(JSON.stringify(p), saved);
  correct(p, 1, "ordinary-after-memory");
  assert.deepEqual(p.adventure.postgame, JSON.parse(saved).adventure.postgame, "further answers require another explicit memory choice");
});

test("memory switching, pause, reload and repeated trips keep independent progress and the first collection date", () => {
  let p = clearedProfile();
  Adventure.startMemory(p, "eiffel--dawn", NOW); correct(p, 4, "dawn-first");
  Adventure.startMemory(p, "chambord--sunset", NOW); correct(p, 3, "sunset-first");
  assert.equal(p.adventure.currentNodeId, "chambord");
  Adventure.pauseMemory(p); const paused = clone(p.adventure.postgame);
  correct(p, 2, "paused"); assert.deepEqual(p.adventure.postgame, paused);
  p = clone(p);
  Adventure.startMemory(p, "eiffel--dawn", NOW);
  assert.equal(p.adventure.postgame.records["eiffel--dawn"].progress, 4);
  assert.equal(correct(p, 6, "dawn-rest").memoryCompleted, "eiffel--dawn");
  const firstAt = p.adventure.postgame.records["eiffel--dawn"].firstCompletedAt;
  Adventure.startMemory(p, "eiffel--dawn", NOW + 20);
  correct(p, 9, "dawn-repeat");
  Adventure.addCorrect(p, "dawn-repeat:tenth", NOW + 200);
  assert.equal(p.adventure.postgame.records["eiffel--dawn"].completions, 2);
  assert.equal(p.adventure.postgame.records["eiffel--dawn"].firstCompletedAt, firstAt);
  assert.equal(p.adventure.postgame.records["eiffel--dawn"].lastCompletedAt, new Date(NOW + 200).toISOString());
  Adventure.startMemory(p, "chambord--sunset", NOW);
  correct(p, 7, "sunset-rest");
  const view = Adventure.getMemoryStatus(p);
  assert.equal(view.collectedCount, 2); assert.equal(view.completedTrips, 3);
  assert.equal(view.displayId, "eiffel--dawn", "later awards preserve the decorated card");
  assert.deepEqual(Adventure.setDisplayedMemory(p, "chambord--sunset"), { changed: true });
  const displayed = JSON.stringify(p);
  for (const id of ["chambord--sunset", "eiffel--starlight", "unknown", "__proto__", null]) assert.deepEqual(Adventure.setDisplayedMemory(p, id), { changed: false });
  assert.equal(JSON.stringify(p), displayed);
  assert.equal(Adventure.getMemoryStatus(p).cards.filter(card => card.displayed).length, 1);
});

test("only effective route selection or free return pauses a memory, without clearing its progress", () => {
  const p = clearedProfile(); Adventure.startMemory(p, "eiffel--starlight", NOW); correct(p, 2, "memory");
  const before = JSON.stringify(p);
  assert.equal(Adventure.selectPath(p, "unknown", NOW).changed, false);
  assert.equal(Adventure.selectPath(p, "eiffel--chambord", NOW).changed, false, "visited places use free return");
  assert.equal(Adventure.returnTo(p, "eiffel").changed, false);
  assert.equal(JSON.stringify(p), before);
  assert.equal(Adventure.selectPath(p, "eiffel--notre-dame", NOW).changed, true);
  assert.equal(p.adventure.postgame.activeId, null);
  assert.equal(p.adventure.postgame.records["eiffel--starlight"].progress, 2);
  Adventure.startMemory(p, "eiffel--starlight", NOW);
  assert.equal(Adventure.returnTo(p, "trocadero").changed, true);
  assert.equal(p.adventure.postgame.activeId, null);
  assert.equal(p.adventure.postgame.records["eiffel--starlight"].progress, 2);
  assert.equal(Adventure.status(p).ok, true);
});

test("memory learning remains bounded over repeat visits and retains unknown metadata", () => {
  const p = clearedProfile(); Adventure.startMemory(p, "eiffel--dawn", NOW);
  const postgame = p.adventure.postgame, record = postgame.records["eiffel--dawn"];
  postgame.extra = { keep: [1, 2] }; record.extra = "record"; record.learning.extra = "learning";
  for (let trip = 0; trip < 5; trip++) {
    if (trip) Adventure.startMemory(p, "eiffel--dawn", NOW);
    for (let i = 0; i < 10; i++) Adventure.addCorrect(p, trip + ":" + i, NOW + i, { level: i % 2 ? "ぶんぽう3" : "A1", review: i % 3 === 0, wordKey: "word-" + trip + "-" + i });
  }
  assert.equal(record.learning.samples.length, 6);
  assert.equal(Adventure.summarizeLearning(record.learning).total, 50);
  assert.equal(record.completions, 5);
  assert.equal(Adventure.status(p).ok, true);
  assert.deepEqual(postgame.extra, { keep: [1, 2] }); assert.equal(record.extra, "record"); assert.equal(record.learning.extra, "learning");
});

test("malformed and unknown memory states are preserved and reject updates and imports before storage writes", () => {
  const good = clearedProfile(); Adventure.startMemory(good, "eiffel--dawn", NOW); correct(good, 3, "memory");
  for (const change of [
    s => { s.postgame = null; }, s => { s.postgame.schemaVersion = 99; }, s => { s.postgame.records = []; },
    s => { s.postgame.activeId = "future"; }, s => { s.postgame.activeId = "eiffel--sunset"; }, s => { s.postgame.displayId = "eiffel--dawn"; },
    s => { s.postgame.records.future = s.postgame.records["eiffel--dawn"]; },
    s => { s.postgame.records["seine--dawn"] = s.postgame.records["eiffel--dawn"]; },
    s => { s.postgame.records["eiffel--dawn"].progress = -1; }, s => { s.postgame.records["eiffel--dawn"].progress = 0.5; },
    s => { s.postgame.records["eiffel--dawn"].progress = 10; }, s => { s.postgame.records["eiffel--dawn"].completions = Number.MAX_SAFE_INTEGER; },
    s => { s.postgame.records["eiffel--dawn"].firstCompletedAt = ISO; },
    s => { s.postgame.records["eiffel--dawn"].lastCompletedAt = "bad-date"; },
    s => { s.postgame.records["eiffel--dawn"].learning.buckets["A1|regular"]++; },
    s => { s.postgame.records["eiffel--dawn"].learning.samples = new Array(7).fill({}); },
    s => { s.currentNodeId = "trocadero"; },
    s => { s.finale.correctCount = 9; s.finale.completedAt = null; },
    s => {
      s.currentNodeId = "marseille";
      s.activeLeg = { edgeId: "marseille--seine", from: "marseille", to: "seine", requiredUnits: 48, progressUnits: s.pendingUnits, learning: s.pendingLearning };
      s.pendingUnits = 0; s.pendingLearning = emptyLearning();
      s.postgame.activeId = "marseille--dawn";
      s.postgame.records["marseille--dawn"] = s.postgame.records["eiffel--dawn"];
      delete s.postgame.records["eiffel--dawn"];
    }
  ]) {
    const p = clone(good); change(p.adventure); const before = JSON.stringify(p);
    if (p.adventure.activeLeg) {
      const ordinary = clone(p); delete ordinary.adventure.postgame;
      assert.equal(Adventure.status(ordinary).ok, true, "simultaneous memory and travel is rejected even when ordinary route accounting is valid");
    }
    assert.equal(Adventure.status(p).ok, false, String(change));
    assert.equal(Adventure.ensure(p, NOW), null);
    assert.deepEqual(Adventure.startMemory(p, "eiffel--dawn", NOW), { changed: false });
    assert.deepEqual(Adventure.pauseMemory(p), { changed: false });
    assert.deepEqual(Adventure.setDisplayedMemory(p, "eiffel--dawn"), { changed: false });
    assert.deepEqual(Adventure.addCorrect(p, "invalid", NOW), { added: false, arrived: null });
    assert.equal(Adventure.getMemoryStatus(p).unlocked, false);
    assert.equal(JSON.stringify(p), before);
    const db = { profiles: [p], active: p.id, settings: {} }, oldAdventure = JSON.stringify(p.adventure);
    const loaded = ProfileStore.prepare(db, Adventure);
    assert.equal(JSON.stringify(loaded.profiles[0].adventure), oldAdventure);
    const destination = storage();
    assert.throws(() => ProfileStore.importData(JSON.stringify(db), destination, KEY, Adventure), /対応していない旅/);
    assert.equal(destination.raw, "unchanged"); assert.equal(destination.writes, 0);
    assert.equal(JSON.stringify(p), before);
  }
});

test("completed, paused and active memories round trip independently across profiles and failed imports", () => {
  const a = clearedProfile(1), b = clearedProfile(2);
  Adventure.startMemory(a, "eiffel--dawn", NOW); correct(a, 10, "a-complete");
  Adventure.startMemory(a, "chambord--sunset", NOW); correct(a, 4, "a-active");
  Adventure.startMemory(b, "marseille--starlight", NOW); correct(b, 7, "b-active"); Adventure.pauseMemory(b);
  a.adventure.postgame.extra = { retained: true }; b.adventure.postgame.records["marseille--starlight"].extra = ["keep"];
  const db = ProfileStore.prepare({ profiles: [a, b], active: 1, settings: { sound: false }, extra: "backup" }, Adventure);
  const destination = storage(), restored = ProfileStore.importData(JSON.stringify(db), destination, KEY, Adventure);
  assert.deepEqual(restored, db);
  assert.deepEqual(ProfileStore.prepare(JSON.parse(destination.raw), Adventure), db);
  const beforeB = JSON.stringify(restored.profiles[1]);
  correct(restored.profiles[0], 6, "a-rest");
  assert.equal(Adventure.getMemoryStatus(restored.profiles[0]).collectedCount, 2);
  assert.equal(JSON.stringify(restored.profiles[1]), beforeB);
  const before = JSON.stringify(restored), failing = storage("protected", true);
  assert.throws(() => ProfileStore.importData(before, failing, KEY, Adventure), /QuotaExceededError/);
  assert.equal(failing.raw, "protected"); assert.equal(failing.writes, 0);
  assert.equal(JSON.stringify(restored), before);
});

test("newly reserved postgame data from schema one stays only in the preserved legacy archive", () => {
  const old = { schemaVersion: 1, effectsMode: "calm", currentNodeId: "paris-start", activeLeg: null,
    earnedUnits: 4, spentUnits: 0, pendingUnits: 4, visited: { "paris-start": { firstVisitedAt: ISO } },
    lastProgressEventId: "legacy:3", introCompleted: true, postgame: { future: ["do not interpret"] } };
  const p = profile(); p.adventure = clone(old);
  Adventure.ensure(p, NOW);
  assert.equal(p.adventure.schemaVersion, 2);
  assert.equal(Object.hasOwn(p.adventure, "postgame"), false);
  assert.deepEqual(p.adventure.legacyJourney, old);
  assert.equal(p.adventure.earnedUnits, 4); assert.equal(p.adventure.pendingUnits, 4);
  assert.equal(Adventure.getMemoryStatus(p).unlocked, false);
  const migrated = JSON.stringify(p); Adventure.ensure(p, NOW + 1);
  assert.equal(JSON.stringify(p), migrated);
});

test("safe-integer limits cannot overflow memory counts or partially update a capped journey", () => {
  const p = clearedProfile(); Adventure.startMemory(p, "eiffel--dawn", NOW);
  const s = p.adventure, total = Number.MAX_SAFE_INTEGER - 1, r = s.postgame.records["eiffel--dawn"];
  s.earnedUnits = total; s.pendingUnits = total - s.spentUnits;
  s.pendingLearning = { buckets: { unknown: s.pendingUnits }, samples: [] };
  r.completions = Math.floor(total / 10); r.progress = total % 10;
  r.firstCompletedAt = r.lastCompletedAt = ISO;
  r.learning = { buckets: { unknown: total }, samples: [] };
  assert.equal(Adventure.status(p).ok, true);
  assert.deepEqual(Adventure.addCorrect(p, "last-safe", NOW), { added: true, arrived: null });
  assert.equal(Adventure.summarizeLearning(r.learning).total, Number.MAX_SAFE_INTEGER);
  assert.equal(Adventure.status(p).ok, true);
  const capped = JSON.stringify(p);
  assert.deepEqual(Adventure.addCorrect(p, "overflow", NOW), { added: false, arrived: null });
  assert.equal(JSON.stringify(p), capped);
});
