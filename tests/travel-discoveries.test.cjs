"use strict";

const assert = require("node:assert/strict");
const test = require("node:test");
const UIJa = require("../ui-ja.js");
const World = require("../world-data.js");
const discoveries = require("../travel-discoveries.js");

const ids = [...World.nodes.map(node => node.id), World.finale.id];

test("every map destination has a choice of two distinct, original encounters", () => {
  const actions = new Set(), stories = new Set(), phrases = new Set();
  for (const id of ids) {
    const encounters = discoveries.get(id);
    assert.equal(encounters.length, 2, id);
    for (const scene of encounters) {
      for (const key of ["icon", "action", "story", "fr", "meaning"]) {
        assert.ok(typeof scene[key] === "string" && scene[key].trim(), id + ": " + key);
      }
      assert.ok(!actions.has(scene.action) && !stories.has(scene.story) && !phrases.has(scene.fr), id);
      actions.add(scene.action);
      stories.add(scene.story);
      phrases.add(scene.fr);
    }
  }
});

test("all kanji in actions, stories and translations receive their own reading", () => {
  for (const id of ids) {
    for (const scene of discoveries.get(id)) {
      for (const field of ["action", "story", "meaning"]) {
        const label = scene[field], reading = scene[field + "Reading"];
        assert.ok(reading, label);
        assert.doesNotMatch(reading, /[\u3400-\u9fff]/u, label);
        const rendered = UIJa.ruby(label, reading);
        assert.equal((rendered.match(/<ruby>/g) || []).length,
          (label.match(/[\u3400-\u9fff々〆〇]+/gu) || []).length, label);
      }
    }
  }
});

test("lookups cannot alter a future encounter and unknown places return no actions", () => {
  for (const id of ids) {
    const options = discoveries.get(id);
    assert.ok(Object.isFrozen(options));
    for (const option of options) assert.ok(Object.isFrozen(option));
  }
  for (const id of [null, undefined, "", "unknown", "__proto__", "constructor", "toString"]) {
    const options = discoveries.get(id);
    assert.deepEqual(options, []);
    assert.ok(Object.isFrozen(options));
  }
});
