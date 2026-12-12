"use strict";
const APP_VER = "v100 · Carnet de voyage";
/* ================= データほぞん ================= */
const LS_KEY = "frquiz-v1";
const MAX_PROFILES = 6;
// The v63 entries form a fixed prefix within each expanded level. Keep this
// boundary frozen so old backups can recover the badges shown before v64.
const V63_LEVEL_SIZES = Object.freeze({ A1:350, A2:268, "はなし":101, "ぶんぽう1":100 });
const V96_GRAMMAR_SIZES = Object.freeze({ "ぶんぽう1":120, "ぶんぽう2":100, "ぶんぽう3":100 });
// Keep the original save keys. Only this catalogue supplies image paths.
const ANIMAL_PORTRAITS = new Map([
  ["🦊", ["fox","キツネ"]], ["🐰", ["rabbit","ウサギ"]],
  ["🐻", ["bear","クマ"]], ["🐼", ["panda","パンダ"]],
  ["🐸", ["frog","カエル"]], ["🦁", ["lion","ライオン"]],
  ["🐱", ["cat","ネコ"]], ["🐶", ["dog","イヌ"]],
  ["🦄", ["unicorn","ユニコーン"]], ["🐧", ["penguin","ペンギン"]],
  ["🐹", ["hamster","ハムスター"]], ["🐨", ["koala","コアラ"]]
]);
const AVATARS = [...ANIMAL_PORTRAITS.keys()];
function avatarImage(key){
  const [file] = ANIMAL_PORTRAITS.get(key) || ANIMAL_PORTRAITS.get(AVATARS[0]);
  return '<img class="animal-portrait" src="img/animals/' + file + '.webp?v=91" width="160" height="160" alt="" draggable="false">';
}
let storageProblem = null, storageLocked = false, unreadableBackup = null;
let storageBaseline = null;
const effectTimers = new Set();
let effectEpoch = 0;
let DB = loadDB();
function loadDB(){
  try{
    const raw = localStorage.getItem(LS_KEY);
    storageBaseline = raw;
    if(raw === null) return ProfileStore.empty();
    unreadableBackup = raw;
    const data = ProfileStore.prepare(JSON.parse(raw), Adventure, { migrateBadges:prepareBadgeFloor });
    unreadableBackup = null;
    return data;
  }catch(e){
    storageProblem = unreadableBackup === null
      ? "保存先の記録を確認できないため、上書きを止めています。この画面で続ける学習は未保存です。画面を閉じる前に、この画面の記録を書き出してください。"
      : "保存された記録を読み込めないため、上書きを止めています。この画面で続ける学習は未保存です。画面を閉じる前に、この画面の記録と保護した原本をそれぞれ書き出してください。";
    storageLocked = true;
    return ProfileStore.empty();
  }
}
function protectStorage(raw){
  unreadableBackup = raw;
  storageLocked = true;
  storageProblem = raw === null
    ? "保存先の記録が別の画面で削除されたため、上書きを止めています。この画面の記録と、ここで続ける学習は未保存です。画面を閉じる前に、この画面の記録を書き出してください。"
    : "保存先の記録が別の画面で変わったため、上書きを止めています。この画面の記録と、ここで続ける学習は未保存です。画面を閉じる前に、この画面の記録と保護した原本をそれぞれ書き出してください。";
  showSaveState();
}
function save(){
  try{
    if(storageLocked) throw new Error('protected source');
    const text = JSON.stringify(DB);
    const raw = localStorage.getItem(LS_KEY);
    // Compare with the last successful read/write before replacing the whole
    // DB. This avoids stale-tab writes; localStorage is not a transaction.
    if(raw !== storageBaseline && raw !== text){ protectStorage(raw); return false; }
    if(raw !== text) localStorage.setItem(LS_KEY, text);
    storageBaseline = text;
    storageProblem = null; showSaveState(); return true;
  }catch(e){
    if(!storageLocked) storageProblem = "まだ保存できていません。画面を閉じずに、保存を試すか記録を書き出してください。";
    showSaveState(); return false;
  }
}
function showSaveState(){
  const box = document.getElementById('save-warning');
  if(!box) return;
  box.hidden = !storageProblem;
  document.getElementById('save-warning-text').textContent = storageProblem || '';
  document.getElementById('retry-save').hidden = storageLocked;
  const original = document.getElementById('recover-original-export');
  if(original) original.hidden = unreadableBackup === null;
}
window.addEventListener('storage', ev => {
  if(storageLocked || (ev.key !== LS_KEY && ev.key !== null)) return;
  try{
    if(ev.storageArea && ev.storageArea !== localStorage) return;
    // Read the current value: an event may be older than our own latest save.
    const raw = localStorage.getItem(LS_KEY);
    if(raw === storageBaseline) return;
    if(raw === JSON.stringify(DB)){
      storageBaseline = raw; storageProblem = null; showSaveState();
    }else protectStorage(raw);
  }catch(e){
    storageProblem = "保存先の記録を確認できません。まだ保存できていない学習がある場合は、画面を閉じる前にこの画面の記録を書き出してください。";
    showSaveState();
  }
});
function scheduleEffect(fn, delay){
  const epoch = effectEpoch;
  const timer = setTimeout(() => { effectTimers.delete(timer); if(epoch === effectEpoch) fn(); }, delay);
  effectTimers.add(timer); return timer;
}
function clearTransientEffects(){
  effectEpoch++;
  effectTimers.forEach(clearTimeout); effectTimers.clear();
  answerSpeechTimer = null;
  pendingSpeak = null;
  stopCorrectSound();
  try { if('speechSynthesis' in window) speechSynthesis.cancel(); } catch(e) {}
  document.querySelectorAll('.confetti').forEach(el => el.remove());
  clearCorrectCelebration();
  document.getElementById('bigmark').style.display = 'none';
  document.getElementById('badgepop').style.display = 'none';
}
function richEffects(){
  return !!prof() && Adventure.status(prof()).ok && prof().adventure?.effectsMode !== 'calm' &&
    !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
}
function guideGesture(image, pose, gesture){
  AdventureView.reactLumo(image, pose, gesture, richEffects());
}
function readyGesture(pose, gesture){
  guideGesture(document.getElementById('btnstart').querySelector('img'), pose, gesture);
}
let correctCelebrationTimer = null;
function clearCorrectCelebration(){
  if(correctCelebrationTimer !== null){
    clearTimeout(correctCelebrationTimer); effectTimers.delete(correctCelebrationTimer);
    correctCelebrationTimer = null;
  }
  const panel = document.getElementById('correct-celebration');
  if(panel){ panel.hidden = true; panel.innerHTML = ''; }
}
// Pure selection from this round's correct total. Special milestones do not
// consume a normal pose, and incorrect answers never reset the rotation.
function correctCelebrationVariant(correct, treasure=false){
  if(treasure) return 'treasure';
  const total = Number.isFinite(correct) ? Math.max(0, Math.floor(correct)) : 0;
  if(total > 0 && total % 3 === 0) return total / 3 % 2 === 1 ? 'stars' : 'balloons';
  return ['peek','clap','hop'][Math.max(0, total - 1 - Math.floor(total / 3)) % 3];
}
function celebrateCorrect(treasure=false, memory=false){
  clearCorrectCelebration();
  if(!richEffects()) return;
  const panel = document.getElementById('correct-celebration');
  if(!panel) return;
  const variant = memory && !treasure ? 'stars' : correctCelebrationVariant(quiz ? quiz.correct : 0, treasure);
  const special = variant === 'stars' || variant === 'balloons';
  const poses = {
    peek: 'look-left',
    clap: 'arrival',
    hop: 'correct',
    stars: 'run',
    balloons: 'arrival',
    treasure: 'correct'
  };
  const buddy = '<img class="correct-buddy" src="img/adventure/lumo/'+poses[variant]+'.png" width="128" height="172" alt="" draggable="false">';
  if(special){
    const friend = TravelParty.status(prof()).friend;
    const cheering = friend ? '<img class="party-cheer-friend" src="'+esc(friend.asset)+'" width="80" height="90" alt="" draggable="false">' : '';
    const tones = ['#eaa33e','#66b6ab','#db8075','#a597cc','#e8c968'];
    const art = variant === 'stars'
      ? Array.from({length:7},(_,i)=>'<i class="correct-comet" style="--slot:'+i+'"></i>').join('')
      : tones.map((tone,i)=>'<i class="correct-balloon" style="--slot:'+i+';--tone:'+tone+'"><b></b><span></span></i>').join('');
    const label = memory ? 'SOUVENIR !' : variant === 'stars' ? 'MAGNIFIQUE !' : 'EN AVANT !';
    const message = memory ? UIJa.ruby('思い出','おもいで')+'ができた！' : variant === 'stars' ? 'すごい！' : 'いい'+UIJa.ruby('調子','ちょうし')+'！';
    panel.innerHTML='<div class="correct-cheer correct-special correct-special-'+variant+' correct-cheer-'+variant+'" data-variant="'+variant+'"><div class="correct-special-art" aria-hidden="true">'+art+'</div><div class="correct-cheer-character">'+buddy+cheering+'</div><div class="correct-cheer-copy"><strong>'+label+'</strong><small>'+message+'</small></div></div>';
  }else if(variant === 'treasure'){
    const sparks = Array.from({length:16},(_,i)=>'<i style="--angle:'+(i*22.5)+'deg;--reach:'+(i%2 ? 134 : 104)+'px;--tone:'+(i%3 ? '#ffcc5f' : '#73c9ba')+'">'+(i%2 ? '✦' : '●')+'</i>').join('');
    panel.innerHTML='<div class="correct-burst correct-cheer-treasure" data-variant="treasure"><span class="correct-ring"></span><span class="correct-ring second"></span>'+sparks+'<div class="correct-word">'+buddy+'<span class="correct-crown">👑</span><strong>TRÉSOR !</strong><small>'+UIJa.ruby('宝','たから')+'を'+UIJa.ruby('発見','はっけん')+'！</small></div></div>';
    confetti();
  }else{
    const accent = variant === 'peek' ? '<span class="correct-peek-edge">✦</span>'
      : variant === 'clap' ? '<span class="correct-clap-lines"></span>'
      : '<span class="correct-hop-ground"></span><span class="correct-hop-spark first">✦</span><span class="correct-hop-spark second">✦</span>';
    panel.innerHTML='<div class="correct-cheer correct-cheer-'+variant+'" data-variant="'+variant+'"><div class="correct-cheer-character">'+buddy+accent+'</div><div class="correct-cheer-copy"><strong>BRAVO !</strong><small>'+UIJa.ruby('正解','せいかい')+'！</small></div></div>';
    confetti();
  }
  panel.hidden=false;
  correctCelebrationTimer=scheduleEffect(()=>{ panel.hidden=true; panel.innerHTML=''; correctCelebrationTimer=null; },special ? 1350 : 1100);
}
function prof(){ return DB.profiles.find(p => p.id === DB.active) || null; }
function todayKey(){
  const d = new Date();
  return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
}
function wkey(w){ return w.verb || w.numberKind ? w.key : w.fr + "::" + w.ja; }
function findWord(key){
  if(key.startsWith('number:')) return NumberPractice.get(key);
  return key.startsWith('verb:') ? VerbPractice.get(key) : WORDS.find(w => wkey(w) === key);
}

/* ================= ことばのヘルパー ================= */
function frDisplay(w){ // 名詞は冠詞つき、文法問題は完成した文
  if(w.pos === "n"){
    return w.art === "l'" ? "l'" + w.fr : w.art + " " + w.fr;
  }
  if(w.pos === "gram" && w.full) return w.full;
  return w.fr;
}
/* フランス語の声を確実に選ぶ (声リストは非同期で届くのでキャッシュ+待機) */
let FRVOICE = null, voicesReady = false, warnedNoFr = false, pendingSpeak = null;
let answerSpeechTimer = null;
const VOICE_F = /am[ée]lie|audrey|aur[ée]lie|marie|c[ée]line|chantal|virginie|julie|juliette|hortense|denise|[ée]loise|sylvie|charline|ariane|vivienne|coralie|brigitte|jacqueline|l[ée]a|manon|google fran/;
const VOICE_M = /thomas|jacques|nicolas|henri|alain|claude|antoine|fabrice|guillaume|olivier|bruno|didier|paul|jean|guy/;
function isFrenchVoice(v){ return /^fr(?:-|$)/.test((v.lang || "").toLowerCase().replace(/_/g,"-")); }
function scoreVoice(v){
  const n = (v.name || "").toLowerCase();
  const q = n + " " + ((v.voiceURI || "") + "").toLowerCase(); // URIにcompact等の品質情報が入っていることが多い
  const l = (v.lang || "").toLowerCase().replace(/_/g,"-");
  if(!isFrenchVoice(v)) return -1;
  let s = 0;
  const want = (DB.settings && DB.settings.voiceGender) || "f";
  const isF = VOICE_F.test(n), isM = VOICE_M.test(n);
  // Web Speech has no gender field. Recognized voice names take precedence
  // over locale/quality, so a fr-FR male voice cannot outrank Amélie fr-CA.
  if(want === "f"){ if(isF) s += 1000; else if(!isM) s += 100; }
  else            { if(isM) s += 1000; else if(!isF) s += 100; }
  // Prefer Audrey (Premium > Enhanced > ordinary), then local Amélie.
  // Never force an absent voice: getVoices() supplies all selectable objects.
  if(v.localService && /am[ée]lie/.test(n)) s += 200;
  if(l === "fr-fr") s += 40;
  if(/siri|premium|enhanced|natural|neural/.test(q)) s += 18;
  if(/audrey/.test(n)) s += 300;
  if(/premium/.test(q)) s += 12; // OSのdefault/local加点より品質差を優先
  if(v.localService) s += 6;
  if(/eloquence|albert|bad news|bells|whisper|zarvox|trinoids|jester|organ|cellos|superstar|grandma|grandpa|rocko|shelley|sandy|flo|eddy|reed/.test(n)) s -= 2000;
  if(v.default) s += 2;
  return s;
}
function refreshVoices(){
  try{
    const all = speechSynthesis.getVoices() || [];
    voicesReady = all.length > 0;
    // Auto preference must not hide a French voice that was chosen manually.
    const frs = all.filter(isFrenchVoice).sort((a,b) => scoreVoice(b) - scoreVoice(a));
    // 手でえらんだ声があれば最優先、なければ自動でいちばん良い声
    const manual = DB.settings.voiceName ? frs.find(v => v.name === DB.settings.voiceName) : null;
    FRVOICE = manual || frs[0] || null;
    populateVoiceSelect(frs, manual);
    const vi = document.getElementById("voiceinfo");
    if(vi) vi.textContent = (FRVOICE ? "🗣️ フランスごの こえ: " + FRVOICE.name + (manual ? " (えらんだ こえ)" : " (じどう)")
      : (voicesReady ? "⚠️ フランスごの こえが みつからないよ (READMEを みてね)" : "🗣️ こえを じゅんびちゅう…")) + " ・" + APP_VER;
    if(voicesReady && !FRVOICE && !warnedNoFr){
      warnedNoFr = true;
      toast("⚠️ フランスごの こえが みつからないよ。READMEを みてね");
    }
    if(voicesReady && pendingSpeak){ const t = pendingSpeak; pendingSpeak = null; speakText(t); }
  }catch(e){}
}
let lastVoiceListKey = "";
function populateVoiceSelect(frs, manual){
  const sel = document.getElementById("voicesel");
  if(!sel) return;
  const key = frs.map(v => v.name).join("|") + "::" + (DB.settings.voiceName || "");
  if(key === lastVoiceListKey) return; // 変化がないときは さわらない
  lastVoiceListKey = key;
  sel.innerHTML = "";
  const auto = document.createElement("option");
  auto.value = ""; auto.textContent = "🗣️ こえを えらぶ (じどう)";
  sel.appendChild(auto);
  frs.forEach(v => {
    const o = document.createElement("option");
    o.value = v.name;
    const hq = /premium|enhanced|siri|natural|neural/i.test(v.name + " " + (v.voiceURI || ""));
    o.textContent = (hq ? "★ " : "") + v.name + " (" + v.lang + ")";
    sel.appendChild(o);
  });
  sel.value = manual ? manual.name : "";
}
function speakText(text){
  // A learner pressing a pronunciation button takes priority over automatic feedback.
  if(answerSpeechTimer !== null){
    clearTimeout(answerSpeechTimer);
    effectTimers.delete(answerSpeechTimer);
    answerSpeechTimer = null;
  }
  try{
    stopCorrectSound(); // 手動の発音ボタンでも祝い音と声を重ねない
    speechSynthesis.cancel();
    if(!voicesReady){ // 声リストがまだ → 届いてから読む
      pendingSpeak = text;
      refreshVoices();
      scheduleEffect(refreshVoices, 300);
      return;
    }
    const u = new SpeechSynthesisUtterance(text);
    u.lang = FRVOICE ? FRVOICE.lang : "fr-FR";
    if(FRVOICE) u.voice = FRVOICE;
    u.rate = 0.85; u.pitch = 1.05;
    speechSynthesis.speak(u);
  }catch(e){}
}
function speak(w){ speakText(typeof w === "string" ? w : frDisplay(w)); }
function speakAfterAnswerCue(word){
  // Both feedback sounds finish before the spoken French starts.
  answerSpeechTimer = scheduleEffect(() => {
    answerSpeechTimer = null;
    speak(word);
  }, 650);
}
if("speechSynthesis" in window){
  speechSynthesis.onvoiceschanged = refreshVoices;
  refreshVoices();
  setTimeout(refreshVoices, 250); setTimeout(refreshVoices, 1200); // Chrome対策: 遅れて届くことがある
}
let toastTimer = null;
function toast(msg){
  const t = document.getElementById("toast");
  t.textContent = msg; t.style.display = "block";
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.style.display = "none"; }, 4000);
}

