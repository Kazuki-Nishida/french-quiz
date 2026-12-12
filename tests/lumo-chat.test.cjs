'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {dialogue} = require('../lumo-chat.js');
const topics = require('../lumo-topics.js');
const {format} = require('../story-book.js');
const World = require('../world-data.js');

const all = Object.values(topics).flat();
function japanese(value) {
  assert.ok(typeof value === 'string' && value.trim(), value);
  const plain = value.replace(/\[([\p{Script=Han}々]+)\|[ぁ-ん]+\]/gu, '');
  assert.doesNotMatch(plain, /[\p{Script=Han}々\[\]|{}<>]/u, value);
  assert.doesNotMatch(format(value), /[\[\]|]|undefined/, value);
}
function line(pair, question = false) {
  assert.ok(Array.isArray(pair) && pair.length === 2);
  const [fr,ja] = pair;
  assert.ok(typeof fr === 'string' && fr.trim());
  assert.match(fr, /\p{Script=Latin}/u);
  assert.doesNotMatch(fr, /[\[\]|{}<>\p{Script=Han}ぁ-んァ-ン]/u);
  japanese(ja);
  if(question){
    assert.match(fr, /\?/);
    assert.match(ja, /？/);
  }
}

test('all conversation starters are distinct and have matching travel scenes', () => {
  assert.equal(new Set(all.map(t=>t.open[0])).size,all.length);
  for(const key of ['snacks','voyages','everyday','magic']){
    assert.ok(topics[key].length >= 12, key);
  }
  assert.equal(topics.snacks[0].id,'fruit');
  assert.equal(topics.voyages[0].id,'france');
  assert.equal(new Set(all.map(t=>t.id)).size,all.length);
  assert.equal(new Set(all.map(t=>t.title)).size,all.length);
  for(const {id} of topics.voyages){
    if(id === 'france') continue;
    const picture = World.getNode(id)?.postcard;
    assert.ok(picture && fs.existsSync(path.join(__dirname,'..',picture)),id);
  }
});

test('every line is bilingual with kanji-only ruby and every choice leads to a distinct reaction', () => {
  for(const {id,title,open,ask,branches} of all){
    assert.match(id,/^[a-z]+(?:-[a-z]+)*$/);
    japanese(title);
    line(open,true);
    assert.equal(ask.length,2,id);
    line(ask[0],true);
    line(ask[1]);
    assert.equal(branches.length,2,id);
    const replies = new Set([ask[0][0]]);
    const reactions = new Set([ask[1][0]]);
    for(const [reply,followup,options] of branches){
      line(reply);
      line(followup,true);
      replies.add(reply[0]);
      reactions.add(followup[0]);
      assert.equal(options.length,2,id);
      assert.notEqual(options[0][0][0],options[1][0][0],id);
      for(const pair of options){
        assert.equal(pair.length,2,id);
        line(pair[0]);
        line(pair[1]);
        reactions.add(pair[1][0]);
      }
    }
    assert.equal(replies.size,3,id);
    assert.equal(reactions.size,7,id);
  }
});

function check(topic, moves, lines, prompt, options, childFirst = false) {
  const state = dialogue(topic,moves,childFirst);
  const context = topic.id+' '+moves.join(',')+(childFirst ? ' (child first)' : '');
  assert.deepEqual(state.lines,lines,context);
  assert.deepEqual(state.last,lines.at(-1),context);
  assert.deepEqual(state.previous,lines.at(-2),context);
  assert.deepEqual(state.prompt,prompt,context);
  assert.deepEqual(state.options,options,context);
  assert.equal(state.asked,childFirst || moves.includes('ask'),context);
}

test('all paths preserve the pending question before, between and after replies, including when the child starts', () => {
  const original = JSON.stringify(topics);
  for(const topic of all){
    const {open,ask,branches} = topic;
    for(const [i,[a,followup,options]] of branches.entries()){
      for(const [j,[b,ending]] of options.entries()){
        const path = [i,j];
        const pairs = [[a,followup],[b,ending]];
        const prompts = [open,followup,null];
        const choices = [branches,options,[]];
        for(let stage=0; stage<=path.length; stage++){
          const moves = path.slice(0,stage);
          const main = pairs.slice(0,stage).flat();
          check(topic,moves,[open,...main],prompts[stage],choices[stage]);
          check(topic,moves,[...ask,...main],prompts[stage],choices[stage],true);
          for(let offset=0; offset<=stage; offset++){
            const detour = [...moves];
            detour.splice(offset,0,'ask');
            const transcript = [open,...main];
            transcript.splice(1+offset*2,0,...ask);
            check(topic,detour,transcript,prompts[stage],choices[stage]);
          }
        }
      }
    }
  }
  assert.equal(JSON.stringify(topics),original,'a visit must not change the replay or another learner’s dialogue');
});
