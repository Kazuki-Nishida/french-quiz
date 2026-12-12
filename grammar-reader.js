/* Adult grammar reader. Only the explicit quiz button enters the saved game. */
(function(root, factory){
  if(typeof module === 'object' && module.exports) module.exports = factory();
  else root.GrammarReader = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function(){
  'use strict';

  function normalize(value){
    return value.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f*’'\s]/g, '');
  }
  function create({document, guide, lessons, speak, frenchHTML, shuffle, stop, top, practice}){
    const el = key => document.getElementById('reader-' + key);
    const levels = [...new Set(guide.units.map(u => u.lv))];
    const label = lv => ['初級','中級','上級'][levels.indexOf(lv)];
    const entries = guide.units.map((unit, index) => {
      const lesson = lessons.find(l => l.id === unit.id);
      const number = guide.forLevel(unit.lv).indexOf(unit) + 1;
      const keywords = normalize([unit.title, unit.cat, lesson.title, lesson.lead, lesson.examples.flat().join(' '),
        lesson.rule, lesson.forms.flat().join(' '), lesson.pitfall].join(' '));
      return {unit, lesson, index, number, keywords};
    });
    let selected, level, owner, hideNotes = false;
    const search = el('search'), menu = el('menu');
    const button = (parent, text, action) => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = text; b.addEventListener('click',action);
      parent.appendChild(b);
      return b;
    };

    function drawIndex(){
      const term = normalize(search.value);
      const list = el('list');
      list.innerHTML = '';
      for(const b of el('levels').children){
        b.setAttribute('aria-pressed',String(!term && b.dataset.lv === level));
      }
      let active;
      for(const entry of entries){
        const {unit,number,keywords} = entry;
        if(term ? !keywords.includes(term) : unit.lv !== level) continue;
        const b = button(list,'',()=>show(entry));
        b.dataset.unit = unit.id;
        const n = document.createElement('span');
        n.textContent = term ? label(unit.lv) : String(number).padStart(2,'0');
        const name = document.createElement('span');
        name.textContent = unit.title;
        b.appendChild(n); b.appendChild(name);
        if(entry === selected){
          b.setAttribute('aria-current','page');
          active = b;
        }
      }
      el('empty').hidden = !!list.children.length;
      list.scrollTop = 0;
      if(active && !term && active.offsetTop + active.offsetHeight > list.clientHeight){
        list.scrollTop = active.offsetTop + active.offsetHeight - list.clientHeight;
      }
    }
    for(const lv of levels){
      button(el('levels'),label(lv),()=>{
        level = lv;
        search.value = ''; drawIndex();
      }).dataset.lv = lv;
    }
    search.addEventListener('input',drawIndex);
    menu.addEventListener('click',()=>{
      const open = menu.getAttribute('aria-expanded') !== 'true';
      menu.setAttribute('aria-expanded', String(open));
      if(open) drawIndex();
    });

    // Asterisks mark the contrasting forms. Speech receives the complete, plain sentence.
    function example(container, [sentence, meaning, comment]){
      const row = document.createElement('div');
      row.className = 'reader-example';
      const text = document.createElement('div');
      const french = document.createElement('p');
      french.lang = 'fr';
      french.innerHTML = frenchHTML(sentence).replace(/\*([^*]+)\*/g, '<mark>$1</mark>');
      text.appendChild(french);
      if(meaning){
        const translation = document.createElement('p');
        translation.className = 'reader-ja'; translation.textContent = meaning;
        text.appendChild(translation);
      }
      const why = document.createElement('p');
      why.className = 'reader-why'; why.textContent = comment;
      text.appendChild(why);
      row.appendChild(text);
      const spoken = sentence.replace(/\*/g,'');
      const audio = button(row,'',()=>speak(spoken));
      audio.setAttribute('aria-label',spoken + ' の発音を聞く');
      audio.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14"/></svg>';
      container.appendChild(row);
    }
    el('translate').addEventListener('click',()=>{
      hideNotes = !hideNotes;
      el('translate').textContent = hideNotes ? '訳を表示' : '訳を隠す';
      el('translate').setAttribute('aria-pressed',String(hideNotes));
      el('examples').classList.toggle('reader-french-only',hideNotes);
    });

    function drawCheck([situation, sentence, correct, other, reason]){
      const choices = el('choices'), feedback = el('feedback'), prompt = el('prompt');
      choices.innerHTML = ''; feedback.textContent = '';
      el('context').textContent = situation;
      prompt.innerHTML = frenchHTML(sentence);
      for(const value of shuffle([correct, other])){
        const b = button(choices,value,()=>{
          const ok = value === correct;
          b.disabled = true;
          b.className = ok ? 'is-right' : 'is-retry';
          feedback.textContent = (ok ? '正解です。' : 'もう一度。') + reason;
          if(ok){
            for(const option of choices.children) option.disabled = true;
            prompt.innerHTML = frenchHTML(sentence).replace('___','<mark>'+frenchHTML(correct)+'</mark>');
          }
        });
        b.lang = 'fr';
      }
    }
    function show(entry){
      if(!entry) return;
      stop();
      selected = entry;
      const {unit,lesson,index,number} = entry;
      level = unit.lv;
      menu.setAttribute('aria-expanded','false');
      search.value = ''; drawIndex();
      el('topic').textContent = label(level) + '  ' + String(number).padStart(2,'0') + '　' + unit.title;
      el('heading').textContent = lesson.title;
      el('lead').textContent = lesson.lead;
      el('examples').innerHTML = '';
      lesson.examples.forEach(line => example(el('examples'),line));
      el('rule').textContent = lesson.rule;
      el('forms').innerHTML = lesson.forms.map(([term,usage]) =>
        '<tr><th scope="row">' + frenchHTML(term) + '</th><td>' + frenchHTML(usage) + '</td></tr>').join('');
      el('pitfall').textContent = lesson.pitfall;
      drawCheck(lesson.check);
      el('key').open = false;
      el('task').textContent = lesson.task[0];
      el('answer').innerHTML = '';
      example(el('answer'),[lesson.task[1],null,lesson.task[2]]);
      const prev = entries[index-1], next = entries[index+1];
      el('prev').hidden = !prev;
      el('prev').textContent = prev ? '‹　' + prev.unit.title : '';
      el('next').hidden = !next;
      el('next').textContent = next ? next.unit.title + '　›' : '';
      top();
      el('heading').focus({preventScroll:true});
    }
    el('prev').addEventListener('click',()=>show(entries[selected.index-1]));
    el('next').addEventListener('click',()=>show(entries[selected.index+1]));
    el('quiz').addEventListener('click',()=>practice(selected.unit));
    return {
      open(profile, requestedId){
        if(owner !== profile){
          owner = profile;
          selected = null;
          if(hideNotes) el('translate').click();
        }
        const id = requestedId || selected?.unit.id || profile.studyGuide?.lastGrammarUnitId;
        show(entries.find(e => e.unit.id === id) || entries[0]);
      }
    };
  }
  return {create};
});