/* ================= こうかおん ================= */
let AC = null;
const activeCorrectTones = new Set();
function stopCorrectSound(){
  activeCorrectTones.forEach(node => {
    try { node.oscillator.stop(); } catch(e) {}
    try { node.gain.disconnect(); node.oscillator.disconnect(); } catch(e) {}
  });
  activeCorrectTones.clear();
}
function tone(freq, t0, dur, type, vol, trackCorrect=false){
  const o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(vol, AC.currentTime + t0);
  g.gain.exponentialRampToValueAtTime(0.001, AC.currentTime + t0 + dur);
  o.connect(g); g.connect(AC.destination);
  if(trackCorrect){
    const node = {oscillator:o, gain:g};
    activeCorrectTones.add(node);
    o.onended = () => { activeCorrectTones.delete(node); o.disconnect(); g.disconnect(); };
  }
  o.start(AC.currentTime + t0); o.stop(AC.currentTime + t0 + dur);
}
function sndOK(variant='normal'){
  if(!DB.settings.sound) return;
  try{
    stopCorrectSound();
    AC = AC || new (window.AudioContext||window.webkitAudioContext)();
    if(AC.state === 'suspended') AC.resume().catch(() => {});
    // Short, original cues: finish before the answer's pronunciation at 650ms.
    // The milestone sounds gain a melody/chord, rather than a loud volume jump.
    const notes = variant === 'stars' ? [
      [1047,0,.12,'sine',.19], [1319,.08,.14,'sine',.18],
      [1568,.16,.16,'sine',.16], [2093,.25,.23,'sine',.09],
      [784,.25,.29,'sine',.14], [1047,.25,.29,'sine',.16]
    ] : variant === 'balloons' ? [
      [523,0,.12,'triangle',.28], [659,.10,.12,'triangle',.28],
      [784,.20,.12,'triangle',.28], [1047,.32,.24,'triangle',.30],
      [523,.32,.24,'sine',.12], [659,.32,.24,'sine',.13]
    ] : [
      [784,0,.18,'sine',.25], [1175,.13,.35,'sine',.25]
    ];
    notes.forEach(note => tone(...note, true));
  }catch(e){ stopCorrectSound(); }
}
function sndNG(){ // ブブー
  if(!DB.settings.sound) return;
  try{
    AC = AC || new (window.AudioContext||window.webkitAudioContext)();
    tone(140, 0, .22, "square", .12); tone(110, .24, .32, "square", .12);
  }catch(e){}
}
function sndTada(arrived=false){
  if(!DB.settings.sound) return;
  try{
    AC = AC || new (window.AudioContext||window.webkitAudioContext)();
    if(arrived){
      // Resolve the rising footsteps into a short, bright major chord.
      [784,988,1175].forEach((f,i)=>tone(f, i*.085, .2, 'triangle', .17, true));
      [784,988,1568].forEach(f=>tone(f, .28, .53, 'sine', .13, true));
    }else{
      [523,659,784,1047].forEach((f,i)=>tone(f, i*.12, .3, "sine", .2, true));
    }
  }catch(e){}
}
function sndStep(step){
  if(!DB.settings.sound) return;
  try{
    AC = AC || new (window.AudioContext||window.webkitAudioContext)();
    const notes = [392,440,523,587,659,784,880,1047,1175,1319];
    tone(notes[(step-1)%notes.length], 0, .13, 'sine', .085, true);
  }catch(e){}
}

/* ================= がめん いどう ================= */
const SCREENS = ["scr-profile","scr-opening","scr-home","scr-map","scr-journal","scr-setup","scr-quiz","scr-result","scr-stock","scr-stats","scr-tutorial","scr-grammar","scr-chat","scr-crossword"];
let current = "scr-profile";
function go(id){
  if(hintDialog.open) hintDialog.close();
  clearTransientEffects();
  if(id !== 'scr-quiz' && id !== 'scr-result') quiz = null;
  if(id === 'scr-setup') renderSetup();
  SCREENS.forEach(s => document.getElementById(s).classList.toggle("on", s === id));
  current = id;
  const back = document.getElementById("btnback");
  const who = document.getElementById("whochip");
  back.style.visibility = (id === "scr-profile" || id === "scr-home") ? "hidden" : "visible";
  who.style.visibility = (id === "scr-profile") ? "hidden" : "visible";
  const p = prof();
  if(p){ document.getElementById("whoav").innerHTML = avatarImage(p.avatar); document.getElementById("whoname").textContent = p.name; }
  UIJa.apply(document.getElementById(id));
  UIJa.apply(document.getElementById('topbar'));
  window.scrollTo(0,0);
  if(id === 'scr-setup') readyGesture('run', 'hop');
  if(id === 'scr-stock') guideGesture(document.getElementById('stock-lumo'), p?.stock.length ? 'review' : 'arrival', 'wave');
  if(id === 'scr-stats') guideGesture(document.getElementById('stats-lumo'), 'look-up', 'look');
}
document.getElementById("btnback").addEventListener("click", () => {
  if(current === "scr-quiz" && !confirm("クイズを やめて ホームに もどる?")) return;
  renderHome(); go("scr-home");
});
document.getElementById("whochip").addEventListener("click", () => {
  if(current === "scr-quiz") return;
  renderProfiles(); go("scr-profile");
});

