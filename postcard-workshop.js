(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./ui-ja.js'));
  else root.PostcardWorkshop = factory(root.UIJa);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (UIJa) {
  'use strict';

  const stamps = [
    { id: 'sun', name: '太陽', reading: 'たいよう' },
    { id: 'heart', name: 'ハート', reading: 'ハート' },
    { id: 'star', name: '流れ星', reading: 'ながれぼし' },
    { id: 'balloon', name: '気球', reading: 'ききゅう' },
    { id: 'croissant', name: 'クロワッサン', reading: 'クロワッサン' },
    { id: 'paw', name: '足あと', reading: 'あしあと' }
  ];
  const stampIds = Object.freeze(stamps.map(stamp => stamp.id));
  // Each place follows stamp order: sunlight, a favourite, a wish,
  // a view from a balloon, a snack and a trail of little paws.
  const messages = {
    trocadero: [
      ['Le soleil brille sur les fontaines.', '噴水が、お日さまできらきら。', 'ふんすいが、おひさまできらきら。'],
      ['J’aime ce jardin !', 'この庭、だいすき！', 'このにわ、だいすき！'],
      ['Un jour, on viendra ici ensemble.', 'いつか、ここにいっしょに来ようね。', 'いつか、ここにいっしょにこようね。'],
      ['En ballon, au-dessus des fontaines !', '気球でふわり、噴水の上へ！', 'ききゅうでふわり、ふんすいのうえへ！'],
      ['Un croissant face à la tour Eiffel ?', 'エッフェル塔を見ながらクロワッサン、どう？', 'エッフェルとうをみながらクロワッサン、どう？'],
      ['Tu vois les traces de mes pattes mouillées ?', 'ぬれた足でぺたぺた。ルモの足あと、見える？', 'ぬれたあしでぺたぺた。ルモのあしあと、みえる？']
    ],
    seine: [
      ['Le pont se reflète dans l’eau.', '橋が水に映っているよ。', 'はしがみずにうつっているよ。'],
      ['J’aime regarder passer les bateaux.', '船が通るのを眺めるのがすき。', 'ふねがとおるのをながめるのがすき。'],
      ['Où va ce petit bateau ?', 'あの小さな船、どこへ行くのかな？', 'あのちいさなふね、どこへいくのかな？'],
      ['Ma montgolfière suit la Seine.', 'ルモの気球はセーヌ川にそってふわふわ。', 'ルモのききゅうはセーヌがわにそってふわふわ。'],
      ['On partage un croissant sur le pont ?', '橋の上でクロワッサンを半分こしようか？', 'はしのうえでクロワッサンをはんぶんこしようか？'],
      ['Ces petits pas sur le quai, c’est moi !', '川岸の小さな足音、ルモだよ！', 'かわぎしのちいさなあしおと、ルモだよ！']
    ],
    eiffel: [
      ['La tour se dessine dans le ciel.', '空に塔の形がくっきり。', 'そらにとうのかたちがくっきり。'],
      ['Je dessine la tour pour toi.', 'きみに塔の絵をかくね。', 'きみにとうのえをかくね。'],
      ['J’aimerais voir Paris d’en haut.', '上からパリを見てみたいな。', 'うえからパリをみてみたいな。'],
      ['Une montgolfière vole plus haut que la tour !', '気球が塔より高く飛んでいるよ！', 'ききゅうがとうよりたかくとんでいるよ！'],
      ['J’ai dessiné un croissant au sommet !', '塔のてっぺんにクロワッサンを描いたよ！', 'とうのてっぺんにクロワッサンをかいたよ！'],
      ['Mes petites traces au pied de la grande tour !', '大きな塔の足もとに、小さな足あと！', 'おおきなとうのあしもとに、ちいさなあしあと！']
    ],
    'champ-de-mars': [
      ['Quelle belle journée pour un pique-nique !', 'ピクニックにぴったりの日だね！', 'ピクニックにぴったりのひだね！'],
      ['Il y a une place pour toi sur l’herbe.', '芝生に、きみの場所もあるよ。', 'しばふに、きみのばしょもあるよ。'],
      ['Et si on comptait les nuages ?', 'いっしょに雲を数えてみる？', 'いっしょにくもをかぞえてみる？'],
      ['Vu du ciel, le parc est un grand tapis vert.', '空から見ると、公園は大きな緑のじゅうたん。', 'そらからみると、こうえんはおおきなみどりのじゅうたん。'],
      ['Un croissant se cache dans le panier !', 'かごにクロワッサンがかくれてる！', 'かごにクロワッサンがかくれてる！'],
      ['L’herbe me chatouille les pattes !', '芝生が足をくすぐるよ！', 'しばふがあしをくすぐるよ！']
    ],
    'mont-saint-michel': [
      ['Regarde le village sur le rocher !', '見て、岩の上に村があるよ！', 'みて、いわのうえにむらがあるよ！'],
      ['J’aime les petites rues du village.', '村の小さな路地がお気に入り。', 'むらのちいさなろじがおきにいり。'],
      ['Montons tout en haut !', 'いちばん上まで登ってみよう！', 'いちばんうえまでのぼってみよう！'],
      ['Du ciel, on dirait un château de sable !', '空から見ると砂のお城みたい！', 'そらからみるとすなのおしろみたい！'],
      ['Un croissant tout chaud en haut de la rue !', '坂の上でほかほかのクロワッサン！', 'さかのうえでほかほかのクロワッサン！'],
      ['La mer a effacé mes traces !', '海がルモの足あとを消しちゃった！', 'うみがルモのあしあとをけしちゃった！']
    ],
    chambord: [
      ['Une cheminée, deux cheminées… Il y en a partout !', '煙突が一つ、二つ……あっちにもこっちにも！', 'えんとつがひとつ、ふたつ……あっちにもこっちにも！'],
      ['J’adore les tours de ce château.', 'このお城の塔がだいすき。', 'このおしろのとうがだいすき。'],
      ['Quel escalier vas-tu prendre ?', 'きみはどの階段を登る？', 'きみはどのかいだんをのぼる？'],
      ['En ballon, je compte les cheminées !', '気球に乗って煙突を数えるよ！', 'ききゅうにのってえんとつをかぞえるよ！'],
      ['Un croissant pour chaque tour du château !', 'お城の塔に、一つずつクロワッサン！', 'おしろのとうに、ひとつずつクロワッサン！'],
      ['Mes pas tournent avec l’escalier !', '階段にそって足あともぐるぐる！', 'かいだんにそってあしあともぐるぐる！']
    ],
    marseille: [
      ['Les bateaux brillent au soleil.', 'お日さまの光で船がきらきら。', 'おひさまのひかりでふねがきらきら。'],
      ['Mon bateau préféré, c’est celui-là !', 'お気に入りの船は、あれ！', 'おきにいりのふねは、あれ！'],
      ['Et si on partait en mer ?', 'いっしょに海に出てみる？', 'いっしょにうみにでてみる？'],
      ['Du ciel, les bateaux ont l’air de jouets.', '空から見ると船がおもちゃみたい。', 'そらからみるとふねがおもちゃみたい。'],
      ['Ce goéland regarde mon croissant !', 'あのカモメ、ルモのクロワッサンを見てる！', 'あのカモメ、ルモのクロワッサンをみてる！'],
      ['Je suis les traces du chat du port.', '港の猫の足あとをたどるよ。', 'みなとのねこのあしあとをたどるよ。']
    ],
    versailles: [
      ['La lumière danse dans les miroirs.', '鏡の中で光が踊っているよ。', 'かがみのなかでひかりがおどっているよ。'],
      ['Je te garde une place dans le jardin.', '庭にきみの場所をとっておくね。', 'にわにきみのばしょをとっておくね。'],
      ['Où mène cette allée ?', 'この並木道、どこに続くのかな？', 'このなみきみち、どこにつづくのかな？'],
      ['Du ciel, le jardin ressemble à un dessin.', '空から見ると、お庭が一枚の絵みたい。', 'そらからみると、おにわがいちまいのえみたい。'],
      ['Un croissant et son reflet, ça fait deux !', 'クロワッサンが鏡に映って、二つになった！', 'クロワッサンがかがみにうつって、ふたつになった！'],
      ['Mes traces vont d’une fontaine à l’autre.', '噴水から噴水へ、ルモの足あとが続くよ。', 'ふんすいからふんすいへ、ルモのあしあとがつづくよ。']
    ],
    'arc-de-triomphe': [
      ['Du ciel bleu sous l’arc !', '門の下からのぞく青い空！', 'もんのしたからのぞくあおいそら！'],
      ['J’aime la forme de cette grande arche.', 'この大きなアーチの形がすき。', 'このおおきなアーチのかたちがすき。'],
      ['Quelle avenue allons-nous suivre ?', 'どの大通りを歩こうか？', 'どのおおどおりをあるこうか？'],
      ['D’en haut, les avenues forment une étoile !', '上から見ると、大通りが星の形だよ！', 'うえからみると、おおどおりがほしのかたちだよ！'],
      ['Mon croissant aussi forme un arc !', 'ルモのクロワッサンもアーチの形だよ！', 'ルモのクロワッサンもアーチのかたちだよ！'],
      ['Mes petits pas résonnent sous l’Arc.', '門の下で、小さな足音がひびくよ。', 'もんのしたで、ちいさなあしおとがひびくよ。']
    ],
    louvre: [
      ['La pyramide attrape le soleil.', 'ピラミッドが、お日さまの光をつかまえた。', 'ピラミッドが、おひさまのひかりをつかまえた。'],
      ['Je te dessine un triangle de verre.', 'きみにガラスの三角をかくね。', 'きみにガラスのさんかくをかくね。'],
      ['Quel tableau aimerais-tu voir ?', 'きみはどんな絵を見たい？', 'きみはどんなえをみたい？'],
      ['Un ballon tout rond, une pyramide pointue !', 'まんまる気球に、とんがりピラミッド！', 'まんまるききゅうに、とんがりピラミッド！'],
      ['Je vais peindre un croissant doré.', 'こんがり金色のクロワッサンを描くよ。', 'こんがりきんいろのクロワッサンをかくよ。'],
      ['Sur mon dessin, mes traces mènent au musée.', 'ルモの絵には、美術館まで続く足あと。', 'ルモのえには、びじゅつかんまでつづくあしあと。']
    ],
    'notre-dame': [
      ['La lumière traverse le vitrail.', 'ステンドグラスを光が通りぬけるよ。', 'ステンドグラスをひかりがとおりぬけるよ。'],
      ['J’aime ces deux tours côte à côte.', 'なかよく並んだ二つの塔がすき。', 'なかよくならんだふたつのとうがすき。'],
      ['Écoutons les cloches ensemble.', 'いっしょに鐘の音を聞こうよ。', 'いっしょにかねのおとをきこうよ。'],
      ['De là-haut, on entend les cloches ?', '空の上でも鐘の音が聞こえるかな？', 'そらのうえでもかねのおとがきこえるかな？'],
      ['Deux tours, deux croissants. Un pour toi !', '塔が二つ、クロワッサンも二つ。一つはきみに！', 'とうがふたつ、クロワッサンもふたつ。ひとつはきみに！'],
      ['Sous le vitrail, mes pattes sont bleues !', 'ステンドグラスの下で、足が青くなったよ！', 'ステンドグラスのしたで、あしがあおくなったよ！']
    ],
    caen: [
      ['J’ai dessiné la tour blanche de l’hôpital.', '病院の白い塔を描いたよ。', 'びょういんのしろいとうをかいたよ。'],
      ['J’aime les zigzags de cette muraille.', 'この城壁のぎざぎざがすき。', 'このじょうへきのぎざぎざがすき。'],
      ['Qu’y a-t-il derrière cette porte ?', 'この門の向こうには何があるかな？', 'このもんのむこうにはなにがあるかな？'],
      ['Du ciel, je vois le château et la tour blanche !', '空から、お城も白い塔も見えるよ！', 'そらから、おしろもしろいとうもみえるよ！'],
      ['Un croissant à l’ombre des remparts ?', '城壁のかげでクロワッサン、どう？', 'じょうへきのかげでクロワッサン、どう？'],
      ['Mes traces s’arrêtent à la porte du château.', 'お城の門で、ルモの足あとがぴたり。', 'おしろのもんで、ルモのあしあとがぴたり。']
    ],
    strasbourg: [
      ['Sur l’eau, les maisons sont à l’envers !', '水の上では、家がさかさまだよ！', 'みずのうえでは、いえがさかさまだよ！'],
      ['J’aime les maisons au bord de l’eau.', '水辺に並ぶ家がすき。', 'みずべにならぶいえがすき。'],
      ['Allons voir de l’autre côté du pont !', '橋の向こうを見に行こう！', 'はしのむこうをみにいこう！'],
      ['Deux montgolfières ? Oh, c’est un reflet !', '気球が二つ？ あっ、水に映ってるんだ！', 'ききゅうがふたつ？ あっ、みずにうつってるんだ！'],
      ['Ça sent les croissants de l’autre côté du pont !', '橋の向こうからクロワッサンのいいにおい！', 'はしのむこうからクロワッサンのいいにおい！'],
      ['Des traces de canard à côté des miennes !', 'ルモの足あとのとなりに、カモの足あと！', 'ルモのあしあとのとなりに、カモのあしあと！']
    ]
  };

  function isStamp(id) { return stampIds.includes(id); }

  // v87 stores the single stamp as a string. Keep that format for one,
  // use the printing order for two or three and send [] to clear a card.
  const limit = 3;
  function isSelection(value) {
    if (isStamp(value)) return true;
    return Array.isArray(value) && value.length !== 1 && value.length <= limit &&
      new Set(value).size === value.length && Array.from(value).every(isStamp);
  }

  function selectedIds(value) {
    if (!isSelection(value)) return [];
    return Array.isArray(value) ? value.slice() : [value];
  }

  function getMessage(placeId, stampId) {
    if (!Object.hasOwn(messages, placeId) || !isStamp(stampId)) return null;
    const [fr, meaning, reading] = messages[placeId][stampIds.indexOf(stampId)];
    return { fr, meaning, reading };
  }

  // The same small engraving appears on the tool and on the postage stamp.
  const drawings = {
    sun: '<path d="M20 2v5m0 26v5M2 20h5m26 0h5M7 7l4 4m18 18 4 4M7 33l4-4M29 11l4-4"/>' +
      '<circle cx="20" cy="20" r="9.5" fill="var(--pw-tint)"/><path d="M14 18a6 6 0 0 1 4-4" stroke="white"/>',
    heart: '<path fill="var(--pw-tint)" d="M20 35C15 30 3 23 3 14 3 4 15 1 20 11 25 1 37 4 37 14c0 9-12 16-17 21Z"/>' +
      '<path d="M8 15q0-5 5-5" stroke="white"/>',
    star: '<path d="M4 28 14 18M10 34l11-11M3 36l3-3M20 36l5-5"/>' +
      '<path fill="var(--pw-tint)" d="m22 3 5.2 7.3 9 .2-5.3 7.4 2.5 8.5-8.6-2.9-7.3 5.2.1-9-7.1-5.5 8.5-2.8Z"/>',
    balloon: '<path d="M16 26v6m8-6v6M15 31h10l-1 6h-8Z" fill="#efb566"/>' +
      '<path fill="var(--pw-tint)" d="M16 28C12 24 6 19 6 13 6 6 12 2 20 2s14 4 14 11c0 6-6 11-10 15Z"/>' +
      '<path d="M18 28C11 12 15 5 20 2c5 3 9 10 2 26Z" fill="#fff4cb" stroke-width="1.8"/><path d="M11 22h18"/>',
    croissant: '<path fill="var(--pw-tint)" d="M8 33Q1 28 3 20q0-6 6-7 1-4 6-4 5-5 10 0 5 0 6 4 6 1 6 7 2 8-5 13l-2-7-5-3-5-1-5 1-5 3Z"/>' +
      '<path d="m15 9 1 13M25 9l-1 13M9 13l3 11m19-11-3 11M4 19l6 7m26-7-6 7" stroke-width="2"/><path d="M19 11h2" stroke="white"/>',
    paw: '<g fill="currentColor" stroke="none"><ellipse cx="6" cy="17" rx="4" ry="5.6" transform="rotate(-25 6 17)"/>' +
      '<ellipse cx="14.5" cy="9" rx="4.3" ry="6"/><ellipse cx="25.5" cy="9" rx="4.3" ry="6"/>' +
      '<ellipse cx="34" cy="17" rx="4" ry="5.6" transform="rotate(25 34 17)"/></g>' +
      '<path fill="var(--pw-tint)" d="M10 25c3-3 4-8 10-8s7 5 10 8c7 8 0 13-6 10q-4-2-8 0c-6 3-13-2-6-10Z"/>'
  };
  function motif(id) {
    return '<svg class="pw-motif" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.6" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + drawings[id] + '</svg>';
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
    const imprints = Array.from({length: limit}, () => {
      const imprint = doc.createElement('span');
      imprint.className = 'pw-imprint';
      imprint.setAttribute('data-postcard-imprint', '');
      imprint.setAttribute('aria-hidden', 'true');
      picture.appendChild(imprint);
      return imprint;
    });

    let printed = selectedIds(savedStamp);
    let choice = printed.at(-1) || (quickStamp ? null : 'sun');
    let retry = null;
    const heading = quickStamp ? 'スタンプを' + ruby('押そう','おそう') : ruby('わたしの絵はがき','わたしのえはがき');
    const printButton = quickStamp ? '' : '<button type="button" data-postcard-print></button>';
    container.innerHTML = '<section class="pw-workbench"' + (quickStamp ? ' data-quick-stamp' : '') + ' aria-label="わたしの絵はがき">' +
      '<div class="pw-heading"><h3>' + heading + '</h3><span class="pw-count" role="status"></span></div>' +
      '<div class="pw-tools"><div class="pw-stamps" role="group" aria-label="スタンプの絵柄">' + stamps.map(stamp =>
        '<button type="button" class="pw-stamp" data-stamp-choice="' + stamp.id + '" aria-pressed="false">' +
        motif(stamp.id) + '<span>' + ruby(stamp.name, stamp.reading) + '</span></button>').join('') + '</div>' +
      printButton + '</div>' +
      '<p class="pw-guide" role="status"></p><p class="pw-save-error" role="alert" hidden></p>' +
      '<div class="pw-note"><div class="pw-message" role="status" aria-atomic="true"></div>' +
      '<button type="button" data-postcard-listen hidden aria-label="絵はがきのフランス語を聞く">♪ ' + ruby('聞く','きく') + '</button></div></section>';
    const note = container.querySelector('.pw-note');
    const message = container.querySelector('.pw-message');
    const listen = container.querySelector('[data-postcard-listen]');
    const error = container.querySelector('.pw-save-error');
    const count = container.querySelector('.pw-count');
    const guide = container.querySelector('.pw-guide');
    const confirm = container.querySelector('[data-postcard-print]');
    const choices = container.querySelectorAll('[data-stamp-choice]');

    function updateTools() {
      count.textContent = printed.length + ' / ' + limit;
      const full = printed.length === limit;
      choices.forEach(button => {
        const id = button.dataset.stampChoice;
        const placed = printed.includes(id);
        button.setAttribute('data-placed', String(placed));
        button.setAttribute('aria-pressed', String(quickStamp ? placed : id === choice));
        button.setAttribute('aria-disabled', String(full && !placed));
      });
      if (confirm) {
        confirm.innerHTML = retry === choice ? 'もう' + ruby('一度','いちど') + ruby('保存','ほぞん') :
          printed.includes(choice) ? 'はずす' : 'スタンプを' + ruby('押す','おす');
      }
      guide.innerHTML = !printed.length ? 'すきな' + ruby('絵','え') + 'を3つまで' + ruby('選べる','えらべる') + 'よ。' :
        quickStamp ? 'おなじ' + ruby('絵','え') + 'をタップするとはずせるよ。' :
          'はずすときは、✓ のついた' + ruby('絵','え') + 'を' + ruby('選ぼう','えらぼう') + '。';
    }

    function draw(added) {
      imprints.forEach((imprint, i) => {
        const id = printed[i];
        imprint.hidden = !id;
        if (!id) {
          imprint.innerHTML = '';
          delete imprint.dataset.ink;
          return;
        }
        if (imprint.dataset.ink === id) return;
        imprint.dataset.ink = id;
        imprint.innerHTML = '<span class="pw-stamp-face">' + motif(id) + '</span>';
        if (animated && added === id) imprint.firstElementChild.classList.add('pw-just-pressed');
      });
      const line = getMessage(place.id, printed.at(-1));
      note.hidden = !line;
      listen.hidden = !line || typeof onSpeak !== 'function';
      message.innerHTML = line ? '<p lang="fr"></p><p lang="ja">' + ruby(line.meaning, line.reading) + '</p>' : '';
      if (line) message.firstElementChild.textContent = line.fr;
    }

    function printChoice() {
      // A retry repeats only the failed write. It must not toggle the stamp.
      if (retry !== choice) {
        const remove = printed.includes(choice);
        printed = remove ? printed.filter(id => id !== choice) : [...printed, choice];
        draw(remove ? null : choice);
        if (!remove) onPrint?.(choice);
      }
      const selection = printed.length === 1 ? printed[0] : printed.slice();
      retry = onSave?.(selection) === false ? choice : null;
      error.hidden = retry === null;
      if (retry) error.innerHTML = ruby('保存','ほぞん') + 'できなかったよ。もう1' + ruby('回','かい') +
        (quickStamp ? 'おなじ' + ruby('絵','え') + 'をタップしてね。' : 'ボタンを' + ruby('押して','おして') + 'ね。');
      updateTools();
    }

    draw();
    updateTools();
    choices.forEach(button => button.addEventListener('click', () => {
      if (button.getAttribute('aria-disabled') === 'true') {
        guide.innerHTML = '3つまでだよ。' + ruby('先','さき') + 'に1つはずしてね。';
        return;
      }
      choice = button.dataset.stampChoice;
      if (quickStamp) printChoice();
      else updateTools();
    }));
    if (confirm) confirm.addEventListener('click', printChoice);
    listen.addEventListener('click', () => {
      if (printed.length && onSpeak) onSpeak(getMessage(place.id, printed.at(-1)).fr);
    });
  }

  return Object.freeze({ mount, stampIds, isStamp, isSelection, selectedIds, getMessage });
});
