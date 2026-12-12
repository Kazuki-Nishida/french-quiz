// The practice bank has its own stable review keys, independent of WORDS.
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.NumberPractice = factory();
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const questions = [];
  function add(key, numberKind, e, ja, jaReading, fr, d, note, retryHint, cue) {
    questions.push({
      key: "number:" + numberKind + ":" + key, pos: "gram", lv: "A1", numberKind,
      e, ja, jaReading, fr, full: fr, d, note, retryHint, cue, kana: ""
    });
  }

  // French as used in France. Join every element of a cardinal per the
  // 1990 spelling recommendations, including et and hundreds.
  const small = ["zéro", "un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf",
    "dix", "onze", "douze", "treize", "quatorze", "quinze", "seize"];
  const tens = ["", "", "vingt", "trente", "quarante", "cinquante", "soixante"];
  function cardinal(n, feminine = false) {
    if (n === 1000) return "mille";
    if (n >= 100) {
      const hundreds = Math.floor(n / 100), rest = n % 100;
      const base = hundreds === 1 ? "cent" : small[hundreds] + "-cent";
      return rest ? base + "-" + cardinal(rest, feminine) : base + (hundreds > 1 ? "s" : "");
    }
    if (n === 80) return "quatre-vingts";
    if (n > 80) return "quatre-vingt-" + cardinal(n - 80, feminine);
    if (n >= 20) {
      const decade = Math.min(6, Math.floor(n / 10)), rest = n - decade * 10;
      if (!rest) return tens[decade];
      return tens[decade] + (rest === 1 || rest === 11 ? "-et-" : "-") + cardinal(rest, feminine);
    }
    if (n >= 17) return "dix-" + small[n - 10];
    return n === 1 && feminine ? "une" : small[n];
  }

  const numeralExamples = [
    "zéro は「ゼロ」。最初の é のアクセントにも注目しよう。",
    "数だけを言うときの 1 は un。女性名詞の前では une になるよ。",
    "deux は 2。deux chats は「猫2匹」だよ。",
    "trois は 3。trois pommes は「りんご3個」だよ。",
    "quatre は 4。quatre roues は「車輪4つ」だよ。",
    "cinq は 5。cinq doigts は「指5本」だよ。",
    "six は 6。six œufs は「卵6個」だよ。",
    "sept は 7。sept jours は「7日間」だよ。",
    "huit は 8。huit livres は「本8冊」だよ。",
    "neuf は 9。neuf mois は「9か月」だよ。",
    "dix は 10。dix minutes は「10分」だよ。",
    "onze は 11。10 と 1 に分けず、ひとつの言葉で言うよ。",
    "douze は 12。douze mois は「12か月」だよ。",
    "treize は 13。30 の trente と聞き比べよう。",
    "quatorze は 14。40 の quarante と聞き比べよう。",
    "quinze は 15。50 の cinquante と聞き比べよう。",
    "seize は 16。60 の soixante と聞き比べよう。"
  ];
  function numeralNote(n) {
    if (n <= 16) return numeralExamples[n];
    if (n < 20) return n + " は 10 ＋ " + (n - 10) + "。dix に " + small[n - 10] + " をつなぐよ。";
    if (n === 1000) return "1000 は mille。前に un はつけないよ。";
    if (n === 100) return "100 は cent。前に un はつけないよ。";
    if (n > 100) {
      const rest = n % 100;
      if (!rest) return n + " は " + (n / 100) + " × 100。最後の cent に s がつくよ。";
      return n + " は " + (n - rest) + " ＋ " + rest + "。cent のあとに数が続くときは、cent に s をつけないよ。";
    }
    if (n === 80) return "80 は 4 × 20。quatre-vingts の最後には s がつくよ。";
    if (n > 80) {
      return n + " は 4 × 20 ＋ " + (n - 80) + "。vingt の s を取り、" +
        (n === 81 || n === 91 ? "et を入れずに " : "") + cardinal(n - 80) + " を続けるよ。";
    }
    if (n >= 70) return n + " は 60 ＋ " + (n - 60) + "。soixante に " +
      (n === 71 ? "et をはさんで " : "") + cardinal(n - 60) + " をつなぐよ。";
    if (n % 10 === 0) return n + " は " + cardinal(n) + "。例えば " + (n + 2) + " は " + cardinal(n + 2) + " だよ。";
    return n + " は " + (n - n % 10) + " ＋ " + n % 10 + "。" +
      (n % 10 === 1 ? "最後の un の前に et を入れるよ。" : "十の位と一の位をハイフンでつなぐよ。");
  }
  function numeralHint(n) {
    if (n <= 16) return "最初の文字は " + small[n][0] + " だよ。";
    if (n < 20) return "10 と、あといくつかな？";
    if (n >= 100) return "100 がいくつあるか考えてみよう。";
    if (n >= 80) return "20 が4つで 80。そこから考えよう。";
    if (n >= 70) return "60 にいくつ足すといいかな？";
    return "十の位と一の位に分けてみよう。";
  }
  function numeralCue(n) {
    if (n < 17 || n === 1000 || n === 100 || (n < 70 && n % 10 === 0)) return n + " ＝ " + cardinal(n);
    if (n > 100) return n + " ＝ " + (n % 100 ? (n - n % 100) + " ＋ " + n % 100 : (n / 100) + " × 100");
    if (n >= 80) return n + " ＝ 4 × 20" + (n > 80 ? " ＋ " + (n - 80) : "");
    const base = n >= 70 ? 60 : n - n % 10;
    return n + " ＝ " + base + " ＋ " + (n - base);
  }
  const numerals = [...Array.from({length: 101}, (_, n) => n),
    101, 102, 110, 111, 120, 121, 125, 150, 170, 171, 180, 181, 190, 199,
    200, 201, 210, 220, 250, 280, 300, 301, 350, 400, 500, 600, 700, 800, 900, 999, 1000];
  const contrasts = {0: 10, 1: 11, 2: 12, 3: 13, 4: 14, 5: 15, 6: 16, 7: 17, 8: 18, 9: 19,
    10: 100, 11: 1, 12: 2, 13: 30, 14: 40, 15: 50, 16: 60, 17: 7, 18: 8, 19: 9,
    30: 13, 40: 14, 50: 15, 60: 16, 100: 1000, 1000: 100};
  for (const [i, n] of numerals.entries()) {
    const nearby = [contrasts[n], n - 10, n + 10, numerals[i - 1], numerals[i + 1], n - 100, numerals[i - 2], numerals[i + 2]];
    const d = [...new Set(nearby.filter(value => numerals.includes(value)))].slice(0, 3);
    add(n, "numeral", "🔢", String(n), "", cardinal(n), d.map(value => cardinal(value)),
      numeralNote(n), numeralHint(n), numeralCue(n));
  }

  // Keep the written digits unchanged for UIJa.ruby. Only the counter's
  // reading changes in e.g. 1本 (ぽん), 2本 (ほん), 3本 (ぼん).
  const readings = {個:"こ", 冊:"さつ", 枚:"まい", 人:"にん", 台:"だい", 頭:"とう",
    切れ:"きれ", キロ:"キロ", リットル:"リットル", さじ:"さじ"};
  const voiced = {本:["ほん","ぼん","ぽん"], 匹:["ひき","びき","ぴき"], 杯:["はい","ばい","ぱい"]};
  function counterReading(counter, n) {
    if (!voiced[counter]) return readings[counter];
    const last = n % 10;
    return voiced[counter][last === 3 ? 1 : [0,1,6,8].includes(last) ? 2 : 0];
  }

  function item(id, e, ja, reading, counter, articleNoun, complement = "", plural) {
    const [article, noun] = articleNoun.split(" ");
    const feminine = article === "une";
    return {id, e, ja, reading, counter, noun, feminine, plural: plural || noun + "s", complement};
  }
  function phrase(item, n) {
    const number = cardinal(n, item.feminine);
    return [number, n === 1 ? item.noun : item.plural, item.complement].filter(Boolean).join(" ");
  }
  const measureNames = {
    kilo:"キログラム", bouteille:"びん", verre:"コップ", tasse:"カップ",
    tranche:"うすいひときれ", part:"ひとりぶん", litre:"リットル", cuillère:"スプーン"
  };
  function explanation(item, n) {
    const {noun, plural, feminine, complement} = item;
    const label = complement ? noun + "（" + measureNames[noun] + "）" : noun;
    const count = n === 21
      ? "21 の最後は " + (feminine ? "女性名詞に合わせて une" : "男性名詞に合わせて un") + "。名詞は複数形の " + plural + " だよ。"
      : n === 1
        ? label + " は" + (feminine ? "女性名詞なので une" : "男性名詞なので un") + " を使うよ。"
        : label + " の複数形は " + plural + " だよ。";
    if (!complement) return count + "日本語の「" + item.counter + "」にあたる言葉は入れず、数を名詞の前に置くよ。";
    if (complement === "d’huile") return count + "huile の h は読まないので、de が d’ になって d’huile だよ。";
    return count + (complement.startsWith("d’")
      ? "中身の名前が母音で始まるので、de が d’ になって " + complement + " だよ。"
      : "単位のあとに de を置いて、中身を " + complement + " と続けるよ。");
  }
  // Each set contrasts two quantities and two objects or units. Every
  // distractor is a natural French answer to another prompt in this bank.
  function pair(a, b, values = [1, 2, 3, 4, 5, 6]) {
    for (const [i, n] of values.entries()) {
      const other = values[(i + 1 + i % 3) % values.length];
      for (const [target, contrast] of [[a, b], [b, a]]) {
        const {id, e, ja, reading, counter, complement} = target;
        const hint = complement ? "数のあとに、入れ物や量を表す言葉が来るよ。" :
          n === 1 || n === 21 ? "名詞に合わせて un と une を使い分けよう。" :
          contrast.complement ? "重さではなく、ひとつずつ数えてみよう。" : "数と、そのあとに来る名詞の両方を見よう。";
        add(id + ":" + n, complement ? "unit" : "direct", e, ja + n + counter,
          reading + n + counterReading(counter, n), phrase(target, n),
          [phrase(target, other), phrase(contrast, n), phrase(contrast, other)], explanation(target, n), hint,
          complement ? target.noun + " ＝ " + measureNames[target.noun] :
            phrase(target, 1) + " → " + phrase(target, 2));
      }
    }
  }

  pair(item("apple", "🍎", "りんご", "りんご", "個", "une pomme"),
       item("apple-kilo", "🍎", "りんご", "りんご", "キロ", "un kilo", "de pommes"));
  pair(item("orange", "🍊", "オレンジ", "オレンジ", "個", "une orange"),
       item("orange-kilo", "🍊", "オレンジ", "オレンジ", "キロ", "un kilo", "d’oranges"));
  pair(item("egg", "🥚", "卵", "たまご", "個", "un œuf"),
       item("lemon", "🍋", "レモン", "レモン", "個", "un citron"), [1, 2, 3, 6, 10, 12]);
  pair(item("cat", "🐈", "猫", "ねこ", "匹", "un chat"),
       item("dog", "🐕", "犬", "いぬ", "匹", "un chien"), [1, 2, 3, 4, 6, 8]);
  pair(item("turtle", "🐢", "かめ", "かめ", "匹", "une tortue"),
       item("fish", "🐟", "魚", "さかな", "匹", "un poisson"), [1, 2, 3, 5, 7, 10]);
  pair(item("horse", "🐎", "馬", "うま", "頭", "un cheval", "", "chevaux"),
       item("cow", "🐄", "牛", "うし", "頭", "une vache"), [1, 2, 3, 5, 8, 11]);
  pair(item("book", "📕", "本", "ほん", "冊", "un livre"),
       item("notebook", "📓", "ノート", "ノート", "冊", "un cahier"), [1, 2, 3, 5, 10, 21]);
  pair(item("photo", "📷", "写真", "しゃしん", "枚", "une photo"),
       item("stamp", "✉️", "切手", "きって", "枚", "un timbre"), [1, 2, 4, 7, 12, 21]);
  pair(item("girl", "👧", "女の子", "おんなのこ", "人", "une fille"),
       item("boy", "👦", "男の子", "おとこのこ", "人", "un garçon"), [3, 4, 5, 6, 7, 8]);
  pair(item("car", "🚗", "車", "くるま", "台", "une voiture"),
       item("bike", "🚲", "自転車", "じてんしゃ", "台", "un vélo"), [1, 2, 3, 5, 9, 20]);
  pair(item("pen", "🖊️", "ペン", "ペン", "本", "un stylo"),
       item("pencil", "✏️", "えんぴつ", "えんぴつ", "本", "un crayon"), [1, 2, 3, 6, 8, 10]);

  pair(item("water-bottle", "💧", "水", "みず", "本", "une bouteille", "d’eau"),
       item("water-glass", "💧", "水", "みず", "杯", "un verre", "d’eau"));
  pair(item("milk-bottle", "🥛", "牛乳", "ぎゅうにゅう", "本", "une bouteille", "de lait"),
       item("milk-glass", "🥛", "牛乳", "ぎゅうにゅう", "杯", "un verre", "de lait"));
  pair(item("tea-cup", "🍵", "お茶", "おちゃ", "杯", "une tasse", "de thé"),
       item("coffee-cup", "☕", "コーヒー", "コーヒー", "杯", "une tasse", "de café"));
  pair(item("bread-slice", "🍞", "パン", "パン", "切れ", "une tranche", "de pain"),
       item("ham-slice", "🥪", "ハム", "ハム", "枚", "une tranche", "de jambon"));
  pair(item("cake-slice", "🍰", "ケーキ", "ケーキ", "切れ", "une part", "de gâteau"),
       item("pizza-slice", "🍕", "ピザ", "ピザ", "切れ", "une part", "de pizza"));
  pair(item("rice-kilo", "🌾", "米", "こめ", "キロ", "un kilo", "de riz"),
       item("flour-kilo", "🌾", "小麦粉", "こむぎこ", "キロ", "un kilo", "de farine"), [1, 2, 3, 4, 5, 10]);
  pair(item("water-litre", "💧", "水", "みず", "リットル", "un litre", "d’eau"),
       item("milk-litre", "🥛", "牛乳", "ぎゅうにゅう", "リットル", "un litre", "de lait"));
  pair(item("oil-litre", "🫗", "油", "あぶら", "リットル", "un litre", "d’huile"),
       item("juice-litre", "🍊", "ジュース", "ジュース", "リットル", "un litre", "de jus"));
  pair(item("salt-spoon", "🥄", "塩", "しお", "さじ", "une cuillère", "de sel"),
       item("sugar-spoon", "🥄", "砂糖", "さとう", "さじ", "une cuillère", "de sucre"));

  const byKey = new Map(questions.map(q => [q.key, q]));
  return Object.freeze({questions, get: key => byKey.get(key)});
});
