/* A short book has an opening, a choice, two possible turns and a closing spread.
   Only the reader's in-memory position changes. A replay always starts fresh. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.StoryBook = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  // Ruby is marked on kanji only. The reader's name is inserted after formatting.
  const books = [
    {
      title: 'かごの[底|そこ]で、ノックが３[回|かい]',
      place: 'Paris',
      opening: {
        art: 'balloon', pose: 'look-up',
        copy: 'コツ、コツ、コツ。\n[借|か]りた[気球|ききゅう]でパリに[着|つ]いたとたん、かごの[底|そこ]からノックがした。ルモがそっと[耳|みみ]をあてる。',
        fr: 'Qui est là ?', ja: 'そこにいるのは、だれ？', next: 'かごの[底|そこ]をのぞく'
      },
      question: {
        art: 'letter', pose: 'review',
        copy: '「{name}へ」\n[青|あお]い[封筒|ふうとう]に、まっ[白|しろ]な[紙|かみ]が１[枚|まい]。そっと[開|ひら]くと、[星|ほし]のシールがささやいた。',
        fr: 'Un peu de lumière, s’il te plaît.', ja: 'ちょっと[光|ひかり]をあててみて。'
      },
      paths: [
        {
          label: '[月|つき]にかざす', word: 'La lune', art: 'steps', pose: 'run',
          copy: '[紙|かみ]から[銀色|ぎんいろ]の[足|あし]あとがこぼれた。ひとつ[踏|ふ]むと、もうひとつ。パリの[屋根|やね]をこえて、[雲|くも]の[上|うえ]まで！',
          fr: 'Suis les traces !', ja: '[足|あし]あとをたどって！', next: '[最後|さいご]の[一歩|いっぽ]を[踏|ふ]み[出|だ]す'
        },
        {
          label: 'ランタンで[照|て]らす', word: 'La lanterne', art: 'key', pose: 'look-up',
          copy: '[紙|かみ]に[金|きん]の[線|せん]が[走|はし]った。つまんでみると、カギだ！ くるりと[回|まわ]すと、[空|そら]に[青|あお]いドアが[開|ひら]いた。',
          fr: 'Une porte dans le ciel !', ja: '[空|そら]にドアがある！', next: 'ドアをくぐる'
        }
      ],
      ending: {
        art: 'post', pose: 'arrival',
        copy: [
          '[足|あし]あとの[主|ぬし]は、[未来|みらい]のきみ！\n[城|しろ]のポストに[青|あお]い[手紙|てがみ]を[入|い]れて、\nコツ、コツ、コツ。\n「[宝箱|たからばこ]、いっしょに[開|あ]けよう！」',
          'ドアの[向|む]こうで、[未来|みらい]のきみがポストをたたく。\nコツ、コツ、コツ。\n「そのカギ、[宝箱|たからばこ]にもぴったりだよ！」'
        ],
        fr: 'À toi de jouer !', ja: 'こんどは、きみの[番|ばん]だよ！'
      }
    },
    {
      title: 'ルーヴルから[海|うみ]がもれる！',
      place: 'Musée du Louvre',
      opening: {
        art: 'gallery', pose: 'wrong',
        copy: 'ぴちゃん。[閉館|へいかん]まぎわのルーヴル[美術館|びじゅつかん]で、ルモの[足|あし]としっぽがぬれた。\n「ちょっと、あの[絵|え]……[海|うみ]がもれてる！」',
        fr: 'J’ai les pieds mouillés !', ja: '[足|あし]がびしょぬれだ！', next: '[波|なみ]の[中|なか]をのぞく'
      },
      question: {
        art: 'whale', pose: 'look-up',
        copy: 'ぷかり。[大|おお]きな[泡|あわ]に[乗|の]って、[迷子|まいご]のクジラが[飛|と]び[出|だ]した。[泡|あわ]はどんどん[小|ちい]さくなる。どうやって[助|たす]ける？',
        fr: 'Où est ma maman ?', ja: 'ぼくのママはどこ？'
      },
      paths: [
        {
          label: '[歌|うた]で[呼|よ]ぶ', word: 'Chanter', art: 'song', pose: 'look-up',
          copy: 'ルモと[声|こえ]をそろえて「うおぉーん」。[絵|え]がいっせいにガタガタッ！ [一枚|いちまい]だけ、[海|うみ]の[底|そこ]から[返事|へんじ]がした。',
          fr: 'Je t’entends !', ja: '[聞|き]こえるよ！', next: '[返事|へんじ]のした[絵|え]へ'
        },
        {
          label: '[川|かわ]を[描|えが]く', word: 'Dessiner', art: 'brush', pose: 'run',
          copy: '[筆|ふで]を[波|なみ]にひたして、[空中|くうちゅう]にひと[筆|ふで]。できたての[川|かわ]を、クジラがすべっていく。しまった、[絵|え]まであと１センチ！',
          fr: 'Encore un peu !', ja: 'もうちょっと！', next: 'しっぽで[描|か]き[足|た]す'
        }
      ],
      ending: {
        art: 'family', pose: 'correct',
        copy: [
          'ざぶん！ [親子|おやこ]が[歌|うた]うと、こぼれた[海|うみ]も[絵|え]に[帰|かえ]った。\nいまも[絵|え]の[前|まえ]で「うおぉーん」と[歌|うた]うと、ふたつの[声|こえ]が[返|かえ]ってくる。',
          'ルモのしっぽが、すいっ。[川|かわ]が[絵|え]につながった！ [海|うみ]もクジラもママのもとへ。\nあれから、ルモのしっぽの[先|さき]だけ、ちょっぴり[潮|しお]のにおい。'
        ],
        fr: 'Merci, mes amis !', ja: 'ふたりとも、ありがとう！'
      }
    },
    {
      title: '[消|き]えたふたつの[月|つき]',
      place: 'Le Mont-Saint-Michel',
      opening: {
        art: 'bay', pose: 'look-up',
        copy: 'モン・サン・ミシェルに[満月|まんげつ]がふたつ。\n[空|そら]にひとつ、[海|うみ]にひとつ。\n「ぱくっ」\n[海|うみ]の[月|つき]が[消|き]えた。つづいて、[空|そら]の[月|つき]も。',
        fr: 'Où est la lune ?', ja: '[月|つき]はどこへいったの？', next: '[海|うみ]の[光|ひかり]を[追|お]う'
      },
      question: {
        art: 'dragon', pose: 'review',
        copy: 'ひっく！ [沖|おき]でドラゴンのおなかが[光|ひか]った。\n「チーズだと[思|おも]ったんだ。ひっく！」\nルモ、どうやったら[月|つき]を[出|だ]せるかな？',
        fr: 'J’ai le hoquet !', ja: 'しゃっくりが[出|で]るよ！'
      },
      paths: [
        {
          label: 'おどろかす', word: 'Bouh !', art: 'pop', pose: 'arrival',
          copy: '「ばあっ！」ルモが[耳|みみ]まで[広|ひろ]げた。\nドラゴンの[口|くち]から、ポーン！ [月|つき]が[塔|とう]のてっぺんに[引|ひ]っかかった。',
          fr: 'Oh, là-haut !', ja: 'あっ、あんな[上|うえ]に！', next: '[鐘|かね]を[鳴|な]らす'
        },
        {
          label: 'くすぐる', word: 'Guili-guili !', art: 'feather', pose: 'correct',
          copy: '[羽|はね]で[鼻|はな]をこちょこちょ。「は、は、はっくしょん！」\n[月|つき]が[水面|すいめん]をポン、ポン、ポン。こっちへ[飛|と]んでくる！',
          fr: 'Attrape-la !', ja: '[月|つき]をつかまえて！', next: 'ルモと[空|そら]へ[投|な]げる'
        }
      ],
      ending: {
        art: 'pillow', pose: 'idle',
        copy: [
          'ごーん！ [鐘|かね]の[音|おと]に[弾|はず]んで、[月|つき]は[空|そら]へ。\n[海|うみ]の[月|つき]でドラゴンがすやすや。\n[今夜|こんや]のいびきは「ごーん、ごーん」。',
          'せーのっ！ [満月|まんげつ]が[空|そら]にひとつ、[海|うみ]にもひとつ。\n「もう[食|た]べないの？」\n「うん。こっちの[月|つき]は、まくらにぴったりなんだ」'
        ],
        fr: 'Bonne nuit, la lune.', ja: 'おやすみ、お[月|つき]さま。'
      }
    }
  ];
  function format(text, name) {
    const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
    return escape(text)
      .replace(/\[([^|\]]+)\|([^\]]+)\]/g, '<ruby>$1<rt>$2</rt></ruby>')
      .replaceAll('{name}', () => '<bdi>' + escape(name) + '</bdi>');
  }

  const artPath = art => 'img/adventure/story-' + art + '.webp';

  function create({ document, speak, sound, stop, home }) {
    const el = id => document.getElementById(id);
    const screen = el('scr-tutorial');
    const reader = el('story-reader');
    const shelf = el('story-shelf');
    const next = el('btntutnext');
    const choices = [el('story-a'), el('story-b')];
    let name, book, page, branch;

    function turn(toShelf) {
      stop();
      reader.hidden = toShelf;
      shelf.hidden = !toShelf;
      el('story-library').hidden = toShelf;
      screen.scrollTop = 0;
      el(toShelf ? 'story-heading' : 'story-title').focus({ preventScroll: true });
    }

    function showShelf() {
      el('story-number').textContent = 'Les histoires de Lumo';
      el('story-help').open = false;
      turn(true);
    }

    function showPage(index) {
      page = index;
      const scene = [book.opening, book.question, book.paths[branch], book.ending][page];
      el('story-number').textContent = (page + 1) + ' / 4';
      el('story-title').innerHTML = format(book.title);
      el('story-place').textContent = book.place;
      el('story-copy').innerHTML = format(Array.isArray(scene.copy) ? scene.copy[branch] : scene.copy, name);
      el('story-fr').textContent = scene.fr;
      el('story-ja').innerHTML = format(scene.ja);
      el('story-read').setAttribute('aria-label', 'フランス語を聞く　' + scene.fr);
      el('story-art').src = artPath(scene.art);
      el('story-lumo').src = 'img/adventure/lumo/' + scene.pose + '.png';
      el('story-prev').hidden = page === 0;
      el('story-tip').hidden = page !== 3 || book !== books[0];
      next.hidden = page === 1;
      next.innerHTML = format(scene.next || (book === books[0] ? '[旅|たび]に[出|で]る' : 'ホームへ')) +
        ' <span aria-hidden="true">→</span>';
      choices.forEach((button, i) => {
        button.hidden = page !== 1;
        if (page !== 1) return;
        const path = book.paths[i];
        button.innerHTML = format(path.label) + '<small lang="fr">' + path.word + '</small>';
      });
      reader.dataset.page = String(page);
      turn(false);
    }

    function start(selected) {
      book = selected;
      branch = 0;
      showPage(0);
    }

    books.forEach((entry, i) => {
      const cover = document.createElement('button');
      cover.type = 'button';
      cover.innerHTML = '<img loading="lazy" alt="" src="' + artPath(entry.opening.art) + '">' +
        '<span><small lang="fr">0' + (i + 1) + ' · ' + entry.place + '</small>' + format(entry.title) + '</span>';
      cover.addEventListener('click', () => start(entry));
      el('story-books').appendChild(cover);
    });
    el('story-library').addEventListener('click', showShelf);
    el('story-read').addEventListener('click', () => speak(el('story-fr').textContent));
    el('story-prev').addEventListener('click', () => { if (page > 0) showPage(page - 1); });
    choices.forEach((button, i) => button.addEventListener('click', () => {
      if (page !== 1) return;
      branch = i;
      showPage(2);
      if (sound()) speak(book.paths[i].word);
    }));
    next.addEventListener('click', () => {
      if (page === 3) home();
      else if (page !== 1) showPage(page + 1);
    });
    el('btntutclose').addEventListener('click', home);
    screen.addEventListener('keydown', event => {
      if (event.key === 'Escape') home();
    });
    return {
      open(profileName, fromShelf, motion) {
        name = profileName;
        screen.dataset.effects = motion ? 'rich' : 'calm';
        if (fromShelf) showShelf();
        else start(books[0]);
      }
    };
  }
  return { books, create, format };
});
