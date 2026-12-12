"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const vm = require("node:vm");
const { questions, get } = require("../verb-practice.js");

test("verb practice covers six persons in each tense independently of course levels", () => {
  const verbs = new Set(questions.map(q => q.verb));
  assert.ok(verbs.size >= 50);
  assert.equal(questions.length, verbs.size * 5 * 6);
  assert.equal(new Set(questions.map(q => q.key)).size, questions.length);
  for (const verb of verbs) {
    const bank = questions.filter(q => q.verb === verb);
    for (const tense of ["現在形", "複合過去", "半過去", "単純未来", "条件法現在"]) {
      const group = bank.filter(q => q.tense === tense);
      assert.deepEqual(group.map(q => q.person).sort(), [0,1,2,3,4,5], verb + " " + tense);
      for (const q of group) {
        assert.equal(q.pos, "gram");
        assert.match(q.lv, /^ぶんぽう[123]$/);
        assert.match(q.key, /^verb:/);
        assert.equal(get(q.key), q);
        assert.equal(q.q.split("___").length, 2);
        assert.equal(q.full, q.q.replace("___", q.fr));
        assert.match(q.full, /^(Je |J'|Tu |Il |Elle |Nous |Vous |Ils |Elles ).+\.$/);
        assert.doesNotMatch(q.full, /^Je [aeéhioùê]|^J' /);
        assert.ok(q.ja && q.e && q.note.includes(q.fr), q.key);
        assert.equal(q.tbl.h.length, 2);
        assert.equal(q.tbl.r.length, 6);
        assert.equal(q.tbl.hi, q.person);
        assert.equal(q.tbl.r[q.person][1], q.fr);
        assert.equal(q.d.length, 3);
        assert.equal(new Set([q.fr, ...q.d]).size, 4, q.key);
        for (const wrong of q.d) assert.ok(bank.some(w => w.fr === wrong), q.key);
        assert.ok(q.d.some(f => group.some(w => w.fr === f)), "include a different person");
        assert.ok(q.d.some(f => bank.some(w => w.fr === f && w.person === q.person && w.tense !== tense)), "include a different tense");
      }
    }
  }
});

test("review keys resolve identically in a static browser script and Node", () => {
  const browser = {};
  vm.runInNewContext(readFileSync(join(__dirname, "../verb-practice.js"), "utf8"), browser);
  assert.deepEqual(Object.keys(browser), ["VerbPractice"]);
  for (const item of questions) assert.equal(browser.VerbPractice.get(item.key).full, item.full);
  assert.equal(get("être::いる"), undefined);
  assert.equal(get("verb:aller:perfect:9"), undefined);
});

test("sentences reflect elision, subject agreement and the auxiliary in context", () => {
  for (const [key, full] of [
    ["habiter:present:0", "J'habite à Caen."],
    ["avoir:perfect:0", "J'ai eu un vélo."],
    ["être:perfect:0", "J'ai été à Paris."],
    ["être:imperfect:0", "J'étais à Paris."],
    ["aller:perfect:2", "Elle est allée à l'école."],
    ["venir:perfect:5", "Elles sont venues à la fête."],
    ["sortir:perfect:2", "Elle est sortie du musée."],
    ["arriver:perfect:4", "Vous êtes arrivés à la gare."],
    ["partir:perfect:5", "Ils sont partis en train."],
    ["prendre:perfect:3", "Nous avons pris le train."],
    ["devoir:perfect:5", "Elles ont dû partir."],
    ["vivre:perfect:1", "Tu as vécu à Strasbourg."],
    ["vouloir:conditional:0", "Je voudrais un jus de pomme."],
    ["aller:future:0", "J'irai à l'école."],
    ["aller:conditional:0", "J'irais à l'école."]
  ]) assert.equal(get("verb:" + key).full, full);
});

test("spelling changes and irregular future stems hold across moods", () => {
  for (const [key, form] of [
    ["faire:present:4", "faites"], ["dire:present:4", "dites"],
    ["boire:present:5", "boivent"], ["acheter:present:3", "achetons"],
    ["commencer:imperfect:0", "commençais"], ["commencer:imperfect:4", "commenciez"],
    ["manger:imperfect:2", "mangeait"], ["manger:imperfect:3", "mangions"],
    ["appeler:imperfect:3", "appelions"], ["voir:imperfect:3", "voyions"],
    ["envoyer:imperfect:4", "envoyiez"], ["choisir:imperfect:3", "choisissions"],
    ["être:future:3", "serons"], ["avoir:conditional:1", "aurais"],
    ["pouvoir:conditional:3", "pourrions"], ["venir:future:1", "viendras"],
    ["savoir:future:2", "saura"], ["vouloir:future:4", "voudrez"],
    ["courir:conditional:0", "courrais"], ["faire:conditional:2", "ferait"],
    ["acheter:conditional:4", "achèteriez"], ["appeler:future:0", "appellerai"],
    ["envoyer:future:5", "enverront"], ["connaître:conditional:3", "connaîtrions"]
  ]) assert.equal(get("verb:" + key).fr, form, key);
});
