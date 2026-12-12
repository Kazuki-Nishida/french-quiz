"use strict";

const assert = require("node:assert/strict");
const { test } = require("node:test");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const vm = require("node:vm");
const WorldData = require("../world-data.js");
const Adventure = require("../adventure.js");
const ProfileStore = require("../profile-store.js");
const UIJa = require("../ui-ja.js");
const { status, canSelect } = require("../travel-party.js");

const start = Date.UTC(2026, 11, 12);
function traveler(id = 1) {
  const p = {id, name: "旅人" + id, avatar: "🦊", words: {}, daily: {}, stock: []};
  Adventure.ensure(p, start);
  return p;
}

function visit(p, to, at) {
  Adventure.returnTo(p, "trocadero");
  assert.ok(Adventure.selectPath(p, "trocadero--" + to, at).changed);
  const distance = p.adventure.activeLeg.requiredUnits;
  for (let i = 0; i < distance; i++) Adventure.addCorrect(p, to + ":" + i, at);
  assert.equal(p.adventure.currentNodeId, to);
}

test("outfit growth follows cumulative travel only, including the exact unlock boundaries", () => {
  const ids = ["classic", "beret", "lantern", "starlight"];
  for (const [units, level] of [[0, 1], [2, 1], [3, 2], [29, 2], [30, 3], [89, 3], [90, 4], [720, 4]]) {
    const p = {xp: 12345, adventure: {earnedUnits: units, pendingUnits: 0}};
    const view = status(p);
    assert.equal(view.units, units);
    assert.equal(view.level, level);
    assert.deepEqual(view.outfits.map(o => o.required), [0, 3, 30, 90]);
    assert.deepEqual(view.outfits.filter(o => o.unlocked).map(o => o.id), ids.slice(0, level));
    assert.equal(view.outfitId, "auto");
    assert.equal(view.outfit, view.outfits[level - 1]);
    assert.equal(view.next, view.outfits[level] || null);
    assert.equal(view.friendId, "auto");
    assert.equal(view.friend, null);
  }
  for (const earnedUnits of [null, undefined, -1, 3.5, "90", Infinity]) {
    assert.equal(status({adventure: {earnedUnits}}).units, 0);
  }
  assert.equal(status(null).outfit.id, "classic");
});

test("auto companions follow first visits, including a tie from banked answers, without changing old saves", () => {
  const p = traveler();
  p.postcardStamps = {louvre: "star"};
  assert.equal(status(p).friend, null, "previewing a postcard is not a visit");
  for (const [place, id, time] of [
    ["seine", "picoli", 100], ["eiffel", "lumie", 100],
    ["louvre", "lilane", 200], ["strasbourg", "cielo", 300]
  ]) {
    visit(p, place, start + time);
    const before = JSON.stringify(p);
    const view = status(p);
    assert.equal(view.friend.id, id);
    assert.equal(view.friend.placeId, place);
    assert.equal(view.friendId, "auto");
    assert.equal(JSON.stringify(p), before);
  }
  assert.deepEqual(Object.keys(p.adventure.characters), ["lumie"]);
  Adventure.returnTo(p, "seine");
  assert.equal(status(p).friend.id, "cielo");
  const reordered = {...p.adventure, visited:Object.fromEntries(Object.entries(p.adventure.visited).reverse())};
  assert.equal(status({adventure:reordered}).friend.id, "cielo", "timestamps take priority over object order");
  assert.equal(Adventure.status(p).ok, true);
});

test("the five original friends still require character entries and still suffice for the finale", () => {
  const p = traveler();
  for (const {id, placeId} of WorldData.characters) {
    visit(p, placeId, start + p.adventure.earnedUnits);
    assert.equal(status(p).friend.id, id);
  }
  const before = JSON.stringify(p);
  const view = status(p);
  assert.equal(view.friends.length, 8);
  assert.deepEqual(view.friends.filter(f => f.unlocked).map(f => f.id), WorldData.characters.map(f => f.id));
  assert.equal(Adventure.getFinaleStatus(p).unlocked, true);
  assert.equal(JSON.stringify(p), before);
  assert.equal(status({adventure: {...p.adventure, characters:{}}}).friend, null);
});

