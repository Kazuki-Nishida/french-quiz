(function () {
  'use strict';

  const ASSETS = 'img/adventure/';
  const REGION_LABEL_POSITIONS = { paris: [75, 10], versailles: [65, 34], alsace: [80, 53], loire: [23, 62], provence: [70, 80] };
  // Two names, two real pins. Leave the bay itself clear and place the
  // island's longer label offshore, south-west of its landing.
  const NORMANDY_LABELS = {
    'mont-saint-michel': { name: 'モン・サン・ミシェル', at: [23, 42] },
    caen: { name: 'カーン', at: [34, 10] }
  };
  // Labels have room to breathe on phones; dots and journey paths keep their
  // geographic positions. Leader lines connect each label to its real place.
  const PARIS_LABEL_POSITIONS = {
    trocadero: [18, 35], seine: [47, 57], eiffel: [17, 73],
    'champ-de-mars': [40, 91], 'arc-de-triomphe': [30, 12],
    louvre: [74, 35], 'notre-dame': [79, 78]
  };
  const fallbackNodes = [
    { id: 'trocadero', name: 'トロカデロ広場', reading: 'トロカデロひろば', regionId: 'paris', x: 28, y: 21.64, lat: 48.86297, lon: 2.287, postcard: ASSETS + 'postcard-trocadero.webp' }
  ];
  const fallbackEdges = [];
  const readings = {
    '教材': 'きょうざい', '選': 'えら', '学習': 'がくしゅう', '正解': 'せいかい',
    '到着': 'とうちゃく', '出発': 'しゅっぱつ', '出発地': 'しゅっぱつち', '現在地': 'げんざいち', '広場': 'ひろば',
    '川沿い': 'かわぞい', '公園': 'こうえん', '訪問済み': 'ほうもんずみ', '移動中': 'いどうちゅう',
    '方向': 'ほうこう', '景色': 'けしき', '応援': 'おうえん', '多': 'おお', '少': 'すく',
    '旅': 'たび', '道': 'みち', '問': 'もん', '次': 'つぎ', '持': 'も', '越': 'こ',
    '分': 'ぶん', '進': 'すす', '戻': 'もど', '途中': 'とちゅう', '続': 'つづ', '今': 'いま',
    '今回': 'こんかい', '答': 'こた', '見': 'み', '半分': 'はんぶん', '疲': 'つか',
    '場所': 'ばしょ', '一歩': 'いっぽ', '旅先': 'たびさき', '記録': 'きろく', '確': 'たし',
    '自分': 'じぶん', '解説': 'かいせつ', '調子': 'ちょうし', '来': 'き', '大丈夫': 'だいじょうぶ', '考': 'かんが',
    '全国': 'ぜんこく', '周辺': 'しゅうへん', '地図': 'ちず', '図鑑': 'ずかん', '名所': 'めいしょ',
    '発見': 'はっけん', '出会': 'であ', '足跡': 'あしあと', '準備中': 'じゅんびちゅう', '制作中': 'せいさくちゅう',
    '下見': 'したみ', '消印': 'けしいん', '未訪問': 'みほうもん', '予告': 'よこく', '景色': 'けしき', '同行': 'どうこう', '案内': 'あんない',
    '空想': 'くうそう', '物語': 'ものがたり', '登録': 'とうろく', '紹介': 'しょうかい', '歴史': 'れきし',
    '修道院': 'しゅうどういん', '世界遺産': 'せかいいさん', '古城': 'こじょう', '建物': 'たてもの',
    '広': 'ひろ', '橋': 'はし', '付近': 'ふきん', '川': 'かわ', '庭園': 'ていえん', '庭': 'にわ',
    '公園': 'こうえん', '地方': 'ちほう', '地域': 'ちいき', '海': 'うみ', '城': 'しろ', '島': 'しま',
    '北西': 'ほくせい', '南東': 'なんとう', '反対側': 'はんたいがわ', '前': 'まえ', '訪': 'おとず',
    '使': 'つか', '言葉': 'ことば', '名前': 'なまえ', '港町': 'みなとまち', '記録係': 'きろくがかり',
    '各地': 'かくち', '集': 'あつ', '訪ね': 'たずね', '読': 'よ', '性・数': 'せい・すう',
    '星': 'ほし', '飾': 'かざ', '役': 'やく', '青': 'あお', '潮': 'しお', '仲間': 'なかま',
    '水面': 'すいめん', '変化': 'へんか', '羽ペン': 'はねペン', '帽子': 'ぼうし', '手帳': 'てちょう', '書': 'か',
    '以前': 'いぜん', '区分': 'くぶん', '不明': 'ふめい', '地点': 'ちてん', '新': 'あたら',
    '自然': 'しぜん', '乗り物': 'のりもの', '数': 'かず', '街': 'まち', '形容詞': 'けいようし',
    '性': 'せい', '食べ物': 'たべもの', '遊': 'あそ', '天気': 'てんき', '過去': 'かこ', '話': 'はな',
    '岩山': 'いわやま', '頂上': 'ちょうじょう', '村': 'むら', '中央': 'ちゅうおう', '芝生': 'しばふ',
    '時代': 'じだい', '中心': 'ちゅうしん', '階段': 'かいだん', '重': 'かさ', '近': 'ちか', '眺': 'なが',
    'エッフェル塔': 'エッフェルとう', 'セーヌ川': 'セーヌがわ', 'イエナ橋': 'イエナばし',
    '立': 'た', '流': 'なが', '歩': 'ある', '増': 'ふ', '開': 'ひら', '好': 'す', '行き先': 'いきさき',
    '文法': 'ぶんぽう', '単語': 'たんご', '会話': 'かいわ', '初級': 'しょきゅう',
    '中級': 'ちゅうきゅう', '上級': 'じょうきゅう', '復習': 'ふくしゅう',
    '宮殿': 'きゅうでん', '西': 'にし', '市内': 'しない', '旧港': 'きゅうこう', '地中海': 'ちちゅうかい',
    '船': 'ふね', '並': 'なら', '水辺': 'みずべ', '入口': 'いりぐち', '砦': 'とりで', '見守': 'みまも',
    '鏡': 'かがみ', '回廊': 'かいろう', '窓': 'まど', '向': 'む', '帆': 'ほ', '港': 'みなと',
    '旅仲間': 'たびなかま', '風': 'かぜ', '小': 'ちい', '光': 'ひかり', '形': 'かたち', '観察': 'かんさつ',
    '最後': 'さいご', '宝探し': 'たからさがし', '宝箱': 'たからばこ', '王冠': 'おうかん', '達成': 'たっせい',
    '自転車': 'じてんしゃ', '車': 'くるま', '気球': 'ききゅう', '徒歩': 'とほ', '乗': 'の',
    '手に入': 'てにい', '準備': 'じゅんび', '全部': 'ぜんぶ', '必要': 'ひつよう', '中断': 'ちゅうだん',
    '再開': 'さいかい', '始': 'はじ', '開け': 'あけ', '空': 'そら', '集め': 'あつめ', '選択中': 'せんたくちゅう',
    '積み上げ': 'つみあげ', '残': 'のこ', '楽': 'たの', '一緒': 'いっしょ',
    '確認中': 'かくにんちゅう', '自由': 'じゆう', '同じ': 'おなじ', '別': 'べつ', '紹介': 'しょうかい',
    '宝物': 'たからもの', '条件': 'じょうけん', '行き': 'いき', '服': 'ふく',
    '星空': 'ほしぞら', '森': 'もり', '帽': 'ぼう',
    '凱旋門': 'がいせんもん', '美術館': 'びじゅつかん', '大聖堂': 'だいせいどう',
    '点': 'てん', '位置': 'いち', '線': 'せん', '中庭': 'なかにわ',
    '門': 'もん', '年': 'ねん', '完成': 'かんせい', '伝': 'つた',
    '浮': 'う', 'シテ島': 'シテとう', '塔': 'とう', '丸': 'まる', '目印': 'めじるし', '大き': 'おおき',
    '思い出': 'おもいで', '朝': 'あさ', '夕暮れ': 'ゆうぐれ', '夜': 'よる', '枚': 'まい',
    '再訪': 'さいほう', '回': 'かい', '後': 'あと', '保管': 'ほかん', '選び直': 'えらびなお',
    '時間': 'じかん', '色': 'いろ', '眺め': 'ながめ', '好き': 'すき',
    'カーン城': 'カーンじょう', '大学病院': 'だいがくびょういん', '病院': 'びょういん', '高層棟': 'こうそうとう',
    '白い': 'しろい', '町の北': 'まちのきた', '城壁': 'じょうへき', '城門': 'じょうもん', '北東': 'ほくとう',
    'ノルマンディー公': 'ノルマンディーこう', '築': 'きず', '見下': 'みお', '地区': 'ちく',
    '柱': 'はしら', '梁': 'はり', '壁': 'かべ', '町': 'まち', '絵': 'え',
    '旅支度': 'たびじたく', '背中': 'せなか', '走': 'はし',
    '使用中': 'しようちゅう', '見本': 'みほん', '特等席': 'とくとうせき', '折': 'お', '屋根': 'やね',
    '毛布': 'もうふ', '方位磁石': 'ほういじしゃく', '金色': 'きんいろ', '両側': 'りょうがわ', '砂': 'すな',
    '夕焼け色': 'ゆうやけいろ', '布': 'ぬの', '候補': 'こうほ', '到着地': 'とうちゃくち'
  };
  const readingPattern = new RegExp(Object.keys(readings).sort((a, b) => b.length - a.length).join('|'), 'g');
  const sceneMemory = new WeakMap();
  const mapMemory = new WeakMap();
  const journalMemory = new WeakMap();
  function escape(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function ruby(text, reading) {
    return window.UIJa && typeof window.UIJa.ruby === 'function' ? window.UIJa.ruby(text, reading) : escape(text);
  }
  function ja(text) {
    return escape(text).replace(readingPattern, word => ruby(word, readings[word]));
  }
  function count(value) { return Math.max(0, Number.isFinite(Number(value)) ? Number(value) : 0); }
  function catalog() { return window.WorldData || {}; }
  function nodes() { return catalog().nodes || window.Adventure && window.Adventure.nodes || fallbackNodes; }
  function edges() { return window.Adventure && window.Adventure.edges || fallbackEdges; }
  function regions() { return catalog().regions || []; }
  function characters() { return catalog().characters || []; }
  function node(id) { return nodes().find(item => item.id === id) || (catalog().finale && catalog().finale.id === id ? catalog().finale : null) || nodes()[0] || fallbackNodes[0]; }
  function nodeName(id) { return node(id).name; }
  function nodeLabel(item) { return item.reading ? ruby(item.name, item.reading) : ja(item.name); }
  function region(id) { return regions().find(item => item.id === id) || { id: 'paris', name: 'パリ', status: 'ready' }; }
  function stateOf(profile) { return profile && profile.adventure || null; }
  function health(profile) { return window.Adventure && typeof window.Adventure.status === 'function' ? window.Adventure.status(profile) : { ok: !!stateOf(profile), reason: null }; }
  function modeOf(state) { return state && state.effectsMode === 'calm' ? 'calm' : 'rich'; }
  function visited(state, id) { return !!(state && state.visited && state.visited[id]); }
  function art(place) {
    const picture = place.postcard || place.illustration || ASSETS + place.id + '.svg';
    return picture + '?v=73';
  }
  function safePlace(state) { return node(state && state.activeLeg ? state.activeLeg.to : state && state.currentNodeId); }
  function vehicleList(profile) { return window.Adventure && typeof window.Adventure.getVehicles === 'function' ? window.Adventure.getVehicles(profile) : []; }
  function vehicleArt(vehicle, mounted = false) { return mounted ? vehicle.mountedAsset + '?v=73' : vehicle.asset + '?v=69'; }
  function mountedDescription(vehicle) { return vehicle.id === 'bicycle' ? '自転車の前カゴに入ったルモ' : vehicle.name + 'に乗ったルモ'; }
  function selectedVehicle(profile) { return vehicleList(profile).find(vehicle => vehicle.selected && vehicle.unlocked) || null; }
  function finaleStatus(profile) {
    return window.Adventure && typeof window.Adventure.getFinaleStatus === 'function' ? window.Adventure.getFinaleStatus(profile) : { unlocked: false, active: false, completed: false, progress: 0, requiredCorrect: 10, missingCharacters: [], missingVehicles: [] };
  }
  function memoryStatus(profile) {
    return health(profile).ok && window.Adventure && typeof window.Adventure.getMemoryStatus === 'function'
      ? window.Adventure.getMemoryStatus(profile)
      : { unlocked: false, activeId: null, displayId: null, collectedCount: 0, total: (catalog().memories || []).length, cards: [] };
  }
  function activeMemory(profile) {
    const status = memoryStatus(profile);
    return status.cards.find(card => status.unlocked && card.id === status.activeId) || null;
  }
  function memoryTheme(id) { return (catalog().memoryThemes || []).find(theme => theme.id === id) || null; }
  function memoryClass(card) { return card && memoryTheme(card.themeId) ? ' av-theme-' + escape(card.themeId) : ''; }
  function memorySky(card) { return card ? '<span class="av-memory-sky" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>' : ''; }
  function memoryLabel(card) { return ruby(card.name, card.reading); }
  function memoryProgress(card) { return progressBar({ activeLeg: { progressUnits: card.progress, requiredUnits: card.requiredCorrect } }); }
  function memoryPicture(card, extraClass) {
    const place = node(card.placeId), theme = memoryTheme(card.themeId);
    const person = (card.available || card.collected) && characters().find(character => character.placeId === place.id);
    const friendImage = person ? person.asset + '?v=66' : companionImage('arrival');
    const friend = '<img class="av-memory-friend" src="' + escape(friendImage) + '" width="' + (person ? 230 : 128) + '" height="' + (person ? 270 : 172) + '" alt="" aria-hidden="true">';
    return '<div class="av-memory-picture' + memoryClass(card) + ' ' + (extraClass || '') + '"><img loading="lazy" decoding="async" class="av-memory-art" src="' + escape(art(place)) + '" width="960" height="300" alt="' + escape(place.name + ' · ' + (theme ? theme.name : '思い出')) + '">' + memorySky(card) + friend + '<span class="av-memory-time">' + (theme ? ruby(theme.name, theme.reading) : ja('思い出')) + '</span></div>';
  }
  function memoryActions(container, handlers) {
    connect(container, '[data-memory-start]', data => { if (handlers.onMemory) handlers.onMemory(data.memoryStart); });
    connect(container, '[data-memory-study]', () => { if (handlers.onStudy) handlers.onStudy(); });
    connect(container, '[data-memory-pause]', () => { if (handlers.onPauseMemory) handlers.onPauseMemory(); });
    connect(container, '[data-memory-display]', data => { if (handlers.onDisplayMemory) handlers.onDisplayMemory(data.memoryDisplay); });
  }
  function companionImage(reaction) {
    const variant = ['idle', 'correct', 'wrong', 'arrival'].includes(reaction) ? reaction : 'idle';
    return ASSETS + 'lumo/' + variant + '.png';
  }
  function companion(reaction, extraClass) {
    return '<img class="av-companion ' + (extraClass || '') + '" src="' + companionImage(reaction) + '" alt="" width="128" height="172" draggable="false">';
  }
  function partyOf(profile) { return window.TravelParty?.status(profile); }
  function walkingLumo(profile, reaction, extraClass) {
    const outfit = partyOf(profile)?.outfit;
    if (!outfit || outfit.id === 'classic' || reaction === 'wrong') return companion(reaction, extraClass);
    return '<img class="av-companion ' + (extraClass || '') + '" src="' + escape(outfit.asset) + '" data-outfit="' + escape(outfit.id) + '" alt="" width="128" height="172" draggable="false">';
  }
  function friendSprite(friend) {
    return friend ? '<img class="party-friend" src="' + escape(friend.asset) + '" alt="' + escape(friend.name) + '" draggable="false">' : '';
  }
  function progressLabel(party) {
    const next = party.next;
    if (!next) return ruby('衣装が全部そろったよ！', 'いしょうがぜんぶそろったよ！');
    return ja('あと' + (next.required - party.units) + '問正解で') + ruby(next.name, next.reading);
  }
  function partyEntry(party, handlers) {
    if (!party || !handlers.onParty) return '';
    const last = party.outfits[party.level - 1].required;
    const percent = party.next ? (party.units - last) * 100 / (party.next.required - last) : 100;
    return '<button type="button" class="party-entry" data-party-open data-av-focus="party" aria-haspopup="dialog">' +
      '<img src="' + escape(party.outfit.asset) + '" alt=""><span class="party-growth"><b>ルモ <em>Lv.' + party.level + '</em>' +
      (party.friend ? ' ＋ ' + escape(party.friend.name) : '') + '</b><span class="party-meter"><i style="width:' + percent + '%"></i></span>' +
      '<small>' + progressLabel(party) + '</small></span><strong>' + ruby('着替え・仲間', 'きがえ・なかま') + ' ›</strong></button>' +
      '<dialog class="party-dialog" aria-label="ルモの着替えと旅の仲間"></dialog>';
  }
  function partyMenu(party, place, mounted) {
    const { level, outfit, friend, outfitId, friendId } = party;
    function choice(kind, id, label, item, hint) {
      const current = (kind === 'outfit' ? outfitId : friendId) === id;
      const locked = item && !item.unlocked;
      return '<button type="button" class="' + (item ? 'party-tile' : 'party-option') + '" data-party-choice="' + kind +
        '" data-pick="' + escape(id) + '" data-av-focus="party-' + kind + '-' + escape(id) + '" aria-pressed="' + current + '"' +
        (locked ? ' disabled' : '') + '>' + (item ? '<img src="' + escape(item.asset) + '" alt="">' : '') + label +
        (hint ? '<small>' + hint + '</small>' : '') + '</button>';
    }
    const shortNames = { classic: 'いつもの', beret: '旅の', lantern: '森の', starlight: '星空の' };
    const outfits = party.outfits.map(item => {
      const prefix = shortNames[item.id];
      const label = '<span class="party-title">' + ja(prefix) + '</span>' + ja(item.name.slice(prefix.length));
      return choice('outfit', item.id, label, item,
        item.unlocked ? '' : ja('あと' + (item.required - party.units) + '問正解'));
    }).join('');
    const friends = party.friends.map(item => choice('friend', item.id, item.unlocked ? escape(item.name) : '？？？', item,
      item.unlocked ? '' : nodeLabel(node(item.placeId)))).join('');
    return '<div class="party-head"><strong>ルモ <em>Lv.' + level + '</em></strong>' +
      '<span class="party-pin" aria-hidden="true"><img src="' + escape(outfit.asset) + '" alt="">' +
      (friend ? '<img src="' + escape(friend.asset) + '" alt="">' : '') + '</span>' +
      '<button type="button" autofocus data-party-close>とじる ×</button></div><div class="party-content"><div class="party-stage">' +
      '<img class="party-backdrop" src="' + escape(art(place)) + '" alt=""><img class="party-hero" src="' + escape(outfit.asset) + '" alt="ルモ">' +
      friendSprite(friend) + '</div><div class="party-caption" role="status">' + ruby(outfit.name, outfit.reading) +
      (friend ? ' · ' + escape(friend.name) + 'といっしょ' : ' · ' + ja('ひとり旅')) + '</div>' +
      '<div class="party-row"><h3>' + ruby('ルモの着替え', 'ルモのきがえ') + '</h3>' + choice('outfit', 'auto', ja('新しい服をおまかせ')) + '</div>' +
      '<div class="party-grid">' + outfits + '</div><p>' + ja('旅で' + party.units + '問正解') + ' · ' + progressLabel(party) + '</p>' +
      (mounted ? '<p>' + ruby('乗り物を降りると、選んだ服になるよ。','のりものをおりると、えらんだふくになるよ。') + '</p>' : '') +
      '<div class="party-row"><h3>' + ja('旅の仲間') + '</h3>' + choice('friend', 'auto', ja('新しい仲間と')) +
      choice('friend', 'solo', ja('ひとり旅')) + '</div><div class="party-grid">' + friends + '</div>' +
      '<p>' + ruby('ホームの景色で、仲間をタップして話そう！','ホームのけしきで、なかまをタップしてはなそう！') + '</p></div>';
  }
  function bindParty(container, profile, handlers, place, refresh) {
    const dialog = container.querySelector('.party-dialog');
    if (!dialog) return;
    let dirty = false;
    function showChoices() {
      const party = partyOf(profile);
      paint(dialog, partyMenu(party, place, selectedVehicle(profile)));
      connect(dialog, '[data-party-close]', () => dialog.close());
      connect(dialog, '[data-party-choice]', data => {
        const key = data.partyChoice === 'outfit' ? 'outfitId' : 'friendId';
        if (party[key] === data.pick) return;
        if (!handlers.onParty({ outfitId: party.outfitId, friendId: party.friendId, [key]: data.pick })) {
          dialog.querySelector('.party-caption').innerHTML = ruby('保存できませんでした。', 'ほぞんできませんでした。');
          return;
        }
        dirty = true;
        const scroll = dialog.scrollTop;
        showChoices();
        dialog.scrollTop = scroll;
        const animated = modeOf(stateOf(profile)) === 'rich' && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        moveLumo(dialog.querySelector(key === 'friendId' ? '.party-friend' : '.party-hero') || dialog.querySelector('.party-hero'), 'hop', animated);
      });
    }
    connect(container, '[data-party-open]', () => {
      showChoices();
      dialog.showModal();
      dialog.scrollTop = 0;
    });
    dialog.addEventListener('close', () => {
      if (dirty && container.contains(dialog)) refresh();
    });
  }
  const lumoSteps = {
    wave: ['rotate(-5deg)', 'rotate(6deg)', 'rotate(-3deg)'],
    look: ['translateY(1px)', 'translateY(-3px) rotate(-5deg)'],
    hop: ['translateY(1px) scale(1.03,.96)', 'translateY(-8px) rotate(4deg)', 'translateY(1px)']
  };
  function reactLumo(image, pose, gesture, animated) {
    if (!image) return;
    if (!image.dataset?.outfit) image.src = ASSETS + 'lumo/' + pose + '.png';
    moveLumo(image, gesture, animated);
  }
  function moveLumo(image, gesture, animated) {
    const previous = image.getAnimations?.().find(animation => animation.id === 'lumo-gesture');
    previous?.cancel();
    if (!animated || !image.animate) return;
    const steps = ['none', ...lumoSteps[gesture], 'none'].map(transform => ({transform}));
    image.animate(steps, {id: 'lumo-gesture', duration: 440, easing: 'ease-out'});
  }
  function ride(profile, reaction, extraClass) {
    const vehicle = selectedVehicle(profile);
    if (!vehicle) return walkingLumo(profile, reaction, extraClass);
    return '<span class="av-mounted av-vehicle-' + escape(vehicle.id) + ' ' + (extraClass || '') + '" role="img" aria-label="' + escape(mountedDescription(vehicle)) + '"><img class="av-vehicle-art" src="' + escape(vehicleArt(vehicle, true)) + '" alt="" width="320" height="220" draggable="false"></span>';
  }
  function remainingText(state) {
    if (state && state.activeLeg) return 'あと' + Math.max(0, count(state.activeLeg.requiredUnits) - count(state.activeLeg.progressUnits)) + '問正解で到着';
    return '次に進む方向を選ぼう';
  }
  function progressBar(state) {
    if (!state || !state.activeLeg) return '';
    const leg = state.activeLeg, done = count(leg.progressUnits), total = Math.max(1, count(leg.requiredUnits));
    return '<div class="av-progress-line"><div class="av-progress-track" role="progressbar" aria-label="旅の進み" aria-valuemin="0" aria-valuemax="' + total + '" aria-valuenow="' + Math.min(done, total) + '"><span style="width:' + Math.min(100, done / total * 100).toFixed(3) + '%"></span></div><span>' + done + ' / ' + total + '</span></div>';
  }
  function journeyRemaining(profile) {
    const memory = activeMemory(profile), finale = finaleStatus(profile);
    if (memory) return 'あと' + Math.max(0, memory.requiredCorrect - memory.progress) + '問正解で思い出に';
    return finale.active ? 'あと' + Math.max(0, finale.requiredCorrect - finale.progress) + '問正解で宝箱へ' : remainingText(stateOf(profile));
  }
  function journeyProgress(profile) {
    const memory = activeMemory(profile), finale = finaleStatus(profile);
    if (memory) return memoryProgress(memory);
    return progressBar(finale.active ? { activeLeg: { progressUnits: finale.progress, requiredUnits: finale.requiredCorrect } } : stateOf(profile));
  }
  function pendingText(state) { return state && count(state.pendingUnits) ? '<p class="av-pending">' + ja('自由な旅へ ' + count(state.pendingUnits) + ' 正解分を持ち越し') + '</p>' : ''; }
  function departureBoard(state) {
    const available = edges().filter(edge => edge.from === state.currentNodeId && !visited(state, edge.to))
      .sort((a, b) => a.cost - b.cost);
    if (!available.length) return '';
    const first = available[0];
    const second = available.find(edge => node(edge.to).regionId !== node(first.to).regionId) || available[1];
    const choices = [first, second].filter(Boolean).map(edge => {
      const place = node(edge.to), remaining = Math.max(0, edge.cost - count(state.pendingUnits));
      const distance = remaining ? 'あと' + remaining + '問正解' : 'すぐ到着';
      return '<button type="button" class="av-departure-choice" data-depart="' + escape(edge.id) + '">' +
        '<img src="' + escape(art(place)) + '" alt="" width="160" height="72">' +
        '<span class="av-departure-name">' + nodeLabel(place) + 'へ</span><small>' + ja(distance) + ' <span aria-hidden="true">→</span></small></button>';
    }).join('');
    return '<section class="av-departures"><h3>' + ja('ここから出発') + '</h3><div>' + choices + '</div></section>';
  }
  // Show consecutive, one-answer spaces even on the longest cross-country
  // roads. The numbered window slides; it never rescales a space to five answers.
  function stepBoard(leg, before) {
    const total = leg.requiredUnits, done = leg.progressUnits;
    const span = Math.min(6, total);
    const start = Math.max(0, Math.min(done - 3, total - span));
    const position = value => (Math.max(0, value - start) / span * 100) + '%';
    const style = '--stone-now:' + position(done) + ';--stone-before:' + position(before);
    const label = nodeName(leg.from) + 'から' + nodeName(leg.to) + 'への道のり';
    let stones = '';
    for (let step = start; step <= start + span; step++) {
      const state = step < done ? 'is-past' : step === done ? 'is-here' : 'is-ahead';
      stones += '<i class="av-step-stone ' + state + '" data-step="' + step + '" style="left:' + position(step) + '" aria-hidden="true">' + step + '</i>';
    }
    return '<div class="av-step-board' + (before < done ? ' is-advancing' : '') + (done === total ? ' is-arrived' : '') +
      '" style="' + style + '" role="progressbar" aria-label="' + escape(label) + '" aria-valuemin="0" aria-valuemax="' + total +
      '" aria-valuenow="' + done + '" aria-valuetext="' + done + ' / ' + total + ' マス"><div class="av-step-road">' + stones +
      '<i class="av-step-lumo" aria-hidden="true"></i></div></div>';
  }
  function routeStrip(leg, priorUnits = leg.progressUnits, canDepart = false) {
    const distance = leg.requiredUnits - leg.progressUnits;
    const fullRoad = '<div class="av-whole-road" aria-hidden="true" style="--av-now:' +
      (leg.progressUnits / leg.requiredUnits * 100) + '%"><i></i></div>';
    const stops = '<span><small>' + ja('出発地') + '</small>' + nodeLabel(node(leg.from)) +
      '</span><span><small>' + ja('行き先') + '</small>' + nodeLabel(node(leg.to)) + '</span>';
    const labels = canDepart
      ? '<button type="button" class="av-board-start" data-guided-depart>' + stops +
        '<b>' + ja('あと') + distance + 'マス →</b></button>' : stops;
    return '<div class="av-itinerary' + (priorUnits < leg.progressUnits ? ' is-advancing' : '') + '">' +
      '<div class="av-itinerary-stops">' + labels + '</div>' + fullRoad + stepBoard(leg, priorUnits) +
      '<div class="av-step-caption"><span>' + ja('1問正解で1マス') + '</span><b>' + leg.progressUnits + ' / ' + leg.requiredUnits + ' マス</b></div></div>';
  }
  function pocketRoute(chip, profile, leg, before, memory, inStory, nextRoad) {
    if (!chip) return;
    const state = stateOf(profile);
    chip.hidden = state?.schemaVersion !== 2 || !health(profile).ok;
    if (chip.hidden) return;
    const place = inStory ? catalog().finale : node(memory?.placeId || leg?.to || nextRoad?.to || state.currentNodeId);
    // Keep the full landmark name in the scene and the accessible route label.
    // The small header uses the city or the familiar part of the name.
    const shortName = {
      'champ-de-mars': 'シャン・ド・マルス', marseille: 'マルセイユ', versailles: 'ヴェルサイユ',
      louvre: 'ルーヴル', 'notre-dame': 'ノートルダム', caen: 'カーン', strasbourg: 'ストラスブール'
    }[place.id];
    const text = shortName || place.name.split('（')[0];
    const name = shortName ? escape(text) : ruby(text, place.reading?.split('（')[0]);
    const title = '<strong title="' + escape(place.name) + '"' + (text.length > 7 ? ' class="av-pocket-long"' : '') + '>' + name;
    if (leg) {
      const direction = leg.progressUnits === leg.requiredUnits ? ja('に到着') : 'へ';
      chip.innerHTML = title + '<span class="av-pocket-direction">' + direction + '</span></strong>' +
        '<div class="av-pocket-path">' + stepBoard(leg, before) + '<span aria-hidden="true">' +
        leg.progressUnits + '/' + leg.requiredUnits + '<span class="av-pocket-unit">マス</span></span></div>';
      return;
    }
    if (nextRoad) {
      chip.innerHTML = title + '<span class="av-pocket-direction">へ</span></strong><small class="av-pocket-saved">' + ja('次の行き先') + '</small>';
      return;
    }
    const complete = nodes().every(stop => visited(state, stop.id));
    const detail = inStory ? ja('宝探し') : memory ? ja('思い出めぐり') : complete ? ja('すべての名所を訪問') :
      ja('次の道へ') + ' ' + count(state.pendingUnits) + 'マス';
    chip.innerHTML = title + '</strong><small class="av-pocket-saved">' + detail + '</small>';
  }
  function placeSeal(place) {
    return '<span class="av-place-seal" aria-hidden="true"><b lang="fr">' + (place.id === 'trocadero' ? 'DÉPART' : 'ARRIVÉE') + '</b>' + glyph(place.id) + '</span>';
  }
  function goalSummary(profile) {
    const definition = catalog().finale;
    if (!definition || !health(profile).ok) return '';
    const status = finaleStatus(profile), totalCharacters = (definition.requiredCharacterIds || []).length, totalVehicles = (definition.requiredVehicleIds || []).length;
    if (status.completed) {
      const memories = memoryStatus(profile), active = activeMemory(profile);
      const all = memories.total > 0 && memories.collectedCount === memories.total;
      return '<div class="av-goal-compact av-memory-invitation"><div><span class="av-eyebrow">' + ja('仲間との思い出めぐり') + '</span><strong>' + (active ? memoryLabel(active) : ja(all ? memories.total + '枚そろった！' : '朝も、夕暮れも、星の夜も。')) + '</strong><p><span class="av-goal-detail">' + ja(active ? journeyRemaining(profile) : all ? 'また好きな景色へ。再訪 ' + Math.max(0, count(memories.completedTrips) - memories.collectedCount) + ' 回' : '集めた思い出 ' + memories.collectedCount + ' / ' + memories.total + ' 枚') + '</span></p></div><button type="button" class="av-inline-button" data-home-memories data-av-focus="memories-link">' + ja(active ? '思い出の続きを見る' : '思い出を選ぶ') + ' →</button></div>';
    }
    const foundCharacters = Math.max(0, totalCharacters - (status.missingCharacters || []).length), foundVehicles = Math.max(0, totalVehicles - (status.missingVehicles || []).length);
    const title = status.completed ? 'ことばの王冠を発見！' : status.active ? '宝箱まであと' + Math.max(0, status.requiredCorrect - status.progress) + '問正解' : status.unlocked ? '城への準備がそろった！' : '城への準備';
    const action = status.completed ? '宝物を見る' : status.active ? '宝探しの続きを見る' : status.unlocked ? '宝探しの紹介を見る' : '宝探しの条件を見る';
    return '<div class="av-goal-compact"><div><span class="av-eyebrow">' + ja('最後の宝探し') + '</span><strong>' + ja(title) + '</strong><p><span>' + ja('宝探しの') + 'キャラ ' + foundCharacters + ' / ' + totalCharacters + '</span><span>' + ja('乗り物') + ' ' + foundVehicles + ' / ' + totalVehicles + '</span></p></div><button type="button" class="av-inline-button" data-finale-details data-av-focus="finale-details-link">' + ja(action) + ' →</button></div>';
  }
  function focusFinaleDetails(container) {
    const card = container && container.querySelector('#av-finale-details');
    if (!card) return;
    card.focus({ preventScroll: true });
    card.scrollIntoView({ behavior: 'auto', block: 'start' });
  }
  function scenicDetour(place) {
    const scenes = window.TravelDiscoveries?.get(place.id);
    if (!scenes?.length) return '';
    const choices = scenes.map((scene, index) =>
      '<button type="button" class="av-detour-choice" data-detour-action="' + index + '" aria-pressed="false">' +
      '<span aria-hidden="true">' + escape(scene.icon) + '</span><span>' + ruby(scene.action, scene.actionReading) + '</span></button>'
    ).join('');
    return '<details class="av-detour" data-detour-place="' + escape(place.id) + '">' +
      '<summary><svg class="av-detour-compass" viewBox="0 0 32 32" fill="none" aria-hidden="true"><circle cx="16" cy="16" r="13" stroke="currentColor"/><path d="m22 8-3 12-9 5 3-12z" fill="#fff5da" stroke="currentColor"/><path d="m22 8-9 5 6 7z" fill="#b45035"/></svg>' +
      '<span>' + ruby('ちょっと寄り道', 'ちょっとよりみち') + '</span><span class="av-detour-chevron" aria-hidden="true">⌄</span></summary>' +
      '<div class="av-detour-inside"><div class="av-detour-choices">' + choices + '</div>' +
      '<div data-detour-reveal role="status" aria-atomic="true"></div><div class="av-detour-links" data-detour-links></div></div></details>';
  }

  function bindDetour(container, place, handlers) {
    const panel = container.querySelector('[data-detour-place]');
    if (!panel) return;
    const scenes = window.TravelDiscoveries.get(place.id);
    const reveal = panel.querySelector('[data-detour-reveal]'), links = panel.querySelector('[data-detour-links]');
    const choices = panel.querySelectorAll('[data-detour-action]');
    const postcard = handlers.onPostcard && nodes().some(item => item.id === place.id);
    choices.forEach((button, index) => button.addEventListener('click', () => {
      const scene = scenes[index];
      choices.forEach(choice => choice.setAttribute('aria-pressed', String(choice === button)));
      reveal.innerHTML = '<div class="av-detour-note av-detour-note-' + index + '">' +
        '<span class="av-detour-print" aria-hidden="true">' + escape(scene.icon) + '</span>' +
        '<div><p>' + ruby(scene.story, scene.storyReading) + '</p><strong lang="fr">' + escape(scene.fr) + '</strong> ' +
        '<small>' + ruby(scene.meaning, scene.meaningReading) + '</small></div></div>';
      links.innerHTML = (handlers.onSpeak ? '<button type="button" data-detour-speak><span aria-hidden="true">♪</span> ' + ruby('発音を聞く', 'はつおんをきく') + '</button>' : '') +
        (postcard ? '<button type="button" data-detour-postcard>' + ruby('この景色で絵はがきを作る', 'このけしきでえはがきをつくる') + ' →</button>' : '');
      connect(links, '[data-detour-speak]', () => handlers.onSpeak(scene.fr));
      connect(links, '[data-detour-postcard]', () => handlers.onPostcard(place.id));
    }));
  }

  function renderHomePreview(container, profile, handlers) {
    if (!container) return;
    handlers = handlers || {};
    if (!health(profile).ok) {
      paint(handlers.extras, '');
      paint(container, '<div class="av-home-safe"><p>' + ja('旅の記録を確認中です。教材は自由に選べます。') + '</p></div>');
      return;
    }
    const state = stateOf(profile), finale = finaleStatus(profile), active = activeMemory(profile), memories = memoryStatus(profile);
    const place = active ? node(active.placeId) : finale.active && catalog().finale ? catalog().finale : safePlace(state);
    const vehicles = vehicleList(profile), next = vehicles.find(vehicle => !vehicle.unlocked), transport = selectedVehicle(profile);
    const placeCaption = active ? '思い出めぐり · ' : finale.active ? '空想の物語 · ' : state && state.activeLeg ? 'この先の景色 · ' : '現在地 · ';
    const nextText = next ? '次は' + next.name + ' · あと' + count(next.remainingUnits) + '問正解' : '乗り物が全部そろった！';
    const nextVehicle = '<div class="av-home-vehicle">' + (next ? '<img src="' + escape(vehicleArt(next)) + '" width="320" height="220" alt="">' : '') + '<div><span class="av-eyebrow">' + ja('旅の乗り物') + '</span><p>' + ja(nextText) + '</p></div><button type="button" class="av-inline-button" data-home-vehicles>' + ja(next ? '乗り物を見る' : '乗りかえる') + ' →</button></div>';
    const displayed = memories.cards.find(card => card.id === memories.displayId && card.collected);
    const displayedCard = displayed ? '<div class="av-home-memory">' + memoryPicture(displayed) + '<div><span class="av-eyebrow">' + ja('ホームに飾った思い出') + '</span><strong>' + memoryLabel(displayed) + '</strong><button type="button" class="av-inline-button" data-journal="memories">' + ja('飾る思い出を選ぶ') + ' →</button></div></div>' : '';
    let itinerary = '';
    if (state && !finale.active && !active) {
      if (state.activeLeg) itinerary = routeStrip(state.activeLeg, state.activeLeg.progressUnits, !!handlers.onStudy);
      else if (handlers.guidedRoad && handlers.onStudy) {
        const road = handlers.guidedRoad;
        itinerary = routeStrip({ from:road.from, to:road.to, requiredUnits:road.cost, progressUnits:0 }, 0, true);
      }
      else if (handlers.onChoose) itinerary = departureBoard(state);
    }
    const lines = catalog().sceneryLines?.[place.id] || [];
    const actor = lines.length ? '<button type="button" class="av-home-hello" aria-label="ルモと話す" data-av-focus="lumo-hello" data-lumo-hello>' + ride(profile, 'idle') + '<span class="av-hello-label">' + ja('ルモと話す') + '</span></button>' : ride(profile, 'idle');
    const party = partyOf(profile), friend = party?.friend;
    const visitor = friend && lines.length ? '<button type="button" class="party-hello" aria-label="' + escape(friend.name) + 'と話す" data-friend-hello>' +
      '<span>' + escape(friend.name) + '</span>' + friendSprite(friend) + '</button>' : '';
    const savedIndex = profile.lumoTalk?.[place.id];
    let lineIndex = Number.isInteger(savedIndex) && savedIndex >= 0 && savedIndex < lines.length ? savedIndex : -1;
    let line = lines[lineIndex] || ['Bonjour !', 'こんにちは！'];
    const quoteText = () => '<strong lang="fr">' + escape(line[0]) + '</strong><small>' + ruby(line[1], line[2]) + '</small>';
    const saying = lines.length ? '<div class="av-home-quote"><span class="av-quote-mark" aria-hidden="true">«</span><div class="av-quote-text" role="status" aria-atomic="true">' + quoteText() + '</div>' + (handlers.onSpeak ? '<button type="button" class="av-quote-play" data-lumo-speak aria-label="ルモのひとことをフランス語で聞く"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/></svg></button>' : '') + '</div>' : '';
    const extras = handlers.extras || container;
    const more = scenicDetour(place) + (finale.completed ? goalSummary(profile) + displayedCard + nextVehicle : nextVehicle + goalSummary(profile));
    const preview = '<div class="av-home-preview av-mode-' + modeOf(state) + '">';
    const scene = '<div class="av-home-landscape' + memoryClass(active) + '"><img class="av-scene-art" src="' + escape(art(place)) +
      '" alt="' + escape(place.name + 'のイラスト') + '" width="960" height="300">' + memorySky(active) +
      '<span class="av-home-location">' + ja(placeCaption) + nodeLabel(place) + '</span>' + actor + visitor +
      '<span class="av-home-transport">' + (transport ? ruby(transport.name, transport.reading) : ja('徒歩の旅')) + '</span></div>';
    paint(container, preview + scene + itinerary + saying + partyEntry(party, handlers) + (handlers.extras ? '' : more) + '</div>');
    bindParty(container, profile, handlers, place, () => renderHomePreview(container, profile, handlers));
    if (handlers.extras) paint(extras, preview + more + '</div>');
    bindDetour(extras, place, handlers);
    let turns = 0;
    const say = speaker => {
      container.querySelector('.av-quote-text').innerHTML = quoteText();
      container.querySelector('[data-lumo-speak]')?.setAttribute('aria-label', speaker + 'のひとことをフランス語で聞く');
      handlers.onSpeak?.(line[0]);
    };
    connect(container, '[data-friend-hello]', () => {
      line = friend.lines[turns++ % friend.lines.length];
      say(friend.name);
      const animated = modeOf(state) === 'rich' && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      moveLumo(container.querySelector('.party-friend'), turns % 2 ? 'hop' : 'wave', animated);
    });
    connect(container, '[data-lumo-hello]', () => {
      lineIndex = (lineIndex + 1) % lines.length;
      line = lines[lineIndex];
      say('ルモ');
      handlers.onTalk?.(place.id, lineIndex);
      const motion = modeOf(state) === 'rich' && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const poses = [['look-up', 'look'], ['arrival', 'wave'], ['look-left', 'look'], ['correct', 'hop']];
      const [pose, gesture] = poses[lineIndex % poses.length];
      const actor = container.querySelector('.av-home-hello');
      const mount = actor.querySelector('.av-mounted');
      if (mount) moveLumo(mount, gesture, motion);
      else reactLumo(actor.querySelector('.av-companion'), pose, gesture, motion);
    });
    connect(container, '[data-lumo-speak]', () => handlers.onSpeak(line[0]));
    connect(container, '[data-depart]', data => handlers.onChoose(data.depart));
    connect(container, '[data-guided-depart]', () => handlers.onStudy());
    connect(extras, '[data-home-vehicles]', () => { if (handlers.onJournal) handlers.onJournal('vehicles'); });
    connect(extras, '[data-finale-details]', () => { if (handlers.onFinaleDetails) handlers.onFinaleDetails(); });
    connect(extras, '[data-home-memories]', () => { if (handlers.onJournal) handlers.onJournal('memories'); });
    connect(extras, '[data-journal]', data => { if (handlers.onJournal) handlers.onJournal(data.journal); });
  }
  function renderNextStep(container, profile, options) {
    if (!container) return;
    options = options || {};
    let heading, message, label, action, mapPlace;
    if (!health(profile).ok) {
      heading = '学習を続けよう'; message = '教材は自由に選べます。'; label = '教材を選んで学習する'; action = 'study';
    } else {
      const state = stateOf(profile), finale = finaleStatus(profile), active = activeMemory(profile), arrived = Array.isArray(options.arrivals) && options.arrivals.length > 0;
      const memories = memoryStatus(profile), completed = Array.isArray(options.memoryCompleted) && options.memoryCompleted.some(id => memories.cards.some(card => card.id === id && card.collected));
      const guidedRoad = options.guided && window.Adventure.getGuidedRoad(profile);
      if (options.finaleCompleted && finale.completed) {
        heading = '宝探し、達成！'; message = '仲間と、各地の新しい景色を集めよう。'; label = '思い出めぐりを見てみる'; action = 'memories';
      } else if (completed) {
        heading = '新しい思い出ができた！'; message = 'ホームに飾ったり、次の景色を選んだりしてみよう。'; label = '思い出の図鑑を見る'; action = 'memories';
      } else if (active) {
        heading = '思い出めぐりを続けよう'; message = active.name + 'の続きを、好きな教材で。'; label = '教材を選んで思い出を集める'; action = 'study';
      } else if (finale.active) {
        heading = '宝探しを続けよう'; message = '選んだ教材で、宝探しの続きを進めよう。'; label = '教材を選んで宝探しを続ける'; action = 'study';
      } else if (finale.unlocked && !finale.completed) {
        heading = '最後の宝探しに出発できるよ'; message = '仲間と乗り物がそろった。城への旅を見てみよう。'; label = '宝探しの紹介を見る'; action = 'finale-details';
      } else if (guidedRoad) {
        heading = nodeName(guidedRoad.to) + 'へ';
        message = '「次の10問へ」で、ルモと' + (state.activeLeg ? 'この道を進もう。' : '次の道に出発しよう。');
        mapPlace = state.currentNodeId === guidedRoad.from ? guidedRoad.to : guidedRoad.from;
        label = '地図で道を見る'; action = 'map';
      } else if (finale.completed && (!state || !state.activeLeg)) {
        heading = '次は、どんな景色に会おう？'; message = '集めた思い出 ' + memories.collectedCount + ' / ' + memories.total + ' 枚。好きな場所と時間の色を選ぼう。'; label = '次の思い出を選ぶ'; action = 'memories';
      } else if (arrived || !state || !state.activeLeg) {
        heading = '次の行き先を選ぼう'; message = state && state.pendingUnits ? '持ち越し' + count(state.pendingUnits) + '正解分を、次の道で使えるよ。' : 'フランスの地図から、行きたい場所を選べるよ。'; label = '地図で行き先を選ぶ'; action = 'map';
      } else {
        heading = '次はどの教材で進もう？'; message = '同じ教材でも、別の教材でも旅は進むよ。'; label = '教材を選んで旅を続ける'; action = 'study';
      }
    }
    paint(container, '<section class="av-next-step" aria-label="次の一歩"><p class="av-eyebrow">' + ja('次の一歩') + '</p><h2>' + ja(heading) + '</h2><p class="av-next-message">' + ja(message) + '</p><button type="button" class="av-next-action" data-next-action="' + action + '" data-av-focus="next-step">' + ja(label) + ' <span aria-hidden="true">→</span></button></section>');
    connect(container, '[data-next-action]', data => {
      if (data.nextAction === 'study' && options.onStudy) options.onStudy();
      else if (data.nextAction === 'map' && options.onMap) options.onMap(mapPlace);
      else if (data.nextAction === 'journal' && options.onJournal) options.onJournal('characters');
      else if (data.nextAction === 'memories' && options.onJournal) options.onJournal('memories');
      else if (data.nextAction === 'finale-details' && options.onFinaleDetails) options.onFinaleDetails();
    });
  }
  function glyph(id) {
    const shapes = {
      eiffel: '<path d="M24 4h2l3 19 5 17H16l5-17Z M17 34h16M21 22h9M22 13h6 M20 40q5-11 10 0"/>',
      'mont-saint-michel': '<path d="m4 40 8-12 7-4 1-9h5V5l3 10h5v10l6 3 7 12ZM17 30h20M11 35h29M23 23h6"/>',
      chambord: '<path d="M8 40V23h8V13h6v11h7V12h7v12h8v16ZM6 23l6-9 6 9M28 12l5-8 5 8M21 40V29h8v11M36 25v15M15 25v15"/>',
      caen: '<path d="M4 40V21h4v4h4v-4h4v6h6v-6h4v4h4v15ZM12 40v-5a5 5 0 0 1 10 0v5M33 40V9h12v31ZM36 15h6m-6 6h6m-6 6h6m-6 6h6M3 43h43"/>',
      strasbourg: '<path d="M3 38h44M6 38V21l9-10 9 10v17m1 0V16L35 6l10 10v22M7 23h16m4-4h17M15 14v23m20-26v26M7 26l7 8m8-8-6 8m12-11 6 9m9-9-7 9M3 43q5-3 10 0t10 0 10 0 10 0"/>',
      marseille: '<path d="M5 40q5-4 10 0t10 0t10 0t10 0M8 29h34l-5 7H14ZM25 8v21m-3-16L11 26h11m6-14 10 14H28M5 24V13h8v8m29 3V13h-7v8"/>',
      versailles: '<path d="M5 37V21h12V13h16v8h12v16ZM15 13l10-7 10 7M21 37V25h8v12M10 26v6m5-6v6m20-6v6m5-6v6M4 42h42M20 17h10"/>',
      'arc-de-triomphe': '<path d="M8 42V9h34v33H31V29a6 6 0 0 0-12 0v13ZM6 9h38M8 17h34M13 23v12m24-12v12M12 5h26"/>',
      louvre: '<path d="M4 34V16h14v9m14 0v-9h14v18M2 16l9-7 9 7m10 0 9-7 9 7M12 42l13-22 14 22Zm13-22v22M8 22v7m34-7v7M17 35h17"/>',
      'notre-dame': '<path d="M7 42V8h11v13h14V8h11v34ZM11 12v5m3-5v5m22-5v5m3-5v5M7 31h36M11 42v-6q3-5 6 0v6m5 0v-6q3-5 6 0v6m5 0v-6q3-5 6 0v6"/><circle cx="25" cy="26" r="4"/>',
      seine: '<path d="M5 33q5-4 10 0t10 0t10 0t10 0M5 41q5-4 10 0t10 0t10 0t10 0M6 24h38M8 24V13m34 11V13M8 13q17 17 34 0"/>',
      'champ-de-mars': '<path d="M25 43V26M16 32H9a7 7 0 0 1 0-14 9 9 0 0 1 16-8 8 8 0 1 1 12 13 8 8 0 0 1-6 9M18 44h14M25 28l-6-5"/>',
      trocadero: '<path d="M5 40h40M8 38V22h12V12h10v10h12v16M5 22h17M28 22h17M12 26v10m5-10v10m16-10v10m5-10v10M20 12l5-7 5 7"/>'
    };
    return '<svg viewBox="0 0 50 50" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">' + (shapes[id] || shapes.trocadero) + '</g></svg>';
  }
  function project(place) {
    const bounds = catalog().mapBounds && catalog().mapBounds.france || { west: -5.2, east: 10, north: 51.5, south: 40.8 };
    return [(Number(place.lon) - bounds.west) / (bounds.east - bounds.west) * 100, (bounds.north - Number(place.lat)) / (bounds.north - bounds.south) * 100];
  }
  function pointsFor(edge, scope) {
    const from = node(edge.from), to = node(edge.to);
    const a = scope === 'france' ? project(from) : [count(from.x), count(from.y)];
    const b = scope === 'france' ? project(to) : [count(to.x), count(to.y)];
    const dx = b[0] - a[0], dy = b[1] - a[1], distance = Math.hypot(dx, dy);
    // Paris and Versailles almost coincide at the national scale. Draw a
    // distinct loop between the two real pins so their journey stays visible.
    if (scope === 'france' && distance < 3) {
      const outward = a[0] > b[0];
      return [a, [a[0] + (outward ? 4 : -14), a[1] - 15], [b[0] + (outward ? -14 : 4), b[1] - 15], b];
    }
    const bend = (dx > 0 || (dx === 0 && dy > 0) ? 1 : -1) * (distance < 18 ? 6 : -Math.min(distance * .18, 7));
    const cx = -dy / (distance || 1) * bend, cy = dx / (distance || 1) * bend;
    return [a, [a[0] + dx * .28 + cx, a[1] + dy * .28 + cy], [a[0] + dx * .72 + cx, a[1] + dy * .72 + cy], b];
  }
  function routeMatches(edge, scope) {
    const withinParis = node(edge.from).regionId === 'paris' && node(edge.to).regionId === 'paris';
    return scope === 'paris' ? withinParis : !withinParis;
  }
  function pathData(points) { return 'M' + points[0].join(' ') + ' C' + points[1].join(' ') + ' ' + points[2].join(' ') + ' ' + points[3].join(' '); }
  function boardPath(edge, scope) {
    const points = pointsFor(edge, scope);
    function at(t) {
      const s = 1 - t;
      return [0, 1].map(i => s ** 3 * points[0][i] + 3 * s * s * t * points[1][i] + 3 * s * t * t * points[2][i] + t ** 3 * points[3][i]);
    }
    // Match SVG's pathLength: both the pawn and the stepping stones use
    // distance along the curve, including around the tight Versailles bend.
    const lengths = [0];
    let previous = points[0];
    for (let i = 1; i <= 32; i++) {
      const p = at(i / 32);
      lengths.push(lengths[i - 1] + Math.hypot(p[0] - previous[0], p[1] - previous[1]));
      previous = p;
    }
    const length = lengths[32];
    function position(fraction) {
      if (fraction <= 0 || !length) return points[0];
      if (fraction >= 1) return points[3];
      const distance = length * fraction, stop = lengths.findIndex(value => value >= distance);
      const partial = (distance - lengths[stop - 1]) / (lengths[stop] - lengths[stop - 1]);
      return at((stop - 1 + partial) / 32);
    }
    return { d: pathData(points), length, position };
  }
  function boardSpaces(path, cost, progress) {
    // Long routes show milestone spaces so individual marks stay distinct
    // even on a small map. A numbered progress readout gives the exact step.
    const slots = Math.max(3, Math.floor(path.length / 3.8));
    const stride = Math.max(1, Math.ceil(cost / slots));
    let marks = '';
    for (let step = stride; step < cost; step += stride) {
      const [x, y] = path.position(step / cost);
      marks += '<circle class="av-board-space ' + (step <= progress ? 'is-passed' : 'is-ahead') + '" data-board-step="' + step + '" cx="' + x.toFixed(3) + '" cy="' + y.toFixed(3) + '" r="1.08"/>';
    }
    return marks;
  }
  function routeLines(state, scope, choice) {
    const previewId = choice?.id;
    const unique = new Map();
    const priority = edge => state?.activeLeg?.edgeId === edge.id ? 3 : edge.id === previewId ? 2 : 1;
    edges().filter(edge => (edge.from === state?.currentNodeId || edge.id === previewId) && routeMatches(edge, scope)).forEach(edge => {
      const pair = [edge.from, edge.to].map(id => scope === 'france' && node(id).regionId === 'paris' ? 'paris' : id);
      const key = pair.sort().join('::'), previous = unique.get(key);
      if (!previous || priority(edge) > priority(previous)) unique.set(key, edge);
    });
    const paths = Array.from(unique.values());
    const firstRoads = state?.activeLeg || previewId ? [] : paths.filter(edge => !visited(state, edge.to)).sort((a, b) => a.cost - b.cost).slice(0, 2);
    return paths.sort((a, b) => priority(a) - priority(b)).map(edge => {
      const active = state && state.activeLeg && state.activeLeg.edgeId === edge.id;
      const preview = edge.id === previewId, suggested = firstRoads.includes(edge);
      const path = boardPath(edge, scope);
      const length = active ? Math.min(100, 100 * count(state.activeLeg.progressUnits) / Math.max(1, count(state.activeLeg.requiredUnits))) : 0;
      const traveled = length ? '<path class="av-path-traveled" d="' + path.d + '" pathLength="100" stroke-dasharray="' + length + ' 100"/>' : '';
      const style = active ? ' is-selected' : preview ? ' is-preview' : suggested ? ' is-suggested' : '';
      const cost = active ? state.activeLeg.requiredUnits : preview ? choice.cost : edge.cost;
      const spaces = active || preview || suggested ? boardSpaces(path, cost, active ? state.activeLeg.progressUnits : 0) : '';
      return '<g class="av-board-road' + style + '" data-board-edge="' + escape(edge.id) + '"><path class="av-path-shadow" d="' + path.d + '"/><path class="av-path' + style + (visited(state, edge.to) ? ' is-visited' : '') + '" d="' + path.d + '"/>' + traveled + spaces + '</g>';
    }).join('');
  }
  function traveler(profile, scope, replay) {
    const state = stateOf(profile);
    if (!state || !health(profile).ok || finaleStatus(profile).active || activeMemory(profile)) return '';
    const leg = state.activeLeg, current = node(state.currentNodeId);
    if (leg ? !routeMatches(leg, scope) : scope === 'paris' && current.regionId !== 'paris') return '';
    const path = leg ? boardPath(leg, scope) : null;
    const end = leg ? Math.min(1, count(leg.progressUnits) / Math.max(1, count(leg.requiredUnits))) : 0;
    function point(t) {
      return path ? path.position(t) : scope === 'france' ? project(current) : [current.x, current.y];
    }
    const [x, y] = point(end);
    let style = 'left:' + x.toFixed(3) + '%;top:' + y.toFixed(3) + '%';
    if (replay && leg) {
      for (const step of [0, 25, 50, 75]) {
        const [px, py] = point(end * step / 100);
        style += ';--leg-x' + step + ':' + px.toFixed(3) + '%;--leg-y' + step + ':' + py.toFixed(3) + '%';
      }
    }
    const vehicle = selectedVehicle(profile), mode = vehicle ? vehicle.name : '徒歩';
    const where = leg ? nodeName(leg.from) + 'から' + nodeName(leg.to) + 'への道、' + count(leg.progressUnits) + ' / ' + count(leg.requiredUnits) : current.name;
    return '<div class="av-traveler' + (replay ? ' is-replaying' : '') + '" style="' + style + '" role="img" aria-label="' + escape('現在地：' + where + '、' + mode) + '">' + ride(profile, 'idle', 'av-marker-ride') + '<span class="av-traveler-dot"></span><span class="av-traveler-label">' + ja('現在地') + '</span></div>';
  }
  function learningCard(learning, wordLabel) {
    if (!learning || !window.Adventure || !window.Adventure.summarizeLearning) return '';
    const summary = window.Adventure.summarizeLearning(learning);
    if (!summary || !summary.total) return '';
    const labels = { 'ぶんぽう1': '文法 初級', 'ぶんぽう2': '文法 中級', 'ぶんぽう3': '文法 上級', 'はなし': '会話 KotoとKai', 'はなし2': '会話 Yoとママ', 'はなし3': '会話 おでかけ', unknown: '以前の記録・区分不明' };
    const keys = summary.sampleKeys || [];
    // Keep saved grammar counts compatible with old journeys. The drill
    // spans all three levels, so show one grammar count for these stops.
    const totals = { ...summary.countsByLevel };
    if (keys.some(key => key.startsWith('number:'))) labels.A1 = '単語・数字 A1';
    if (keys.some(key => key.startsWith('verb:'))) {
      labels.grammar = '文法';
      totals.grammar = 0;
      for (const level of ['ぶんぽう1', 'ぶんぽう2', 'ぶんぽう3']) {
        totals.grammar += totals[level] || 0;
        delete totals[level];
      }
    }
    const rows = Object.entries(totals).filter(([, value]) => value > 0).map(([level, value]) => '<span>' + ja(labels[level] || '単語 ' + level) + ' <b>' + count(value) + '</b></span>').join('');
    const samples = keys.slice(0, 3).map(key => {
      if (key.startsWith('verb:')) return window.VerbPractice?.get(key)?.full;
      if (key.startsWith('number:')) return window.NumberPractice?.get(key)?.full;
      return typeof wordLabel === 'function' ? wordLabel(key) : key.split('::')[0];
    }).filter(Boolean).map(label => '<span>' + escape(label) + '</span>').join('');
    return '<div class="av-learning-trail"><h4>' + ja('この場所につながった学習') + '</h4><div class="av-learning-chips">' + rows + '</div>' + (summary.reviewCount ? '<p>' + ja('うち復習 ' + summary.reviewCount + ' 正解') + '</p>' : '') + (samples ? '<div class="av-word-samples">' + samples + '</div>' : '') + '</div>';
  }
  function paint(container, html) {
    if (!container) return;
    const focused = container.contains(document.activeElement) && document.activeElement.getAttribute('data-av-focus');
    container.innerHTML = html;
    if (focused) {
      const replacement = Array.from(container.querySelectorAll('[data-av-focus]')).find(el => el.getAttribute('data-av-focus') === focused);
      if (replacement) replacement.focus({ preventScroll: true });
    }
  }
  function connect(container, selector, callback) {
    container.querySelectorAll(selector).forEach(button => button.addEventListener('click', event => {
      event.stopPropagation();
      if (typeof callback === 'function') callback(button.dataset);
    }));
  }

  function normandyStops(state, selectedId) {
    return Object.entries(NORMANDY_LABELS).map(([id, label]) => {
      const current = state?.currentNodeId === id;
      const status = current ? state.activeLeg ? '出発地' : '現在地' : state?.activeLeg?.to === id ? '行き先' : '';
      const regionControl = id === 'mont-saint-michel' ? ' data-region="normandy"' : '';
      const selected = id === selectedId;
      return '<button type="button" class="av-region-marker av-normandy-stop' + (selected ? ' is-selected' : '') + '"' + regionControl +
        ' data-board-place="' + id + '" data-av-focus="national-' + id + '" aria-pressed="' + selected +
        '" style="left:' + label.at[0] + '%;top:' + label.at[1] + '%" aria-label="' + escape(label.name + (status ? '、' + status : '')) + '">' +
        '<span>' + label.name + '</span>' + (status ? '<span class="av-region-status">' + ja(status) + '</span>' : '') + '</button>';
    }).join('');
  }
  function mapNodes(state, scope, selected, placeId) {
    if (scope === 'france') {
      const startRegion = state && node(state.currentNodeId).regionId;
      const targetRegion = state?.activeLeg && node(state.activeLeg.to).regionId;
      return regions().map(item => {
        if (item.id === 'normandy') return normandyStops(state, selected === item.id ? placeId : null);
        const target = project(item), label = REGION_LABEL_POSITIONS[item.id] || target;
        const mainName = item.id === 'provence' ? item.markerName || 'マルセイユ' : item.name;
        const mainReading = item.id === 'provence' ? item.markerReading : item.reading;
        const status = item.id === startRegion ? (targetRegion === startRegion ? '移動中' : targetRegion ? '出発地' : '現在地') : item.id === targetRegion ? '行き先' : '';
        const caption = item.status === 'planned' ? '制作中' : item.id === 'provence' ? item.name : item.markerName || '';
        const landmarks = caption && caption !== mainName ? '<small>' + caption.split('／').map(name => '<span>' + ja(name) + '</span>').join('／<wbr/>') + '</small>' : '';
        return '<button type="button" class="av-region-marker' + (item.status === 'planned' ? ' is-planned' : '') + (selected === item.id ? ' is-selected' : '') + '" style="left:' + label[0] + '%;top:' + label[1] + '%" data-region="' + escape(item.id) + '" data-av-focus="region-' + escape(item.id) + '" aria-pressed="' + (selected === item.id) + '"><span>' + (mainReading ? ruby(mainName, mainReading) : ja(mainName)) + '</span>' + landmarks + (status ? '<span class="av-region-status">' + ja(status) + '</span>' : '') + '</button>';
      }).join('');
    }
    const shortNames = { trocadero: 'トロカデロ広場', seine: 'セーヌ川', eiffel: 'エッフェル塔', 'champ-de-mars': 'シャン・ド・マルス' };
    return nodes().filter(place => place.regionId === 'paris').map(place => {
      const position = PARIS_LABEL_POSITIONS[place.id] || [place.x, place.y];
      const here = state && state.currentNodeId === place.id, inTransit = state && state.activeLeg, chosen = inTransit && state.activeLeg.to === place.id;
      const label = here ? (inTransit ? '出発地' : '現在地') : chosen ? '行き先' : visited(state, place.id) ? '訪問済み' : '未訪問';
      const status = here || chosen ? '<small>' + ja(label) + '</small>' : '';
      return '<button type="button" class="av-place-marker' + (here && !inTransit ? ' is-current' : '') + (chosen ? ' is-traveling' : '') + (selected === place.id ? ' is-selected' : '') + (visited(state, place.id) ? ' is-visited' : '') + '" style="left:' + position[0] + '%;top:' + position[1] + '%" data-place="' + escape(place.id) + '" data-av-focus="place-' + escape(place.id) + '" aria-pressed="' + (selected === place.id) + '" aria-label="' + escape(place.name + '、' + label) + '"><span class="av-place-name">' + (shortNames[place.id] ? ja(shortNames[place.id]) : nodeLabel(place)) + '</span>' + status + '</button>';
    }).join('');
  }
  function placeLeaders(state, selected) {
    return nodes().filter(place => place.regionId === 'paris').map(place => {
      const label = PARIS_LABEL_POSITIONS[place.id] || [place.x, place.y];
      const color = selected === place.id ? '#b26845' : state && state.currentNodeId === place.id ? '#267469' : '#6e8a77';
      return '<g data-location-dot="' + escape(place.id) + '"><path d="M' + place.x + ' ' + place.y + ' L' + label.join(' ') + '" stroke="' + color + '" stroke-width=".3" fill="none"/><circle cx="' + place.x + '" cy="' + place.y + '" r="1.05" fill="' + color + '" stroke="#fff9e9" stroke-width=".5"/></g>';
    }).join('');
  }
  function regionLeaders() {
    return regions().flatMap(item => {
      const places = nodes().filter(place => place.regionId === item.id);
      const pins = item.id === 'paris' || !places.length ? [item] : places;
      return pins.map(place => {
        const p = project(place);
        const stop = NORMANDY_LABELS[place.id], label = stop?.at || REGION_LABEL_POSITIONS[item.id] || project(item);
        const pin = stop ? ' data-board-pin="' + escape(place.id) + '"' : '';
        return '<g data-national-dot="' + escape(place.id) + '"><path d="M' + p.join(' ') + ' L' + label.join(' ') + '" stroke="#746843" stroke-width=".34" fill="none"/><circle' + pin + ' cx="' + p[0] + '" cy="' + p[1] + '" r="' + (stop ? 1.05 : .85) + '" fill="' + (item.status === 'planned' ? '#afa58b' : '#a75c43') + '" stroke="#fff9e9" stroke-width=".45"/></g>';
      });
    }).join('');
  }
  function regionPlacePicker(regionId, selectedId) {
    if (regionId === 'paris') return '<button type="button" class="av-inline-button" data-scope="paris">' + ja('パリ周辺の地図を見る') + ' →</button>';
    const places = nodes().filter(place => place.regionId === regionId);
    if (places.length < 2) return '';
    return '<div class="av-region-places" role="group" aria-label="この地方の旅先">' + places.map(place =>
      '<button type="button" data-place="' + escape(place.id) + '" data-av-focus="place-' + escape(place.id) + '" aria-pressed="' + (selectedId === place.id) + '">' + glyph(place.id) + '<span>' + nodeLabel(place) + '</span></button>'
    ).join('') + '</div>';
  }
  function sourceLink(source, label) {
    return typeof source === 'string' && /^https:\/\//.test(source) ? '<a class="av-source-link" href="' + escape(source) + '" target="_blank" rel="noopener noreferrer">' + ja(label) + ' ↗</a>' : '';
  }
  function placeSources(place) {
    if (place.towerSource) return sourceLink(place.source, 'カーン城の紹介') + ' ' + sourceLink(place.towerSource, '大学病院の塔の紹介');
    return sourceLink(place.source, '場所の紹介を読む');
  }
  function vehicleRewardCard(vehicle) {
    return '<article class="av-vehicle-card is-owned"><div class="av-vehicle-picture"><img src="' + escape(vehicleArt(vehicle)) + '" width="320" height="220" alt=""></div><div class="av-vehicle-copy"><p class="av-eyebrow">' + ja('新しい乗り物') + '</p><h3>' + ruby(vehicle.name, vehicle.reading) + '</h3><p>' + ja(vehicle.description) + '</p></div></article>';
  }
  const transportDetails = {
    bicycle: '前のカゴはルモの特等席。うしろのバッグには、折りたたんだ地図があるよ。',
    car: '青い車の屋根には、旅のトランクと毛布。ドアの方位磁石が目印だよ。',
    balloon: '星もようの布に金色のかざり。カゴの両側には、砂ぶくろがひとつずつ。',
    dragon: '夕焼け色のつばさに、きらきらのうろこ。背中のくらに乗って、いっしょに空へ！'
  };
  function transportJournal(profile, vehicles, ui) {
    if (!health(profile).ok) return '<div class="av-home-safe"><p>' + ja('旅の記録を確認中です。教材は自由に選べます。') + '</p></div>';
    const state = stateOf(profile), place = node(state.currentNodeId);
    const walking = { id: 'walk', name: '徒歩', reading: 'とほ', unlocked: true, description: 'ルモとならんで、一歩ずつ街を歩こう。' };
    const choices = [walking, ...vehicles], current = vehicles.find(item => item.unlocked && item.selected) || walking;
    const displayed = choices.find(item => item.id === ui.inspectedVehicleId) || current;
    const equipped = displayed.id === current.id;
    const sceneClass = 'av-transport-scene av-boarding-' + escape(displayed.id) +
      (equipped && ui.boarding === current.id && modeOf(state) === 'rich' ? ' is-boarding' : '');
    const onFoot = partyOf(profile)?.outfit.asset || companionImage('idle');
    const image = displayed.id === 'walk' ? onFoot : vehicleArt(displayed);
    const stage = equipped ? '<div class="' + sceneClass + '"><img class="av-scene-art" src="' + escape(art(place)) +
      '" alt="" width="960" height="300"><span class="av-home-location">' + ja(state.activeLeg ? '出発地 · ' : '現在地 · ') + nodeLabel(place) +
      '</span><span class="av-transport-passenger">' + ride(profile, 'idle') + '</span></div>' :
      '<div class="' + sceneClass + ' av-transport-specimen"><img src="' + escape(image) + '" alt="" class="av-transport-sample" width="320" height="220">' +
      '<span class="av-home-location">' + ja('いまの旅支度 · ') + ruby(current.name, current.reading) + '</span></div>';
    let action = '';
    if (!equipped) {
      action = displayed.unlocked ? '<button type="button" class="av-transport-equip" data-vehicle="' + escape(displayed.id) + '" data-av-focus="equip-' + escape(displayed.id) + '">' +
        ja(displayed.id === 'walk' ? '歩いて旅をする' : 'この乗り物に乗る') + '</button>' :
        '<span class="av-transport-unlock">' + ja('あと' + count(displayed.remainingUnits) + '問正解で乗れる') + '</span>';
    }
    const description = transportDetails[displayed.id] || displayed.description;
    const zoom = displayed.id === 'walk' ? '' : '<button type="button" class="av-postcard-open av-transport-zoom" data-vehicle-portrait="' + escape(displayed.id) + '" aria-haspopup="dialog" aria-label="' + escape(displayed.name + 'を大きく見る') + '"><span><b aria-hidden="true">⤢</b> ' + ruby('大きく見る', 'おおきくみる') + '</span></button>';
    const view = '<figure class="av-transport-preview" id="av-transport-detail"><div class="av-transport-frame">' + stage + zoom + '</div><figcaption><div><span class="av-eyebrow">' +
      ja(equipped ? 'いまの旅支度' : '乗り物の見本') + '</span><strong>' + ruby(displayed.name, displayed.reading) + '</strong></div>' +
      '<p>' + ja(description) + '</p>' + action + '</figcaption></figure>';
    const buttons = choices.map(item => {
      const ownedLabel = item.id === current.id ? '使用中' : item.unlocked ? '使える' : 'あと' + count(item.remainingUnits) + '問';
      const illustration = item.id === 'walk' ? onFoot : vehicleArt(item);
      return '<button type="button" class="av-transport-option" data-inspect-vehicle="' + escape(item.id) + '" data-av-focus="inspect-' + escape(item.id) +
        '" aria-controls="av-transport-detail" aria-pressed="' + (item.id === displayed.id) + '"><img src="' + escape(illustration) +
        '" alt="" width="96" height="66"><strong>' + ruby(item.name, item.reading) + '</strong><small>' + ja(ownedLabel) + '</small></button>';
    }).join('');
    return '<div class="av-transport-deck">' + view + '<div class="av-transport-options" role="group" aria-label="見たい乗り物を選ぶ">' + buttons + '</div></div>';
  }
  const characterClues = {
    lumie: ['星の方位盤', 'ほしのほういばん', '金色の針がくるり。塔の下で、誰かが道案内をしているよ。', 'きんいろのはりがくるり。とうのしたで、だれかがみちあんないをしているよ。'],
    mare: ['潮の小瓶', 'しおのこびん', '小さな貝がころん。波打ち際に、青いケープが見えたよ。', 'ちいさなかいがころん。なみうちぎわに、あおいケープがみえたよ。'],
    plume: ['羽ペンと手帳', 'はねペンとてちょう', '開いたページにお城の絵。さっきまで、ここで誰かが描いていたみたい。', 'ひらいたページにおしろのえ。さっきまで、ここでだれかがえがいていたみたい。'],
    sol: ['小さな帆の帽子', 'ちいさなほのぼうし', '港の風を受けて、小さな帆が揺れた。あれは誰の帽子かな？', 'みなとのかぜをうけて、ちいさなほがゆれた。あれはだれのぼうしかな？'],
    miro: ['花飾りの手鏡', 'はなかざりのてかがみ', '宮殿の窓から届いた光が、小さな鏡で跳ね返ったよ。', 'きゅうでんのまどからとどいたひかりが、ちいさなかがみではねかえったよ。'],
    picoli: ['青い羽と手紙', 'あおいはねとてがみ', '橋の上に、きみあての手紙が一通。だれが届けてくれたのかな？', 'はしのうえに、きみあてのてがみがいっつう。だれがとどけてくれたのかな？'],
    lilane: ['虹色の足あと', 'にじいろのあしあと', '絵の具の足あとが、中庭まで続いているよ。', 'えのぐのあしあとが、なかにわまでつづいているよ。'],
    cielo: ['金の望遠鏡', 'きんのぼうえんきょう', '星をのぞく長い耳が、屋根の上でぴょこん！', 'ほしをのぞくながいみみが、やねのうえでぴょこん！']
  };
  // These encounters come from visits, independently of the five castle keys.
  function journalCharacters(party) {
    const stories = {
      picoli: ['セーヌ川を飛ぶ配達屋さん。絵はがきを届けるのが大すき。','セーヌがわをとぶはいたつやさん。えはがきをとどけるのがだいすき。'],
      lilane: ['絵筆をにぎる小さな画家。絵をかくと、ひげも七色に！','えふでをにぎるちいさながか。えをかくと、ひげもなないろに！'],
      cielo: ['望遠鏡で夜空を旅するよ。星をつないで、うさぎを探しているんだ。','ぼうえんきょうでよぞらをたびするよ。ほしをつないで、うさぎをさがしているんだ。']
    };
    return (party?.friends || characters()).map(person => {
      const story = stories[person.id];
      return story ? { ...person, description: story[0], descriptionReading: story[1], byVisit: true } :
        characters().find(original => original.id === person.id);
    });
  }
  function metCharacter(person, state) {
    return person.byVisit ? person.unlocked : !!state?.characters?.[person.id];
  }
  function characterPicture(person, met) {
    const clue = characterClues[person.id];
    if (person.byVisit) return '<img class="av-encounter-picture' + (met ? '' : ' party-mystery') + '" src="' + escape(person.asset) + '" alt="' + escape(met ? person.name : clue[0]) + '" width="230" height="270">';
    const src = met ? person.asset : ASSETS + 'char-' + person.id + '-clue.svg';
    return '<img class="av-encounter-picture" src="' + escape(src + '?v=66') + '" alt="' + escape(met ? person.name : clue[0]) + '" width="230" height="' + (met ? '270' : '230') + '">';
  }
  function meetingTeaser(person, met) {
    const clue = characterClues[person.id];
    return '<div class="av-meeting-teaser av-hue-' + escape(person.id) + '">' + characterPicture(person, met) +
      '<div><small>' + ja(met ? '出会った仲間' : 'ここにいる仲間の') + (met ? '' : ruby('手がかり', 'てがかり')) +
      '</small><strong>' + (met ? escape(person.name) : ruby(clue[0], clue[1])) + '</strong><p>' +
      (met ? ruby(person.description, person.descriptionReading) : ruby(clue[2], clue[3])) + '</p></div></div>';
  }
  function castleChart(status, definition) {
    if (status.unlocked || status.completed) return '';
    const missing = new Set((status.missingCharacters || []).map(person => person.id));
    const anchors = [[12, 49], [44, 27], [78, 40], [111, 12], [139, 23]];
    const line = anchors.map(point => point.join(',')).join(' ');
    const stars = definition.requiredCharacterIds.map((id, i) => {
      const [x, y] = anchors[i], found = !missing.has(id);
      return '<g transform="translate(' + x + ' ' + y + ')" class="av-star-socket' + (found ? ' is-lit' : '') + '"><circle r="7"/><path d="M0-5 1.6-1.6 5 0 1.6 1.6 0 5-1.6 1.6-5 0-1.6-1.6Z"/></g>';
    }).join('');
    return '<div class="av-castle-chart"><svg viewBox="0 0 151 61" aria-hidden="true"><polyline points="' + line + '" fill="none" stroke="#f0d7a4" stroke-width="1.25" stroke-dasharray="2 3"/>' + stars + '</svg><small>' +
      ruby('仲間の星図', 'なかまのせいず') + ' ' + (definition.requiredCharacterIds.length - missing.size) + ' / ' + definition.requiredCharacterIds.length + '</small></div>';
  }
  function finaleCard(profile) {
    const definition = catalog().finale;
    if (!definition) return '';
    const status = finaleStatus(profile), progress = Math.min(count(status.progress), count(status.requiredCorrect));
    const progressState = { activeLeg: { progressUnits: progress, requiredUnits: status.requiredCorrect } };
    const missingCharacters = (status.missingCharacters || []).map(person => '<li><button type="button" data-finale-place="' + escape(person.placeId) + '" data-av-focus="finale-place-' + escape(person.placeId) + '">' + characterPicture(person, false) + '<span class="av-finale-clue-text"><strong>' + nodeLabel(node(person.placeId)) + '</strong><small>' + ruby(...characterClues[person.id].slice(0, 2)) + ' →</small></span></button></li>').join('');
    const missingVehicles = (status.missingVehicles || []).map(vehicle => '<li><span>' + ruby(vehicle.name, vehicle.reading) + '</span><small>' + ja('あと' + count(vehicle.remainingUnits) + '問正解') + '</small></li>').join('');
    let body;
    if (status.completed) {
      body = '<div class="av-treasure-display"><img src="' + escape((definition.treasureAsset || ASSETS + 'treasure-crown.svg') + '?v=66') + '" alt="' + escape(definition.treasureName || 'ことばの王冠') + '" width="320" height="220"><div><p class="av-eyebrow">' + ja('宝探しを達成！') + '</p><h4>' + ruby(definition.treasureName || 'ことばの王冠', definition.treasureReading) + '</h4><p>' + ja('集めた言葉が、宝箱を開けたよ。これからも好きな場所へ旅をしよう。') + '</p></div></div>';
      body += '<button type="button" class="av-detail-primary" data-journal="memories">' + ja('仲間との思い出めぐりへ') + ' →</button>';
    } else if (!status.unlocked) {
      body = '<p class="av-finale-intro">' + ja('旅で出会うキャラと乗り物を集めて、空の城へ。') + '</p><div class="av-finale-requirements">' + (missingCharacters ? '<div><h4>' + ja('次に出会うキャラ') + '</h4><ul>' + missingCharacters + '</ul></div>' : '') + (missingVehicles ? '<div><h4>' + ja('これから手に入れる乗り物') + '</h4><ul>' + missingVehicles + '</ul></div>' : '') + '</div><button type="button" class="av-inline-button" data-journal="vehicles">' + ja('乗り物の図鑑を見る') + ' →</button>';
    } else {
      body = '<p class="av-finale-intro">' + ja(status.active ? '宝箱へ向かって、言葉をひとつずつ。' : progress ? '前の続きから、宝箱へ向かおう。' : '準備がそろった！ここから' + status.requiredCorrect + '問正解で、宝箱を開けよう。') + '</p>' + (status.active || progress ? progressBar(progressState) : '') + '<div class="av-finale-actions"><button type="button" class="av-detail-primary" data-action="' + (status.active ? 'study' : 'finale') + '">' + ja(status.active ? '宝探しの続きを学習する' : progress ? '宝探しを再開する' : '宝探しに出発する') + ' →</button>' + (status.active ? '<button type="button" class="av-inline-button" data-action="pause-finale">' + ja('宝探しをいったん中断する') + '</button>' : '') + '</div>';
    }
    const cover = status.completed ? '宝探しを達成' : status.active ? '宝探しの途中' : progress ? '宝探しを中断中' : status.unlocked ? '出発の準備ができた' : '雲の向こうの城';
    return '<section id="av-finale-details" tabindex="-1" class="av-finale-card' + (status.completed ? ' is-complete' : status.active ? ' is-active' : !status.unlocked ? ' is-chart' : '') + '" aria-label="最後の宝探し"><div class="av-finale-landscape"><img src="' + escape(art(definition)) + '" alt="' + escape(definition.name + 'のイラスト') + '" width="960" height="300">' + castleChart(status, definition) + '<span>' + (status.unlocked || status.completed ? ja(cover) : ruby(cover, 'くものむこうのしろ')) + '</span></div><div class="av-finale-copy"><p class="av-eyebrow">' + ja('最後の宝探し · 空想の物語') + '</p><h3>' + ruby(definition.name, definition.reading) + '</h3>' + body + '</div></section>';
  }
  function detailCard(place, profile, guidedRoad) {
    const state = stateOf(profile), status = health(profile), isVisited = visited(state, place.id), here = state && state.currentNodeId === place.id;
    const active = state && state.activeLeg && state.activeLeg.to === place.id;
    const edge = edges().find(item => item.from === (state && state.currentNodeId) && item.to === place.id);
    const person = journalCharacters(partyOf(profile)).find(item => item.placeId === place.id);
    const met = person && metCharacter(person, state);
    let action = '';
    if (guidedRoad?.to === place.id) action = '<button type="button" class="av-detail-primary" data-action="study">' + ja('ルモとすごろく') + '<span>' + count(guidedRoad.cost) + ' マス</span></button>';
    else if (here && !state.activeLeg || active) action = '<button type="button" class="av-detail-primary" data-action="study">' + ja('この旅で学習する') + ' <span aria-hidden="true">→</span></button>';
    else if (isVisited) action = '<button type="button" class="av-detail-primary" data-action="return" data-node="' + escape(place.id) + '"' + (status.ok ? '' : ' disabled') + '>' + ja('この場所へ戻る') + '</button>';
    else if (edge) action = '<button type="button" class="av-detail-primary" data-action="choose" data-edge="' + escape(edge.id) + '"' + (status.ok ? '' : ' disabled') + '>' + ja('この道へ進む') + '<span>' + count(edge.cost) + ja(' 正解分') + '</span></button>';
    else action = '<p class="av-connected-note">' + ja('地図でつながる場所から、この道へ進めます。') + '</p>';
    const recommendations = (place.recommendations || []).map(item => '<button type="button" class="av-recommendation" data-recommendation="' + escape(item.id) + '">' + (item.labelReading ? ruby(item.label, item.labelReading) : ja(item.label)) + ' <span aria-hidden="true">↗</span></button>').join('');
    return '<article class="av-place-detail" tabindex="-1"><div class="av-detail-picture"><img src="' + escape(art(place)) + '" width="960" height="300" alt="' + escape(place.name + 'を描いたイラスト') + '"><span class="av-discovery-status">' + (isVisited ? ja('訪問済み') : ruby('到着で訪問スタンプ', 'とうちゃくでほうもんスタンプ')) + '</span></div><div class="av-detail-copy"><p class="av-eyebrow">' + escape(place.french || '') + '</p><h3>' + nodeLabel(place) + '</h3><p class="av-geography">' + ja(place.description || '') + '</p>' + placeSources(place) + action + scenicDetour(place) + (person ? meetingTeaser(person, met) : '') + (recommendations ? '<div class="av-recommendations"><h4>' + ja('旅のおともに、おすすめの教材') + '</h4><p>' + ja('どの教材でも、この旅を進められます。') + '</p>' + recommendations + '</div>' : '') + (isVisited ? learningCard(state.visited[place.id].learning) : '') + '</div></article>';
  }
  // The lens always follows the saved road, even while previewing another pin.
  function mapCloseup(profile, road) {
    if (!road || !health(profile).ok) return '';
    const leg = road.requiredUnits ? road : { from:road.from, to:road.to, requiredUnits:road.cost, progressUnits:0 };
    const target = node(leg.to);
    return '<div class="av-map-close">' +
      '<div class="av-map-window" aria-hidden="true"><img src="' + escape(art(target)) + '" alt="">' + ride(profile, 'idle') + '</div>' +
      '<div class="av-map-focus"><strong>' + nodeLabel(target) + '<span>へ</span></strong>' +
      '<span>' + leg.progressUnits + ' / ' + leg.requiredUnits + ' マス</span>' +
      stepBoard(leg, leg.progressUnits) + '</div></div>';
  }
  function mapTicket(profile, choice, departure, scope, replay) {
    const state = stateOf(profile), leg = state?.activeLeg;
    if (!state || !health(profile).ok) return '';
    const arrived = departure && state.currentNodeId === departure.to;
    const route = arrived ? departure : choice || leg;
    if (!route) return '';
    const target = node(route.to), visitedTarget = choice && visited(state, target.id);
    let status, detail, action = '';
    if (arrived) {
      status = ja('到着！');
      detail = ja('旅の図鑑に記録');
    } else if (choice?.guided) {
      status = ja('ルモとすごろく');
      detail = ja((visitedTarget ? '再訪 · ' : '') + choice.cost + ' マス');
      action = '<button type="button" data-action="study" data-av-focus="map-ticket">' + ja('学習する') + ' →</button>';
    } else if (choice) {
      status = ja('自由な旅');
      const available = count(state.pendingUnits) + count(leg?.progressUnits);
      const remaining = Math.max(0, choice.cost - available);
      detail = ja(visitedTarget ? '訪問済み' : remaining ? 'あと' + remaining + '問正解で到着' : 'すぐ到着');
      action = visitedTarget
        ? '<button type="button" data-action="return" data-node="' + escape(target.id) + '" data-av-focus="map-ticket">' + ja('ここへ戻る') + '</button>'
        : '<button type="button" data-action="choose" data-edge="' + escape(choice.id) + '" data-av-focus="map-ticket">' + ja('ここへ出発') + ' →</button>';
    } else {
      status = ja(departure ? '出発！' : leg.guided ? 'ルモとすごろく' : '移動中');
      detail = ja((replay ? count(leg.progressUnits) + '問分を進んだ · ' : '') + remainingText(state));
      if (leg.progressUnits > 0 || !routeMatches(leg, scope)) {
        action = '<button type="button" data-map-replay data-av-focus="map-ticket">' + ja(leg.progressUnits > 0 ? 'ここまでをたどる' : '道を地図で見る') + '</button>';
      } else {
        action = '<button type="button" data-action="study" data-av-focus="map-ticket">' + ja('学習する') + ' →</button>';
      }
    }
    const vehicle = selectedVehicle(profile);
    const transport = vehicle ? ruby(vehicle.name, vehicle.reading) : ja('徒歩');
    const journey = '<strong><span>' + nodeLabel(node(route.from)) + '</span> <span>→ ' + nodeLabel(target) + '</span></strong>';
    return '<aside class="av-map-ticket' + (choice && !arrived ? ' is-preview' : '') + '"><img src="' + escape(art(target)) + '" alt="" width="90" height="65"><div role="status"><small>' + status + ' · ' + transport + '</small>' + journey + '<span>' + detail + '</span></div>' + action + '</aside>';
  }
  function renderMap(container, profile, handlers) {
    if (!container) return;
    handlers = handlers || {};
    const state = stateOf(profile), status = health(profile), mode = modeOf(state), current = node(state && state.currentNodeId);
    const guided = !state?.activeLeg && handlers.guidedRoad;
    const road = state?.activeLeg || guided;
    let ui = mapMemory.get(container);
    const requested = ui?.profileId === profile?.id ? ui?.departure : null;
    const trip = guided ? 'guide-' + guided.id : state?.activeLeg?.edgeId || state?.currentNodeId;
    if (!ui || ui.profileId !== (profile && profile.id) || ui.trip !== trip) {
      const initialPlace = guided ? node(guided.to) : safePlace(state);
      const local = road ? routeMatches(road, 'paris') : initialPlace.regionId === 'paris';
      ui = { profileId: profile && profile.id, trip, scope: local ? 'paris' : 'france', placeId: initialPlace.id, regionId: initialPlace.regionId };
    }
    if (handlers.focusPlaceId) {
      const focus = node(handlers.focusPlaceId); ui.placeId = focus.id; ui.regionId = focus.regionId;
      const local = road && (focus.id === road.from || focus.id === road.to) ? routeMatches(road, 'paris') : focus.regionId === 'paris';
      ui.scope = local ? 'paris' : 'france';
    }
    mapMemory.set(container, ui);
    const selected = node(ui.placeId), selectedRegion = region(ui.regionId), planned = ui.scope === 'france' && selectedRegion.status === 'planned';
    const choice = !planned && selected.id !== state?.activeLeg?.to &&
      (guided && (selected.id === guided.to || selected.id === guided.from) ? { ...guided, guided: true } :
        edges().find(edge => edge.from === state?.currentNodeId && edge.to === selected.id));
    const departure = requested && (requested.id === state?.activeLeg?.edgeId || requested.to === state?.currentNodeId) ? requested : null;
    const regionDescription = ui.scope === 'france' ? '<div class="av-region-summary"><p class="av-eyebrow">FRANCE · ' + escape(selectedRegion.id || '').toUpperCase() + '</p><h3>' + nodeLabel(selectedRegion) + '</h3><p>' + ja(selectedRegion.description || '') + '</p>' + regionPlacePicker(selectedRegion.id, selected.id) + '</div>' : '';
    const header = '<header class="av-map-heading"><div><h2>' + ja('フランスの旅地図') + '</h2><p>' + ja('1問正解で、ルモが1マス進むよ。') + '</p></div><button type="button" class="av-journal-shortcut" data-journal data-av-focus="journal">' + glyph('chambord') + '<span>' + ja('旅の図鑑') + '</span></button></header>';
    const tabs = '<div class="av-map-switch" role="group" aria-label="地図の範囲"><button type="button" data-scope="france" data-av-focus="scope-france" aria-pressed="' + (ui.scope === 'france') + '">' + ja('フランス全国') + '</button><button type="button" data-scope="paris" data-av-focus="scope-paris" aria-pressed="' + (ui.scope === 'paris') + '">' + ja('パリ周辺') + '</button></div>';
    const national = ui.scope === 'france';
    const canvas = '<div class="av-map-canvas av-geographic-map av-board-map av-map-' + ui.scope + (departure ? ' is-departing' : '') + '">' +
      '<img class="av-map-art" src="' + ASSETS + (national ? 'board-france.webp' : 'board-paris.webp') + '" alt="' +
      (national ? '北を上にしたフランスの絵地図。全国の名所を結ぶ旅の道' : '北を上にしたパリの絵地図。セーヌ川の両岸に広がる街と名所') + '" width="800" height="650">' +
      '<svg class="av-map-routes" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' +
      routeLines(state, ui.scope, choice) + (national ? regionLeaders() : placeLeaders(state, ui.placeId)) + '</svg>' +
      mapNodes(state, ui.scope, national ? ui.regionId : ui.placeId, ui.placeId) + traveler(profile, ui.scope, handlers.replay) +
      '<span class="av-board-north" aria-hidden="true">N</span></div>';
    const outskirts = ui.scope === 'paris' && nodes().some(place => place.id === 'versailles') ? '<button type="button" class="av-map-outskirts" data-outside-place="versailles" data-av-focus="outside-versailles"><span aria-hidden="true">←</span><span><strong>' + ja('西へ：ヴェルサイユ宮殿') + '</strong><small>' + ja('パリ市内の外へ。全国の地図で場所を見る') + '</small></span></button>' : '';
    const finale = finaleStatus(profile), transport = selectedVehicle(profile), memory = activeMemory(profile);
    const travel = '<div class="av-travel-summary"><div><span class="av-small-label">' + ja(memory ? '思い出めぐり' : finale.active ? '最後の宝探し' : state && state.activeLeg ? '移動中' : '現在地') + '</span><strong>' + (memory ? memoryLabel(memory) : ja(finale.active ? catalog().finale.name + 'へ' : state && state.activeLeg ? nodeName(state.activeLeg.from) + ' → ' + nodeName(state.activeLeg.to) : current.name)) + '</strong><p>' + ja(journeyRemaining(profile)) + '</p>' + journeyProgress(profile) + (finale.active || memory ? '' : pendingText(state)) + (memory ? '<button type="button" class="av-inline-button" data-memory-pause>' + ja('思い出めぐりをいったん中断する') + '</button>' : '') + '</div>' + ride(profile, 'idle', 'av-summary-buddy') + '</div>';
    const transportSummary = '<div class="av-transport-summary"><div><span>' + ja('旅の乗り物') + '</span><strong>' + (transport ? ruby(transport.name, transport.reading) : ja('徒歩')) + '</strong></div><button type="button" class="av-inline-button" data-journal="vehicles" data-av-focus="change-vehicle">' + ja('乗りかえる') + ' →</button></div>';
    const startButton = '<button type="button" class="av-study-button av-map-start" data-action="study" data-av-focus="study-top">' + ja('学習して旅を進める') + '<span aria-hidden="true">→</span></button>';
    const modes = ['rich', 'calm'].map(value => '<button type="button" class="av-effect-button" data-mode="' + value + '" data-av-focus="effects-' + value + '" aria-pressed="' + (mode === value) + '">' + (value === 'rich' ? 'たっぷり' : 'ひかえめ') + '</button>').join('');
    const closeup = mapCloseup(profile, road);
    const board = canvas + (mapTicket(profile, choice, departure, ui.scope, handlers.replay) || '<p class="av-map-instruction">' + ja(ui.scope === 'france' ? '地域の名前を選んで、旅先を見つけよう。' : '名所の名前を選んで、旅の道を見てみよう。') + '</p>');
    const spread = closeup ? '<div class="av-map-spread">' + closeup + board + '</div>' : board;
    paint(container, '<div class="av-map-panel av-mode-' + mode + '">' + header + startButton + tabs + spread + outskirts + ((choice?.guided || state?.activeLeg && !choice) && status.ok ? '' : travel) + transportSummary + goalSummary(profile) + (!status.ok ? '<p class="av-unavailable" role="status">' + escape(status.reason || '旅の記録を確認してください。') + '</p>' : '') + regionDescription + (planned ? '<div class="av-planned-card"><span>À BIENTÔT</span><h3>' + ja('この旅先は制作中') + '</h3><p>' + ja('次に訪ねる場所を、少しずつ増やしていきます。') + '</p></div>' : detailCard(selected, profile, guided)) + finaleCard(profile) + '<button type="button" class="av-study-button" data-action="study" data-av-focus="study">' + ja('好きな教材で学習する') + '<span aria-hidden="true">→</span></button><fieldset class="av-effects"><legend>' + ja('応援の多さ') + '</legend><div>' + modes + '</div></fieldset></div>');
    if (!planned) bindDetour(container, selected, handlers);
    const redraw = (replay = false) => renderMap(container, profile, Object.assign({}, handlers, { focusPlaceId: null, focusFinale: false, replay }));
    connect(container, '[data-map-replay]', () => {
      const leg = stateOf(profile)?.activeLeg;
      if (!leg) return;
      ui.scope = routeMatches(leg, 'paris') ? 'paris' : 'france';
      ui.placeId = leg.to; ui.regionId = node(leg.to).regionId;
      redraw(leg.progressUnits > 0);
    });
    connect(container, '[data-scope]', data => { ui.scope = data.scope; if (data.scope === 'paris') { ui.regionId = 'paris'; if (node(ui.placeId).regionId !== 'paris') ui.placeId = 'eiffel'; } redraw(); });
    const previewStop = id => {
      ui.placeId = id; ui.regionId = node(id).regionId;
      redraw();
    };
    connect(container, '.av-region-marker', data => {
      if (data.boardPlace) { previewStop(data.boardPlace); return; }
      ui.regionId = data.region;
      const candidates = nodes().filter(item => item.regionId === ui.regionId);
      const preferred = [ui.placeId, state?.activeLeg?.to, state?.currentNodeId];
      const place = preferred.map(id => candidates.find(item => item.id === id)).find(Boolean) || candidates[0];
      if (place) ui.placeId = place.id;
      redraw();
    });
    connect(container, '[data-board-pin]', data => previewStop(data.boardPin));
    connect(container, '[data-place]', data => { ui.placeId = data.place; redraw(); });
    connect(container, '[data-outside-place]', data => {
      const destination = nodes().find(place => place.id === data.outsidePlace);
      if (!destination) return;
      ui.scope = 'france'; ui.regionId = destination.regionId; ui.placeId = destination.id;
      redraw();
      const regionButton = container.querySelector('[data-region="' + destination.regionId + '"]');
      if (regionButton) regionButton.focus({ preventScroll: true });
    });
    connect(container, '[data-action]', data => {
      if (data.action === 'choose' && handlers.onChoose) {
        ui.departure = edges().find(edge => edge.id === data.edge);
        // The app saves the choice and synchronously redraws. Only that confirmed
        // redraw may play the departure; reloads and later map visits stay still.
        try { handlers.onChoose(data.edge); } finally { delete ui.departure; }
      } else if (data.action === 'return' && handlers.onReturn) handlers.onReturn(data.node);
      else if (data.action === 'study' && handlers.onStudy) handlers.onStudy();
      else if (data.action === 'finale' && handlers.onFinale) handlers.onFinale();
      else if (data.action === 'pause-finale' && handlers.onPauseFinale) handlers.onPauseFinale();
    });
    connect(container, '[data-mode]', data => { if (handlers.onEffects) handlers.onEffects(data.mode); });
    connect(container, '[data-journal]', data => { if (handlers.onJournal) handlers.onJournal(data.journal || 'places'); });
    connect(container, '[data-home-memories]', () => { if (handlers.onJournal) handlers.onJournal('memories'); });
    memoryActions(container, handlers);
    connect(container, '[data-recommendation]', data => { if (handlers.onRecommend) handlers.onRecommend(data.recommendation); });
    connect(container, '[data-finale-place]', data => {
      const place = node(data.finalePlace);
      ui.placeId = place.id; ui.regionId = place.regionId; ui.scope = place.regionId === 'paris' ? 'paris' : 'france';
      redraw();
      const detail = container.querySelector('.av-place-detail');
      if (detail) {
        detail.focus({ preventScroll: true });
        detail.scrollIntoView({ behavior: 'auto', block: 'nearest' });
      }
    });
    connect(container, '[data-finale-details]', () => { if (handlers.onFinaleDetails) handlers.onFinaleDetails(); else focusFinaleDetails(container); });
    if (handlers.focusFinale) focusFinaleDetails(container);
  }
  function renderScene(container, profile, options) {
    if (!container) return;
    options = options || {};
    const state = stateOf(profile), mode = modeOf(state), reaction = ['correct', 'wrong', 'arrival'].includes(options.reaction) ? options.reaction : 'idle';
    const finale = finaleStatus(profile), definition = catalog().finale, memories = memoryStatus(profile);
    const completedMemory = memories.cards.find(card => card.id === options.memoryCompletedId && card.collected);
    const desiredMemory = completedMemory || activeMemory(profile);
    const stored = sceneMemory.get(container), previous = stored && stored.profileId === (profile && profile.id) ? stored : null;
    const desired = desiredMemory ? node(desiredMemory.placeId) : definition && (finale.active || options.finaleCompleted && finale.completed) ? definition : safePlace(state);
    const place = reaction === 'idle' || !previous ? desired : node(previous.placeId);
    const memory = reaction === 'idle' || !previous ? desiredMemory : memories.cards.find(card => card.id === previous.memoryId) || null;
    const changed = !!(previous && (previous.placeId !== place.id || previous.memoryId !== (memory && memory.id)));
    const inStory = !!(definition && place.id === definition.id), preview = !!(state && state.activeLeg);
    let leg = !inStory && !memory && state && health(profile).ok ? state.activeLeg : null;
    // Completing a route clears activeLeg in the saved game. Its last frame
    // still belongs to this answer and ends at the destination, once.
    const finishedLeg = reaction === 'arrival' && !leg && !memory && !inStory && previous && previous.leg && previous.leg.to === state?.currentNodeId;
    if (finishedLeg) leg = Object.assign({}, previous.leg, { progressUnits: previous.leg.requiredUnits });
    const lastUnits = leg && previous?.leg?.edgeId === leg.edgeId ? previous.leg.progressUnits : leg?.progressUnits;
    const advance = leg && (reaction === 'correct' || reaction === 'arrival') && options.animate !== false && mode === 'rich';
    const fromUnits = advance ? lastUnits : leg?.progressUnits;
    sceneMemory.set(container, { profileId: profile && profile.id, placeId: place.id, memoryId: memory && memory.id,
      leg: leg && { edgeId: leg.edgeId, from: leg.from, to: leg.to, requiredUnits: leg.requiredUnits, progressUnits: leg.progressUnits,
        guided: leg.guided, revisit: visited(state, leg.to) } });
    const departureInView = leg && place.id === leg.to && leg.progressUnits < leg.requiredUnits / 2;
    const label = memory ? memory.name : departureInView ? '出発地 · ' + nodeName(leg.from) :
      (inStory ? '空想の物語 · ' : preview ? 'この先の景色 · ' : '現在地 · ') + place.name;
    const message = options.message || (reaction === 'correct' ? 'いいね！' : reaction === 'wrong' ? '答えを見てみよう' : reaction === 'arrival' ? '到着！' : '一歩ずつ、旅をしよう');
    // Keep the arrival frame. Subsequent questions can name the next road
    // without starting it or crediting the same step twice.
    const nextRoad = !leg && !memory && !inStory && options.nextRoad;
    const footer = finishedLeg ? '到着！' : memory && completedMemory && memory.id === completedMemory.id ? '思い出ができた！' : inStory && finale.completed ? '宝箱を開けたよ！' : journeyRemaining(profile);
    const progress = memory ? '<span>' + (completedMemory && completedMemory.id === memory.id ? count(memory.requiredCorrect) : count(memory.progress)) + ' / ' + count(memory.requiredCorrect) + '</span>' : !leg?.guided && !finale.active && state && count(state.pendingUnits) ? '<span>' + ja('持ち越し ' + count(state.pendingUnits)) + 'マス</span>' : '';
    let scenery = '<img class="av-scene-art" src="' + escape(art(place)) + '" alt="" width="960" height="300">';
    if (leg && leg.to === place.id) {
      const position = units => (-50 * units / leg.requiredUnits) + '%';
      scenery = '<div class="av-route-panorama' + (fromUnits < leg.progressUnits ? ' is-advancing' : '') +
        '" style="--av-camera:' + position(leg.progressUnits) + ';--av-camera-before:' + position(fromUnits) + '">' +
        '<img src="' + escape(art(node(leg.from))) + '" alt="" width="960" height="300">' + scenery + '</div>';
    }
    const route = leg ? routeStrip(leg, fromUnits) : '';
    const stamp = finishedLeg && !previous.leg.revisit ? placeSeal(place) : '';
    pocketRoute(options.pocket, profile, leg, fromUnits, memory, inStory, nextRoad);
    const destination = nextRoad ? ja('次の行き先') + ' · ' + nodeLabel(node(nextRoad.to)) : ja(footer);
    paint(container, '<div class="av-scene-panel av-mode-' + mode + ' av-reaction-' + reaction + (options.animate === false ? ' av-static-render' : '') + '">' + (options.showHeading ? '<div class="av-study-heading"><span class="av-subject">' + ja(options.subject || 'フランス語') + '</span><span class="av-question-count"><b>' + count(options.questionIndex) + '</b> / ' + count(options.questionCount) + '</span></div>' : '') +
      '<div class="av-scene av-landmark-scene' + memoryClass(memory) + (selectedVehicle(profile) ? ' av-mounted-scene' : '') + (changed ? ' av-scenery-change' : '') + '">' + scenery + memorySky(memory) + '<span class="av-scene-location">' + (memory ? memoryLabel(memory) : ja(label)) + '</span><div class="av-speech" role="status" aria-live="polite">' + ja(message) + '</div>' + ride(profile, reaction) + friendSprite(partyOf(profile)?.friend) + '<span class="av-spark av-spark-one" aria-hidden="true">✦</span><span class="av-spark av-spark-two" aria-hidden="true">✧</span></div>' +
      route + '<div class="av-scene-footer"><span>' + destination + '</span>' + (stamp || progress) + '</div></div>');
  }
  function characterCard(person, state, result, wordLabel) {
    const met = metCharacter(person, state), place = node(person.placeId);
    const clue = characterClues[person.id];
    const title = met ? escape(person.name) : ruby(clue[0], clue[1]);
    const description = met ? ruby(person.description, person.descriptionReading) : ruby(clue[2], clue[3]);
    return '<article class="av-character-card av-hue-' + escape(person.id) + (met ? ' is-met' : ' is-unmet') + '"><div class="av-character-art">' + characterPicture(person, met) + '</div><div class="av-character-copy"><p class="av-eyebrow">' + (met ? ja(result ? '新しい出会い' : '旅で出会った仲間') : ruby('仲間の手がかり', 'なかまのてがかり')) + '</p><h3>' + title + '</h3><p>' + description + '</p><p class="av-character-place">' + ja('出会う場所：') + nodeLabel(place) + '</p>' + (met && state.visited && state.visited[place.id] ? learningCard(state.visited[place.id].learning, wordLabel) : '') + '<button type="button" class="av-inline-button" data-open-place="' + escape(place.id) + '">' + ja('地図で場所を見る') + ' →</button></div></article>';
  }
  function memoryCard(card, profile, reward, wordLabel) {
    const found = !!card.collected, place = node(card.placeId);
    let actions = '';
    if (!reward) {
      if (card.selected) actions = '<button type="button" class="av-memory-primary" data-memory-study data-av-focus="memory-study-' + escape(card.id) + '">' + ja('教材を選んで続きを集める') + ' →</button><button type="button" class="av-inline-button" data-memory-pause>' + ja('いったん中断する') + '</button>';
      else if (card.available) actions = '<button type="button" class="av-memory-primary" data-memory-start="' + escape(card.id) + '" data-av-focus="memory-start-' + escape(card.id) + '">' + ja(card.progress ? 'この思い出を再開する' : found ? 'もう一度この景色へ' : 'この思い出を集める') + ' →</button>';
      else actions = '<p class="av-memory-unavailable">' + ja(!finaleStatus(profile).completed ? '城の宝探しを達成すると集められます。' : 'まずはこの名所を訪ねよう。') + '</p><button type="button" class="av-inline-button" data-open-place="' + escape(place.id) + '">' + ja('地図で場所を見る') + ' →</button>';
    }
    if (found) actions += '<button type="button" class="av-memory-display" data-memory-display="' + escape(card.id) + '" data-av-focus="memory-display-' + escape(card.id) + '" aria-pressed="' + !!card.displayed + '"' + (card.displayed ? ' disabled' : '') + '>' + ja(card.displayed ? 'ホームに飾っているよ' : 'ホームに飾る') + '</button>';
    const details = found ? '<p class="av-memory-message">' + ruby(card.message, card.messageReading) + '</p>' + learningCard(card.learning, wordLabel) : '<p class="av-memory-preview">' + ja('この景色を、仲間との思い出にしよう。') + '</p>';
    const progress = !reward && card.available ? '<div class="av-memory-progress"><p>' + ja(card.selected ? 'いま集めている思い出' : card.progress ? '続きから集められるよ' : found ? 'また' + card.requiredCorrect + '問正解で、この景色へ' : card.requiredCorrect + '問正解で思い出に') + '</p>' + memoryProgress(card) + '</div>' : !found ? '<p class="av-memory-required">' + count(card.requiredCorrect) + ja('問正解で思い出に') + '</p>' : '';
    return '<article class="av-memory-card' + (found ? ' is-collected' : ' is-preview') + (card.selected ? ' is-selected' : '') + '" data-memory-card="' + escape(card.id) + '">' + memoryPicture(card) + '<div class="av-memory-copy"><p class="av-eyebrow">' + ja(reward ? '仲間との思い出ができた！' : found ? '集めた思い出' : 'これからの思い出') + (found && card.completions > 1 ? ' · ' + ja(card.completions + '回訪ねた景色') : '') + '</p><h3>' + memoryLabel(card) + '</h3>' + details + progress + '<div class="av-memory-actions">' + actions + '</div></div></article>';
  }
  function memoryJournal(profile, ui, handlers) {
    const status = memoryStatus(profile), themes = catalog().memoryThemes || [], active = activeMemory(profile);
    const selectedTheme = memoryTheme(ui.themeId) || themes[0];
    if (!selectedTheme) return '<p class="av-memory-intro">' + ja('思い出を準備中です。') + '</p>';
    ui.themeId = selectedTheme.id;
    const filters = '<div class="av-memory-filters" role="group" aria-label="思い出の景色">' + themes.map(theme => '<button type="button" class="' + memoryClass({ themeId: theme.id }).trim() + '" data-memory-theme="' + escape(theme.id) + '" data-av-focus="memory-theme-' + escape(theme.id) + '" aria-pressed="' + (ui.themeId === theme.id) + '"><span aria-hidden="true" class="av-theme-symbol"></span>' + ruby(theme.name, theme.reading) + '<small>' + status.cards.filter(card => card.themeId === theme.id && card.collected).length + ' / ' + status.cards.filter(card => card.themeId === theme.id).length + '</small></button>').join('') + '</div>';
    const collectionComplete = status.total > 0 && status.collectedCount === status.total ? '<div class="av-memory-complete"><strong>' + ja(status.total + '枚そろった！') + '</strong><p>' + ja('仲間とまた好きな景色へ。再訪 ' + Math.max(0, count(status.completedTrips) - status.collectedCount) + ' 回') + '</p></div>' : '';
    const intro = collectionComplete + '<div class="av-memory-intro"><p>' + ja(status.unlocked ? '好きな場所と景色を選び、10問正解で思い出に。どの教材でも集められるよ。' : 'ことばの王冠を見つけたら、仲間との思い出めぐりが始まるよ。') + '</p><p class="av-memory-caption">' + ruby(selectedTheme.caption, selectedTheme.captionReading) + '</p></div>';
    const ongoing = active ? '<div class="av-memory-ongoing"><div><span class="av-eyebrow">' + ja('いま集めている思い出') + '</span><strong>' + memoryLabel(active) + '</strong><p>' + ja(journeyRemaining(profile)) + '</p></div><button type="button" class="av-memory-primary" data-memory-study>' + ja('続きを学習する') + ' →</button></div>' : '';
    return intro + ongoing + filters + '<div class="av-memory-grid">' + status.cards.filter(card => card.themeId === ui.themeId).map(card => memoryCard(card, profile, false, handlers.wordLabel)).join('') + '</div>';
  }
  function journalPicture(profile, button) {
    if (button.dataset.vehiclePortrait) {
      const vehicle = catalog().vehicles?.find(item => item.id === button.dataset.vehiclePortrait);
      if (!vehicle) return null;
      const mounted = selectedVehicle(profile)?.id === vehicle.id;
      return { french: vehicle.french, name: ruby(vehicle.name, vehicle.reading), image: vehicleArt(vehicle, mounted), alt: mounted ? mountedDescription(vehicle) : vehicle.name + 'のイラスト',
        imageClass: 'av-vehicle-portrait', caption: '<figcaption><span>' + ja(transportDetails[vehicle.id] || vehicle.description) + '</span></figcaption>' };
    }
    const place = nodes().find(item => item.id === (button.dataset.postcard || button.dataset.previewPlace));
    if (!place) return null;
    const found = visited(stateOf(profile), place.id);
    if (button.dataset.postcard && !found) return null;
    const line = found && catalog().sceneryLines?.[place.id]?.[0];
    const caption = line ? '<figcaption>' + companion('idle', 'av-postcard-voice') +
      '<div><strong lang="fr">' + escape(line[0]) + '</strong><span>' + ruby(line[1], line[2]) + '</span></div></figcaption>' :
      '<figcaption class="av-field-caption"><span>' + ruby(place.description || '', place.descriptionReading) + '</span></figcaption>';
    return { place, french: place.french, name: nodeLabel(place), image: art(place), alt: place.name + 'のパノラマ', imageClass: 'av-postcard-panorama', caption };
  }
  function tripPicture({ place, memory }) {
    return {
      place, french: place.french || 'Château des étoiles', name: nodeLabel(place),
      image: art(place), alt: place.name + 'のパノラマ', imageClass: 'av-postcard-panorama av-scene-art',
      caption: '<figcaption><div data-trip-speech aria-live="polite"><span>' +
        ruby('景色','けしき') + 'をタップして、ルモを' + ruby('呼ぼう','よぼう') + '！</span></div>' +
        '<button type="button" data-trip-zoom aria-pressed="false">' + ruby('全体を見る','ぜんたいをみる') + '</button></figcaption>',
      sky: memorySky(memory)
    };
  }
  function bindTripPlay(dialog, place, onSpeak, animated) {
    const stage = dialog.querySelector('.av-trip-stage');
    const play = dialog.querySelector('[data-trip-play]');
    const zoom = dialog.querySelector('[data-trip-zoom]');
    const lumo = play.querySelector('.av-companion');
    const speech = dialog.querySelector('[data-trip-speech]');
    const lines = catalog().sceneryLines?.[place.id] || [];
    const poses = [['look-up', 'look'], ['arrival', 'hop'], ['look-left', 'wave'], ['run', 'hop']];
    let turns = 0;
    zoom.addEventListener('click', () => {
      const wide = zoom.getAttribute('aria-pressed') !== 'true';
      zoom.setAttribute('aria-pressed', String(wide));
      stage.classList.toggle('is-wide', wide);
      zoom.innerHTML = wide ? ruby('大きく見る','おおきくみる') : ruby('全体を見る','ぜんたいをみる');
      dialog.scrollTop = 0;
    });
    play.addEventListener('click', event => {
      const rect = event.detail && play.getBoundingClientRect();
      const x = rect?.width ? (event.clientX - rect.left) / rect.width * 100 : (turns % 2 ? 22 : 74);
      play.style.setProperty('--trip-x', Math.max(0, Math.min(100, x)) + '%');
      const [pose, gesture] = poses[turns % poses.length];
      reactLumo(lumo, pose, gesture, animated);
      const line = lines[turns++ % lines.length];
      if (!line) return;
      speech.innerHTML = '<strong lang="fr">' + escape(line[0]) + '</strong><span>' + ruby(line[1], line[2]) + '</span>';
      onSpeak?.(line[0]);
    });
    return () => reactLumo(lumo, 'correct', 'hop', animated);
  }
  function bindPictureViewer(container, profile, handlers, trip) {
    const dialog = container.querySelector('.av-postcard-dialog');
    let opener;
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
    });
    dialog.addEventListener('close', () => {
      if (!dialog.open && opener && container.contains(opener)) opener.focus({ preventScroll: true });
    });
    container.querySelectorAll('.av-postcard-open').forEach(button => button.addEventListener('click', () => {
      if (dialog.open) return;
      const picture = trip ? tripPicture(trip) : journalPicture(profile, button);
      if (!picture) return;
      const animated = modeOf(stateOf(profile)) === 'rich' && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const image = '<img class="' + picture.imageClass + '" src="' + escape(picture.image) + '" alt="' + escape(picture.alt) + '">';
      const stage = trip ? '<div class="av-trip-stage' + (animated ? ' is-animated' : '') + '" data-site="' + escape(trip.place.id) + '">' +
        '<div class="av-trip-sky' + memoryClass(trip.memory) + '">' + image + picture.sky + '</div>' +
        '<button type="button" data-trip-play aria-label="景色をタップしてルモを呼ぶ"><span>' + walkingLumo(profile, 'idle') + '</span></button></div>' : image;
      const canStamp = picture.place && !picture.place.fictional;
      dialog.innerHTML = '<header><div><small lang="fr">' + escape(picture.french) + '</small><h2 id="' + (trip ? 'av-trip-title' : 'av-postcard-title') + '">' + picture.name +
        '</h2></div><button type="button" class="av-postcard-close" autofocus>' + ruby('閉じる', 'とじる') + ' ×</button></header>' +
        '<figure>' + stage + picture.caption + '</figure>' + (canStamp ? '<div data-postcard-workshop></div>' : '');
      const onPrint = trip && bindTripPlay(dialog, trip.place, handlers.onSpeak, animated);
      if (canStamp && window.PostcardWorkshop) {
        const id = picture.place.id;
        window.PostcardWorkshop.mount(dialog.querySelector('[data-postcard-workshop]'), {
          place: picture.place, art: dialog.querySelector('.av-postcard-panorama'),
          savedStamp: profile.postcardStamps?.[id],
          onSave(selection) {
            if (!handlers.onStamp?.(id, selection)) return false;
            // A tap on the bottom row can scroll the new imprint behind the header.
            const tools = dialog.querySelector('.pw-tools');
            if (tools && dialog.scrollTop && tools.getBoundingClientRect().bottom + dialog.scrollTop <=
                dialog.getBoundingClientRect().bottom) dialog.scrollTop = 0;
            const marker = container.querySelector('[data-stamped-note="' + id + '"]');
            if (marker) {
              const total = window.PostcardWorkshop.selectedIds(selection).length;
              marker.hidden = !total;
              marker.textContent = 'マイスタンプ ' + total + '/3';
            }
            return true;
          },
          onSpeak: handlers.onSpeak, animated, quickStamp: !!trip, onPrint
        });
      }
      dialog.querySelector('.av-postcard-close').addEventListener('click', () => dialog.close());
      opener = button;
      dialog.showModal();
      dialog.scrollTop = 0;
    }));
  }
  function renderJournal(container, profile, handlers) {
    if (!container) return;
    handlers = handlers || {};
    const state = stateOf(profile), tabsOrder = ['places', 'characters', 'vehicles', 'memories'], tab = tabsOrder.includes(handlers.tab) ? handlers.tab : 'places';
    const vehicles = vehicleList(profile), memories = memoryStatus(profile);
    let ui = journalMemory.get(container);
    if (!ui || ui.profileId !== (profile && profile.id)) {
      const active = activeMemory(profile);
      ui = { profileId: profile && profile.id, themeId: active ? active.themeId : (catalog().memoryThemes || [])[0]?.id };
      journalMemory.set(container, ui);
    }
    const placeCount = nodes().filter(item => visited(state, item.id)).length;
    const party = partyOf(profile), roster = journalCharacters(party);
    const charCount = roster.filter(person => metCharacter(person, state)).length;
    const tabDefinitions = [{ id: 'places', name: '名所', count: placeCount, total: nodes().length }, { id: 'characters', name: 'キャラ', count: charCount, total: roster.length }, { id: 'vehicles', name: '乗り物', count: vehicles.filter(item => item.unlocked).length, total: vehicles.length }, { id: 'memories', name: '思い出', count: memories.collectedCount, total: memories.total }];
    const tabs = '<div class="av-journal-tabs" role="tablist" aria-label="図鑑の種類">' + tabDefinitions.map(item => '<button type="button" role="tab" id="av-tab-' + item.id + '" aria-controls="av-journal-content" aria-selected="' + (tab === item.id) + '" tabindex="' + (tab === item.id ? 0 : -1) + '" data-tab="' + item.id + '" data-av-focus="tab-' + item.id + '">' + '<span class="av-tab-label">' + ja(item.name) + '</span><span class="av-tab-count">' + item.count + ' / ' + item.total + '</span></button>').join('') + '</div>';
    const cards = tab === 'memories' ? memoryJournal(profile, ui, handlers) : tab === 'vehicles' ? transportJournal(profile, vehicles, ui) : tab === 'characters' ? partyEntry(party, handlers) + roster.map(person => characterCard(person, state, false, handlers.wordLabel)).join('') : nodes().map(place => {
      const found = visited(state, place.id), record = found && state.visited[place.id];
      const zoomLabel = found ? '絵はがきを広げる' : '景色を下見する';
      const action = found ? 'data-postcard' : 'data-preview-place';
      const expand = '<button type="button" class="av-postcard-open" ' + action + '="' + escape(place.id) + '" aria-haspopup="dialog" aria-label="' + escape(place.name + 'の' + zoomLabel) + '"><span><b aria-hidden="true">⤢</b> ' + ruby(zoomLabel, found ? 'えはがきをひろげる' : 'けしきをしたみする') + '</span></button>';
      const picture = '<img loading="lazy" decoding="async" src="' + escape(art(place)) + '" width="960" height="300" alt="">';
      const location = region(place.regionId);
      const stamped = window.PostcardWorkshop?.selectedIds(profile.postcardStamps?.[place.id]).length || 0;
      const marker = '<span class="av-my-stamp" data-stamped-note="' + escape(place.id) + '"' + (stamped ? '' : ' hidden') + '>マイスタンプ ' + stamped + '/3</span>';
      const label = '<p class="av-field-location"><span>' + nodeLabel(location) + '</span><i aria-hidden="true"> · </i><span lang="fr">' + escape(place.french || '') + '</span>' + marker + '</p>';
      return '<article class="av-postcard' + (found ? ' is-found' : ' is-unfound') + '"><div class="av-postcard-art" data-landmark="' + escape(place.id) + '">' + picture + (found ? placeSeal(place) : '') +
        '<span class="av-field-status">' + ja(found ? '訪問済み' : '未訪問') + '</span>' + expand + '</div><div class="av-postcard-copy">' + label + '<h3>' + nodeLabel(place) + '</h3><p>' + ruby(place.description || '', place.descriptionReading) + '</p>' +
        (found ? learningCard(record.learning, handlers.wordLabel) + placeSources(place) : '') + '<button type="button" class="av-inline-button" data-open-place="' + escape(place.id) + '">' + ja('地図で場所を見る') + ' →</button></div></article>';
    }).join('');
    paint(container, '<section class="av-journal av-mode-' + modeOf(state) + '"><header><p class="av-eyebrow">CARNET DE VOYAGE</p><h2>' + ja(tab === 'memories' ? '仲間との思い出めぐり' : 'わたしの旅の図鑑') + '</h2><p>' + (tab === 'places' ? ruby('気になる景色を開いて、自分のスタンプで絵はがきを作ろう。', 'きになるけしきをひらいて、じぶんのスタンプでえはがきをつくろう。') : ja(tab === 'memories' ? '同じ街にも、新しい眺めが待っている。' : tab === 'vehicles' ? '絵を選んで乗り物を見よう。手に入れたら、ここで乗りかえられるよ。' : '各地で出会ったキャラが、この図鑑に集まります。')) + '</p></header>' + tabs + '<div class="' + (tab === 'memories' ? 'av-memory-content' : 'av-journal-cards') + '" id="av-journal-content" role="tabpanel" aria-labelledby="av-tab-' + tab + '">' + cards + '</div>' + (tab === 'places' || tab === 'vehicles' ? '<dialog class="av-postcard-dialog" aria-labelledby="av-postcard-title"></dialog>' : '') + '</section>');
    if (tab === 'characters') bindParty(container, profile, handlers, safePlace(state), () => renderJournal(container, profile, handlers));
    if (tab === 'places' || tab === 'vehicles') bindPictureViewer(container, profile, handlers);
    const changeTab = next => { if (handlers.onTab) handlers.onTab(next); else renderJournal(container, profile, Object.assign({}, handlers, { tab: next })); };
    connect(container, '[data-tab]', data => changeTab(data.tab));
    container.querySelectorAll('[data-tab]').forEach(button => button.addEventListener('keydown', event => { if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return; event.preventDefault(); const next = event.key === 'Home' ? tabsOrder[0] : event.key === 'End' ? tabsOrder[tabsOrder.length - 1] : tabsOrder[(tabsOrder.indexOf(button.dataset.tab) + (event.key === 'ArrowLeft' ? -1 : 1) + tabsOrder.length) % tabsOrder.length]; changeTab(next); const target = container.querySelector('[data-tab="' + next + '"]'); if (target) target.focus(); }));
    connect(container, '[data-open-place]', data => { if (handlers.onMap) handlers.onMap(data.openPlace); });
    connect(container, '[data-inspect-vehicle]', data => {
      ui.inspectedVehicleId = data.inspectVehicle;
      renderJournal(container, profile, handlers);
    });
    connect(container, '[data-vehicle]', data => {
      if (!handlers.onVehicle || (selectedVehicle(profile)?.id || 'walk') === data.vehicle) return;
      ui.boarding = data.vehicle;
      try { handlers.onVehicle(data.vehicle); }
      finally { delete ui.boarding; }
      container.querySelector('[data-inspect-vehicle="' + data.vehicle + '"]')?.focus({ preventScroll: true });
    });
    connect(container, '[data-memory-theme]', data => { if (!memoryTheme(data.memoryTheme)) return; ui.themeId = data.memoryTheme; renderJournal(container, profile, handlers); });
    memoryActions(container, handlers);
  }
  function roundRoad(route, animate) {
    const from = node(route.from), to = node(route.to);
    const before = 100 * route.beforeUnits / route.requiredUnits, now = 100 * route.progressUnits / route.requiredUnits;
    const label = from.name + 'から' + to.name + 'までの道のり';
    const progress = Math.round(now);
    const valueText = route.kind === 'arrival' ? to.name + 'に到着' : '道のりの' + progress + '％';
    return '<div class="av-route-strip' + (animate && now > before ? ' is-advancing' : '') +
      '" style="--av-before:' + before + '%;--av-now:' + now + '%">' +
      '<div class="av-route-track" role="progressbar" aria-label="' + escape(label) +
      '" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + progress + '" aria-valuetext="' + escape(valueText) + '">' +
      '<i class="av-route-prior" aria-hidden="true"></i><i class="av-route-gain" aria-hidden="true"></i>' +
      '<i class="av-road-ticks" style="--step-width:' + (100 / route.requiredUnits) + '%" aria-hidden="true"></i><i class="av-route-pin" aria-hidden="true"></i></div>' +
      '<div class="av-route-stops"><span><small>' + ja('出発地') + '</small>' + nodeLabel(from) + '</span>' +
      '<span><small>' + ja(route.kind === 'arrival' ? '到着地' : '行き先') + '</small>' + nodeLabel(to) + '</span></div></div>';
  }
  // Both tallies change on the same landing. Expose only their final values to screen readers.
  function hopDigits(steps, start, increment) {
    const digits = Array.from({ length: steps + 1 }, (_, step) => '<span>' + (start + step * increment) + '</span>').join('');
    return '<span class="av-hop-window" aria-hidden="true"><span class="av-hop-digits">' + digits + '</span></span>';
  }
  function roadCounter(steps, replay) {
    return '<div class="av-hop-summary"><span class="av-route-key">' + ja('今回進んだ道') + '</span>' +
      '<strong class="av-hop-total" role="img" aria-label="' + steps + 'マス">' + hopDigits(steps, 0, 1) + 'マス</strong>' +
      (replay ? '<button type="button" class="av-hop-replay" data-replay-road data-av-focus="replay-road" aria-label="ルモの移動をもう一度見る">' +
        '<span aria-hidden="true">↻</span>もういちど</button>' : '') + '</div>';
  }
  // The close view follows the rider. Only stones actually crossed in this
  // round get a beat and an audio cue. The overview keeps the full distance.
  function followRoad(profile, route, revisit, heading) {
    const place = node(route.to), arrived = route.kind === 'arrival';
    const first = Math.max(0, route.beforeUnits - 7);
    const last = Math.min(route.progressUnits + 7, route.requiredUnits);
    let stones = '';
    for (let step = first; step <= last; step++) {
      const offset = step - route.beforeUnits;
      const state = offset <= 0 ? 'is-past' : step <= route.progressUnits ? 'av-hop-stone' : 'is-ahead';
      stones += '<i class="av-round-stone ' + state + '" style="--hop-index:' + offset + '">' + step + '</i>';
    }
    const left = route.requiredUnits - route.beforeUnits;
    const message = arrived
      ? '<h3 class="av-welcome"><span>' + (revisit ? 'おかえり！' : 'おめでとう！') + '</span>' +
        '<span>' + nodeLabel(place) + ja('に到着！') + '</span></h3>'
      : '<div class="av-in-transit"><span class="av-road-note"><span>' + heading + '</span><span aria-hidden="true">' +
        nodeLabel(place) + 'へ</span></span><h3 aria-label="到着まで あと ' + route.remainingUnits + ' マス">' +
        ja('到着まで あと') + ' <b>' + hopDigits(left - route.remainingUnits, left, -1) + '</b> マス</h3></div>';
    return '<div class="av-arrival-banner"><img class="av-arrival-view" src="' + escape(art(place)) + '" alt="">' +
      message + '<div class="av-follow-actor" aria-hidden="true">' + ride(profile, arrived ? 'arrival' : 'idle') + friendSprite(partyOf(profile)?.friend) + '</div>' +
      '<div class="av-follow-road" aria-hidden="true"><div class="av-follow-camera"><div class="av-follow-track">' + stones +
      '</div></div></div></div>';
  }
  function landingSounds(container, options, steps) {
    // CSS owns the timing. A canceled animation (e.g. next round) has no outstanding timers.
    function onLanding(element, animationName, play) {
      element?.addEventListener('animationstart', event => {
        if (event.animationName === animationName && container.contains(element)) play();
      }, { once: true });
    }
    if (options.onStep) container.querySelectorAll('.av-hop-stone').forEach((stone, index) =>
      onLanding(stone, 'av-hop-land', () => options.onStep(index + 1, steps)));
    if (options.onArrival) onLanding(container.querySelector('.av-welcome'), 'av-welcome-pop', options.onArrival);
  }
  function roundRoadStatus(route) {
    const portion = route.progressUnits / route.requiredUnits;
    if (portion === 0) return 'ここから出発';
    if (portion >= 0.75) return 'もうすぐ到着！';
    if (portion > 0.5) return '道のりの半分をこえたよ';
    if (portion === 0.5) return '道のりのちょうど半分';
    if (portion >= 0.4) return '道のりの半分まであと少し';
    return '行き先へ向かっているよ';
  }
  function candidateLink(preview, currentPlace) {
    const changeTown = preview.from !== currentPlace;
    const origin = changeTown ? nodeLabel(node(preview.from)) + ja('から出発') + ' · ' : '';
    return '<button type="button" class="av-distance-map" data-round-map="' + escape(changeTown ? preview.from : preview.to) +
      '" data-av-focus="round-map">' + origin + ja('次の行き先') + ' · ' + nodeLabel(node(preview.to)) + '<span aria-hidden="true"> →</span></button>';
  }
  function renderRoundTravel(container, profile, options = {}) {
    if (!container) return;
    if (!health(profile).ok || !window.Adventure?.getRoundTravel) return paint(container, '');
    const state = stateOf(profile), route = window.Adventure.getRoundTravel(profile, options);
    const motion = modeOf(state) === 'rich' && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let kind, caption, heading, status = '', scene, strip = '', link = '', steps = 0, animate = false;
    if (route && route.kind !== 'preview') {
      kind = route.kind;
      steps = route.progressUnits - route.beforeUnits;
      animate = motion && options.animate && (steps > 0 || kind === 'arrival');
      caption = '今回の道のり';
      if (kind === 'arrival') {
        const banked = Math.min(count(state.pendingUnits), count(options.earned) - steps);
        if (options.guided && banked > 0) status = '残りの' + banked + 'マスは地図で使えるよ。';
        else if (!options.guided && route.nextStop && state.pendingUnits) status = '次の道へ ' + state.pendingUnits + ' マス持ち越し。';
      } else {
        heading = ja(roundRoadStatus(route));
      }
      strip = roundRoad(route, animate);
      if (route.nextStop) link = candidateLink(route.nextStop, route.to);
    } else if (route) {
      // Banked learning opens routes on the map. The traveler stays at this stop until one is chosen.
      kind = 'preview';
      scene = node(state.currentNodeId);
      caption = '現在地';
      heading = nodeLabel(scene);
      status = options.guided ? '次の10問で新しい道に出発！' :
        state.pendingUnits ? '次の道に使えるのは ' + state.pendingUnits + ' マス。' : '次に進む道を選ぼう。';
      link = candidateLink(route, scene.id);
    } else {
      const memories = memoryStatus(profile);
      const memory = memories.cards.find(card => card.id === memories.activeId ||
        (card.collected && options.memoryCompleted?.includes(card.id)));
      const finale = finaleStatus(profile);
      if (memory) {
        kind = 'memory';
        scene = node(memory.placeId);
        caption = '思い出めぐり';
        heading = memoryLabel(memory);
        status = 'この場所で思い出を集めているよ。';
        if (options.memoryCompleted?.includes(memory.id) && memory.collected) {
          status = memory.completions > 1 ? 'またこの景色を楽しめたよ！' : '図鑑に新しい思い出ができたよ！';
        }
      } else if (finale.active || (options.finaleCompleted && finale.completed)) {
        kind = 'finale';
        scene = catalog().finale;
        caption = '最後の宝探し';
        heading = nodeLabel(scene);
        status = finale.completed ? '宝箱を開けたよ！' : '仲間たちと宝探しの途中だよ。';
      } else if (nodes().every(place => visited(state, place.id))) {
        kind = 'complete';
        scene = node(state.currentNodeId);
        caption = '現在地';
        heading = nodeLabel(scene);
        status = 'すべての名所を訪ねたよ！';
      } else {
        return paint(container, '');
      }
    }
    const picture = scene ? '<img class="av-distance-scene" src="' + escape(art(scene)) + '" alt="" width="160" height="96">' : '';
    const summary = steps ? roadCounter(steps, motion) : '<p class="av-distance-label">' + ja(caption) + '</p>';
    let title = '<h3>' + heading + '</h3>';
    if (kind === 'arrival' || kind === 'travel') title = followRoad(profile, route, options.revisit, heading);
    paint(container, '<section class="av-round-distance' + (animate ? ' is-walking' : '') + '" data-journey="' + kind +
      '" style="--av-hops:' + steps + '" aria-label="旅の道のり">' + picture +
      '<div class="av-distance-copy">' + summary + title +
      (status ? '<p class="av-distance-status">' + ja(status) + '</p>' : '') + '</div>' + strip + link + '</section>');
    if (animate) landingSounds(container, options, steps);
    connect(container, '[data-replay-road]', () =>
      renderRoundTravel(container, profile, { ...options, animate: true, onStep: null, onArrival: null }));
    connect(container, '[data-round-map]', data => { if (options.onMap) options.onMap(data.roundMap); });
  }
  function renderResult(container, profile, options) {
    if (!container) return;
    options = options || {};
    const state = stateOf(profile), mode = modeOf(state), earned = count(options.earned), arrivals = Array.isArray(options.arrivals) ? Array.from(new Set(options.arrivals)) : [];
    const finale = finaleStatus(profile), definition = catalog().finale, finaleCompleted = !!(options.finaleCompleted && finale.completed && definition), memories = memoryStatus(profile);
    const memoryRewards = Array.from(new Set(Array.isArray(options.memoryCompleted) ? options.memoryCompleted : [])).map(id => memories.cards.find(card => card.id === id && card.collected)).filter(Boolean);
    const memory = memoryRewards.at(-1) || activeMemory(profile);
    const arrived = arrivals.length > 0, place = memory ? node(memory.placeId) : (finaleCompleted || finale.active) && definition ? definition : arrived ? node(arrivals[arrivals.length - 1]) : safePlace(state);
    const revisit = arrived && options.revisit, firstVisit = arrived && !revisit;
    const party = partyOf(profile);
    const firstStops = Array.isArray(options.newVisits) ? options.newVisits : firstVisit ? arrivals : [];
    const encounters = journalCharacters(party).filter(person => firstStops.includes(person.placeId) && metCharacter(person, state));
    const earnedOutfits = party?.outfits.filter(item => item.unlocked && item.required > options.startUnits) || [];
    const growth = earnedOutfits.map(item => '<div class="party-unlock av-mode-' + mode + '"><img src="' + escape(item.asset) + '" alt="">' +
      '<div><small>ルモ Lv.' + (party.outfits.indexOf(item) + 1) + '</small><strong>' + ruby(item.name, item.reading) + ja('を手に入れた！') + '</strong></div></div>').join('');
    const invitation = (growth || encounters.length) && options.onJournal ? '<button type="button" class="av-detail-primary" data-result-party>' +
      ruby('着替え・仲間', 'きがえ・なかま') + ' →</button>' : '';
    const newVehicles = vehicleList(profile).filter(vehicle => vehicle.unlocked && Array.isArray(options.vehicleUnlocks) && options.vehicleUnlocks.includes(vehicle.id));
    const heading = memoryRewards.length ? '仲間との思い出ができた！' : memory ? memory.name : finaleCompleted ? '宝箱を開けた！' : arrived ? nodeName(place.id) + (revisit ? 'を再訪！' : 'に到着！') : finale.active ? '空の城へ、一歩ずつ' : state?.activeLeg ? nodeName(state.activeLeg.to) + 'へ移動中' : '次の旅への準備';
    const treasure = finaleCompleted ? '<div class="av-treasure-display av-result-treasure"><img src="' + escape((definition.treasureAsset || ASSETS + 'treasure-crown.svg') + '?v=66') + '" alt="' + escape(definition.treasureName || 'ことばの王冠') + '" width="320" height="220"><div><p class="av-eyebrow">' + ja('最後の宝探しを達成') + '</p><h3>' + ruby(definition.treasureName || 'ことばの王冠', definition.treasureReading) + '</h3><p>' + ja('出会った仲間、乗り物、集めた言葉。全部がこの宝箱につながったよ。') + '</p></div></div>' : '';
    const vehicleRewards = newVehicles.length ? '<section class="av-vehicle-rewards"><h3>' + ja('新しい乗り物を手に入れた！') + '</h3><div>' + newVehicles.map(vehicleRewardCard).join('') + '</div><button type="button" class="av-detail-primary" data-result-vehicles>' + ja('乗り物を選ぶ') + ' →</button></section>' : '';
    const summary = memoryRewards.length ? '集めた景色をホームに飾ろう。また同じ場所へ訪ねることもできるよ。' : memory ? '思い出の続きを、好きな教材で。' : finaleCompleted ? '宝探しの記録は、地図にいつでも残っているよ。' : arrived ? place.description || '' : earned > 0 ? '旅の進みを記録したよ' : '答えを確かめて、また次へ';
    const rewards = memoryRewards.length ? '<section class="av-memory-rewards" aria-label="今回の思い出">' + memoryRewards.map(card => memoryCard(card, profile, true, options.wordLabel)).join('') + '<button type="button" class="av-memory-primary" data-result-memories>' + ja('次の思い出を選ぶ') + ' →</button></section>' : '';
    const resultOpener = '<button type="button" class="av-postcard-open av-result-open" data-result-picture="' + escape(place.id) +
      '" aria-haspopup="dialog" aria-label="' + escape(place.name) + 'の景色を大きくしてルモと遊ぶ"><span><b aria-hidden="true">⤢</b> ' +
      ruby('景色で遊ぶ','けしきであそぶ') + '</span></button>';
    const resultDialog = '<dialog class="av-postcard-dialog av-trip-dialog" aria-labelledby="av-trip-title"></dialog>';
    paint(container, '<section class="av-result av-mode-' + mode + (arrived || finaleCompleted || memoryRewards.length ? ' av-reaction-arrival' : '') + '" aria-label="旅の記録"><div class="av-result-landscape' + memoryClass(memory) + '"><img class="av-scene-art" src="' + escape(art(place)) + '" alt="' + escape(place.name) + '" width="960" height="300">' + memorySky(memory) + friendSprite(party?.friend) + ride(profile, arrived || finaleCompleted || memoryRewards.length ? 'arrival' : 'idle') + (firstVisit && !memory && !finale.active && !finaleCompleted && visited(state, place.id) ? placeSeal(place) : '') + '<span class="av-result-tag">' + (memory ? 'SOUVENIRS DE VOYAGE' : finaleCompleted ? 'TRÉSOR DÉCOUVERT' : finale.active ? 'LE DERNIER TRÉSOR' : revisit ? 'BON RETOUR' : arrived ? 'NOUVELLE ESCALE' : 'EN CHEMIN') + '</span>' + resultOpener + '</div><div class="av-result-copy"><p class="av-eyebrow">' + ja(memory ? '仲間との思い出めぐり' : finaleCompleted ? '空想の物語' : '今回の旅') + '</p><h3>' + ja(heading) + '</h3><p>' + ja(summary) + '</p>' + treasure + (firstVisit && !finaleCompleted && state && state.visited[place.id] ? learningCard(state.visited[place.id].learning) : '') + '</div></section>' + growth + rewards + (encounters.length ? '<section class="av-result-encounters"><h3>' + ja('旅先で、新しい出会い') + '</h3>' + encounters.map(person => characterCard(person, state, true)).join('') + '</section>' : '') + invitation + vehicleRewards + resultDialog);
    bindPictureViewer(container, profile, options, { place, memory });
    connect(container, '[data-result-party]', () => options.onJournal('characters'));
    connect(container, '[data-open-place]', data => { if (options.onMap) options.onMap(data.openPlace); });
    connect(container, '[data-result-vehicles]', () => { if (options.onJournal) options.onJournal('vehicles'); });
    connect(container, '[data-result-memories]', () => { if (options.onJournal) options.onJournal('memories'); });
    memoryActions(container, options);
  }
  window.AdventureView = Object.freeze({ renderMap: renderMap, renderScene: renderScene, renderResult: renderResult, renderRoundTravel: renderRoundTravel, renderJournal: renderJournal, renderHomePreview: renderHomePreview, renderNextStep: renderNextStep, reactLumo: reactLumo });
}());
