'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const guide = require('../study-guide.js');
const lessons = require('../grammar-lessons.js');
const {WORDS} = require('../words.js');

function text(s){
  assert.ok(typeof s === 'string' && s.trim().length > 0);
  assert.doesNotMatch(s, /<[^>]+>|undefined|\bTODO\b/);
}
function marked(s){
  text(s);
  assert.match(s, /\*[^*]+\*/);
  assert.doesNotMatch(s.replace(/\*[^*]+\*/g, ''), /\*|___/);
}
const normalize = s => s.replace(/[’']/g, "'").toLowerCase().replace(/\s+/gu,'');

test('the 16 additional grammar units have complete, independently recorded four-choice quizzes',()=>{
  const additions=guide.units.filter(u=>u.since===97);
  assert.equal(additions.length,16);
  const keys=WORDS.map(w=>w.fr+'::'+w.ja);
  for(const u of additions){
    const items=WORDS.filter(w=>w.lv===u.lv && w.cat===u.cat);
    assert.equal(items.length,10,u.title);
    assert.equal(new Set(items.map(w=>w.q)).size,10);
    for(const w of items){
      assert.equal(w.q.split('___').length,2);
      assert.equal(w.full,w.q.replace('___',w.fr));
      assert.equal(new Set([w.fr,...w.d].map(normalize)).size,4);
      assert.equal(keys.filter(key=>key===w.fr+'::'+w.ja).length,1);
      [w.fr,w.ja,w.kana,w.note,...w.d].forEach(text);
    }
  }
});

test('every grammar quiz unit leads to a distinct chapter with worked examples and an independent writing task',()=>{
  assert.deepEqual(lessons.map(l=>l.id), guide.units.map(unit=>unit.id));
  const titles = new Set(), tasks = new Set(), recaps = new Set();
  for(const chapter of lessons){
    const unit = guide.getUnit(chapter.id);
    assert.ok(WORDS.some(w=>w.pos === 'gram' && w.lv === unit.lv && w.cat === unit.cat));
    const {title, lead, examples, rule, forms, pitfall, task} = chapter;
    [title,lead,rule,pitfall].forEach(text);
    text(chapter.recap);
    text(chapter.hint);
    recaps.add(chapter.recap);
    titles.add(title);
    assert.ok(examples.length >= 2 && forms.length >= 2, chapter.id);
    for(const [sentence,ja,reason] of examples){
      marked(sentence); text(ja); text(reason);
    }
    for(const [term,usage] of forms){ text(term); text(usage); }
    text(task[0]); marked(task[1]); text(task[2]);
    assert.ok(!examples.some(e=>normalize(e[0])===normalize(task[1])),chapter.id);
    tasks.add(task[0]);
  }
  assert.equal(titles.size,lessons.length);
  assert.equal(tasks.size,lessons.length);
  assert.equal(recaps.size,lessons.length);
  assert.equal(new Set(lessons.map(l=>l.hint)).size,lessons.length);
});

test('each in-page check has one gap, two distinct options and a reason, independent of the graded questions',()=>{
  const existing = new Set(WORDS.filter(w=>w.pos === 'gram').map(w=>normalize(w.full)));
  for(const {id,check} of lessons){
    assert.equal(check.length,5,id);
    check.forEach(text);
    const [,prompt,answer,foil] = check;
    assert.equal(prompt.split('___').length,2,id);
    assert.notEqual(normalize(answer),normalize(foil),id);
    const sentence = normalize(prompt.replace('___',answer));
    assert.ok(!existing.has(sentence),id);
    existing.add(sentence);
  }
});
