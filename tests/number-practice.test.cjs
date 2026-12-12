"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const vm = require("node:vm");
const { questions, get } = require("../number-practice.js");
const { ruby } = require("../ui-ja.js");

const byPrompt = new Map(questions.map(q => [q.ja, q]));
const byAnswer = new Map(questions.map(q => [q.fr, q]));

test("number prompts have unique French answers, three usable contrast choices and stable review keys", () => {
  assert.equal(byPrompt.size, questions.length);
  assert.equal(byAnswer.size, questions.length);
  for (const kind of ["numeral", "direct", "unit"]) {
    assert.ok(questions.filter(q => q.numberKind === kind).length >= 100);
  }
  for (const q of questions) {
    assert.ok(q.key.startsWith("number:" + q.numberKind + ":"), q.key);
    assert.equal(get(q.key), q);
    assert.deepEqual([q.pos, q.lv, q.kana, q.full], ["gram", "A1", "", q.fr]);
    assert.equal(q.d.length, 3);
    assert.equal(new Set([q.fr, ...q.d]).size, 4, q.key);
    assert.ok(q.fr.length <= 31 && q.e && q.note && q.retryHint, q.key);
    assert.ok(q.cue && q.cue.length <= 31, q.key);
    assert.doesNotMatch(q.note + q.jaReading + q.cue, /undefined|null/, q.key);
    assert.ok(!q.retryHint.includes(q.fr), q.key);
    for (const wrong of q.d) {
      assert.ok(byAnswer.has(wrong), wrong);
      assert.notEqual(byAnswer.get(wrong).ja, q.ja);
    }
    if (q.numberKind !== "numeral") {
      const number = q.ja.match(/\d+/)[0];
      assert.ok(q.d.some(wrong => byAnswer.get(wrong).ja.match(/\d+/)[0] === number),
        "some choices must require understanding more than the digits: " + q.key);
    }
  }
});

test("France's number forms include et at 71, omit it at 81 and 91 and distinguish terminal s", () => {
  for (const q of questions.filter(q => q.numberKind === "numeral")) {
    const [digits, expression] = q.cue.split(" ＝ ");
    assert.equal(digits, q.ja);
    if (expression === q.fr) continue;
    const terms = expression.split(" ＋ ").map(term => term.split(" × ").reduce((product, n) => product * Number(n), 1));
    assert.equal(terms.reduce((sum, term) => sum + term, 0), Number(digits), q.cue);
  }
  for (let n = 0; n <= 100; n++) {
    const q = get("number:numeral:" + n);
    assert.equal(q.ja, String(n));
    assert.equal(q.numberKind, "numeral");
    assert.doesNotMatch(q.fr, /\s/);
  }
  const teens = ["dix", "onze", "douze", "treize", "quatorze", "quinze", "seize",
    "dix-sept", "dix-huit", "dix-neuf"];
  for (const [i, form] of teens.entries()) {
    assert.equal(byPrompt.get(String(70 + i)).fr, (i === 1 ? "soixante-et-" : "soixante-") + form);
    assert.equal(byPrompt.get(String(90 + i)).fr, "quatre-vingt-" + form);
  }
  for (const [n, fr] of [
    [0, "zéro"], [1, "un"], [21, "vingt-et-un"], [48, "quarante-huit"], [61, "soixante-et-un"],
    [80, "quatre-vingts"], [81, "quatre-vingt-un"], [88, "quatre-vingt-huit"], [100, "cent"],
    [101, "cent-un"], [121, "cent-vingt-et-un"], [171, "cent-soixante-et-onze"],
    [180, "cent-quatre-vingts"], [181, "cent-quatre-vingt-un"], [200, "deux-cents"],
    [201, "deux-cent-un"], [280, "deux-cent-quatre-vingts"], [900, "neuf-cents"],
    [999, "neuf-cent-quatre-vingt-dix-neuf"], [1000, "mille"]
  ]) assert.equal(byPrompt.get(String(n)).fr, fr);
});

test("counting distinguishes objects from measures and matches noun gender, irregular plurals and elision", () => {
  for (const q of questions) {
    const measure = / (de |d’)/.test(q.fr);
    assert.equal(measure, q.numberKind === "unit", q.key);
    assert.doesNotMatch(q.fr, / de [aeiouh]| d’\s/);
  }
  for (const [ja, fr] of [
    ["りんご1個", "une pomme"], ["りんご3個", "trois pommes"], ["りんご3キロ", "trois kilos de pommes"],
    ["卵2個", "deux œufs"], ["馬2頭", "deux chevaux"], ["猫1匹", "un chat"], ["女の子3人", "trois filles"],
    ["本21冊", "vingt-et-un livres"], ["写真21枚", "vingt-et-une photos"],
    ["水2本", "deux bouteilles d’eau"], ["水2杯", "deux verres d’eau"], ["水2リットル", "deux litres d’eau"],
    ["牛乳1本", "une bouteille de lait"], ["オレンジ3キロ", "trois kilos d’oranges"],
    ["パン1切れ", "une tranche de pain"], ["油1リットル", "un litre d’huile"], ["砂糖2さじ", "deux cuillères de sucre"]
  ]) assert.equal(byPrompt.get(ja).fr, fr);
});

test("digits touch their counters and ruby is applied to kanji alone with the correct sound changes", () => {
  for (const q of questions) {
    assert.doesNotMatch(q.ja, /\s/);
    const html = ruby(q.ja, q.jaReading);
    const spans = Array.from(html.matchAll(/<ruby>(.*?)<rp>/g), m => m[1]);
    assert.deepEqual(spans, q.ja.match(/\p{Script=Han}+/gu) || [], q.ja);
    if (q.numberKind === "numeral") assert.equal(html, q.ja);
    else assert.equal(q.ja.match(/\d+/)[0], q.jaReading.match(/\d+/)[0]);
  }
  for (const [ja, reading] of [
    ["水1本", "みず1ぽん"], ["水2本", "みず2ほん"], ["水3本", "みず3ぼん"],
    ["猫1匹", "ねこ1ぴき"], ["犬3匹", "いぬ3びき"], ["魚10匹", "さかな10ぴき"],
    ["牛乳3杯", "ぎゅうにゅう3ばい"], ["お茶6杯", "おちゃ6ぱい"], ["パン2切れ", "パン2きれ"]
  ]) assert.equal(byPrompt.get(ja).jaReading, reading);
});

test("the browser and Node can restore the same number practice questions by key", () => {
  const browser = {};
  vm.runInNewContext(readFileSync(join(__dirname, "../number-practice.js"), "utf8"), browser);
  assert.deepEqual(Object.keys(browser), ["NumberPractice"]);
  for (const q of questions) assert.equal(browser.NumberPractice.get(q.key).fr, q.fr);
  assert.equal(get("number:direct:apple:3").ja, "りんご3個");
  assert.equal(get("number:unit:water-bottle:2").ja, "水2本");
  assert.equal(get("number:numeral:1001"), undefined);
  assert.equal(get("verb:être:present:0"), undefined);
});
