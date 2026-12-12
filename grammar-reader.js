/* Adult grammar reader. Browsing and the inline checks never award progress. */
(function(root, factory){
  if(typeof module === 'object' && module.exports) module.exports = factory();
  else root.GrammarReader = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function(){
  'use strict';

  function normalize(value){
    return value.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f*’'\s]/g, '');
  }
  function create({document, guide, lessons, words, speak, frenchHTML, shuffle, stop, top, practice}){
    const el = key => document.getElementById('reader-' + key);
    const resultEl = key => document.getElementById('course-' + key);
    const levels = [...new Set(guide.units.map(u => u.lv))];
    const label = lv => ['初級','中級','上級'][levels.indexOf(lv)];
    const additions = guide.units.filter(u => u.since === 97);
    const entries = guide.units.map((unit, index) => {
      const lesson = lessons.find(l => l.id === unit.id);
      const number = guide.forLevel(unit.lv).indexOf(unit) + 1;
      const keywords = normalize([unit.title, unit.cat, lesson.title, lesson.lead, lesson.examples.flat().join(' '),
        lesson.rule, lesson.forms.flat().join(' '), lesson.pitfall].join(' '));
      return {unit, lesson, index, number, keywords};
    });
    const chapter = entry => label(entry.unit.lv) + ' ' + String(entry.number).padStart(2,'0');
    let selected, level, owner, course, hideNotes = false;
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
        const inSection = level === 'new' ? additions.includes(unit) : unit.lv === level;
        if(term ? !keywords.includes(term) : !inSection) continue;
        const b = button(list,'',()=>show(entry));
        b.dataset.unit = unit.id;
        const n = document.createElement('span');
        n.textContent = term || level === 'new' ? label(unit.lv) : String(number).padStart(2,'0');
        const name = document.createElement('span');
        name.textContent = unit.title;
        b.appendChild(n); b.appendChild(name);
        const state = course.states[entry.index];
        if(state.attempted){
          const badge = document.createElement('span');
          badge.className = 'reader-tally';
          badge.textContent = !state.complete ? state.attempted + '/' + state.total
            : state.pending ? '復習 ' + state.pending : '済';
          badge.dataset.done = state.complete && !state.pending ? 'yes' : 'no';
          b.appendChild(badge);
        }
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
    for(const lv of [...levels, 'new']){
      button(el('levels'),lv === 'new' ? '追加 ' + additions.length : label(lv),()=>{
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
      if(comment){
        const why = document.createElement('p');
        why.className = 'reader-why'; why.textContent = comment;
        text.appendChild(why);
      }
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
    function formsHTML(lesson){
      return lesson.forms.map(([term,usage]) =>
        '<tr><th scope="row">' + frenchHTML(term) + '</th><td>' + frenchHTML(usage) + '</td></tr>').join('');
    }

    function show(entry){
      if(!entry) return;
      stop();
      selected = entry;
      const {unit,lesson,index} = entry;
      if(level !== 'new' || !additions.includes(unit)) level = unit.lv;
      menu.setAttribute('aria-expanded','false');
      search.value = ''; drawIndex();
      el('topic').textContent = chapter(entry) + '　' + unit.title;
      const status = course.states[index];
      const catchUp = owner.studyGuide?.readerCatchUp === true && owner.studyGuide.readerUnitId === unit.id;
      el('status').textContent = (catchUp ? '仕上げの練習　' : 'この単元の練習　') + status.attempted + ' / ' + status.total + '問' +
        (status.pending ? '　要復習 ' + status.pending + '問' : '');
      el('heading').textContent = lesson.title;
      el('lead').textContent = lesson.lead;
      el('examples').innerHTML = '';
      lesson.examples.forEach(line => example(el('examples'),line));
      el('rule').textContent = lesson.rule;
      el('forms').innerHTML = formsHTML(lesson);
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
      // Render a separate excerpt. Do not navigate or disturb the reader's bookmark.
      hint(word){
        const entry = entries.find(({unit})=>unit.lv === word.lv && unit.cat === word.cat);
        if(!entry) return false;
        const {unit, lesson} = entry;
        const field = name => document.getElementById('hint-' + name);
        field('topic').textContent = 'ヒント　' + unit.title;
        field('lead').textContent = lesson.hint;
        field('examples').innerHTML = '';
        lesson.examples.forEach(line => example(field('examples'),line));
        field('rule').textContent = lesson.rule;
        field('forms').innerHTML = formsHTML(lesson);
        field('pitfall').textContent = lesson.pitfall;
        return true;
      },
      result(profile, unitId, results, repeatCount, firstShow){
        const current = entries.find(entry => entry.unit.id === unitId);
        const progress = guide.course(profile, words);
        const catchUp = profile.studyGuide?.readerCatchUp === true && profile.studyGuide.readerUnitId === unitId;
        const {index, reason} = progress.after(current.index, catchUp);
        const next = entries[index], missed = results.filter(r => r.retried);
        const status = progress.states[current.index];
        resultEl('position').textContent = chapter(current) + ' の振り返り\n' + (status.complete
          ? '全問練習済み ' + progress.completed + ' / ' + entries.length + '単元'
          : 'この単元の練習 ' + status.attempted + ' / ' + status.total + '問');
        resultEl('heading').textContent = current.unit.title;
        resultEl('score').textContent = '一発正解 ' + (results.length - missed.length) + ' / ' + results.length;
        resultEl('recap').textContent = current.lesson.recap;
        const review = resultEl('review'), examples = resultEl('examples');
        review.hidden = !missed.length;
        if(firstShow) review.open = false;
        resultEl('review-title').textContent = '選び直した' + missed.length + '問を見直す';
        examples.innerHTML = '';
        for(const {w} of missed) example(examples, [w.full, w.ja]);

        const transition = current.unit.lv === next.unit.lv ? '次の単元' : '新しい章へ';
        const signpost = {
          next: transition, unfinished: 'まだ練習が残っている単元',
          review: '全単元を一周！　復習へ', restart: '全単元を一周！　もう一度初級から'
        };
        const action = {next:'次の解説へ', unfinished:'続きを学ぶ', review:'復習する', restart:'最初から読む'};
        resultEl('signpost').textContent = signpost[reason] + '　' + chapter(next);
        resultEl('preview').textContent = next.lesson.title;
        resultEl('next').textContent = action[reason] + '\n' + next.unit.title;
        resultEl('reread').hidden = next === current;
        resultEl('repeat').textContent = status.complete ? 'もう一度 ' + repeatCount + '問' : '全' + repeatCount + '問を練習';
        if(firstShow) resultEl('heading').focus({preventScroll:true});
        return {id: next.unit.id, catchUp: reason === 'unfinished' || reason === 'review'};
      },
      open(profile, requestedId){
        if(owner !== profile){
          owner = profile;
          level = null;
          selected = null;
          if(hideNotes) el('translate').click();
        }
        course = guide.course(profile, words);
        el('progress').textContent = '全問練習済み ' + course.completed + ' / ' + entries.length + '単元';
        el('meter').max = entries.length;
        el('meter').value = course.completed;
        const bookmark = guide.getUnit(profile.studyGuide?.readerUnitId);
        const id = requestedId || selected?.unit.id || bookmark?.id || profile.studyGuide?.lastGrammarUnitId;
        show(entries.find(e => e.unit.id === id) || entries[0]);
      }
    };
  }
  return {create};
});
