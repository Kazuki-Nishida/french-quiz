'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {makePuzzle, tryWord, visible} = require('../crossword.js');
const boards = require('../crossword-boards.js');
const clues = require('../crossword-clues.js');
const {WORDS} = require('../words.js');
const {format} = require('../story-book.js');

const limits = {A1:7, A2:8, B1:9, B2:9, C1:10, C2:10};
const levels = Object.keys(limits);
const pool = level => WORDS.filter(w=>w.lv===level && Object.hasOwn(clues[level],w.fr));
const reverse = items => items.slice().reverse();

test('all six crossword levels use their own vocabulary, readable clues and distinct boards', () => {
  assert.deepEqual(Object.keys(boards),levels);
  assert.deepEqual(Object.keys(clues),levels);
  for(const level of levels){
    const words = Object.keys(clues[level]).sort();
    assert.deepEqual(pool(level).map(w=>w.fr).sort(),words,level);
    for(const fr of words){
      assert.match(fr,/^\p{Script=Latin}+$/u);
      assert.equal(fr,fr.normalize('NFC').toLowerCase());
      const clue = clues[level][fr];
      assert.ok(clue.trim(),fr);
      const plain = clue.replace(/\[[\p{Script=Han}々]+\|[ぁ-ん]+\]/gu,'');
      assert.doesNotMatch(plain,/[\p{Script=Han}々[\]|<>]/u,fr);
      assert.doesNotMatch(format(clue),/[\[\]|]|undefined/,fr);
    }
    const sets = boards[level].map(layout=>layout.map(row=>row[0]).sort());
    assert.equal(sets.length,16);
    assert.equal(new Set(sets.map(set=>set.join(' '))).size,sets.length);
    assert.deepEqual([...new Set(sets.flat())].sort(),words,level);
  }
});

// Read the board back like a player. Every uninterrupted run of two or
// more letters, in either direction, must be exactly one declared answer.
function checkGrid(game,layout,limit){
  const {width,height,cells,entries} = game;
  assert.equal(entries.length,5);
  assert.equal(new Set(layout.map(row=>row[0])).size,5);
  assert.ok(width<=limit && height<=limit);
  const grid = new Map(cells.map(c=>[[c.col,c.row].join(),c]));
  const at = (x,y)=>grid.get([x,y].join());
  assert.equal(grid.size,cells.length);
  const runs = [];
  let number = 0;
  for(let y=0;y<height;y++) for(let x=0;x<width;x++){
    const start = at(x,y);
    if(!start) continue;
    let label;
    for(const [dir,dx,dy] of [['H',1,0],['V',0,1]]){
      if(at(x-dx,y-dy) || !at(x+dx,y+dy)) continue;
      label ??= ++number;
      const run = [];
      for(let i=0;at(x+i*dx,y+i*dy);i++) run.push(at(x+i*dx,y+i*dy));
      const fr = run.map(c=>c.letter).join('');
      runs.push([fr,x,y,dir]);
      const e = entries.find(e=>e.number===label && e.dir===dir);
      assert.ok(e,fr);
      assert.equal(e.answer.fr,fr);
      assert.equal(e.cells.length,run.length);
      run.forEach((c,i)=>{
        assert.equal(e.cells[i],c);
        assert.ok(c.entries.includes(e));
      });
    }
    assert.equal(start.number,label);
  }
  assert.deepEqual(runs.slice().sort(),layout.slice().sort());
  const connected = new Set([entries[0]]);
  for(const e of connected) for(const c of e.cells){
    assert.equal(new Set(c.entries.map(other=>other.dir)).size,c.entries.length);
    for(const other of c.entries) connected.add(other);
  }
  assert.equal(connected.size,entries.length);
  assert.equal(new Set(entries.flatMap(e=>e.cells)).size,cells.length);
}

for(const level of levels){
  test(level+' crosswords have connected, unambiguous grids and three equal-length choices', () => {
    const words = pool(level);
    for(const layout of boards[level]){
      const game = makePuzzle(layout,words,reverse);
      checkGrid(game,layout,limits[level]);
      for(const {answer,choices} of game.entries){
        assert.equal(choices.length,3);
        assert.equal(new Set(choices.map(w=>w.fr)).size,3);
        assert.ok(choices.includes(answer));
        assert.ok(choices.every(w=>words.includes(w) && w.fr.length===answer.fr.length));
      }
    }
  });
}

test('hints and retries preserve shared letters and only five distinct answers finish a board', () => {
  for(const level of levels) for(const layout of boards[level]){
    const game = makePuzzle(layout,pool(level),reverse);
    assert.ok(!game.cells.some(visible));
    const hint = game.cells.find(c=>c.entries.length===2);
    hint.hint = true;
    assert.deepEqual(game.cells.filter(visible),[hint]);
    for(let i=0;i<5;i++){
      const entry = game.selected;
      assert.ok(!entry.solved);
      const before = game.cells.filter(visible);
      assert.equal(tryWord(game,{...entry.answer}),undefined);
      for(const wrong of entry.choices.filter(w=>w!==entry.answer)){
        assert.equal(tryWord(game,wrong),'retry');
        assert.equal(tryWord(game,wrong),undefined);
      }
      assert.equal(entry.misses.size,2);
      assert.equal(game.count,i);
      assert.equal(game.selected,entry);
      assert.deepEqual(game.cells.filter(visible),before);
      const neighbors = entry.cells.flatMap(c=>c.entries).filter(e=>e!==entry && !e.solved);
      assert.equal(tryWord(game,entry.answer),i===4?'complete':'correct');
      assert.ok(entry.solved && entry.cells.every(visible));
      if(neighbors.length) assert.ok(neighbors.includes(game.selected));
      assert.equal(game.count,i+1);
    }
    assert.equal(tryWord(game,game.selected.answer),undefined);
    assert.equal(game.count,5);
    assert.ok(game.cells.every(visible));
  }
});
