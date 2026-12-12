/* Five-word mini crosswords. Boards are prebuilt. Only in-memory play state
   is kept, so revisiting a level doesn't affect quiz or backup records. */
(function(root,factory){
  if(typeof module==='object' && module.exports) module.exports=factory();
  else root.Crossword=factory();
})(globalThis,function(){
  'use strict';
  function makePuzzle(layout, pool, shuffle){
    const tiles = new Map(), entries = [];
    let width=0, height=0, number=0;
    const words = new Set(layout.map(row=>row[0]));
    const ordered = layout.slice().sort((a,b)=>a[2]-b[2] || a[1]-b[1] || a[3].localeCompare(b[3]));
    for(const [fr,x,y,dir] of ordered){
      const answer = pool.find(w=>w.fr===fr);
      const others = pool.filter(w=>w.fr.length===fr.length && !words.has(w.fr));
      // Prefer unused words, with other board words as a fallback in small pools.
      if(others.length<2) others.push(...pool.filter(w=>w.fr.length===fr.length && w!==answer && words.has(w.fr)));
      const entry = {answer, dir, cells:[], solved:false, misses:new Set(),
        choices:shuffle([answer,...shuffle(others).slice(0,2)])};
      for(let i=0;i<fr.length;i++){
        const col=x+(dir==='H'?i:0), row=y+(dir==='V'?i:0), key=col+','+row;
        width=Math.max(width,col+1);
        height=Math.max(height,row+1);
        if(!tiles.has(key)) tiles.set(key,{col,row,letter:fr[i],entries:[],hint:false});
        const cell=tiles.get(key);
        if(!i) entry.number = cell.number ||= ++number;
        cell.entries.push(entry);
        entry.cells.push(cell);
      }
      entries.push(entry);
    }
    const cells = [...tiles.values()].sort((a,b)=>a.row-b.row || a.col-b.col);
    return {entries, cells, width, height, selected:entries[0], count:0};
  }

  const filled = cell => cell.entries.some(e=>e.solved);
  const visible = cell => cell.hint || filled(cell);
  function tryWord(game,word){
    const e=game.selected;
    if(e.solved || e.misses.has(word) || !e.choices.includes(word)) return;
    if(word!==e.answer){
      e.misses.add(word);
      return 'retry';
    }
    e.solved=true;
    game.count++;
    if(game.count===game.entries.length) return 'complete';
    // Carry the shared letter into the next clue whenever possible.
    game.selected=e.cells.flatMap(cell=>cell.entries).find(other=>!other.solved) ||
      game.entries.find(other=>!other.solved);
    return 'correct';
  }

  const icon='<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/></svg>';
  const position = e=>e.number+(e.dir==='H'?' ヨコ →':' タテ ↓');
  function create({document,words,clues,boards,shuffle,format,frenchHTML,display,active,gesture,speak,stop,feedback,rich,top}){
    const el = key=>document.getElementById('cw-'+key);
    const byProfile = new WeakMap();
    const pool = {};
    for(const level of Object.keys(boards)){
      pool[level]=words.filter(w=>w.lv===level && Object.hasOwn(clues[level],w.fr));
    }
    let visit,game,latest;
    function button(container,cls,html,onClick){
      const b=document.createElement('button');
      b.type='button'; b.className=cls; b.innerHTML=html;
      b.addEventListener('click',()=>{if(active()) onClick();});
      container.appendChild(b);
      return b;
    }
    function load(level,newBoard=false){
      stop();
      visit.level=level;
      el('level').value=level;
      const slot = visit.slots[level] ||= {deck:[]};
      if(newBoard || !slot.game){
        if(!slot.deck.length){
          slot.deck=shuffle(boards[level]);
          if(slot.deck[0]===slot.layout) slot.deck.push(slot.deck.shift());
        }
        slot.layout=slot.deck.shift();
        slot.game=makePuzzle(slot.layout,pool[level],shuffle);
      }
      game=slot.game;
      latest=null;
      render();
      top();
      gesture(el('lumo'),'look-up','wave');
    }
    function select(entry){
      if(entry===game.selected && !entry.solved) return;
      stop();
      game.selected=entry;
      latest=null;
      render();
      if(entry.solved) speak(entry.answer);
    }
    function move(step){
      const {entries,selected}=game;
      let i=entries.indexOf(selected);
      do { i=(i+step+entries.length)%entries.length; }
      while(entries[i].solved && entries[i]!==selected);
      select(entries[i]);
    }
    function onCell(cell){
      const [a,b]=cell.entries;
      const target = b && (game.selected===a || (a.solved && !b.solved && game.selected!==b)) ? b : a;
      select(target);
    }
    function reveal(){
      const cell=game.selected.cells.find(c=>!visible(c));
      if(!cell) return;
      cell.hint=true;
      latest=null;
      render(cell);
      gesture(el('lumo'),'review','look');
    }
    function answer(word){
      const entry = game.selected;
      const result = tryWord(game,word);
      if(!result) return;
      stop();
      latest={word, result};
      render(result==='retry'?null:entry);
      gesture(el('lumo'),result==='retry'?'review':result==='complete'?'arrival':'correct',
        result==='retry'?'look':'hop');
      feedback(word,result);
      const target=result==='complete'?el('again'):el('clue');
      target.focus({preventScroll:true});
    }
    function renderGrid(pop,done){
      const grid=el('grid');
      grid.innerHTML='';
      grid.style.gridTemplateColumns='repeat('+game.width+',1fr)';
      grid.style.gridTemplateRows='repeat('+game.height+',1fr)';
      const side=Math.max(game.width,game.height);
      grid.style.width=(100*game.width/side)+'%';
      grid.style.height=(100*game.height/side)+'%';
      grid.dataset.size=String(side);
      const board=game, animate=pop && rich();
      for(const cell of game.cells){
        const selected=!done && cell.entries.includes(game.selected);
        let cls='cw-tile';
        if(filled(cell)) cls+=' set';
        else if(cell.hint) cls+=' hint';
        if(selected) cls+=' current';
        if(animate && (cell===pop || pop.cells?.includes(cell))) cls+=' placed';
        const letter=visible(cell)?cell.letter.toUpperCase():'';
        const b=button(grid,cls,(cell.number?'<small>'+cell.number+'</small>':'')+
          '<span lang="fr">'+letter+'</span>',()=>{ if(game===board && !done) onCell(cell); });
        b.style.gridColumn=String(cell.col+1);
        b.style.gridRow=String(cell.row+1);
        b.setAttribute('aria-label',cell.entries.map(position).join('、')+'　'+(letter||'空きマス'));
        b.setAttribute('aria-pressed',String(selected));
        b.tabIndex=-1; // The two arrow buttons provide full keyboard navigation.
        b.disabled=done;
      }
    }
    function summary(word){
      return '<b lang="fr">'+frenchHTML(display(word))+'</b> '+format(word.ja)+' '+icon;
    }
    function render(pop){
      const e=game.selected, done=game.count===game.entries.length;
      el('progress').textContent=game.count+' / '+game.entries.length;
      el('play').hidden=done;
      el('finish').hidden=!done;
      el('area').classList.toggle('finished',done);
      renderGrid(pop,done);
      if(done){
        const list=el('list');
        list.innerHTML='';
        for(const entry of game.entries){
          button(list,'cw-review',summary(entry.answer),()=>speak(entry.answer));
        }
        return;
      }
      el('direction').textContent=position(e)+' · '+e.cells.length+'マス';
      el('clue').innerHTML=format(clues[visit.level][e.answer.fr]);
      el('hint').disabled=e.cells.every(visible);
      const options=el('choices');
      options.innerHTML='';
      if(e.solved){
        button(options,'cw-resume',format('[次|つぎ]のことばへ →'),()=>move(1));
      }else{
        for(const w of e.choices){
          const b=button(options,'cw-word','<span lang="fr">'+frenchHTML(w.fr)+'</span>',()=>{
            if(game.selected===e) answer(w);
          });
          b.disabled=e.misses.has(w);
          b.dataset.length=w.fr.length;
        }
      }
      const note=el('message');
      note.innerHTML='';
      const last=e.solved ? e.answer : latest?.word;
      if(last){
        const retry=!e.solved && latest?.result==='retry';
        button(note,'cw-note'+(retry?' retry':''),'<span>'+(retry?'もういちど':'Bravo !')+'</span>'+
          summary(last),()=>speak(last));
      }else{
        const prompt=pop?.letter ? '「'+pop.letter.toUpperCase()+'」が[入|はい]るよ。どれかな？' :
          '[黄色|きいろ]のマスに[入|はい]ることばを[選|えら]ぼう！';
        note.innerHTML='<span>'+format(prompt)+'</span>';
      }
    }
    el('level').addEventListener('change',()=>{
      if(active() && Object.hasOwn(boards,el('level').value)) load(el('level').value);
    });
    el('prev').addEventListener('click',()=>{if(active()) move(-1);});
    el('next').addEventListener('click',()=>{if(active()) move(1);});
    el('hint').addEventListener('click',()=>{if(active()) reveal();});
    el('again').addEventListener('click',()=>{
      if(!active() || game.count!==game.entries.length) return;
      load(visit.level,true);
      el('clue').focus({preventScroll:true});
    });
    return {open(profile){
      if(!byProfile.has(profile)) byProfile.set(profile,{level:'A1',slots:{}});
      visit=byProfile.get(profile);
      load(visit.level);
    }};
  }
  return {create, makePuzzle, tryWord, visible};
});
