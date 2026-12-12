(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./ui-ja.js'));
  else root.PostcardWorkshop = factory(root.UIJa);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (UIJa) {
  'use strict';

  const stamps = [
    { id: 'sun', name: '太陽', reading: 'たいよう' },
    { id: 'heart', name: 'ハート', reading: 'ハート' },
    { id: 'star', name: '流れ星', reading: 'ながれぼし' }
  ];
  const stampIds = Object.freeze(stamps.map(stamp => stamp.id));
  // Each place has three postcard lines: a detail in the light, a favourite,
  // and a little wish. They describe the picture or imagine a visit.
  const messages = {
    trocadero: [
      ['Le soleil brille sur les fontaines.', '噴水が、お日さまできらきら。', 'ふんすいが、おひさまできらきら。'],
      ['J’aime ce jardin !', 'この庭、だいすき！', 'このにわ、だいすき！'],
      ['Un jour, on viendra ici ensemble.', 'いつか、ここにいっしょに来ようね。', 'いつか、ここにいっしょにこようね。']
    ],
    seine: [
      ['Le pont se reflète dans l’eau.', '橋が水に映っているよ。', 'はしがみずにうつっているよ。'],
      ['J’aime regarder passer les bateaux.', '船が通るのを眺めるのがすき。', 'ふねがとおるのをながめるのがすき。'],
      ['Où va ce petit bateau ?', 'あの小さな船、どこへ行くのかな？', 'あのちいさなふね、どこへいくのかな？']
    ],
    eiffel: [
      ['La tour se dessine dans le ciel.', '空に塔の形がくっきり。', 'そらにとうのかたちがくっきり。'],
      ['Je dessine la tour pour toi.', 'きみに塔の絵をかくね。', 'きみにとうのえをかくね。'],
      ['J’aimerais voir Paris d’en haut.', '上からパリを見てみたいな。', 'うえからパリをみてみたいな。']
    ],
    'champ-de-mars': [
      ['Quelle belle journée pour un pique-nique !', 'ピクニックにぴったりの日だね！', 'ピクニックにぴったりのひだね！'],
      ['Il y a une place pour toi sur l’herbe.', '芝生に、きみの場所もあるよ。', 'しばふに、きみのばしょもあるよ。'],
      ['Et si on comptait les nuages ?', 'いっしょに雲を数えてみる？', 'いっしょにくもをかぞえてみる？']
    ],
    'mont-saint-michel': [
      ['Regarde le village sur le rocher !', '見て、岩の上に村があるよ！', 'みて、いわのうえにむらがあるよ！'],
      ['J’aime les petites rues du village.', '村の小さな路地がお気に入り。', 'むらのちいさなろじがおきにいり。'],
      ['Montons tout en haut !', 'いちばん上まで登ってみよう！', 'いちばんうえまでのぼってみよう！']
    ],
    chambord: [
      ['Une cheminée, deux cheminées… Il y en a partout !', '煙突が一つ、二つ……あっちにもこっちにも！', 'えんとつがひとつ、ふたつ……あっちにもこっちにも！'],
      ['J’adore les tours de ce château.', 'このお城の塔がだいすき。', 'このおしろのとうがだいすき。'],
      ['Quel escalier vas-tu prendre ?', 'きみはどの階段を登る？', 'きみはどのかいだんをのぼる？']
    ],
    marseille: [
      ['Les bateaux brillent au soleil.', 'お日さまの光で船がきらきら。', 'おひさまのひかりでふねがきらきら。'],
      ['Mon bateau préféré, c’est celui-là !', 'お気に入りの船は、あれ！', 'おきにいりのふねは、あれ！'],
      ['Et si on partait en mer ?', 'いっしょに海に出てみる？', 'いっしょにうみにでてみる？']
    ],
    versailles: [
      ['La lumière danse dans les miroirs.', '鏡の中で光が踊っているよ。', 'かがみのなかでひかりがおどっているよ。'],
      ['Je te garde une place dans le jardin.', '庭にきみの場所をとっておくね。', 'にわにきみのばしょをとっておくね。'],
      ['Où mène cette allée ?', 'この並木道、どこに続くのかな？', 'このなみきみち、どこにつづくのかな？']
    ],
    'arc-de-triomphe': [
      ['Du ciel bleu sous l’arc !', '門の下からのぞく青い空！', 'もんのしたからのぞくあおいそら！'],
      ['J’aime la forme de cette grande arche.', 'この大きなアーチの形がすき。', 'このおおきなアーチのかたちがすき。'],
      ['Quelle avenue allons-nous suivre ?', 'どの大通りを歩こうか？', 'どのおおどおりをあるこうか？']
    ],
    louvre: [
      ['La pyramide attrape le soleil.', 'ピラミッドが、お日さまの光をつかまえた。', 'ピラミッドが、おひさまのひかりをつかまえた。'],
      ['Je te dessine un triangle de verre.', 'きみにガラスの三角をかくね。', 'きみにガラスのさんかくをかくね。'],
      ['Quel tableau aimerais-tu voir ?', 'きみはどんな絵を見たい？', 'きみはどんなえをみたい？']
    ],
    'notre-dame': [
      ['La lumière traverse le vitrail.', 'ステンドグラスを光が通りぬけるよ。', 'ステンドグラスをひかりがとおりぬけるよ。'],
      ['J’aime ces deux tours côte à côte.', 'なかよく並んだ二つの塔がすき。', 'なかよくならんだふたつのとうがすき。'],
      ['Écoutons les cloches ensemble.', 'いっしょに鐘の音を聞こうよ。', 'いっしょにかねのおとをきこうよ。']
    ],
    caen: [
      ['J’ai dessiné la tour blanche de l’hôpital.', '病院の白い塔を描いたよ。', 'びょういんのしろいとうをかいたよ。'],
      ['J’aime les zigzags de cette muraille.', 'この城壁のぎざぎざがすき。', 'このじょうへきのぎざぎざがすき。'],
      ['Qu’y a-t-il derrière cette porte ?', 'この門の向こうには何があるかな？', 'このもんのむこうにはなにがあるかな？']
    ],
    strasbourg: [
      ['Sur l’eau, les maisons sont à l’envers !', '水の上では、家がさかさまだよ！', 'みずのうえでは、いえがさかさまだよ！'],
      ['J’aime les maisons au bord de l’eau.', '水辺に並ぶ家がすき。', 'みずべにならぶいえがすき。'],
      ['Allons voir de l’autre côté du pont !', '橋の向こうを見に行こう！', 'はしのむこうをみにいこう！']
    ]
  };

  function isStamp(id) { return stampIds.includes(id); }

  function getMessage(placeId, stampId) {
    if (!Object.hasOwn(messages, placeId) || !isStamp(stampId)) return null;
    const [fr, meaning, reading] = messages[placeId][stampIds.indexOf(stampId)];
    return { fr, meaning, reading };
  }

  function motif(id) {
    return '<span class="pw-motif pw-' + id + '" aria-hidden="true"><i></i></span>';
  }

  function mount(container, { place, art, savedStamp, onSave, onSpeak, animated, quickStamp = false, onPrint }) {
    if (!container || !art || !place || !Object.hasOwn(messages, place.id)) return;
    const ruby = UIJa.ruby;
    const doc = container.ownerDocument;
    const picture = doc.createElement('div');
    picture.className = 'pw-picture';
    picture.dataset.place = place.id;
    art.replaceWith(picture);
    picture.appendChild(art);
    const imprint = doc.createElement('span');
    imprint.className = 'pw-imprint';
    imprint.hidden = true;
    imprint.setAttribute('data-postcard-imprint', '');
    imprint.setAttribute('aria-hidden', 'true');
    picture.appendChild(imprint);

    let saved = isStamp(savedStamp) ? savedStamp : null;
    let choice = saved || (quickStamp ? null : 'sun');
    let printed = saved;
    const heading = quickStamp ? 'スタンプを' + ruby('押そう','おそう') : ruby('わたしの絵はがき','わたしのえはがき');
    const printButton = quickStamp ? '' : '<button type="button" data-postcard-print>スタンプを' + ruby('押す','おす') + '</button>';
    container.innerHTML = '<section class="pw-workbench"' + (quickStamp ? ' data-quick-stamp' : '') + ' aria-label="わたしの絵はがき"><h3>' + heading + '</h3>' +
      '<div class="pw-tools"><div class="pw-stamps" role="group" aria-label="スタンプの絵柄">' + stamps.map(stamp =>
        '<button type="button" class="pw-stamp" data-stamp-choice="' + stamp.id + '" aria-pressed="' + (choice === stamp.id) + '">' +
        motif(stamp.id) + '<span>' + ruby(stamp.name, stamp.reading) + '</span></button>').join('') + '</div>' +
      printButton + '</div>' +
      '<div class="pw-note"><div class="pw-message" role="status" aria-live="polite" aria-atomic="true"></div>' +
      '<button type="button" data-postcard-listen hidden aria-label="絵はがきのフランス語を聞く">♪ ' + ruby('聞く','きく') + '</button></div>' +
      '<p class="pw-save-error" role="status" hidden></p></section>';
    const note = container.querySelector('.pw-note');
    const message = container.querySelector('.pw-message');
    const listen = container.querySelector('[data-postcard-listen]');
    const error = container.querySelector('.pw-save-error');
    const choices = container.querySelectorAll('[data-stamp-choice]');

    function showPrint(id, animate) {
      const line = getMessage(place.id, id);
      imprint.dataset.ink = id;
      imprint.innerHTML = '<span class="pw-stamp-face">' + motif(id) + '</span>';
      if (animate) imprint.firstElementChild.classList.add('pw-just-pressed');
      imprint.hidden = false;
      note.setAttribute('data-printed', '');
      listen.hidden = typeof onSpeak !== 'function';
      message.innerHTML = '<p lang="fr"></p><p lang="ja">' + ruby(line.meaning, line.reading) + '</p>';
      message.firstElementChild.textContent = line.fr;
    }

    function printChoice() {
      printed = choice;
      showPrint(printed, animated);
      onPrint?.(printed);
      if (printed !== saved && onSave && onSave(printed) !== false) saved = printed;
      error.hidden = saved === printed || !onSave;
      if (!error.hidden) error.innerHTML = ruby('保存できなかったよ。もう一度スタンプを押してみてね。','ほぞんできなかったよ。もういちどスタンプをおしてみてね。');
    }

    if (saved) showPrint(saved, false);
    choices.forEach(button => button.addEventListener('click', () => {
      choice = button.dataset.stampChoice;
      choices.forEach(other => other.setAttribute('aria-pressed', String(other === button)));
      if (quickStamp) printChoice();
    }));
    if (!quickStamp) container.querySelector('[data-postcard-print]').addEventListener('click', printChoice);
    listen.addEventListener('click', () => {
      if (printed && onSpeak) onSpeak(getMessage(place.id, printed).fr);
    });
  }

  return Object.freeze({ mount, stampIds, isStamp, getMessage });
});