/* ================= プロフィール ================= */
function newProfile(name, avatar){
  const p = { id: Date.now(), name, avatar, xp:0, daily:{}, words:{}, stock:[], badgeFloorV63:{}, badgeFloorV96:{}, studyGuide:{schemaVersion:1,lastGrammarUnitId:null} };
  p.tour = {mode:'normal', stage:0};
  Adventure.ensure(p); return p;
}
function activeLevels(){ return LEVELS.filter(lv => WORDS.some(w => w.lv === lv)); }
function lvName(lv){ return /^[ABC][12]$/.test(lv) ? "たんご" + lv : lv; } // A1→たんごA1 (ひょうじ用)
/* おぼえた = 1かい せいかい。ぜんぶ おぼえたら 2しゅうめ(101%〜200%)にすすむ */
function lvlStats(p, lv){
  return statsForWords(p, WORDS.filter(w => w.lv === lv));
}
function statsForWords(p, words){
  const total = words.length;
  if(!total) return { pct:0, lap:1, cur:0, total:0, fill:0 };
  const cs = words.map(w => (p.words[wkey(w)] || {c:0}).c || 0);
  const K = Math.min(Math.min(...cs), 8); // なんしゅう かんそうしたか (ぜんたんごの さいていせいかいかいすう)
  const cur = cs.filter(c => c >= K + 1).length; // いまの しゅうで おぼえた かず
  let part = Math.floor(100 * cur / total);
  if(cur > 0 && part === 0) part = 1; // 1つでも おぼえたら 1%は みせる
  const pct = 100 * K + part;
  return { pct, lap: K + 1, cur, total, fill: pct % 100 };
}
function lvlProgress(p, lv){ return lvlStats(p, lv).pct; }
function currentLevelText(p){
  for(const lv of activeLevels()){
    const s = lvlStats(p, lv);
    if(s.pct < 100) return { lv, pct: s.pct, text: "いま " + lvName(lv) + " (" + LEVEL_LABEL[lv] + ") の " + s.pct + "% まで きたよ!" };
  }
  return { lv:"C2", pct:100, text: "ぜんぶの レベルを おぼえた! 2しゅうめに ちょうせんちゅう! 🎓" };
}
let dragId = null;
function renderProfiles(){
  document.getElementById("scr-profile").classList.toggle("calm", prof()?.adventure?.effectsMode === "calm");
  const g = document.getElementById("pgrid");
  g.innerHTML = "";
  DB.profiles.forEach((p, idx) => {
    const cur = currentLevelText(p);
    const place = WorldData.getNode(p.adventure?.currentNodeId);
    const landscape = place ? place.postcard + '?v=73' : 'img/adventure/paris-welcome-small.webp';
    const el = document.createElement("div");
    el.className = "pslot profile-ticket";
    el.innerHTML = '<button type="button" class="profile-play" aria-label="' + esc(p.name + 'で遊ぶ') + '" aria-describedby="profile-facts-' + idx + '">' +
      '<span class="profile-landmark" aria-hidden="true"><img src="' + esc(landscape) + '" alt="" width="96" height="128" decoding="async"><span class="pav">' + avatarImage(p.avatar) + '</span></span>' +
      '<span class="profile-ticket-main"><strong class="pname">' + esc(p.name) + '</strong><span id="profile-facts-' + idx + '">' +
      (place ? '<span class="profile-ticket-place">' + UIJa.ruby(place.name, place.reading) + '</span>' : '') +
      '<span class="plvl">' + esc(lvName(cur.lv)) + ' · ' + cur.pct + '%</span><span class="plvl">' + UIJa.ruby('答えた数', 'こたえたかず') + ' ' + totalAnswered(p) + '</span></span></span></button>' +
      '<details class="profile-tools"><summary aria-label="' + esc(p.name + 'のプロフィール設定') + '"><span aria-hidden="true">···</span></summary><div class="profile-tool-list">' +
      '<button type="button" class="pedit" aria-label="' + esc(p.name + 'の名前とアイコンを変える') + '">' + UIJa.ruby('編集', 'へんしゅう') + '</button>' +
      (idx > 0 ? '<button type="button" class="pmove ml" aria-label="' + esc(p.name + 'を前へ移す') + '">← ' + UIJa.ruby('前へ', 'まえへ') + '</button>' : '') +
      (idx < DB.profiles.length - 1 ? '<button type="button" class="pmove mr" aria-label="' + esc(p.name + 'を後ろへ移す') + '">' + UIJa.ruby('後ろへ', 'うしろへ') + ' →</button>' : '') +
      '<button type="button" class="pdel" aria-label="' + esc(p.name + 'のプロフィールを消す') + '">' + UIJa.ruby('消す', 'けす') + '</button></div></details>';
    el.querySelector('.profile-tools').addEventListener('click', ev => ev.stopPropagation());
    // ならびかえ: ◀▶ボタン
    const swap = (i, j) => {
      [DB.profiles[i], DB.profiles[j]] = [DB.profiles[j], DB.profiles[i]];
      save(); renderProfiles();
      const tools = g.children[j].querySelector('.profile-tools');
      tools.open = true;
      tools.querySelector('summary').focus();
    };
    const ml = el.querySelector(".ml"), mr = el.querySelector(".mr");
    if(ml) ml.addEventListener("click", ev => { ev.stopPropagation(); swap(idx, idx - 1); });
    if(mr) mr.addEventListener("click", ev => { ev.stopPropagation(); swap(idx, idx + 1); });
    // ならびかえ: ドラッグ&ドロップ
    el.draggable = true;
    el.addEventListener("dragstart", ev => {
      dragId = p.id;
      if(ev.dataTransfer){ ev.dataTransfer.effectAllowed = "move"; }
    });
    el.addEventListener("dragover", ev => { ev.preventDefault(); el.classList.add("dragover"); });
    el.addEventListener("dragleave", () => el.classList.remove("dragover"));
    el.addEventListener("drop", ev => {
      ev.preventDefault();
      el.classList.remove("dragover");
      if(dragId == null || dragId === p.id) return;
      const from = DB.profiles.findIndex(x => x.id === dragId);
      const to = DB.profiles.findIndex(x => x.id === p.id);
      const [moved] = DB.profiles.splice(from, 1);
      DB.profiles.splice(to, 0, moved);
      dragId = null; save(); renderProfiles();
    });
    el.querySelector(".pdel").addEventListener("click", ev => {
      ev.stopPropagation();
      if(confirm(p.name + " の きろくを ぜんぶ けしても いい?")){
        DB.profiles = DB.profiles.filter(x => x.id !== p.id);
        if(DB.active === p.id) DB.active = null;
        save(); renderProfiles();
      }
    });
    el.querySelector(".pedit").addEventListener("click", ev => {
      ev.stopPropagation();
      editingId = p.id;
      selAv = p.avatar;
      document.getElementById("pformtitle").textContent = "なまえと アイコンを かえる";
      document.getElementById("btnpcreate").textContent = "ほぞんする!";
      document.getElementById("newpform").style.display = "block";
      buildAvpick();
      document.getElementById("nameinput").value = p.name;
      UIJa.apply(document.getElementById("newpform"));
      focusProfileForm();
    });
    el.addEventListener("click", () => {
      DB.active = p.id; save();
      resetSetupForProfile(p);
      if(!p.tut) showOpening(p);
      else { renderHome(); go("scr-home"); }
    });
    g.appendChild(el);
  });
  if(DB.profiles.length < MAX_PROFILES){
    const add = document.createElement("button");
    add.type = "button";
    add.className = "pslot empty";
    const welcome = DB.profiles.length
      ? '<img class="profile-kit" src="img/adventure/travel-kit.webp" alt="" width="112" height="78">'
      : '<span class="animal-welcome" aria-hidden="true">' + ['🐰','🦊','🐧'].map(avatarImage).join('') + '</span>';
    add.innerHTML = welcome + '<span class="pname">' +
      UIJa.ruby('旅人を追加', 'たびびとをついか') + '</span><span class="profile-plus" aria-hidden="true">＋</span>';
    add.addEventListener("click", () => {
      editingId = null;
      selAv = AVATARS.find(key => !DB.profiles.some(p => p.avatar === key)) || AVATARS[0];
      document.getElementById("pformtitle").textContent = "あたらしい おともだち";
      document.getElementById("btnpcreate").textContent = "とうろく!";
      document.getElementById("newpform").style.display = "block";
      buildAvpick();
      document.getElementById("nameinput").value = "";
      UIJa.apply(document.getElementById('newpform'));
      focusProfileForm();
    });
    g.appendChild(add);
  }
  UIJa.apply(g);
}
let selAv = AVATARS[0];
let editingId = null; // へんしゅうちゅうの プロフィールID (null = しんき)
function focusProfileForm(){
  const form = document.getElementById("newpform");
  // Keep the keyboard from covering the animals before a name is requested.
  const target = window.matchMedia?.('(pointer:coarse)').matches
    ? document.getElementById('avpick').querySelector('.sel')
    : document.getElementById("nameinput");
  target?.focus({preventScroll:true});
  form.scrollIntoView?.({block:'nearest'});
}
function buildAvpick(){
  const w = document.getElementById("avpick");
  w.innerHTML = "";
  const markSelection = () => {
    const active = ANIMAL_PORTRAITS.has(selAv) ? selAv : AVATARS[0];
    Array.from(w.children).forEach((button, index) => {
      const selected = AVATARS[index] === active;
      button.classList.toggle("sel", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
    document.getElementById("animal-name").textContent = ANIMAL_PORTRAITS.get(active)[1];
  };
  ANIMAL_PORTRAITS.forEach(([, name], key) => {
    const b = document.createElement("button");
    b.type = "button";
    b.innerHTML = avatarImage(key);
    b.setAttribute("aria-label", name);
    b.addEventListener("click", () => { selAv = key; markSelection(); });
    w.appendChild(b);
  });
  markSelection();
}
document.getElementById("btnpcancel").addEventListener("click", () => {
  document.getElementById("newpform").style.display = "none";
});
document.getElementById("btnpcreate").addEventListener("click", () => {
  const name = document.getElementById("nameinput").value.trim() || "なまえなし";
  if(editingId !== null){ // へんしゅう: なまえとアイコンだけ かえる (きろくは そのまま)
    const p = DB.profiles.find(x => x.id === editingId);
    if(p){ p.name = name; p.avatar = selAv; }
    editingId = null;
    save();
    document.getElementById("newpform").style.display = "none";
    renderProfiles();
    return;
  }
  if(DB.profiles.length >= MAX_PROFILES){
    document.getElementById("newpform").style.display = "none";
    return;
  }
  const p = newProfile(name, selAv);
  DB.profiles.push(p); DB.active = p.id; save();
  resetSetupForProfile(p);
  document.getElementById("newpform").style.display = "none";
  showOpening(p);
});
function totalAnswered(p){
  return Object.values(p.daily).reduce((a,d) => a + d.q, 0);
}
function esc(s){ return String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
// A narrow nonbreaking space keeps French punctuation with its word on screen.
function frenchHTML(text){
  return esc(String(text).replace(/ +([?!;:»])/g, '\u202f$1').replace(/« +/g, '«\u202f'));
}
const tenseReadings = {
  現在形:'げんざいけい', 複合過去:'ふくごうかこ', 半過去:'はんかこ',
  単純未来:'たんじゅんみらい', 条件法現在:'じょうけんほうげんざい'
};
function tenseLabel(tense){
  return UIJa.ruby(tense, tenseReadings[tense]);
}
function verbLabel(w){
  return '<b lang="fr">'+frenchHTML(w.verb)+'</b>（'+esc(w.ja)+'）';
}
function verbTranslationHTML(w){
  // Allow line breaks at phrase boundaries, keeping e.g. ストラスブール together.
  const translation = esc(w.jaSentence)
    .replace(/^.+?(?:は|なら)|これから|このあとも|そのとき|そのころ|いつも|よく|もうすぐ|を|へ|ジュースが|ブールで|しなければ/gu, '$&<wbr>')
    .replace(/[一-龠々]+/gu, (word, index, text) =>
      UIJa.ruby(word, VerbPractice.reading(word, text[index + word.length])));
  return '<div class="verb-translation" lang="ja">'+translation+'</div>';
}
// かいせつ用の表 (w.tbl: {t,h,r,f,hi}) を HTML に (おとな向けなので漢字OK)
function tblHTML(tb){
  let s = "";
  if(tb.t) s += '<div class="ntbl-t">📊 ' + esc(tb.t) + '</div>';
  s += '<table class="ntbl"><thead><tr>' + tb.h.map(c => "<th>" + esc(c) + "</th>").join("") + '</tr></thead><tbody>';
  tb.r.forEach((row, i) => {
    s += '<tr' + (i === tb.hi ? ' class="hirow"' : '') + '>' + row.map(c => "<td>" + esc(c) + "</td>").join("") + '</tr>';
  });
  s += '</tbody></table>';
  if(tb.f) s += '<div class="ntbl-f">💡 ' + esc(tb.f) + '</div>';
  return s;
}

/* ================= ホーム ================= */
function saveTravelParty(p, screen, selection){
  if(!p || prof() !== p || current !== screen || !TravelParty.canSelect(p, selection)) return false;
  const hadParty = Object.hasOwn(p, 'travelParty'), previous = p.travelParty;
  p.travelParty = {outfitId:selection.outfitId, friendId:selection.friendId};
  if(save()) return true;
  if(hadParty) p.travelParty = previous;
  else delete p.travelParty;
  return false;
}
function renderHome(){
  const p = prof(); if(!p) return;
  document.getElementById('home-xp-total').textContent = p.xp.toLocaleString('ja-JP');
  const a = Adventure.ensure(p);
  const road = Adventure.getGuidedRoad(p, fullPractice(p, setup.lv));
  const homePlace = a && WorldData.getNode(a.currentNodeId);
  const ticketPicture = document.getElementById('home-ticket-picture');
  const equipped = a && WorldData.getVehicle(a.vehicleId);
  ticketPicture.src = equipped ? equipped.mountedAsset + '?v=73' : 'img/adventure/travel-kit.webp';
  document.getElementById('home-ticket-place').innerHTML = homePlace
    ? UIJa.ruby('現在地', 'げんざいち') + ' · ' + UIJa.ruby(homePlace.name, homePlace.reading)
    : '';
  AdventureView.renderHomePreview(document.getElementById('home-journey-visual'), p, {
    extras:document.getElementById('home-journey-extras'),
    guidedRoad:road, onStudy:()=>go('scr-setup'),
    onFinaleDetails:showFinaleDetails,
    onJournal:tab=>showJournal(tab),
    onMap:id=>showMap(id),
    onSpeak:speak,
    onPostcard:openPlacePostcard,
    onParty:selection=>saveTravelParty(p, 'scr-home', selection),
    onTalk(placeId, index) {
      p.lumoTalk = { ...p.lumoTalk, [placeId]: index };
      save();
    },
    onChoose:edgeId=>chooseTravelPath(edgeId, renderHome)
  });
  document.getElementById('home-journey-status').innerHTML = a ? journeyText(p,road) : '旅の記録はそのまま保管中です。教材は引き続き使えます。';
  const places=a ? WorldData.nodes.filter(n=>a.visited[n.id]).length : 0;
  const friends = TravelParty.status(p).friends;
  document.getElementById('journal-count').innerHTML=UIJa.ruby('名所','めいしょ')+' '+places+'/'+WorldData.nodes.length+' · キャラ '+friends.filter(f=>f.unlocked).length+'/'+friends.length+' · '+UIJa.ruby('乗り物','のりもの')+' '+Adventure.getVehicles(p).filter(v=>v.unlocked).length+'/'+WorldData.vehicles.length;
  document.getElementById('journey-migration').hidden=!(a?.legacyJourney && !a.migrationAcknowledged);
  if(a?.legacyJourney && !a.migrationAcknowledged){
    const r=UIJa.ruby;
    document.getElementById('journey-migration-text').innerHTML='フランスの'+r('名所','めいしょ')+'を'+r('巡','めぐ')+'る'+r('旅','たび')+'が'+r('始','はじ')+'まりました。'+r('練習','れんしゅう')+'マップの <b>'+a.legacyJourney.earnedUnits+r('正解分','せいかいぶん')+'</b>を、'+r('新','あたら')+'しい'+r('道','みち')+'へ'+r('引','ひ')+'き'+r('継','つ')+'いでいます。'+r('以前','いぜん')+'の'+r('学習','がくしゅう')+'と'+r('旅','たび')+'の'+r('記録','きろく')+'も'+r('保管','ほかん')+'しています。';
  }
  const wrap = document.getElementById("homelvls");
  wrap.innerHTML = "";
  activeLevels().forEach(lv => {
    const s = lvlStats(p, lv);
    const badgeSteps = earnedBadgeSteps(p, lv, s.pct);
    const row = document.createElement("div");
    row.className = "hlrow";
    row.innerHTML = '<span class="hll">' + UIJa.level(lv) + '</span>' +
      '<div class="lvlbar"><div style="width:' + s.fill + '%"></div></div>' +
      '<span class="hlp">' + s.pct + '%</span>' +
      (badgeSteps >= 10 ? '<span class="hbadge">' + BADGE[lv] + (badgeSteps >= 20 ? "✨" : "") + '</span>' : '') +
      (s.lap >= 2 ? '<span class="lapchip">' + s.lap + 'しゅうめ</span>' : '');
    wrap.appendChild(row);
  });
  document.getElementById("homelvlsub").textContent = "10%ごとに バッジを ゲット! 1かい せいかいで「おぼえた」になるよ";
  document.getElementById("homebadges").textContent = "🏅 " + badgeCount(p) + "こ";
  document.getElementById("stockbadge").textContent = p.stock.length;
  refreshTogs();
  refreshVoices();
  UIJa.apply(document.getElementById("scr-home"));
}
function refreshTogs(){
  document.getElementById("togsound").className = "tog" + (DB.settings.sound ? " on" : "");
  document.getElementById("togsound").textContent = DB.settings.sound ? "🔊 おと ON" : "🔇 おと OFF";
  document.getElementById("togkana").className = "tog" + (DB.settings.kana ? " on" : "");
  document.getElementById("togkana").textContent = DB.settings.kana ? "🔤 よみがな ON" : "🔤 よみがな OFF";
  document.querySelectorAll(".segbtn").forEach(b => b.classList.toggle("sel", b.dataset.mode === DB.settings.quizMode));
  UIJa.apply(document.querySelector('.settings'));
}
document.querySelectorAll(".segbtn").forEach(b => {
  b.addEventListener("click", () => {
    DB.settings.quizMode = b.dataset.mode;
    save(); refreshTogs();
  });
});
document.getElementById("voicesel").addEventListener("change", ev => {
  DB.settings.voiceName = ev.target.value || null;
  lastVoiceListKey = "";
  save(); refreshVoices();
  speak("bonjour, merci"); // えらんだ こえで ためす
});
document.getElementById("togsound").addEventListener("click", () => { DB.settings.sound = !DB.settings.sound; save(); refreshTogs(); if(DB.settings.sound) sndOK(); });
document.getElementById("togkana").addEventListener("click", () => { DB.settings.kana = !DB.settings.kana; save(); refreshTogs(); });
document.getElementById("btnquiz").addEventListener("click", () => go("scr-setup"));
document.getElementById("btntut").addEventListener("click", showStoryShelf);
const grammarReader = GrammarReader.create({
  document, guide: StudyGuide, lessons: GrammarLessons, words: WORDS, speak: speakText, frenchHTML, shuffle,
  stop: clearTransientEffects, top: () => window.scrollTo(0,0),
  practice(unit){ selectUnit(unit, true); startQuiz(false, setup, true); }
});
function openGrammarReader(unitId){
  const p = prof();
  if(!p) return;
  go("scr-grammar");
  grammarReader.open(p, unitId);
}
document.getElementById("btngrammar").addEventListener("click", () => openGrammarReader());
// A round started from the book keeps its place. Ordinary quizzes and the
// review box can use the same material without inheriting these controls.
function courseResultActive(){
  return current === 'scr-result' && quiz?.finished && quiz.fromReader && quiz.profileId === DB.active;
}
document.getElementById('course-next').addEventListener('click', () => {
  if(!courseResultActive()) return;
  const p = prof(), {id, catchUp} = quiz.nextLesson;
  if(!StudyGuide.getUnit(id)) return;
  if(ProfileStore.guideAvailable(p)){
    p.studyGuide.readerUnitId = id;
    if(catchUp) p.studyGuide.readerCatchUp = true;
    else delete p.studyGuide.readerCatchUp;
    save();
  }
  openGrammarReader(id);
});
document.getElementById('course-reread').addEventListener('click', () => {
  if(courseResultActive()) openGrammarReader(quiz.settings.unitId);
});
document.getElementById('course-repeat').addEventListener('click', () => {
  if(courseResultActive()) startQuiz(false, quiz.settings, true);
});

/* ================= チュートリアル (おはなし) ================= */
const BADGE = { "はなし":"💬", "はなし2":"🍼", "はなし3":"🧳", A1:"🥐", A2:"🗼", B1:"🏰", B2:"⛰️", C1:"🎨", C2:"👑", "ぶんぽう1":"✏️", "ぶんぽう2":"🖋️", "ぶんぽう3":"📜" };

/* ================= 10%ごとの バッジ ================= */
function prepareBadgeFloor(p, forImport){
  // Capture each former catalogue once. New learners always start with empty floors.
  preserveBadges(p, forImport, 'badgeFloorV63', V63_LEVEL_SIZES);
  preserveBadges(p, forImport, 'badgeFloorV96', V96_GRAMMAR_SIZES);
}
function preserveBadges(p, forImport, field, sizes){
  if(Object.hasOwn(p, field)){
    const floor = p[field];
    if(forImport && (!floor || typeof floor !== 'object' || Array.isArray(floor) ||
      Object.entries(floor).some(([level, steps]) =>
        !Object.hasOwn(sizes, level) || !Number.isInteger(steps) || steps < 0 || steps > 90))){
      throw new Error('対応していないバッジの記録です。');
    }
    return;
  }
  const floor = {};
  for(const [lv, count] of Object.entries(sizes)){
    const original = WORDS.filter(w => w.lv === lv).slice(0, count);
    const steps = Math.floor(statsForWords(p, original).pct / 10);
    if(steps > 0) floor[lv] = steps;
  }
  p[field] = floor;
}
function earnedBadgeSteps(p, lv, pct = lvlProgress(p, lv)){
  const valid = value => Number.isInteger(value) && value > 0 && value <= 90 ? value : 0;
  return Math.max(Math.floor(pct / 10),
    Object.hasOwn(V63_LEVEL_SIZES, lv) ? valid(p.badgeFloorV63?.[lv]) : 0,
    Object.hasOwn(V96_GRAMMAR_SIZES, lv) ? valid(p.badgeFloorV96?.[lv]) : 0);
}
function milestoneSnapshot(){
  const p = prof(); if(!p) return {};
  const snap = {};
  activeLevels().forEach(lv => snap[lv] = earnedBadgeSteps(p, lv));
  return snap;
}
function badgeCount(p){
  let n = 0;
  activeLevels().forEach(lv => n += earnedBadgeSteps(p, lv));
  return n;
}
let badgeQueue = [];

// The title preview must work without an active traveler and never consumes a first visit.
const openingScreen = document.getElementById("scr-opening");
const openingNext = document.getElementById("opening-next");
const openingScenes = ["star", "castle", "road"];
let openingPreview = false;
function showOpening(traveler){
  openingPreview = !traveler;
  if(traveler && !traveler.tut){ traveler.tut = 1; save(); }
  document.getElementById("opening-name").textContent = traveler ? traveler.name + "、" : "ねえ、";
  openingScreen.classList.toggle("calm", prof()?.adventure?.effectsMode === "calm");
  // Load the other two paintings only once someone starts the opening.
  openingScreen.querySelectorAll("img[loading]").forEach(img => { img.loading = "eager"; });
  setOpeningScene("star");
  go("scr-opening");
  openingNext.focus({preventScroll:true});
}
function setOpeningScene(scene){
  openingScreen.dataset.scene = scene;
  for(const key of openingScenes){
    document.getElementById("flight-" + key).hidden = key !== scene;
    document.getElementById("flight-" + key + "-line").hidden = key !== scene;
  }
  if(scene === "star") openingNext.innerHTML = UIJa.ruby("星","ほし") + "をつかまえる";
  else if(scene === "castle") openingNext.innerHTML = '<span lang="fr">Bonjour !</span> とこたえる';
  else openingNext.innerHTML = openingPreview ? UIJa.ruby("旅人","たびびと") + "をえらぶ" : "ルモと" + UIJa.ruby("出発","しゅっぱつ") + "！";
}
function closeOpening(){
  if(current !== "scr-opening") return;
  if(openingPreview){
    go("scr-profile");
    document.getElementById("btnopening").focus({preventScroll:true});
  }else{
    renderHome(); go("scr-home");
    document.getElementById("btnquiz").focus({preventScroll:true});
  }
}
function advanceOpening(){
  if(current !== "scr-opening") return;
  const scene = openingScreen.dataset.scene;
  if(scene === "road") return closeOpening();
  if(scene === "star"){
    setOpeningScene("castle");
    sndOK("stars");
  }else{
    setOpeningScene("road");
    if(DB.settings.sound) speakText("Bonjour !");
  }
  openingNext.focus({preventScroll:true});
}
document.getElementById("btnopening").addEventListener("click", () => showOpening());
document.getElementById("opening-star").addEventListener("click", advanceOpening);
document.getElementById("opening-skip").addEventListener("click", closeOpening);
openingNext.addEventListener("click", advanceOpening);
openingScreen.addEventListener("keydown", event => {
  if(event.key === "Escape") closeOpening();
});

const storyBook = StoryBook.create({
  document, speak: speakText, stop: clearTransientEffects, sound: () => DB.settings.sound,
  home() { renderHome(); go("scr-home"); }
});
const lumoChat = LumoChat.create({
  document, topics:LumoTopics, shuffle, format:StoryBook.format, frenchHTML,
  active:() => current === 'scr-chat', top:() => window.scrollTo(0,0),
  stop:clearTransientEffects, speak:speakText, gesture:guideGesture,
  picture:id => WorldData.getNode(id)?.postcard,
});
// Keep both games in keyboard order next to the journey on a narrow home.
const chatWidth = window.matchMedia('(max-width:899px)');
function positionChatEntry(){
  const slot = document.getElementById(chatWidth.matches ? 'chat-mobile-slot' : 'chat-side-slot');
  slot.appendChild(document.getElementById('btnchat'));
  slot.appendChild(document.getElementById('btncrossword'));
}
chatWidth.addEventListener?.('change',positionChatEntry);
positionChatEntry();
document.getElementById('btnchat').addEventListener('click', () => {
  const p = prof();
  if(current !== 'scr-home' || !p) return;
  go('scr-chat');
  lumoChat.open(p, DB.settings.sound, richEffects());
});
const crossword = Crossword.create({
  document, words:WORDS, clues:CrosswordClues, boards:CrosswordBoards, shuffle, format:StoryBook.format,
  frenchHTML, display:frDisplay, active:()=>current==='scr-crossword', gesture:guideGesture,
  speak, stop:clearTransientEffects, rich:richEffects, top:()=>window.scrollTo(0,0),
  feedback(word, result){
    if(!DB.settings.sound) return;
    if(result==='retry'){ speak(word); return; }
    sndOK(result==='complete'?'stars':'normal');
    speakAfterAnswerCue(word);
  }
});
document.getElementById('btncrossword').addEventListener('click',()=>{
  const p=prof();
  if(current!=='scr-home' || !p) return;
  go('scr-crossword');
  crossword.open(p);
});
function showStoryShelf(){
  const p = prof();
  if(!p) return;
  go("scr-tutorial");
  storyBook.open(p.name, true, richEffects());
}
document.getElementById("btnstock").addEventListener("click", () => { renderStock(); go("scr-stock"); });
document.getElementById("btnstats").addEventListener("click", () => { renderStats(); go("scr-stats"); });

/* ================= クイズせってい ================= */
const defaultSetup = { dir:"mix", lv:"A1", unitId:null, recommendationId:null };
const mixLevels = {
  'vocab-mix': ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'],
  'grammar-mix': ['ぶんぽう1', 'ぶんぽう2', 'ぶんぽう3']
};
const numberCourses = ['numbers','numerals','quantities'];
function fullPractice(p, lv){
  return tourState(p).mode === 'free' && (lv === 'verbs' || numberCourses.includes(lv) || Object.hasOwn(mixLevels, lv));
}
let setup = { ...defaultSetup };
const recentToolCourses = new Map();
// The mode controls the lesson only. Every ordinary quiz follows a road,
// including profiles that chose a course before automatic lessons existed.
const tourModes = ['easy','normal','free'];
const tourBonus = 2;
function tourState(p){
  const t = p?.tour;
  return t && tourModes.includes(t.mode) && [0,1,2].includes(t.stage) ? t : {mode:'free',stage:0};
}
function setTourMode(mode){
  const p = prof();
  if(!p || tourState(p).mode === mode) return;
  p.tour = {mode, stage:tourState(p).stage};
  save();
}
function tourPlan(p, road = Adventure.getGuidedRoad(p)){
  const {mode, stage} = tourState(p);
  if(mode === 'free' || !road) return null;
  const intro = !p.adventure.introCompleted;
  const challenge = !intro && mode === 'normal' && stage === 2;
  const conversation = !intro && stage === 1;
  const lv = conversation ? 'はなし' : 'A1';
  const title = conversation ? UIJa.ruby('会話','かいわ')+' · Koto と Kai'
    : challenge ? 'A1・A2 ＋ B1 <b>★ +'+tourBonus+' XP</b>' : UIJa.level(lv);
  return {mode, stage, challenge, lv, title};
}
function renderTour(p, plan, road){
  const panel = document.getElementById('tour');
  panel.hidden = !road;
  if(panel.hidden) return;
  for(const mode of tourModes) markSetupChoice(document.getElementById('tour-'+mode), tourState(p).mode === mode);
  const note = document.getElementById('tour-note');
  if(!plan){
    note.innerHTML = UIJa.ruby('好','す')+'きな'+UIJa.ruby('教材','きょうざい')+'で、ルモとすごろくを'+UIJa.ruby('進','すす')+'もう！';
    return;
  }
  const steps = ['A1', UIJa.ruby('会話','かいわ'), plan.mode === 'normal' ? 'A1・A2 ＋ B1 ★' : 'A1'];
  note.innerHTML = '<div class="tour-line">'+steps.map((s,i)=>
    '<span'+(i===plan.stage?' aria-current="step"':'')+'>'+s+'</span>').join('')+'</div><span>'+
    (plan.challenge ? '10'+UIJa.ruby('問目','もんめ')+'のB1で、ボーナス +'+tourBonus+' XP！' :
      UIJa.ruby('次','つぎ')+'の'+UIJa.ruby('道','みち')+'もルモが'+UIJa.ruby('案内','あんない')+'するよ。')+'</span>';
}
for(const mode of tourModes){
  document.getElementById('tour-'+mode).addEventListener('click', () => {
    setTourMode(mode);
    renderSetup();
    readyGesture('correct','hop');
  });
}
function markSetupChoice(button, selected){
  button.classList.toggle('sel', selected);
  button.setAttribute('aria-pressed', String(selected));
}
document.querySelectorAll('#scr-setup .study-tool').forEach(button => {
  const courses = document.getElementById(button.getAttribute('aria-controls'));
  button.addEventListener('click', () => {
    if(!courses.hidden) return;
    setTourMode('free');
    const previous = recentToolCourses.get(courses.id);
    if(!previous) { courses.querySelector('.choice').click(); return; }
    Object.assign(setup, previous);
    renderSetup();
    readyGesture('correct', 'hop');
  });
});
document.querySelectorAll("#dirchoices .choice").forEach(b => {
  b.addEventListener("click", () => {
    setup.dir = b.dataset.dir;
    document.querySelectorAll("#dirchoices .choice").forEach(x => markSetupChoice(x, x === b));
    readyGesture('look-left', 'look');
  });
});
document.querySelectorAll("#lvchoices .choice").forEach(b => {
  b.addEventListener("click", () => {
    setTourMode('free');
    setup.lv = b.dataset.lv;
    setup.unitId = null;
    setup.recommendationId = null;
    renderSetup();
    readyGesture('correct', 'hop');
  });
});
document.getElementById("btnstart").addEventListener("click", () => startQuiz(false));
/* ================= クイズ エンジン ================= */
let quiz = null;
function shuffle(a){
  a = a.slice();
  for(let i = a.length-1; i > 0; i--){
    const j = Math.floor(Math.random() * (i+1));
    [a[i],a[j]] = [a[j],a[i]];
  }
  return a;
}
function pickQuestions(pool, n){
  const p = prof();
  if(DB.settings.quizMode === "random"){
    return shuffle(pool).slice(0, n); // 🎲 かんぜんランダム
  }
  // 🎯 いまの しゅうで まだ「おぼえてない」ことば だけ
  const lapOf = {};
  activeLevels().forEach(lv => lapOf[lv] = lvlStats(p, lv).lap);
  const isFresh = w => (((p.words[wkey(w)] || {c:0}).c) || 0) < lapOf[w.lv];
  const fresh = pool.filter(isFresh);
  const rest = pool.filter(w => !isFresh(w));
  if(fresh.length === 0) toast("ぜんぶ おぼえてるよ! ランダムで だすね 🎲");
  let words = shuffle(fresh).slice(0, n);
  if(words.length < n) words = words.concat(shuffle(rest).slice(0, n - words.length));
  return words;
}
// Deal a full pass before repeating any level, tense or person. Splitting
// each pass also keeps the same tense from appearing twice in a row.
function balancedOrder(values, n){
  if(!values.length) return [];
  const order = [];
  while(order.length < n){
    const pass = shuffle(values);
    if(pass[0] === order.at(-1)) pass.push(pass.shift());
    order.push(...pass);
  }
  return order.slice(0, n);
}
function pickDrillQuestion(p, options){
  if(DB.settings.quizMode !== 'random'){
    const score = w => p.words[w.key]?.c || 0;
    const min = Math.min(...options.map(score));
    options = options.filter(w => score(w) === min);
  }
  return options[Math.floor(Math.random() * options.length)];
}
function numberQuestions(p, lv, pool, n, previous){
  // Give 70–99 a turn even in the short mixed set. Alternate plain
  // numbers with things to count, and nouns with units of measure.
  const tasks = balancedOrder(lv === 'numbers' ? ['numerals','quantities'] : [lv], n);
  const ranges = balancedOrder([0,20,70,100], n);
  const kinds = balancedOrder(['direct','unit'], n);
  const used = new Set();
  const family = w => w.numberKind === 'numeral' ? w.key : w.key.slice(0, w.key.lastIndexOf(':'));
  function group(w){
    if(w.numberKind !== 'numeral') return w.numberKind;
    const value = Number(w.ja);
    return value < 20 ? 0 : value < 70 ? 20 : value < 100 ? 70 : 100;
  }
  return tasks.map(task => {
    const target = task === 'numerals' ? ranges.shift() : kinds.shift();
    const choices = pool.filter(w => group(w) === target && !previous.has(w.key) && !used.has(family(w)));
    const question = pickDrillQuestion(p, choices);
    used.add(family(question));
    return question;
  });
}
function practiceQuestions(lv, pool, n){
  const p = prof();
  const previous = new Set(quiz?.finished && quiz.profileId === p.id && quiz.settings.lv === lv
    ? quiz.qs.map(q => wkey(q.w)) : []);
  if(numberCourses.includes(lv)) return numberQuestions(p, lv, pool, n, previous);
  if(lv !== 'verbs'){
    const order = balancedOrder(mixLevels[lv], n);
    const groups = new Map(mixLevels[lv].map(level => {
      const candidates = pool.filter(w => w.lv === level && !previous.has(wkey(w)));
      return [level, pickQuestions(candidates, order.filter(item => item === level).length)];
    }));
    return order.map(level => groups.get(level).pop());
  }
  const tenses = balancedOrder([...new Set(pool.map(w => w.tense))], n);
  const persons = balancedOrder([0,1,2,3,4,5], n);
  const used = new Set();
  return tenses.map((tense, i) => {
    const options = pool.filter(w => w.tense === tense && w.person === persons[i] &&
      !used.has(w.verb) && !previous.has(w.key));
    // The drill has its own learning history, separate from the grammar badge totals.
    const question = pickDrillQuestion(p, options);
    used.add(question.verb);
    return question;
  });
}
/* かいわ文の なまえ (Kai/Koto/Yo) が こたえの ヒントに ならないようにする */
const CONV_JA = { Kai:"カイ", Koto:"コト", Yo:"ようくん" };
const CONV_KANA = { Kai:"カイ", Koto:"コト", Yo:"ヨ" };
function convName(w){
  if(/\bKai\b/.test(w.fr)) return "Kai";
  if(/\bKoto\b/.test(w.fr)) return "Koto";
  if(/\bYo\b/.test(w.fr)) return "Yo";
  return null;
}
function convAlign(w, name){ // せんたくしの なまえを もんだいと そろえた コピーを つくる
  if(!name || w.pos !== "conv") return w;
  const cur = convName(w);
  if(!cur || cur === name) return w;
  if(/Kai est|Koto est|Yo est|Yo a dit/.test(w.fr)) return w; // いれかえ できない文は そのまま
  return Object.assign({}, w, {
    fr: w.fr.split(cur).join(name),
    ja: w.ja.split(CONV_JA[cur]).join(CONV_JA[name]),
    kana: w.kana.split(CONV_KANA[cur]).join(CONV_KANA[name])
  });
}
function distractorsFor(word, pool, guided=false){
  const used = new Set([word.fr + "|" + word.ja]);
  const usedJa = new Set([word.ja]);
  const usedE = new Set([firstEmoji(word.e)]);
  const out = [];
  const tryAdd = w => {
    if(out.length >= 3) return;
    const idk = w.fr + "|" + w.ja;
    if(used.has(idk) || usedJa.has(w.ja) || usedE.has(firstEmoji(w.e))) return;
    used.add(idk); usedJa.add(w.ja); usedE.add(firstEmoji(w.e));
    out.push(w);
  };
  // 0) かいわ文: なまえの ありなしが おなじ 文を ゆうせん (ヒントに ならないように)
  if(word.pos === "conv"){
    const hasName = convName(word) !== null;
    shuffle(pool.filter(w => w.pos === "conv" && (convName(w) !== null) === hasName)).forEach(tryAdd);
  }
  // 1) おなじレベル・おなじ品詞・おなじカテゴリ
  shuffle(pool.filter(w => w.pos === word.pos && w.cat === word.cat)).forEach(tryAdd);
  // 2) おなじ品詞
  if(out.length < 3) shuffle(pool.filter(w => w.pos === word.pos)).forEach(tryAdd);
  // A1 has only three "time" nouns. Keep the guided round within its
  // advertised level by borrowing from the same theme before other levels.
  if(guided && out.length < 3) shuffle(pool.filter(w => w.cat === word.cat)).forEach(tryAdd);
  if(guided && out.length < 3) shuffle(pool).forEach(tryAdd);
  // 3) ぜんたいから おなじ品詞
  if(out.length < 3) shuffle(WORDS.filter(w => w.pos === word.pos)).forEach(tryAdd);
  // 4) さいご: なんでも
  if(out.length < 3) shuffle(WORDS).forEach(tryAdd);
  return out;
}
function firstEmoji(e){ return Array.from(e)[0] || e; }

function startQuiz(review, settings = setup, fromReader = false){
  const p = prof(); if(!p) return;
  clearTransientEffects();
  const adventure = Adventure.ensure(p);
  const practice = !review && fullPractice(p, settings.lv);
  const road = review ? null : Adventure.getGuidedRoad(p, practice);
  const plan = tourPlan(p, road);
  if(plan) settings = {...settings, lv:plan.lv, unitId:null, recommendationId:null};
  const intro = !review && !practice && !!adventure && !adventure.introCompleted && !Adventure.getFinaleStatus(p).active;
  const unit = !review && StudyGuide.getUnit(settings.unitId);
  const recommendation = !review && WorldData.getRecommendation(settings.recommendationId);
  let pool;
  if(review){
    pool = p.stock.map(findWord).filter(Boolean);
    if(pool.length === 0){ alert("ふくしゅうボックスは からっぽだよ! すごい!"); return; }
  }else{
    pool = settings.lv === "verbs" ? VerbPractice.questions
      : numberCourses.includes(settings.lv) ? NumberPractice.questions.filter(w =>
          settings.lv === 'numbers' || (settings.lv === 'numerals') === (w.numberKind === 'numeral'))
      : mixLevels[settings.lv] ? WORDS.filter(w => mixLevels[settings.lv].includes(w.lv))
      : settings.lv === "all" ? WORDS.slice()
      : settings.lv === "abc" ? WORDS.filter(w => ["A1","A2","B1"].includes(w.lv))
      : WORDS.filter(w => w.lv === settings.lv);
    if(unit && unit.lv === settings.lv) pool = pool.filter(w => w.cat === unit.cat);
    if(recommendation && recommendation.lv === settings.lv) pool = pool.filter(w => w.cat === recommendation.cat);
  }
  if(!pool.length){ toast('この教材には問題がありません。別の教材を選んでください。'); return; }
  const questionLimit = intro ? 3 : 10;
  const n = Math.min(questionLimit, pool.length);
  const words = review ? shuffle(pool).slice(0, n) : practice ? practiceQuestions(settings.lv, pool, n)
    : pickQuestions(pool, plan?.challenge ? 7 : n);
  const extraPools = new Map();
  if(plan?.challenge){
    for(const level of ['A2','B1']){
      const extra = WORDS.filter(w => w.lv === level);
      extraPools.set(level, extra);
      words.push(...pickQuestions(extra, level === 'A2' ? 2 : 1));
    }
  }
  // Commit only after finding a playable lesson. Resume a selected or saved
  // road as-is, and keep the free map's banked answers for manual departures.
  if(road && !adventure.activeLeg && Adventure.startGuidedRoad(p, Date.now(), practice).changed) save();
  const leg = adventure?.activeLeg;
  const dirOf = () => {
    const d = review ? "mix" : settings.dir;
    return d === "mix" ? (Math.random() < .5 ? "jf" : "fj") : d;
  };
  quiz = {
    fromReader: fromReader && !!unit && unit.lv === settings.lv,
    review, intro, questionLimit, nextStudyCount:Math.min(10, pool.length), profileId:p.id,
    startEdgeId:leg?.edgeId || null, startGuided:!!leg?.guided,
    startProgress:leg?.progressUnits, startRequiredUnits:leg?.requiredUnits,
    startUnits:adventure?.earnedUnits ?? 0, newVisits:[],
    revisit:!!(leg && adventure.visited[leg.to]),
    guided:!!plan, challenge:!!plan?.challenge, bonusXP:0,
    roundId:typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : Date.now()+'-'+Math.random(),
    settings:{...settings}, earned:0, xpEarned:0, arrivals:[], vehicleUnlocks:[], memoryCompleted:[], finaleCompleted:false, resultEffectsPlayed:false, finished:false,
    qs: words.map(w => {
      if(w.pos === "gram"){ // ぶんぽう: あなうめ4たく (せんたくしは もんだいに ついてくる)
        const opts = shuffle([w, ...w.d.map(t => ({ fr: t, pos: "gram", e: w.e, ja: "" }))]);
        return { w, dir: "gram", opts, ansIdx: opts.indexOf(w) };
      }
      const dir = dirOf();
      let ds = distractorsFor(w, extraPools.get(w.lv) || pool, !!plan);
      if(w.pos === "conv") ds = ds.map(d => convAlign(d, convName(w))); // なまえを そろえる
      const opts = shuffle([w, ...ds]);
      return { w, dir, opts, ansIdx: opts.indexOf(w) };
    }),
    i: 0, correct: 0, results: [], answered: false,
    preM: milestoneSnapshot() // バッジ判定用: クイズ前の 10%だんかい
  };
  go("scr-quiz");
  renderQ();
}

const hintButton = document.getElementById('quiz-hint');
const hintDialog = document.getElementById('quiz-hint-dialog');
function questionClue(w, dir){
  if(w.numberKind) return w.retryHint;
  if(w.verb) return w.tbl.f + ' 主語は ' + w.tbl.r[w.person][0] + ' の行に当たります。';
  const text = dir === 'jf' ? w.fr : w.ja;
  const letters = Array.from(text.trim().replace(/^[^\p{L}\p{N}]+/u, ''));
  const part = w.pos === 'n' ? (w.g === 'm' ? '男性名詞' : '女性名詞') : '';
  const category = [dir === 'fj' && w.cat === w.ja ? '' : w.cat, part].filter(Boolean).join(' · ');
  const clue = letters.length > 1 ? '「' + letters[0] + '」から始まります。' : '1文字です。';
  return (category ? '手がかりは「' + category + '」。' : '') +
    (dir === 'jf' ? (w.pos === 'n' ? '冠詞の次の言葉は' : 'フランス語は') : '日本語は') + clue;
}
hintButton.addEventListener('click', () => {
  if(current !== 'scr-quiz' || !quiz || quiz.profileId !== DB.active || quiz.answered || hintDialog.open) return;
  const {w, dir} = quiz.qs[quiz.i];
  const field = key => document.getElementById('hint-' + key);
  const grammar = dir === 'gram' && !w.verb && !w.numberKind && grammarReader.hint(w);
  field('guide').hidden = !grammar;
  if(!grammar){
    const topic = w.verb ? w.verb + ' · ' + w.tense : w.numberKind ? '数と数え方' : w.pos === 'conv' ? '会話' : '単語';
    field('topic').textContent = 'ヒント　' + topic;
    field('lead').textContent = questionClue(w, dir);
  }
  field('question').textContent = dir === 'gram' && w.q ? w.q : dir === 'fj' ? frDisplay(w) : w.ja;
  field('translation').textContent = dir === 'gram' && w.q ? w.jaSentence || w.ja : '';
  field('guide').open = field('detail').open = false;
  field('solution').innerHTML = '<strong lang="fr">' + frenchHTML(frDisplay(w)) + '</strong>' + esc(w.jaSentence || w.ja);
  field('note').textContent = w.note || '';
  field('table').innerHTML = w.tbl ? tblHTML(w.tbl) : '';
  field('detail-label').textContent = w.note ? '答えと解説を見る' : '答えを見る';
  hintDialog.showModal();
  hintDialog.scrollTop = 0;
});
document.getElementById('hint-close').addEventListener('click', () => hintDialog.close());
// On a short screen the newly opened text can be just below the fold.
for(const id of ['hint-guide','hint-detail']){
  const section = document.getElementById(id);
  section.addEventListener('toggle', () => {
    if(section.open && hintDialog.open) section.scrollIntoView({block:'nearest'});
  });
}
hintDialog.addEventListener('click', ev => {
  if(ev.target !== hintDialog) return;
  const r = hintDialog.getBoundingClientRect();
  if(ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom) hintDialog.close();
});

function renderQuestionProgress(){
  const index = quiz.i + 1, total = quiz.qs.length, done = quiz.results.length;
  const label = document.getElementById('quiz-position');
  if(!quiz.answered){
    label.innerHTML = '<strong><b>'+index+'</b>'+UIJa.ruby('問目','もんめ')+'</strong><span> / '+total+UIJa.ruby('問','もん')+'</span>';
  }
  const track = document.getElementById('qprog');
  track.setAttribute('aria-valuemax', total);
  track.setAttribute('aria-valuenow', done);
  const bonus = quiz.challenge && done < total ? '、'+total+'問目はB1ボーナス ＋'+tourBonus+' XP' : '';
  track.setAttribute('aria-valuetext', total+'問中'+done+'問完了'+(done === total ? '' : '、あと'+(total-done)+'問')+bonus);
  track.innerHTML = '';
  for(let i=0; i<total; i++){
    const step = document.createElement('span');
    step.setAttribute('aria-hidden','true');
    if(i < done){
      step.classList.add('done');
      if(i === quiz.i) step.classList.add('just-done');
    }else{
      if(i === quiz.i) step.classList.add('current');
      if(quiz.challenge && i === total-1){
        step.classList.add('bonus-space');
        step.textContent = '★';
        step.title = total+'問目はB1ボーナス ＋'+tourBonus+' XP';
      }
    }
    track.appendChild(step);
  }
}

function renderQ(){
  if(!quiz || quiz.profileId !== DB.active || quiz.finished) return;
  clearTransientEffects();
  const q = quiz.qs[quiz.i];
  quiz.answered = false;
  q.rejectedIndices = [];
  q.firstAttempt = null;
  q.memoryCompletedId = null;
  const retry = document.getElementById("retry-feedback");
  retry.hidden = true;
  retry.innerHTML = retryFeedbackHTML(q.opts.length - 1);
  document.getElementById('quiz-tap-hint').hidden = true;
  const detail = document.getElementById('answer-detail');
  detail.hidden = true;
  detail.innerHTML = '';
  const example = document.getElementById('question-example');
  example.hidden = true;
  example.innerHTML = '';
  renderQuizContext();
  renderJourneyScene('idle', quiz.intro ? 'まずは3問。ゆっくり考えよう。' : '自分のペースで進もう。');
  window.scrollTo(0,0); // つぎの もんだいは いつも いちばん うえから
  renderQuestionProgress();
  // もんだい
  const qa = document.getElementById("qarea");
  qa.dataset.direction = q.dir;
  qa.dataset.kind = q.w.numberKind ? 'number' : q.w.verb ? 'verb' : q.w.pos;
  const prompt = q.w.numberKind ? 'フランス'+UIJa.ruby('語','ご')+'でどう'+UIJa.ruby('言う','いう')+'？' :
    q.w.verb ? (q.w.subjectHint ? UIJa.ruby('主語','しゅご')+'は'+esc(q.w.subjectHint) :
    UIJa.ruby('主語','しゅご')+'にあう'+UIJa.ruby('形','かたち')+'を'+UIJa.ruby('選','えら')+'ぼう') :
    q.dir === 'gram' && q.w.cat === 'みらい' ? UIJa.ruby('単純未来','たんじゅんみらい')+'の'+UIJa.ruby('形','かたち')+'を'+UIJa.ruby('選','えら')+'ぼう' :
    q.dir === 'gram' ? '___ に'+UIJa.ruby('入','はい')+'るのは？' :
    q.dir === 'jf' ? 'フランス'+UIJa.ruby('語','ご')+'では？' : 'どんな'+UIJa.ruby('意味','いみ')+'？';
  // Both lines share a grid cell so that the ruby on a retry cannot move the answers.
  const hint = '<div class="qhint"><span'+(q.w.numberKind ? ' class="count-prompt"' : '')+'>'+prompt+'</span><span class="quiz-retry-prompt">あと'+
    '<span class="retry-remaining">'+(q.opts.length - 1)+'</span>つから'+UIJa.ruby('選','えら')+'ぼう</span></div>';
  if(q.w.numberKind){
    qa.innerHTML = '<div class="count-target">'+ (q.w.numberKind === 'numeral' ? '' :
      '<span aria-hidden="true">'+q.w.e+'</span>')+'<b>'+UIJa.ruby(q.w.ja,q.w.jaReading)+'</b></div>'+hint;
  } else if(q.w.verb){
    qa.innerHTML = '<div class="verb-target"><span class="tense">'+tenseLabel(q.w.tense)+'</span>'+
      '<span>'+verbLabel(q.w)+'</span></div><div class="verb-line">'+
      '<div class="qfr verb-prompt" lang="fr">'+frenchHTML(q.w.q).replace('___','<span class="verb-blank">___</span>')+
      '</div><div class="verb-filled" lang="fr"></div></div>'+verbTranslationHTML(q.w)+hint;
  } else if(q.dir === "gram"){
    qa.innerHTML = '<div class="qfr small" lang="fr">' + frenchHTML(q.w.q) + '</div>' +
      '<div class="qja" style="font-size:19px;color:var(--sub)">' + esc(q.w.ja) + '</div>' +
      hint;
  } else if(q.dir === "jf"){
    qa.innerHTML = '<div class="qemoji">' + q.w.e + '</div><div class="qja">' + esc(q.w.ja) + '</div>' +
      hint;
  }else{
    const gchip = q.w.pos === "n" ? '<div class="qgender">' + gdot(q.w) + '</div>' : "";
    qa.innerHTML = gchip + '<div class="qfr' + (q.w.pos === "conv" ? " small" : "") + '" lang="fr">' + frenchHTML(frDisplay(q.w)) + '</div>' +
      (DB.settings.kana ? '<div class="qkana">' + esc(q.w.kana) + '</div>' : '') +
      '<button class="speakbtn" id="qspeak">🔊 きく</button>' +
      hint;
    document.getElementById("qspeak").addEventListener("click", () => speak(q.w));
    speak(q.w);
  }
  // Keep the hint next to the instructions, including on short screens.
  document.getElementById('hint-detail').open = false;
  hintButton.disabled = false;
  qa.querySelector('.qhint').appendChild(hintButton);
  // せんたくし
  const opts = document.getElementById("opts");
  opts.innerHTML = "";
  document.getElementById("choice-meanings").innerHTML = "";
  q.opts.forEach((w, idx) => {
    const wrap = document.createElement('div'); wrap.className = 'option-wrap';
    const b = document.createElement("button");
    b.className = "opt";
    if(q.dir === "gram"){
      b.innerHTML = '<span class="ofr" lang="fr">' + frenchHTML(w.fr) + '</span>';
    } else if(q.dir === "jf"){
      b.innerHTML = (w.pos === "n" ? gdot(w) : "") +
        '<span class="ofr' + (w.pos === "conv" ? " small" : "") + '" lang="fr">' + frenchHTML(frDisplay(w)) + '</span>' +
        (DB.settings.kana ? '<span class="okana">' + esc(w.kana) + '</span>' : '');
    }else{
      b.innerHTML = '<span class="oemoji">' + w.e + '</span><span class="oja">' + esc(w.ja) + '</span>';
    }
    b.addEventListener("click", () => answer(idx));
    wrap.appendChild(b);
    if(q.dir === 'jf'){
      const speaker = document.createElement('button'); speaker.type = 'button'; speaker.className = 'ospeak';
      speaker.textContent = '🔊'; speaker.setAttribute('aria-label',frDisplay(w)+'の発音を聞く');
      speaker.addEventListener('click',ev=>{ev.stopPropagation();speak(w);});
      wrap.appendChild(speaker);
    }
    createOptionMeaning(b, w, q.dir);
    opts.appendChild(wrap);
  });
  // 名詞がある「えらぶ」もんだいなら le/la の せつめいを だす
  const hasNoun = q.opts.some(w => w.pos === "n");
  document.getElementById("gnote").style.display = (q.dir === "jf" && hasNoun) ? "block" : "none";
  document.getElementById("expl").style.display = "none"; // かいせつは こたえてから
  document.getElementById("nextwrap").style.display = "none";
  const bn = document.getElementById("btnnext");
  bn.textContent = (quiz.i === quiz.qs.length-1) ? "けっか 🎉" : "つぎへ ▶";
  UIJa.apply(document.getElementById('nextwrap'));
}
function gdot(w){
  return '<span class="gdot ' + w.g + '">' + (w.g === "m" ? "🔵 le" : "🔴 la") + '</span>';
}

// Size the actual translation before the first answer, including its wrapping.
// Hidden slots reserve room but stay out of sight, accessibility and tab order.
function createOptionMeaning(el, w, dir){
  if(dir === 'gram') return;
  const meaning = document.createElement('span');
  meaning.className = 'reveal'; meaning.hidden = true;
  meaning.setAttribute('aria-hidden', 'true');
  if(dir === 'jf'){
    meaning.innerHTML = esc(w.e) + ' ' + esc(w.ja);
  }else{
    meaning.innerHTML = (w.pos === 'n' ? gdot(w) + ' ' : '') + frenchHTML(frDisplay(w)) +
      (DB.settings.kana ? '<br>' + esc(w.kana) : '');
    const speaker = document.createElement('button');
    speaker.type = 'button'; speaker.className = 'ospeak'; speaker.textContent = '🔊';
    speaker.hidden = true; speaker.disabled = true;
    speaker.setAttribute('aria-hidden', 'true');
    speaker.setAttribute('aria-label', frDisplay(w) + 'の発音を聞く');
    speaker.addEventListener('click', ev => { ev.stopPropagation(); speak(w); });
    el.parentNode.appendChild(speaker);
  }
  el.appendChild(meaning);
}
function revealOptionMeaning(el, w, dir){
  if(dir === 'gram' || el.dataset.meaningRevealed === 'true') return;
  el.dataset.meaningRevealed = 'true';
  const meaning = el.querySelector('.reveal');
  meaning.hidden = false; meaning.removeAttribute('aria-hidden');
  // On phones the bilingual notes sit below all four choices. A long
  // translation cannot push the remaining answers away from the child's tap.
  const pair = document.createElement('div');
  pair.innerHTML = '<dt lang="fr">'+frenchHTML(frDisplay(w))+'</dt><dd>'+
    (DB.settings.kana ? '<span class="okana">'+esc(w.kana)+'</span>' : '')+esc(w.ja)+'</dd>';
  document.getElementById('choice-meanings').prepend(pair);
  if(dir === 'fj'){
    const speaker = el.parentNode.querySelector('.ospeak');
    speaker.hidden = false; speaker.disabled = false;
    speaker.removeAttribute('aria-hidden');
  }
}
function retryFeedbackHTML(remaining, word){
  const meaning = word ? '<span class="sr-only">'+esc(frDisplay(word))+'：'+esc(word.ja)+'。</span>' : '';
  return meaning+'もう'+UIJa.ruby('一度','いちど')+'、'+UIJa.ruby('残','のこ')+'りから'+UIJa.ruby('選','えら')+'んでみよう。'+
    '<span class="retry-count">あと'+remaining+'つから'+UIJa.ruby('選','えら')+'べるよ。</span>';
}
function numberRetryHTML(w, form){
  const choice = NumberPractice.questions.find(item => item.fr === form);
  const meaning = choice ? '<strong lang="fr">'+frenchHTML(form)+'</strong> ＝ '+
    UIJa.ruby(choice.ja,choice.jaReading)+'。 ' : '';
  const readings = {最初:'さいしょ',文字:'もじ',考:'かんが',足:'た',十:'じゅう',一:'いち',位:'くらい',分:'わ',
    数:'かず',入:'い',物:'もの',量:'りょう',表:'あらわ',言葉:'ことば',来:'く',名詞:'めいし',合:'あ',使:'つか',
    重:'おも',両方:'りょうほう',見:'み'};
  const hint = esc(w.retryHint).replace(/[一-龠々]+/gu, (word, index, text) =>
    UIJa.ruby(word, word === '数' && text[index + 1] === 'え' ? 'かぞ' : readings[word]));
  return meaning+'<span class="retry-hint">'+hint+'</span>';
}
function verbRetryHTML(w, form){
  // A spelling may be shared by several subjects (je parle, elle parle).
  const subjects = w.tbl.r.filter(row=>row[1] === form).map(row=>row[0]);
  const other = subjects.length ? '<b lang="fr">'+subjects.map(frenchHTML).join(' / ')+'</b>'
    : tenseLabel(VerbPractice.questions.find(item =>
      item.verb === w.verb && item.person === w.person && item.fr === form).tense);
  return '<b lang="fr">'+frenchHTML(form)+'</b> は '+other+' の'+UIJa.ruby('形','かたち')+'だよ。';
}

let answeredAt = 0;
function answer(idx){
  if(current !== 'scr-quiz' || !quiz || quiz.finished || quiz.profileId !== DB.active || quiz.answered || hintDialog.open) return;
  if(!Number.isInteger(idx) || idx < 0 || idx >= quiz.qs[quiz.i].opts.length) return;
  const q = quiz.qs[quiz.i];
  if(q.rejectedIndices.includes(idx)) return;
  clearTransientEffects();
  const ok = idx === q.ansIdx;
  const p = prof(), key = wkey(q.w);
  // One learning record per question: retries finish the puzzle, but do not
  // rewrite the first answer or remove a word that still needs later review.
  if(!q.firstAttempt){
    const s = p.words[key] || (p.words[key] = {c:0,w:0});
    ok ? s.c++ : s.w++;
    const d = p.daily[todayKey()] || (p.daily[todayKey()] = {q:0,c:0});
    d.q++; if(ok) d.c++;
    let stocked = false, unstocked = false;
    if(!ok && !p.stock.includes(key)){ p.stock.push(key); stocked = true; }
    if(ok){
      const ix = p.stock.indexOf(key);
      if(ix >= 0){ p.stock.splice(ix, 1); unstocked = true; }
    }
    q.firstAttempt = {ok, stocked, unstocked};
  }
  if(!ok){
    q.rejectedIndices.push(idx);
    const selected = document.querySelectorAll("#opts .opt")[idx];
    selected.disabled = true;
    selected.classList.add('tried');
    revealOptionMeaning(selected, q.opts[idx], q.dir);
    const remaining = q.opts.length - q.rejectedIndices.length;
    const hint = document.getElementById('qarea').querySelector('.qhint');
    hint.dataset.retry = '';
    hint.querySelector('.retry-remaining').textContent = remaining;
    const retry = document.getElementById('retry-feedback');
    retry.innerHTML = q.w.numberKind ? numberRetryHTML(q.w, q.opts[idx].fr)
      : q.w.verb ? verbRetryHTML(q.w, q.opts[idx].fr)
      : retryFeedbackHTML(remaining, q.dir === 'gram' ? null : q.opts[idx]);
    retry.hidden = false;
    renderJourneyScene('wrong', '大丈夫。残りから、もう一度選んでみよう。');
    renderQuizContext();
    save();
    sndNG();
    if(DB.settings.sound) speakAfterAnswerCue(q.opts[idx]);
    else speak(q.opts[idx]);
    // Disabled buttons leave the keyboard focus nowhere useful. Keep it on
    // an available choice, without clicking it or scrolling the page.
    const next = q.opts.findIndex((_, i) => !q.rejectedIndices.includes(i));
    document.querySelectorAll("#opts .opt")[next]?.focus({preventScroll:true});
    return;
  }
  quiz.answered = true;
  hintButton.disabled = true;
  answeredAt = Date.now();
  document.getElementById('retry-feedback').hidden = true;
  // Only a completed question can advance by tapping the background.
  if((DB.settings.tapHint || 0) < 2){
    DB.settings.tapHint = (DB.settings.tapHint || 0) + 1;
    document.getElementById('quiz-tap-hint').hidden = false;
  }
  const retried = !q.firstAttempt.ok;
  if(retried){
    const hint = document.getElementById('qarea').querySelector('.qhint');
    delete hint.dataset.retry;
  }
  const last = quiz.i === quiz.qs.length-1;
  if(quiz.guided && !quiz.intro && last){
    p.tour.stage = (p.tour.stage+1)%3;
    if(quiz.challenge) quiz.bonusXP = tourBonus;
  }
  const gainedXP = (retried ? 1 : 2) + quiz.bonusXP;
  // Award on completion, once, alongside the saved learning and travel record.
  // Result rendering never awards XP; leaving a round keeps completed answers.
  p.xp = Math.min(Number.MAX_SAFE_INTEGER, p.xp + gainedXP);
  quiz.xpEarned += gainedXP;
  quiz.results.push({w:q.w, ok:true, retried, xp:gainedXP, stocked:q.firstAttempt.stocked, unstocked:q.firstAttempt.unstocked});
  quiz.correct++;
  const vehiclesBefore = new Set(Adventure.getVehicles(p).filter(v=>v.unlocked).map(v=>v.id));
  const move = Adventure.addCorrect(p, quiz.roundId+':'+quiz.i, Date.now(), {level:q.w.lv,wordKey:key,review:quiz.review});
  if(move.added) quiz.earned++;
  if(move.arrived){
    quiz.arrivals.push(move.arrived);
    if(!quiz.revisit) quiz.newVisits.push(move.arrived);
  }
  if(move.finaleCompleted) quiz.finaleCompleted = true;
  if(move.memoryCompleted){
    quiz.memoryCompleted.push(move.memoryCompleted);
    q.memoryCompletedId = move.memoryCompleted;
  }
  Adventure.getVehicles(p).filter(v=>v.unlocked&&!vehiclesBefore.has(v.id)).forEach(v=>quiz.vehicleUnlocks.push(v.id));
  if(!quiz.review && last && (quiz.intro || fullPractice(p, quiz.settings.lv))){
    const a = Adventure.ensure(p); if(a) a.introCompleted = true;
  }
  save();
  // ひょうじ
  const optEls = document.querySelectorAll("#opts .opt");
  q.opts.forEach((w, i) => {
    const el = optEls[i];
    el.disabled = true;
    el.classList.remove("tried");
    el.removeAttribute('aria-describedby');
    if(i === q.ansIdx){ el.classList.add("good"); el.insertAdjacentHTML("beforeend", '<span class="mark" style="color:#FF5A5A">⭕</span>'); }
    else el.classList.add("dim");
    revealOptionMeaning(el, w, q.dir);
  });
  if(q.dir === "fj") document.getElementById("gnote").style.display =
    q.opts.some(w => w.pos === "n") ? "block" : "none";
  // Put newly available learning below the choices. Inserting it into the
  // prompt pushes the selected answer away just when the child has found it.
  const detail = document.getElementById('answer-detail');
  if(q.w.verb || q.w.numberKind){
    if(q.w.numberKind){
      document.getElementById('qarea').querySelector('.count-prompt').textContent = q.w.cue;
      detail.innerHTML = '<div class="gramfull" lang="fr">'+frenchHTML(q.w.fr)+'</div>';
    }else{
      const solved = document.getElementById('qarea').querySelector('.verb-filled');
      solved.innerHTML = frenchHTML(q.w.q).replace('___','<strong>'+frenchHTML(q.w.fr)+'</strong>');
    }
    const listen = document.createElement('button');
    listen.className = 'speakbtn';
    listen.innerHTML = '🔊 もう'+UIJa.ruby('一度','いちど')+UIJa.ruby('聞','き')+'く';
    listen.addEventListener('click',()=>speak(q.w));
    detail.appendChild(listen);
  }else{
    detail.innerHTML = '<div class="qlv"><span class="lvchip ' + q.w.lv + '">' + lvName(q.w.lv) + " (" + LEVEL_LABEL[q.w.lv] + ") の ことば</span></div>" +
      (q.dir === 'gram' ? '<div class="gramfull">✅ ' + frenchHTML(q.w.full) +
        (DB.settings.kana ? '<div class="qkana">' + esc(q.w.kana) + '</div>' : '') + '</div>' : '');
  }
  if(q.w.example){
    const example = document.getElementById('question-example');
    example.innerHTML = UIJa.ruby('使','つか')+'ってみよう';
    appendSpokenExample(example, q.w.example);
    example.hidden = false;
  }
  detail.hidden = false;
  // おとな向けかいせつ (かいわ文など note があるとき)
  if(q.w.note){
    document.getElementById('expl-heading').textContent = q.w.numberKind ? '📖 かぞえかたのコツ' : '📖 かいせつ (おとなの ひと むけ)';
    document.getElementById("expltext").textContent = q.w.note;
    document.getElementById("expltbl").innerHTML = q.w.tbl ? tblHTML(q.w.tbl) : "";
    document.getElementById("expl").style.display = "block";
  }
  const n = quiz.qs.length, answered = quiz.results.length;
  let message = retried ? 'できたね！ 選び直して正解！' : ['すごい！','いいね！','その調子！'][quiz.i % 3];
  if(move.finaleCompleted) message = '宝を発見！ ことばの王冠を手に入れた！';
  else if(move.memoryCompleted) message = '思い出カードができた！ 図鑑で見てみよう。';
  else if(quiz.bonusXP) message = 'B1クリア！ ボーナス +'+quiz.bonusXP+' XP！';
  else if(move.arrived) message = '到着！ 続きも自分のペースで。';
  else if(n === 10 && answered === 5) message = 'すごい！ 半分まで来たよ。';
  else if(n > 1 && answered === n-1) message = 'あと1問！ ゆっくりで大丈夫。';
  renderJourneyScene(move.arrived || move.finaleCompleted || move.memoryCompleted ? 'arrival' : 'correct', message);
  celebrateCorrect(!!move.finaleCompleted, !!move.memoryCompleted);
  renderQuizContext();
  sndOK(richEffects() ? move.memoryCompleted ? 'stars' : correctCelebrationVariant(quiz.correct, !!move.finaleCompleted) : 'normal');
  speakAfterAnswerCue(q.w);
  document.getElementById("nextwrap").style.display = "block";
  renderQuestionProgress();
}
function nextQ(){
  if(current !== 'scr-quiz' || !quiz || quiz.profileId !== DB.active || quiz.finished || !quiz.answered) return;
  if(quiz.i < quiz.qs.length - 1){ quiz.i++; renderQ(); }
  else showResult();
}
document.getElementById("btnnext").addEventListener("click", ev => { ev.stopPropagation(); nextQ(); });
// Include the page gutters outside the quiz column. Reading, selecting text,
// and operating controls must never advance to another question.
document.addEventListener("click", ev => {
  if(current !== 'scr-quiz' || !quiz || quiz.finished || !quiz.answered) return;
  if(Date.now() - answeredAt < 600) return; // こたえた ちょくごの ごタップは むし
  if(ev.defaultPrevented || (ev.button !== undefined && ev.button !== 0)) return;
  if(window.getSelection?.()?.toString()) return;
  if(ev.target.closest('button,select,input,textarea,label,a,summary,[role="button"],[role="dialog"],[contenteditable],[data-no-next]')) return;
  if(ev.target.closest('#nextwrap,#topbar,#save-warning,.expl,.ospeak,.speakbtn,.gnote')) return;
  nextQ();
});
// キーボード: Enter か スペースでも つぎへ
document.addEventListener("keydown", ev => {
  if(!document.getElementById("scr-quiz").classList.contains("on")) return;
  if(!quiz || !quiz.answered) return;
  if(ev.repeat || ev.target.closest('button,select,input,textarea,a,[role="button"]')) return;
  if(ev.key === "Enter" || ev.key === " "){
    ev.preventDefault();
    if(Date.now() - answeredAt >= 300) nextQ();
  }
});

/* ================= けっか ================= */
function showResult(){
  if(!quiz || quiz.profileId !== DB.active || quiz.results.length !== quiz.qs.length) return;
  const firstShow = !quiz.resultEffectsPlayed;
  quiz.finished = true;
  go('scr-result');
  const n = quiz.qs.length, c = quiz.correct;
  const nRetried = quiz.results.filter(r => r.retried).length;
  const firstCorrect = c - nRetried;
  document.getElementById('result-xp-earned').textContent = '+' + quiz.xpEarned;
  document.getElementById('result-xp-total').textContent = prof().xp.toLocaleString('ja-JP');
  const reviewCount = quiz.review ? Math.min(10, prof().stock.filter(findWord).length) : 0;
  const continueButton = document.getElementById('btnagain');
  continueButton.hidden = quiz.fromReader;
  document.getElementById('course-result').hidden = !quiz.fromReader;
  if(quiz.fromReader){
    quiz.nextLesson = grammarReader.result(prof(), quiz.settings.unitId, quiz.results, quiz.nextStudyCount, firstShow);
  }
  const nextCount = quiz.review ? reviewCount : quiz.nextStudyCount;
  const nextPlan = quiz.guided && tourPlan(prof());
  continueButton.innerHTML = (nextCount
    ? (quiz.review ? UIJa.ruby('復習','ふくしゅう')+'の' : '') + UIJa.ruby('次','つぎ')+'の'+nextCount+UIJa.ruby('問','もん')+'へ'
    : UIJa.ruby('通常','つうじょう')+'クイズへ') + ' <span aria-hidden="true">→</span>';
  if(nextPlan) continueButton.innerHTML += '<small class="tour-next">'+nextPlan.title+'</small>';
  else if(!quiz.review && fullPractice(prof(), quiz.settings.lv))
    continueButton.innerHTML += '<small class="tour-next">'+UIJa.level(quiz.settings.lv)+'</small>';
  document.getElementById('result-xp-breakdown').innerHTML =
    '<span>'+UIJa.ruby('一発正解','いっぱつせいかい')+' '+firstCorrect+UIJa.ruby('問','もん')+' × 2 XP</span>'+
    '<span>'+UIJa.ruby('選','えら')+'び'+UIJa.ruby('直','なお')+'して'+UIJa.ruby('正解','せいかい')+' '+nRetried+UIJa.ruby('問','もん')+' × 1 XP</span>'+
    (quiz.bonusXP ? '<span class="tour-earned">★ B1 ボーナス +'+quiz.bonusXP+' XP</span>' : '');
  document.getElementById("rscore").innerHTML = c + ' <small>/ ' + n + ' '+UIJa.ruby('問','もん')+'クリア</small>';
  document.getElementById('rscore-detail').innerHTML =
    'はじめに'+UIJa.ruby('正解','せいかい')+' '+firstCorrect+UIJa.ruby('問','もん')+' · '+
    UIJa.ruby('選','えら')+'び'+UIJa.ruby('直','なお')+'して'+UIJa.ruby('正解','せいかい')+' '+nRetried+UIJa.ruby('問','もん');
  document.getElementById("rstars").textContent = "🌟🌟🌟";
  document.getElementById("rmsg").innerHTML = nRetried
    ? UIJa.ruby('選','えら')+'び'+UIJa.ruby('直','なお')+'して、'+UIJa.ruby('全部','ぜんぶ')+'できたね！'
    : 'パーフェクト!! てんさい!!';
  const nUnstocked = quiz.results.filter(r => r.unstocked).length;
  const info = document.getElementById("rstockinfo");
  const lines = [];
  if(nUnstocked > 0) lines.push("🎉 せいかいした " + nUnstocked + " この ことばが ボックスから でたよ!");
  if(nRetried > 0) lines.push('📦 '+UIJa.ruby('選','えら')+'び'+UIJa.ruby('直','なお')+'した '+nRetried+' '+UIJa.ruby('問','もん')+'は、'+UIJa.ruby('復習','ふくしゅう')+'ボックスでもう'+UIJa.ruby('一度','いちど')+'。');
  if(lines.length){ info.style.display = "block"; info.innerHTML = lines.join("<br>"); }
  else info.style.display = "none";
  const list = document.getElementById("rlist");
  list.innerHTML = "";
  quiz.results.forEach(r => {
    const row = document.createElement("div");
    row.className = "rrow";
    row.innerHTML = '<span class="re">' + r.w.e + '</span>' +
      '<div class="rt"><div class="fr"><span lang="fr">' + frenchHTML(frDisplay(r.w)) + '</span>' +
      (r.w.verb || r.w.numberKind ? '' : ' <span class="lvchip ' + r.w.lv + '" style="font-size:10.5px;padding:2px 8px">' + r.w.lv + '</span>') +
      reviewCaption(r.w) +
      '<button class="rspeak">🔊</button>' +
      '<span class="rmark ' + (r.retried ? 'retry' : 'ok') + '" role="img" aria-label="' + (r.retried ? '選び直して正解' : 'はじめに正解') + '">' + (r.retried ? '↻' : '⭕') + '</span>';
    row.querySelector(".rspeak").addEventListener("click", () => speak(r.w));
    list.appendChild(row);
  });
  // つぎのバッジまでのヒント (レベルをしぼった通常クイズのとき)
  const hint = document.getElementById("rnext");
  const lvReal = !quiz.review && LEVELS.includes(quiz.settings.lv) ? quiz.settings.lv : null;
  if(lvReal){
    const s = lvlStats(prof(), lvReal);
    const nextPct = (earnedBadgeSteps(prof(), lvReal, s.pct) + 1) * 10;
    hint.style.display = nextPct <= 900 ? "block" : "none";
    if(nextPct <= 900){
      // Some old words may already satisfy later laps while new ones are on
      // lap one. Count their actual deficits for the next unearned badge.
      const completedLaps = Math.floor(nextPct / 100);
      const counts = WORDS.filter(w => w.lv === lvReal).map(w => prof().words[wkey(w)]?.c || 0);
      const lapDeficit = counts.reduce((sum,c) => sum + Math.max(0,completedLaps-c), 0);
      const nextLapNeeded = Math.ceil(s.total * (nextPct % 100) / 100);
      const need = lapDeficit + Math.max(0, nextLapNeeded - counts.filter(c => c > completedLaps).length);
      hint.textContent = "🏅 つぎの バッジ (" + lvName(lvReal) + " " + nextPct + "%) まで あと " + need + "もん!";
    }
  } else hint.style.display = "none";
  // バッジ到達チェック → 演出キュー (ミックスで2レベル同時でも順番に出る)
  const post = milestoneSnapshot();
  badgeQueue = [];
  activeLevels().forEach(lv => {
    if(quiz.preM && post[lv] > (quiz.preM[lv] || 0)) badgeQueue.push({ lv, m: post[lv] });
  });
  // けっかがめんにも ゲットしたバッジを のこしておく (えんしゅつを みのがしても わかる)
  const rb = document.getElementById("rbadges");
  if(badgeQueue.length){
    rb.style.display = "block";
    rb.innerHTML = "🏅 <b>バッジ ゲット!</b> " +
      badgeQueue.map(b => BADGE[b.lv] + (b.m > 10 ? "✨" : "") + " " + b.lv + " " + (b.m * 10) + "%").join(" ／ ");
  } else rb.style.display = "none";
  const travel = {
    startEdgeId:quiz.startEdgeId, earned:quiz.earned, arrivals:quiz.arrivals,
    guided:!quiz.review && !!quiz.startEdgeId,
    startGuided:quiz.startGuided, startRequiredUnits:quiz.startRequiredUnits, startProgress:quiz.startProgress,
    revisit:quiz.revisit,
    finaleCompleted:quiz.finaleCompleted, memoryCompleted:quiz.memoryCompleted,
    onMap:id=>showMap(id)
  };
  const animate = firstShow && richEffects();
  const resultRound = quiz, resultProfile = prof();
  const stillHere = () => current === 'scr-result' && quiz === resultRound && DB.active === resultRound.profileId;
  const celebrate = () => {
    if(!stillHere()) return;
    sndTada(quiz.arrivals.length > 0);
    if(richEffects()) confetti();
  };
  AdventureView.renderRoundTravel(document.getElementById('result-travel'), prof(), {
    ...travel, animate, onArrival:celebrate,
    onStep(step){ if(stillHere()) sndStep(step); }
  });
  AdventureView.renderResult(document.getElementById('adventure-result'), resultProfile, {
    ...travel, startUnits:quiz.startUnits, newVisits:quiz.newVisits,
    vehicleUnlocks:quiz.vehicleUnlocks, onJournal:tab=>showJournal(tab || 'characters'),
    onSpeak:speak,
    onStamp(placeId, selection){
      return stillHere() && savePostcardStamp(resultProfile, placeId, selection);
    },
    onDisplayMemory:displayMemory, wordLabel:memoryWordLabel
  });
  AdventureView.renderNextStep(document.getElementById('result-next-step'), prof(), {
    ...travel, onStudy:()=>go('scr-setup'),
    onJournal:tab=>showJournal(tab || 'characters'), onFinaleDetails:showFinaleDetails
  });
  renderResultGuide();
  document.getElementById('btnresultreview').hidden = prof().stock.length === 0;
  if(firstShow && !(animate && quiz.arrivals.length) &&
      (c === n || badgeQueue.length || quiz.finaleCompleted || quiz.vehicleUnlocks.length || quiz.memoryCompleted.length)) celebrate();
  quiz.resultEffectsPlayed = true;
  UIJa.apply(document.getElementById('scr-result'));
}
function confetti(){
  if(!richEffects()) return;
  const em = ["🎉","⭐","🌸","💛","🎊","✨","🩵","🧡"];
  for(let i = 0; i < 18; i++){
    const s = document.createElement("div");
    s.className = "confetti";
    s.textContent = em[Math.floor(Math.random()*em.length)];
    s.style.left = Math.random()*100 + "vw";
    s.style.animationDuration = (0.6 + Math.random()*0.5) + "s";
    s.style.animationDelay = Math.random()*0.1 + "s";
    s.style.fontSize = (16 + Math.random()*18) + "px";
    document.body.appendChild(s);
    scheduleEffect(() => s.remove(), 1300);
  }
}
document.getElementById("btnhome2").addEventListener("click", () => { renderHome(); go("scr-home"); });
document.getElementById("btnagain").addEventListener("click", () => {
  if(current !== 'scr-result' || !quiz?.finished || quiz.fromReader || quiz.profileId !== DB.active) return;
  startQuiz(quiz.review && prof().stock.some(findWord), quiz.settings);
});
/* ================= ふくしゅうボックス ================= */
function reviewCaption(w){
  const kana = DB.settings.kana && w.kana ? '<span class="word-reading">'+esc(w.kana)+'</span>' : '';
  const meaning = w.verb ? verbTranslationHTML(w)+verbLabel(w)+' · '+tenseLabel(w.tense) : UIJa.ruby(w.ja,w.jaReading);
  return kana+'</div><div class="ja">'+meaning+'</div></div>';
}
function renderStock(){
  const p = prof();
  const list = document.getElementById("stocklist");
  document.getElementById("stock-lumo").src = p.stock.length
    ? "img/adventure/lumo/review.png"
    : "img/adventure/lumo/arrival.png";
  list.innerHTML = "";
  document.getElementById("btnreview").style.display = p.stock.length ? "block" : "none";
  if(p.stock.length === 0){
    list.innerHTML = '<div class="card stockempty">はこは からっぽ! 🎉<br>まちがえた ことばが ここに たまるよ</div>';
    return;
  }
  p.stock.map(findWord).filter(Boolean).forEach(w => {
    const row = document.createElement("div");
    row.className = "srow";
    row.innerHTML = '<span class="se">' + w.e + '</span>' +
      '<div class="st"><div class="fr">' + (w.pos === "n" ? gdot(w) + " " : "") + '<span lang="fr">' + frenchHTML(frDisplay(w)) + '</span>' +
      reviewCaption(w) +
      '<button class="sspeak">🔊</button><button class="sbtn">おぼえた!<br>はこから だす</button>';
    row.querySelector(".sspeak").addEventListener("click", () => speak(w));
    row.querySelector(".sbtn").addEventListener("click", () => {
      const p2 = prof();
      p2.stock = p2.stock.filter(k => k !== wkey(w));
      save(); sndOK(); renderStock();
    });
    list.appendChild(row);
  });
}
document.getElementById("btnreview").addEventListener("click", () => startQuiz(true));

/* ================= きろく ================= */
function renderStats(){
  const p = prof();
  document.getElementById("statmsg").textContent = "⭐ " + currentLevelText(p).text;
  // レベルバー
  const bars = document.getElementById("lvlbars");
  bars.innerHTML = "";
  LEVELS.forEach(lv => {
    const active = activeLevels().includes(lv);
    const s = active ? lvlStats(p, lv) : null;
    const badgeSteps = active ? earnedBadgeSteps(p, lv, s.pct) : 0;
    const div = document.createElement("div");
    div.className = "statrow" + (active ? "" : " locked");
    div.innerHTML = '<div class="lab"><span>' + lvName(lv) + " (" + LEVEL_LABEL[lv] + ")" +
      (active ? "" : " 🔒") + '</span><span class="pct">' +
      (active ? s.cur + "/" + s.total + "こ おぼえた (" + s.pct + "%)" + (badgeSteps >= 10 ? " " + BADGE[lv] + (badgeSteps >= 20 ? "✨" : "") : "") + (s.lap >= 2 ? " ⭐" + s.lap + "しゅうめ" : "") : "じゅんびちゅう") +
      '</span></div><div class="statbar"><div style="width:' + (active ? s.fill : 0) + '%"></div></div>';
    bars.appendChild(div);
  });
  // バッジコレクション (10%ごとに 1こ)
  const col = document.getElementById("badgecol");
  col.innerHTML = "";
  let totalB = 0;
  activeLevels().forEach(lv => {
    const m = earnedBadgeSteps(p, lv);
    totalB += m;
    let slots = "";
    for(let i = 1; i <= 10; i++){
      slots += '<span class="bslot' + (m >= i ? " got" : "") + '">' + (m >= i ? BADGE[lv] : "") + '</span>';
    }
    const gold = m > 10 ? ' <span class="bgold">✨×' + (m - 10) + '</span>' : "";
    col.insertAdjacentHTML("beforeend",
      '<div class="bcolrow"><span class="bcollv">' + lv + '</span><span class="bslots">' + slots + '</span>' + gold + '</div>');
  });
  document.getElementById("badgetotal").textContent = "(" + totalB + "こ)";
  // まいにちのグラフ (14にちぶん)
  const days = [];
  for(let i = 13; i >= 0; i--){
    const dt = new Date(); dt.setDate(dt.getDate() - i);
    const key = dt.getFullYear()+"-"+String(dt.getMonth()+1).padStart(2,"0")+"-"+String(dt.getDate()).padStart(2,"0");
    days.push({ label: (dt.getMonth()+1)+"/"+dt.getDate(), d: p.daily[key] || {q:0,c:0} });
  }
  const maxQ = Math.max(10, ...days.map(x => x.d.q));
  const W = 620, H = 190, bw = 30, gap = 14, x0 = 10, y0 = 150;
  let svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" style="min-width:520px">';
  days.forEach((day, i) => {
    const x = x0 + i * (bw + gap);
    const hq = Math.round(day.d.q / maxQ * 120);
    const hc = day.d.q ? Math.round(hq * day.d.c / day.d.q) : 0;
    svg += '<rect x="' + x + '" y="' + (y0-hq) + '" width="' + bw + '" height="' + hq + '" rx="6" fill="#E3DAF5"/>';
    svg += '<rect x="' + x + '" y="' + (y0-hc) + '" width="' + bw + '" height="' + hc + '" rx="6" fill="#16C7B2"/>';
    if(day.d.q > 0){
      svg += '<text x="' + (x+bw/2) + '" y="' + (y0-hq-8) + '" font-size="12" font-weight="bold" fill="#7B5BFF" text-anchor="middle">' + day.d.c + "/" + day.d.q + '</text>';
    }
    svg += '<text x="' + (x+bw/2) + '" y="' + (y0+18) + '" font-size="11" fill="#8B87A0" text-anchor="middle">' + day.label + '</text>';
  });
  svg += '<text x="' + x0 + '" y="' + (H-4) + '" font-size="11.5" fill="#8B87A0">みどり = はじめに せいかい / むらさき = とりくんだ もんだい</text>';
  svg += '</svg>';
  document.getElementById("chartwrap").innerHTML = svg;
  // ごうけい
  const tq = totalAnswered(p);
  const tc = Object.values(p.daily).reduce((a,d) => a + d.c, 0);
  document.getElementById("totq").textContent = tq;
  document.getElementById("totc").textContent = tc;
  document.getElementById("totp").textContent = tq ? Math.round(100*tc/tq) + "%" : "-";
  // みんなのきろく
  const tbl = document.getElementById("ptable");
  const lvs = activeLevels();
  tbl.innerHTML = '<tr style="color:var(--sub);font-size:12px"><td>なまえ</td>' +
    lvs.map(lv => '<td>' + lv + '</td>').join('') + '<td>こたえた</td></tr>';
  DB.profiles.forEach(pp => {
    const tr = document.createElement("tr");
    tr.innerHTML = '<td>' + avatarImage(pp.avatar) + " " + esc(pp.name) + '</td>' +
      lvs.map(lv => '<td class="pc">' + lvlProgress(pp, lv) + '%</td>').join('') +
      '<td>' + totalAnswered(pp) + '</td>';
    tbl.appendChild(tr);
  });
}

/* ================= ほぞん / よみこみ ================= */
document.getElementById("btnexport").addEventListener("click", () => {
  exportRecords();
});
document.getElementById("btnimport").addEventListener("click", () => document.getElementById("importfile").click());
document.getElementById("importfile").addEventListener("change", ev => {
  const f = ev.target.files[0]; if(!f) return;
  const r = new FileReader();
  r.onload = () => {
    try{
      const candidate = ProfileStore.importData(r.result, localStorage, LS_KEY, Adventure, prepareBadgeFloor);
      clearTransientEffects(); quiz = null;
      DB = candidate; storageLocked = false; storageProblem = null; unreadableBackup = null;
      storageBaseline = JSON.stringify(candidate);
      lastVoiceListKey = ''; refreshVoices(); showSaveState();
      renderProfiles(); go("scr-profile");
      toast("記録を読み込みました。");
    }catch(e){ alert("記録を読み込めませんでした。今の記録は変更していません。\n" + (e.message || '')); }
  };
  r.readAsText(f);
  ev.target.value = "";
});

/* ================= パリの旅と教材案内 ================= */
function exportRecords(){
  downloadRecords(JSON.stringify(DB, null, 1), 'furansugo-quiz-kiroku.json');
}
function exportOriginalRecords(){
  if(unreadableBackup !== null) downloadRecords(unreadableBackup, 'furansugo-quiz-original.json');
}
function downloadRecords(text, filename){
  const blob = new Blob([text], {type:'application/json'});
  const a = document.createElement('a');
  const url = URL.createObjectURL(blob);
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
document.getElementById('retry-save').addEventListener('click', save);
document.getElementById('recover-export').addEventListener('click', exportRecords);
document.getElementById('recover-original-export')?.addEventListener('click', exportOriginalRecords);
function resetSetupForProfile(p){
  setup = { ...defaultSetup };
  recentToolCourses.clear();
  if(ProfileStore.guideAvailable(p)){
    const unit = StudyGuide.getUnit(p.studyGuide.lastGrammarUnitId);
    if(unit){
      setup.lv = unit.lv;
      setup.unitId = unit.id;
    }
  }
}
function journeyText(p, road){
  const a = Adventure.ensure(p);
  if(!a) return '旅の記録を保管しています。教材は自由に選べます。';
  const finale = Adventure.getFinaleStatus(p);
  if(finale.active) return UIJa.ruby('最後','さいご')+'の'+UIJa.ruby('宝探し','たからさがし')+' · あと '+(finale.requiredCorrect-finale.progress)+UIJa.ruby('問','もん')+UIJa.ruby('正解','せいかい');
  const memories = Adventure.getMemoryStatus(p);
  const memory = memories.cards.find(card=>card.id===memories.activeId);
  if(memory) return UIJa.ruby('思い出','おもいで')+'めぐり · '+UIJa.ruby(WorldData.getNode(memory.placeId).name,WorldData.getNode(memory.placeId).reading)+' · あと <b>'+(memory.requiredCorrect-memory.progress)+'</b> '+UIJa.ruby('問','もん');
  const node = Adventure.nodes.find(n => n.id === a.currentNodeId);
  const label = n => UIJa.ruby(n.name,n.reading);
  if(road && !a.activeLeg){
    return label(WorldData.getNode(road.from))+' → '+label(WorldData.getNode(road.to))+
      ' · <b>'+road.cost+'</b> マス';
  }
  if(a.activeLeg){
    const destination = Adventure.nodes.find(n => n.id === a.activeLeg.to);
    return label(destination)+'へ · あと <b>'+(a.activeLeg.requiredUnits-a.activeLeg.progressUnits)+'</b> '+UIJa.ruby('問','もん')+UIJa.ruby('正解','せいかい');
  }
  if(memories.unlocked) return label(node)+' · '+UIJa.ruby('思い出','おもいで')+' '+memories.collectedCount+' / '+memories.total;
  return label(node)+' · '+(a.pendingUnits ? UIJa.ruby('次','つぎ')+'の'+UIJa.ruby('道','みち')+'へ '+a.pendingUnits+UIJa.ruby('正解分','せいかいぶん') : UIJa.ruby('行','い')+'きたい'+UIJa.ruby('道','みち')+'を'+UIJa.ruby('選','えら')+'ぼう');
}
let journalTab = 'places';
let mapFocusPlaceId = null;
function showMap(placeId){
  if(!prof()) return;
  mapFocusPlaceId = typeof placeId === 'string' && WorldData.getNode(placeId) ? placeId : null;
  renderMap(); go('scr-map');
}
function showFinaleDetails(){
  if(!prof()) return;
  mapFocusPlaceId = null;
  go('scr-map');
  renderMap(true);
}
function chooseTravelPath(edgeId, repaint){
  const p = prof();
  if(!p) return;
  const move = Adventure.selectPath(p, edgeId);
  if(!move.changed) return;
  setTourMode('free');
  save();
  repaint();
  if(move.arrived) toast(WorldData.getNode(move.arrived).name+'に到着！ 図鑑に記録したよ。');
}
function renderSetupRoads(state, plan){
  const picker = document.getElementById('setup-departure');
  const list = document.getElementById('setup-roads');
  list.innerHTML = '';
  const parked = !plan && state && !state.activeLeg && !state.finale?.active && !state.postgame?.activeId;
  const roads = parked ? Adventure.edges.filter(road => road.from === state.currentNodeId && !state.visited[road.to])
    .sort((a, b) => a.cost - b.cost) : [];
  picker.hidden = !roads.length;
  if(picker.hidden) picker.open = false;
  for(const road of roads){
    const destination = WorldData.getNode(road.to);
    const remaining = Math.max(0, road.cost - state.pendingUnits);
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.road = road.id;
    button.innerHTML = '<span>' + UIJa.ruby(destination.name, destination.reading) + '</span><small>' +
      (remaining ? 'あと' + remaining + 'マス' : 'すぐ' + UIJa.ruby('到着','とうちゃく')) + '</small>';
    button.addEventListener('click', () => {
      chooseTravelPath(road.id, renderSetup);
      picker.open = false;
      document.getElementById('btnstart').focus();
    });
    list.appendChild(button);
  }
}
function renderMap(focusFinale=false){
  const p = prof(); if(!p) return;
  AdventureView.renderMap(document.getElementById('adventure-map'), p, {
    guidedRoad:Adventure.getGuidedRoad(p, fullPractice(p, setup.lv)),
    focusPlaceId:mapFocusPlaceId,
    focusFinale,
    onFinaleDetails:showFinaleDetails,
    onSpeak:speak,
    onPostcard:openPlacePostcard,
    onChoose:edgeId=>chooseTravelPath(edgeId, renderMap),
    onReturn(nodeId){ Adventure.returnTo(p,nodeId); save(); renderMap(); },
    onStudy(){ go('scr-setup'); },
    onJournal(tab){ showJournal(tab); },
    onVehicle(id){ Adventure.setVehicle(p,id); save(); renderMap(); },
    onFinale(){ const change=Adventure.startFinale(p); if(change.changed || Adventure.getFinaleStatus(p).active){ save(); go('scr-setup'); } },
    onPauseFinale(){ Adventure.pauseFinale(p); save(); renderMap(); },
    onPauseMemory(){ Adventure.pauseMemory(p); save(); renderMap(); },
    onRecommend(id){ selectRecommendation(id); },
    onEffects(mode){ setEffects(mode); renderMap(); }
  });
  mapFocusPlaceId = null;
}
function showJournal(tab='places'){
  if(!prof()) return;
  journalTab=['places','characters','vehicles','memories'].includes(tab) ? tab : 'places';
  renderJournal(); go('scr-journal');
}
function openPlacePostcard(placeId){
  if(!prof() || !WorldData.getNode(placeId)) return;
  showJournal('places');
  const journal = document.getElementById('adventure-journal');
  const opener = journal.querySelector('[data-postcard="'+placeId+'"],[data-preview-place="'+placeId+'"]');
  if(opener){
    opener.scrollIntoView({block:'center'});
    opener.click();
  }
}
function savePostcardStamp(p, placeId, selection){
  if(!p || prof() !== p || !WorldData.getNode(placeId) || !PostcardWorkshop.isSelection(selection)) return false;
  const previous = p.postcardStamps;
  if(previous != null && (typeof previous !== 'object' || Array.isArray(previous))) return false;
  const hadStamps = Object.hasOwn(p, 'postcardStamps');
  const next = {...previous};
  if(Array.isArray(selection) && selection.length === 0){
    if(!Object.hasOwn(next, placeId)) return true;
    delete next[placeId];
  }else{
    // Keep single stamps compatible with older backups and own the ordered list.
    next[placeId] = Array.isArray(selection) ? [...selection] : selection;
  }
  if(Object.keys(next).length) p.postcardStamps = next;
  else delete p.postcardStamps;
  if(save()) return true;
  if(hadStamps) p.postcardStamps = previous;
  else delete p.postcardStamps;
  return false;
}
function renderJournal(){
  const p=prof(); if(!p) return;
  AdventureView.renderJournal(document.getElementById('adventure-journal'),p,{
    tab:journalTab,
    onTab(tab){ journalTab=tab; renderJournal(); },
    onMap(placeId){ showMap(placeId); },
    onSpeak:speak,
    onParty:selection=>saveTravelParty(p, 'scr-journal', selection),
    onStamp:(placeId, selection)=>savePostcardStamp(p, placeId, selection),
    onVehicle(id){ Adventure.setVehicle(p,id); save(); renderJournal(); },
    onMemory:startMemory,
    onPauseMemory(){ Adventure.pauseMemory(p); save(); renderJournal(); },
    onStudy(){ go('scr-setup'); },
    onDisplayMemory:displayMemory,
    wordLabel:memoryWordLabel
  });
}
function memoryWordLabel(key){ const w=findWord(key); return w ? frDisplay(w)+' — '+w.ja : ''; }
function startMemory(id){
  const p=prof(); if(!p) return;
  const change=Adventure.startMemory(p,id);
  if(change.changed || Adventure.getMemoryStatus(p).activeId===id){
    save(); go('scr-setup');
  }
}
function displayMemory(id){
  const p=prof(); if(!p) return;
  if(Adventure.setDisplayedMemory(p,id).changed){
    save(); toast('思い出カードをホームに飾ったよ。');
    if(current==='scr-journal') renderJournal();
    else if(current==='scr-result') showResult();
  }
}
function selectRecommendation(id){
  const item=WorldData.getRecommendation(id); if(!item || !prof()) return;
  setTourMode('free');
  setup={...setup,lv:item.lv,unitId:null,recommendationId:item.id};
  go('scr-setup');
}
function renderRecommendations(p, road){
  const panel=document.getElementById('place-recommendations');
  const state=Adventure.status(p).ok && p.adventure;
  const place=state && WorldData.getNode(road?.to || state.currentNodeId);
  panel.innerHTML=''; panel.hidden=!place;
  if(!place) return;
  const picture=document.createElement('img');
  picture.className='atelier-place-art'; picture.src=place.postcard + '?v=73';
  picture.alt=''; picture.loading='lazy'; picture.width=1200; picture.height=400;
  panel.appendChild(picture);
  const h=document.createElement('h2');
  h.innerHTML=UIJa.ruby(place.name,place.reading)+'で'+UIJa.ruby('学','まな')+'ぶなら'; panel.appendChild(h);
  const caption=document.createElement('p'); caption.className='study-context';
  caption.innerHTML='おすすめの'+UIJa.ruby('教材','きょうざい')+'です。'+UIJa.ruby('下','した')+'から'+UIJa.ruby('別','べつ')+'の'+UIJa.ruby('教材','きょうざい')+'も'+UIJa.ruby('自由','じゆう')+'に'+UIJa.ruby('選','えら')+'べます。'; panel.appendChild(caption);
  for(const item of WorldData.recommendationsFor(place.id)){
    const b=document.createElement('button'); b.type='button';
    b.className='recommendation-choice'+(setup.recommendationId===item.id?' selected':'');
    b.dataset.recommendation=item.id;
    b.setAttribute('aria-pressed',String(setup.recommendationId===item.id));
    b.innerHTML='<span>'+UIJa.ruby(item.label,item.labelReading)+'</span><small>'+UIJa.level(item.lv)+'</small>';
    b.addEventListener('click',()=>selectRecommendation(item.id)); panel.appendChild(b);
  }
  const chosen=WorldData.recommendationsFor(place.id).find(item=>item.id===setup.recommendationId);
  if(chosen){
    const note=document.createElement('p'); note.className='recommendation-active';
    note.innerHTML=UIJa.ruby('選択中','せんたくちゅう')+'：'+UIJa.ruby(chosen.label,chosen.labelReading)+'（'+UIJa.level(chosen.lv)+'）'; panel.appendChild(note);
    const clear=document.createElement('button'); clear.type='button'; clear.className='btn ghost small';
    clear.textContent='テーマを外して、この教材全体から選ぶ';
    clear.addEventListener('click',()=>{setup.recommendationId=null;renderSetup();}); panel.appendChild(clear);
  }
}
function setEffects(mode){
  if(!['rich','calm'].includes(mode)) return;
  const a = prof() && Adventure.ensure(prof()); if(!a) return;
  a.effectsMode = mode; save();
  if(current === 'scr-quiz'){
    // Presentation changes do not redraw a question or score an answer.
    document.querySelectorAll('.confetti').forEach(el => el.remove());
    clearCorrectCelebration();
    renderQuizContext();
    const reaction = quiz.answered ? 'correct' : quiz.qs[quiz.i].rejectedIndices.length ? 'wrong' : 'idle';
    renderJourneyScene(reaction, quiz.sceneMessage || '自分のペースで進もう。', false);
  }
}
document.getElementById('btnmap').addEventListener('click', showMap);
document.getElementById('btnresultmap').addEventListener('click', showMap);
document.getElementById('btnjournal').addEventListener('click',()=>showJournal());
document.getElementById('btnresultjournal').addEventListener('click',()=>showJournal());
document.getElementById('dismiss-migration').addEventListener('click',()=>{
  const state=prof() && Adventure.ensure(prof()); if(!state) return;
  state.migrationAcknowledged=true;save();renderHome();
});
document.getElementById('btnresultstudy').addEventListener('click', () => go('scr-setup'));
document.getElementById('btnresultreview').addEventListener('click', () => startQuiz(true));
document.getElementById('quiz-effects').addEventListener('change', ev => setEffects(ev.target.value));
function selectUnit(unit, fromReader = false){
  const p = prof(); if(!unit || !p) return;
  setTourMode('free');
  setup.lv = unit.lv; setup.unitId = unit.id; setup.recommendationId=null;
  if(ProfileStore.guideAvailable(p)){
    p.studyGuide.lastGrammarUnitId = unit.id;
    if(fromReader){
      if(p.studyGuide.readerUnitId !== unit.id) delete p.studyGuide.readerCatchUp;
      p.studyGuide.readerUnitId = unit.id;
    }
    save();
  }
  renderSetup();
  readyGesture('correct', 'hop');
}

function appendSpokenExample(container, example){
  const entry = document.createElement('div');
  entry.className = 'spoken-example';
  entry.innerHTML = '<div><p lang="fr">'+frenchHTML(example.fr)+'</p><p>'+esc(example.ja)+'</p></div>';
  const listen = document.createElement('button');
  listen.type = 'button';
  listen.className = 'example-audio';
  listen.textContent = '🔊';
  listen.setAttribute('aria-label', example.fr+' の発音を聞く');
  listen.addEventListener('click', () => speak(example.fr));
  entry.appendChild(listen);
  container.appendChild(entry);
}

const phrasebookSelect = document.getElementById('phrasebook-topic');
const phrasebookGroups = [
  ['単語（たんご）', WorldData.phrasebook.filter(item => item.lv === 'A1' || item.lv === 'A2')],
  ['会話（かいわ）', WorldData.phrasebook.filter(item => item.lv === 'はなし')],
  ['文法（ぶんぽう）', [StudyGuide.getUnit('grammar-1-adverbs'), StudyGuide.getUnit('grammar-1-requests')]]
];
phrasebookSelect.innerHTML = '<option value="">テーマをえらぶ</option>' +
  phrasebookGroups.map(([group, lessons]) => '<optgroup label="'+esc(group)+'">'+
    lessons.map(item => {
      const label = item.label || item.title, reading = item.labelReading || item.reading;
      return '<option value="'+esc(item.id)+'">'+esc(label === reading ? label : label+'（'+reading+'）')+'</option>';
    }).join('')+
    '</optgroup>').join('');

phrasebookSelect.addEventListener('change', () => {
  setTourMode('free');
  const unit = StudyGuide.getUnit(phrasebookSelect.value);
  if(unit){
    selectUnit(unit);
  }else{
    const topic = WorldData.getRecommendation(phrasebookSelect.value);
    if(topic) setup.lv = topic.lv;
    setup.recommendationId = topic?.id || null;
    setup.unitId = null;
    renderSetup();
  }
  guideGesture(document.getElementById('phrasebook-lumo'), 'look-left', 'look');
});

function renderPhrasebook(){
  const id = setup.unitId || setup.recommendationId;
  const chosen = phrasebookGroups.flatMap(([,lessons])=>lessons).find(item=>item.id===id);
  phrasebookSelect.value = chosen?.id || '';
  const sample = document.getElementById('phrasebook-sample');
  sample.innerHTML = '';
  sample.hidden = !chosen;
  if(!chosen) return;
  const word = WORDS.find(w => w.lv === chosen.lv && w.cat === chosen.cat);
  if(word) appendSpokenExample(sample, word.example || {fr:frDisplay(word), ja:word.ja});
}

function renderSetup(){
  const p = prof(); if(!p) return;
  const a = Adventure.ensure(p);
  const practice = fullPractice(p, setup.lv);
  const road = Adventure.getGuidedRoad(p, practice);
  const plan = tourPlan(p, road);
  if(plan) Object.assign(setup, {lv:plan.lv, unitId:null, recommendationId:null});
  renderTour(p,plan,road);
  document.querySelectorAll('#lvchoices .choice').forEach(b => markSetupChoice(b, b.dataset.lv === setup.lv));
  document.querySelectorAll('#dirchoices .choice').forEach(b => markSetupChoice(b, b.dataset.dir === setup.dir));
  document.querySelectorAll('#scr-setup .study-tool').forEach(button => {
    const courses = document.getElementById(button.getAttribute('aria-controls'));
    courses.hidden = !courses.querySelector('.sel');
    button.setAttribute('aria-pressed', String(!courses.hidden));
    if(!courses.hidden) recentToolCourses.set(courses.id, {
      lv: setup.lv, unitId: setup.unitId, recommendationId: setup.recommendationId
    });
  });
  document.getElementById('setup-journey').innerHTML = journeyText(p, road);
  renderSetupRoads(a, plan);
  renderRecommendations(p, road);
  renderPhrasebook();
  const unitLabel = StudyGuide.getUnit(setup.unitId);
  const recLabel = WorldData.getRecommendation(setup.recommendationId);
  document.getElementById('setup-selection').innerHTML = plan ? plan.title : UIJa.level(setup.lv)+(unitLabel?' · '+UIJa.ruby(unitLabel.title,unitLabel.reading):recLabel?' · '+UIJa.ruby(recLabel.label,recLabel.labelReading):'');
  document.getElementById('question-limit-note').innerHTML = a && !practice && !a.introCompleted && !Adventure.getFinaleStatus(p).active
    ? 'はじめの'+UIJa.ruby('旅','たび')+'は <b>3'+UIJa.ruby('問','もん')+'</b>。'+UIJa.ruby('次','つぎ')+'からは10'+UIJa.ruby('問','もん')+'です。'
    : UIJa.ruby('今回','こんかい')+'は <b>10'+UIJa.ruby('問','もん')+'</b>。'+UIJa.ruby('時間制限','じかんせいげん')+'はありません。';
  const panel = document.getElementById('grammar-guide');
  const units = StudyGuide.forLevel(setup.lv);
  panel.hidden = units.length === 0;
  panel.innerHTML = '';
  if(units.length){
    const heading = document.createElement('h2');
    heading.innerHTML = UIJa.ruby('文法','ぶんぽう')+'の'+UIJa.ruby('道筋','みちすじ'); panel.appendChild(heading);
    const hint = document.createElement('p'); hint.className='study-context';
    hint.innerHTML='おすすめの'+UIJa.ruby('順番','じゅんばん')+'です。どの'+UIJa.ruby('単元','たんげん')+'からでも'+UIJa.ruby('挑戦','ちょうせん')+'できます。'; panel.appendChild(hint);
    const all = document.createElement('button'); all.className='unit-choice'+(!setup.unitId&&!setup.recommendationId?' selected':'');
    all.innerHTML='この'+UIJa.ruby('段階','だんかい')+'を'+UIJa.ruby('混','ま')+'ぜて'+UIJa.ruby('練習','れんしゅう');
    all.addEventListener('click',()=>{ setup.unitId=null; setup.recommendationId=null; renderSetup(); }); panel.appendChild(all);
    const next = StudyGuide.recommended(p,WORDS);
    units.forEach((unit,i)=>{
      const progress = StudyGuide.progress(p,unit,WORDS);
      const b=document.createElement('button'); b.className='unit-choice'+(unit.id===setup.unitId?' selected':'');
      b.setAttribute('aria-pressed',String(unit.id===setup.unitId)); b.dataset.unit=unit.id;
      b.innerHTML='<span class="unit-number">'+(i+1)+'</span><span>'+UIJa.ruby(unit.title,unit.reading)+(next?.id===unit.id?' <small>おすすめ</small>':'')+'</span><span class="unit-progress">'+progress.attempted+'/'+progress.total+' '+UIJa.ruby('問','もん')+(progress.complete?' ✓':'')+'</span>';
      b.addEventListener('click',()=>selectUnit(unit)); panel.appendChild(b);
    });
    const foot=document.createElement('p'); foot.className='study-context';
    foot.innerHTML='✓ は、すべての'+UIJa.ruby('問題','もんだい')+'に'+UIJa.ruby('一度','いちど')+UIJa.ruby('答','こた')+'えた'+UIJa.ruby('印','しるし')+'です。'; panel.appendChild(foot);
  }
  UIJa.apply(document.getElementById('scr-setup'));
}
document.getElementById('btnrecommended').addEventListener('click',()=>{
  const unit = StudyGuide.recommended(prof(),WORDS);
  if(unit) selectUnit(unit);
  else { setTourMode('free'); setup.lv='ぶんぽう1'; setup.unitId=null; setup.recommendationId=null; renderSetup(); toast('一通り取り組みました。好きな単元や復習を選ぼう。'); }
  document.getElementById('grammar-guide').scrollIntoView({block:'start'});
});
function renderQuizContext(){
  if(!quiz) return;
  const q=quiz.qs[quiz.i];
  // Reserve the gain chip before answering, without exposing an unearned XP
  // amount to sighted learners or assistive technology.
  const gain = '<span class="xp-gain"'+(quiz.answered ? '' : ' hidden aria-hidden="true"')+'>+'+(quiz.answered ? quiz.results.at(-1).xp : 2)+' XP</span>';
  document.getElementById('quiz-xp').innerHTML = gain+'<span>'+UIJa.ruby('今回','こんかい')+' <b>'+quiz.xpEarned+' XP</b></span>';
  const unit=!quiz.review && StudyGuide.getUnit(quiz.settings.unitId);
  const recommendation=!quiz.review && WorldData.getRecommendation(quiz.settings.recommendationId);
  const subject = UIJa.level(q.w.numberKind ? (q.w.numberKind === 'numeral' ? 'numerals' : 'quantities') : q.w.verb ? 'verbs' : q.w.lv);
  document.getElementById('quiz-subject').innerHTML=(Adventure.getFinaleStatus(prof()).active ? '👑 '+UIJa.ruby('宝探し','たからさがし')+' · ' : '')+(quiz.review?UIJa.ruby('復習','ふくしゅう')+' · ':'')+subject+(unit?' · '+UIJa.ruby(unit.title,unit.reading):'')+(recommendation?' · '+UIJa.ruby(recommendation.label,recommendation.labelReading):'');
  if(quiz.challenge && q.w.lv === 'B1') document.getElementById('quiz-subject').innerHTML += ' <b class="tour-star">★ +'+tourBonus+' XP</b>';
  document.getElementById('quiz-effects').value=Adventure.status(prof()).ok ? (prof().adventure?.effectsMode || 'rich') : 'calm';
  const screen = document.getElementById('scr-quiz');
  screen.dataset.effects=richEffects() ? 'rich' : 'calm';
  screen.dataset.answered=String(quiz.answered);
  document.getElementById('quiz-effects').disabled=!Adventure.status(prof()).ok;
}
function renderJourneyScene(reaction,message,animate=true){
  if(!quiz) return;
  quiz.sceneMessage=message;
  const nextRoad = quiz.arrivals.length && !quiz.review ? Adventure.getGuidedRoad(prof()) : null;
  AdventureView.renderScene(document.getElementById('adventure-scene'),prof(),{
    reaction,message,animate,nextRoad,pocket:document.getElementById('quiz-route-chip'),
    finaleCompleted:quiz.finaleCompleted,memoryCompletedId:quiz.qs[quiz.i].memoryCompletedId,
    subject:'',questionIndex:quiz.i+1,questionCount:quiz.qs.length
  });
}
function renderResultGuide(){
  const panel=document.getElementById('result-guide'); panel.innerHTML='';
  if(quiz.fromReader) return;
  const counting = quiz.results.every(r=>r.w.numberKind);
  if(counting || quiz.results.every(r=>r.w.verb)){
    const labels = counting ? {numeral:UIJa.level('numerals'),direct:'もの・'+UIJa.ruby('人','ひと'),
      unit:UIJa.ruby('入れ物','いれもの')+'・'+UIJa.ruby('単位','たんい')} :
      Object.fromEntries(Object.keys(tenseReadings).map(tense=>[tense,tenseLabel(tense)]));
    const scores = Object.entries(labels).map(([key,label])=>{
      const attempts = quiz.results.filter(r=>(counting ? r.w.numberKind : r.w.tense) === key);
      if(!attempts.length) return '';
      return '<span>'+label+' <b>'+attempts.filter(r=>!r.retried).length+' / '+attempts.length+'</b></span>';
    });
    panel.innerHTML = '<section class="verb-recap"><h3>'+(counting ? UIJa.ruby('数え方','かぞえかた') : UIJa.ruby('時制','じせい'))+'ごとの'+
      UIJa.ruby('一発正解','いっぱつせいかい')+'</h3><div>'+scores.join('')+'</div></section>';
    return;
  }
  if(!quiz.results.some(r=>r.w.pos==='gram')) return;
  const currentUnit = StudyGuide.getUnit(quiz.settings.unitId);
  if(currentUnit && !quiz.review){
    const read = document.createElement('button');
    read.type = 'button'; read.className = 'btn ghost reader-return';
    read.innerHTML = UIJa.ruby(currentUnit.title,currentUnit.reading) + 'の' + UIJa.ruby('解説','かいせつ') + 'を' + UIJa.ruby('読む','よむ');
    read.addEventListener('click', () => openGrammarReader(currentUnit.id));
    panel.appendChild(read);
  }
  const next=StudyGuide.recommended(prof(),WORDS); if(!next) return;
  const b=document.createElement('button'); b.className='btn ghost';
  b.innerHTML=UIJa.ruby('文法','ぶんぽう')+'のおすすめ：'+UIJa.ruby(next.title,next.reading);
  b.addEventListener('click',()=>{ selectUnit(next); go('scr-setup'); }); panel.appendChild(b);
}

/* ================= スタート ================= */
(function init(){
  const vi = document.getElementById("verinfo");
  if(vi) vi.textContent = APP_VER;
  // ひらいたときは いつも「だれが あそぶ?」から
  renderProfiles(); go("scr-profile");
  showSaveState();
})();
