/* One ongoing conversation. Only the current visit has a short transcript. */
(function(root, factory){
  if(typeof module === 'object' && module.exports) module.exports = factory();
  else root.LumoChat = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function(){
  'use strict';
  const invitations = [
    ['À toi, Lumo !','こんどはルモの[番|ばん]だよ！'],
    ['Pose-moi une question !','ルモからも[質問|しつもん]して！'],
    ['On continue ? À toi !','もっとおしゃべりしよう。ルモの[番|ばん]！'],
    ['Et toi, tu penses à quoi ?','ルモは[何|なに]を[考|かんが]えてる？'],
    ['Encore une question, Lumo !','もうひとつ[聞|き]いて、ルモ！'],
    ['À ton tour de me poser une question !','こんどはルモから[聞|き]いてみて！']
  ];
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
    let topic, path, childFirst, lead, invitation, auto, remaining, recent, prompts;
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
      if(!active()) return;
      const {last} = dialogue(topic,path,childFirst);
      gesture(el('lumo'), 'correct', 'wave');
      listen(last);
    }
    // Shuffle the full deck, including the very first turn. Keep a preview ready
    // so the child can lead with a real question instead of choosing a category.
    function advance(fromChild = false, request = null){
      if(topic){
        recent.push({topic, path, childFirst, lead, invitation});
        if(recent.length > 2) recent.shift();
      }
      topic = remaining.shift();
      if(!remaining.length){
        remaining.push(...shuffle(all));
        if(remaining[0] === topic) remaining.push(remaining.shift());
      }
      if(!prompts.length) prompts = shuffle(invitations);
      invitation = prompts.pop();
      childFirst = fromChild;
      lead = request;
      path = [];
      render();
    }

    function choose(line, move, caption = ''){
      const row = document.createElement('div');
      row.className = 'chat-choice' + (caption ? ' ask' : '');
      const before = path;
      button(row, 'chat-reply', (caption ? '<small>'+format(caption)+'</small>' : '') + lineHTML(line), ()=>{
        if(before !== path) return;
        if(move === 'change'){ advance(true); return; }
        if(move === 'invite'){ advance(false,line); return; }
        path = [...path,move];
        render();
      });
      const play = button(row, 'chat-play', speaker, ()=>listen(line));
      play.setAttribute('aria-label', line[0] + ' の発音を聞く');
      el('replies').appendChild(row);
    }
    function render(){
      stop();
      const state = dialogue(topic,path,childFirst);
      const {last, options, asked, prompt} = state;
      const previous = state.previous || lead;
      document.getElementById('scr-chat').dataset.theme = themesOf.get(topic);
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
      if(!asked) choose(topic.ask[0],'ask',isEnd ? '' : 'ルモに[質問|しつもん]');
      if(isEnd){
        choose(remaining[0].ask[0],'change');
        choose(invitation,'invite');
      }
      el('undo').hidden = !path.length && !recent.length;
      el('next').hidden = isEnd;
      el('log').open = false;
      el('log').hidden = !previous && !recent.length;
      const log = el('transcript');
      log.innerHTML = '';
      function logLine(line,mine){
        button(log,mine?'mine':'', '<small>'+(mine?'きみ':'ルモ')+'</small><span>'+lineHTML(line)+'</span>'+speaker,()=>listen(line));
      }
      function logExchange(t, lines, first, request){
        if(request) logLine(request,true);
        lines.forEach((line,i)=>{
          logLine(line,(lines.length-i)%2===0);
          if(first && i===1) logLine(t.open,false);
        });
      }
      for(const entry of recent){
        const past = dialogue(entry.topic,entry.path,entry.childFirst);
        logExchange(entry.topic,past.lines,entry.childFirst,entry.lead);
      }
      logExchange(topic,state.lines,childFirst,lead);
      const [pose,motion] = topic.id==='today' && branch===1 && !asking ? ['review','look'] :
        asking ? ['look-up','look'] : isEnd ? ['arrival','hop'] :
        !path.length ? ['idle','wave'] : path.at(-1) === 0 ? ['correct','hop'] : ['review','look'];
      gesture(el('lumo'),pose,motion);
      top();
      el('line').focus({preventScroll:true});
      if(auto) listen(last);
    }

    el('next').addEventListener('click',()=>{ if(active()) advance(); });
    el('undo').addEventListener('click',()=>{
      if(!active()) return;
      if(path.length) path = path.slice(0,-1);
      else if(recent.length){
        remaining.unshift(topic);
        prompts.push(invitation);
        ({topic, path, childFirst, lead, invitation} = recent.pop());
      }else return;
      render();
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
      if(auto) sayAgain();
      else stop();
    });

    return {
      open(profile, sound, animated){
        auto = !!sound;
        audioLabel();
        document.getElementById('scr-chat').dataset.effects = animated ? 'rich' : 'calm';
        topic = null;
        recent = [];
        prompts = [];
        if(!queues.has(profile)) queues.set(profile,shuffle(all));
        remaining = queues.get(profile);
        advance();
      }
    };
  }
  return {create, dialogue};
});