test("locked, unknown and malformed selections cannot override auto; a valid other choice is retained", () => {
  const p = traveler();
  visit(p, "seine", start + 10);
  for (const choice of [
    null, [], {}, {friendId:"auto"}, {outfitId:"classic"}, {outfitId:"lantern", friendId:"auto"},
    {outfitId:"auto", friendId:"lumie"}, {outfitId:"solo", friendId:"picoli"},
    {outfitId:"__proto__", friendId:"auto"}, {outfitId:"auto", friendId:"constructor"}
  ]) assert.equal(canSelect(p, choice), false);
  p.travelParty = {outfitId:"classic", friendId:"cielo"};
  let view = status(p);
  assert.deepEqual([view.level, view.outfitId, view.friendId, view.friend.id], [2, "classic", "auto", "picoli"]);
  p.travelParty = {outfitId:"starlight", friendId:"solo"};
  view = status(p);
  assert.deepEqual([view.outfitId, view.outfit.id, view.friendId, view.friend], ["auto", "beret", "solo", null]);
  assert.deepEqual(p.travelParty, {outfitId:"starlight", friendId:"solo"});
  assert.equal(canSelect(p, {outfitId:"auto", friendId:"auto"}), true);
  assert.equal(canSelect(p, {outfitId:"beret", friendId:"solo"}), true);
});

test("a chosen companion and outfit survive later unlocks and remain profile-specific in a backup", () => {
  const p = traveler(), other = traveler(2);
  visit(p, "seine", start + 1);
  const choice = {outfitId:"beret", friendId:"picoli"};
  assert.equal(canSelect(p, choice), true);
  assert.equal(canSelect(other, choice), false);
  p.travelParty = choice;
  visit(p, "strasbourg", start + 2);
  const data = ProfileStore.prepare({profiles:[p, other], active:1}, Adventure, {forImport:true});
  const [picked, fresh] = data.profiles.map(status);
  assert.deepEqual([picked.outfit.id, picked.friend.id, picked.level], ["beret", "picoli", 3]);
  assert.equal(picked.next.id, "starlight");
  assert.deepEqual([fresh.outfit.id, fresh.friend], ["classic", null]);
  assert.deepEqual(data.profiles[0].travelParty, choice);
  assert.equal(Object.hasOwn(data.profiles[1], "travelParty"), false);
});

test("the wardrobe and eight characters use separate art and 24 original lines with only kanji annotated", () => {
  const {outfits, friends} = status(traveler());
  const lines = new Set(Object.values(WorldData.sceneryLines).flat().map(([fr]) => fr));
  const checkReading = (label, reading) => {
    const html = UIJa.ruby(label, reading);
    assert.doesNotMatch(html.replace(/<ruby>.*?<\/ruby>/g, ""), /[\u3400-\u9fff]/u, label);
    assert.doesNotMatch(html, /<ruby>[^<]*[ァ-ヶ]/u, label);
  };
  assert.equal(outfits[0].asset, "img/adventure/lumo/idle.png");
  for (const item of [...outfits, ...friends]) checkReading(item.name, item.reading);
  for (const item of [...outfits.slice(1), ...friends.slice(5)]) {
    assert.equal(item.asset, "img/adventure/party-" + item.id + ".webp");
  }
  assert.deepEqual(friends.slice(5).map(f => [f.id, f.name, f.placeId]), [
    ["picoli", "ピコリ", "seine"], ["lilane", "リラネ", "louvre"], ["cielo", "シエロ", "strasbourg"]
  ]);
  for (const friend of friends) {
    assert.ok(WorldData.getNode(friend.placeId));
    assert.equal(friend.lines.length, 3);
    for (const [fr, ja, reading] of friend.lines) {
      assert.ok(fr && ja && reading && !lines.has(fr), fr);
      lines.add(fr);
      checkReading(ja, reading);
    }
  }
});

test("the browser build only needs the world catalog; each status call returns independent display data", () => {
  const context = { WorldData };
  vm.runInNewContext(readFileSync(join(__dirname, "../travel-party.js"), "utf8"), context);
  assert.deepEqual(Object.keys(context), ["WorldData", "TravelParty"]);
  const p = traveler();
  visit(p, "louvre", start + 1);
  const view = context.TravelParty.status(p);
  assert.deepEqual(JSON.parse(JSON.stringify(view)), status(p));
  assert.equal(context.TravelParty.canSelect(p, {outfitId:"auto", friendId:"lilane"}), true);
  view.friend.lines[0][0] = "changed";
  view.outfit.name = "changed";
  assert.deepEqual(JSON.parse(JSON.stringify(context.TravelParty.status(p))), status(p));
});
