/* Short, branching conversations. Only the current visit has a transcript. */
(function(root, factory){
  if(typeof module === 'object' && module.exports) module.exports = factory();
  else root.LumoChat = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function(){
  'use strict';
  const themes = {
    snacks: '[食|た]べもの', voyages: 'フランスの[旅|たび]',
    everyday: '[毎日|まいにち]のこと', magic: 'もしも…'
  };
  const views = {snacks:'seine', voyages:'eiffel', everyday:'champ-de-mars', magic:'mont-saint-michel'};
  const settings = {picnic:'champ-de-mars', glace:'marseille', chocolat:'strasbourg', marche:'caen',
    drawing:'louvre', music:'seine', reading:'trocadero', sounds:'notre-dame', castle:'chambord',
    wishes:'versailles', ocean:'marseille', 'magic-paint':'louvre'};
  const speaker = '<svg aria-hidden="true" viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/></svg>';

  // A question back to Lumo is a detour, never a choice on the main branch.
  // Replaying the short path also makes undo restore the precise pending question.
  function dialogue(topic, moves, childFirst = false){
    let options = topic.branches, asked = childFirst;
    const lines = childFirst ? topic.ask.slice() : [topic.open];
    let prompt = topic.open;
    for(const choice of moves){
      if(choice === 'ask' && !asked){
        lines.push(...topic.ask);
        asked = true;
      }else{
        const [answer, reaction, followup] = options[choice];
        lines.push(answer, reaction);
        options = followup || [];
        prompt = followup ? reaction : null;
      }
    }
    return {lines, options, asked, prompt, last:lines.at(-1), previous:lines.at(-2)};
  }

  function create({document, topics, shuffle, format, frenchHTML, active, top, speak, stop, gesture, picture}){
    const el = key => document.getElementById('chat-' + key);
    const all = Object.values(topics).flat();
    const themesOf = new Map(Object.entries(topics).flatMap(([k,list])=>list.map(t=>[t,k])));
    const queues = new WeakMap();
    let topic, path, childFirst, browsing, theme, initiate, auto, remaining;
    const lineHTML = ([fr,ja]) => '<span lang="fr">' + frenchHTML(fr) + '</span><span class="chat-ja">' + format(ja) + '</span>';
    function button(container, cls, html, click){
      const b = document.createElement('button');
      b.type = 'button'; b.className = cls; b.innerHTML = html;
      b.addEventListener('click',()=>{ if(active()) click(); });
      container.appendChild(b);
      return b;
    }
    function listen(line){
      if(active()) speak(line[0]);
    }
    function sayAgain(){
      if(!active() || browsing) return;
      const {last} = dialogue(topic,path,childFirst);
      gesture(el('lumo'), 'correct', 'wave');
      listen(last);
    }
    function start(selected, fromChild = false){
      topic = selected; theme = themesOf.get(topic);
      childFirst = fromChild; path = [];
      const index = remaining.indexOf(topic);
      if(index !== -1) remaining.splice(index,1);
      // A new lap never starts with the topic that just ended.
      if(!remaining.length) remaining.push(...shuffle(all.filter(t => t !== topic)),topic);
      el('topic').innerHTML = format(topic.title);
      const screen = document.getElementById('scr-chat');
      screen.dataset.theme = theme;
      screen.dataset.topic = topic.id;
      showLibrary(false);
      render();
    }

    function choose(line, move, caption = ''){
      const row = document.createElement('div');
      row.className = 'chat-choice' + (caption ? ' ask' : '');
      const before = path;
      button(row, 'chat-reply', (caption ? '<small>'+format(caption)+'</small>' : '') + lineHTML(line), ()=>{
        if(before !== path || browsing) return;
        if(move === 'change'){ start(remaining[0],true); return; }
        path = [...path,move];
        render();
      });
      const play = button(row, 'chat-play', speaker, ()=>listen(line));
      play.setAttribute('aria-label', line[0] + ' の発音を聞く');
      el('replies').appendChild(row);
    }
    function render(){
      stop();
      const {lines, last, previous, options, asked, prompt} = dialogue(topic,path,childFirst);
      const asking = path.at(-1) === 'ask' || (childFirst && !path.length);
      const isEnd = !options.length;
      const branch = path.find(i=>i!=='ask');
      const place = topic.id === 'france' ? (asking || branch===1 ? 'marseille' : 'eiffel') :
        themesOf.get(topic)==='voyages' ? topic.id : settings[topic.id] || views[themesOf.get(topic)];
      const scene = el('scene');
      if(scene.dataset.place !== place){
        scene.dataset.place = place;
        scene.src = picture(place);
      }
      scene.classList.toggle('castle-side',topic.id==='caen' && branch===0 && !asking);
      el('line').innerHTML = lineHTML(last);
      el('last').hidden = !previous;
      el('last').innerHTML = previous ? '<small>きみ</small><span lang="fr">'+frenchHTML(previous[0])+'</span>' : '';
      el('prompt').innerHTML = '';
      if(asking && prompt){
        const remind = button(el('prompt'), 'chat-reminder', '<small>'+format('ルモからの[質問|しつもん]')+'</small>' + lineHTML(prompt) + speaker, ()=>listen(prompt));
        remind.setAttribute('aria-label', 'ルモからの質問を聞く　'+prompt.join(' ').replace(/\[([^|]+)\|[^\]]+\]/g,'$1'));
      }else if(!isEnd){
        el('prompt').innerHTML = format(path.length ? 'どう[返事|へんじ]する？' : 'きみなら、どう[答|こた]える？');
      }
      el('replies').innerHTML = '';
      options.forEach(([answer], i)=>choose(answer,i));
      if(!asked) choose(topic.ask[0],'ask','ルモに[質問|しつもん]');
      if(isEnd) choose(remaining[0].ask[0],'change','[次|つぎ]はきみから · '+remaining[0].title);
      el('undo').hidden = !path.length;
      el('next').innerHTML = format(isEnd ? 'ルモから[次|つぎ]の[話|はなし]へ' : 'ほかの[話|はなし]へ')+' <span aria-hidden="true">→</span>';
      el('next').classList.toggle('primary',isEnd);
      el('log').open = false;
      el('log').hidden = !previous;
      const log = el('transcript');
      log.innerHTML = '';
      function logLine(line,mine){
        button(log,mine?'mine':'', '<small>'+(mine?'きみ':'ルモ')+'</small><span>'+lineHTML(line)+'</span>'+speaker,()=>listen(line));
      }
      lines.forEach((line,i)=>{
        logLine(line,(lines.length-i)%2===0);
        // After answering the child's first question Lumo takes a second turn.
        if(childFirst && i===1) logLine(topic.open,false);
      });
      const [pose,motion] = topic.id==='today' && branch===1 && !asking ? ['review','look'] :
        asking ? ['look-up','look'] : isEnd ? ['arrival','hop'] :
        !previous ? ['idle','wave'] : path.at(-1) === 0 ? ['correct','hop'] : ['review','look'];
      gesture(el('lumo'),pose,motion);
      top();
      el('line').focus({preventScroll:true});
      if(auto) listen(last);
    }

    function showLibrary(open){
      browsing = open;
      el('menu').setAttribute('aria-expanded',String(open));
      el('menu').innerHTML = format(open ? '[会話|かいわ]に[戻|もど]る' : '[話題|わだい]を[選|えら]ぶ');
      el('library').hidden = !open;
      el('table').hidden = open;
      if(open){
        stop();
        theme = themesOf.get(topic);
        initiate = false;
        buildLibrary();
      }
    }
    function buildLibrary(){
      el('receive').setAttribute('aria-pressed',String(!initiate));
      el('initiate').setAttribute('aria-pressed',String(initiate));
      for(const b of el('themes').children) b.setAttribute('aria-pressed',String(b.dataset.theme===theme));
      const list = el('topics');
      list.innerHTML = '';
      for(const t of topics[theme]){
        const b = button(list,'chat-topic', '<span>'+format(t.title)+'</span>' + lineHTML(initiate ? t.ask[0] : t.open),()=>start(t,initiate));
        if(t===topic) b.setAttribute('aria-current','true');
      }
    }
    for(const [key,name] of Object.entries(themes)){
      const b = button(el('themes'),'',format(name),()=>{ theme = key; buildLibrary(); });
      b.dataset.theme = key;
    }
    el('menu').addEventListener('click',()=>{showLibrary(!browsing); top();});
    el('receive').addEventListener('click',()=>{initiate = false; buildLibrary();});
    el('initiate').addEventListener('click',()=>{initiate = true; buildLibrary();});
    el('next').addEventListener('click',()=>{ if(active() && !browsing) start(remaining[0]); });
    el('undo').addEventListener('click',()=>{
      if(active() && !browsing && path.length){ path = path.slice(0,-1); render(); }
    });
    el('play').innerHTML = speaker;
    el('play').addEventListener('click',sayAgain);
    el('character').addEventListener('click',sayAgain);
    function audioLabel(){
      el('auto').setAttribute('aria-pressed',String(auto));
      el('auto').innerHTML = format('[自動再生|じどうさいせい] '+(auto?'ON':'OFF'));
    }
    el('auto').addEventListener('click',()=>{
      auto = !auto;
      audioLabel();
      if(auto && !browsing) sayAgain();
      else stop();
    });

    return {
      open(profile, sound, animated){
        auto = !!sound;
        audioLabel();
        document.getElementById('scr-chat').dataset.effects = animated ? 'rich' : 'calm';
        // The first conversation in each theme makes a varied introduction.
        if(!queues.has(profile)){
          const first = Object.values(topics).map(list=>list[0]);
          queues.set(profile,[...first,...shuffle(all.filter(t=>!first.includes(t)))]);
        }
        remaining = queues.get(profile);
        start(remaining[0]);
      }
    };
  }
  return {create, dialogue};
});
