// Separate from WORDS so practice never changes the size of an existing lesson.
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.VerbPractice = factory();
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const presentER = ["e", "es", "e", "ons", "ez", "ent"];
  const presentIR = ["is", "is", "it", "issons", "issez", "issent"];
  const imperfectEndings = ["ais", "ais", "ait", "ions", "iez", "aient"];
  const futureEndings = ["ai", "as", "a", "ons", "ez", "ont"];
  const avoir = ["ai", "as", "a", "avons", "avez", "ont"];
  const etre = ["suis", "es", "est", "sommes", "êtes", "sont"];

  function regular(verb, ja, tail, e) {
    const stem = verb.slice(0, -2);
    const er = verb.endsWith("er");
    const present = (er ? presentER : presentIR).map(ending => stem + ending);
    return {verb, ja, tail, e, present, participle: stem + (er ? "é" : "i"), future: verb};
  }
  function special(verb, ja, tail, e, forms, participle, future) {
    const present = typeof forms === "string" ? forms.split(" ") : forms;
    return {verb, ja, tail, e, present, participle, future};
  }

  // Complements stay short and work with each person, without time words
  // that would contradict the requested tense. Here sortir/rentrer are intransitive.
  const verbs = [
    special("être", "いる", "à Paris", "🗼", etre, "été", "ser"),
    special("avoir", "もっている", "un vélo", "🚲", avoir, "eu", "aur"),
    special("aller", "いく", "à l'école", "🏫", "vais vas va allons allez vont", "allé", "ir"),
    special("faire", "つくる", "un gâteau", "🍰", "fais fais fait faisons faites font", "fait", "fer"),
    special("venir", "くる", "à la fête", "🎉", "viens viens vient venons venez viennent", "venu", "viendr"),
    special("partir", "しゅっぱつする", "en train", "🚆", "pars pars part partons partez partent", "parti", "partir"),
    special("sortir", "でる", "du musée", "🏛️", "sors sors sort sortons sortez sortent", "sorti", "sortir"),
    regular("arriver", "つく", "à la gare", "🚉"),
    regular("rester", "とどまる", "ici", "📍"),
    regular("rentrer", "かえる", "à la maison", "🏡"),
    regular("aimer", "すきだ", "dessiner", "🖍️"),
    special("manger", "たべる", "une pomme", "🍎", "mange manges mange mangeons mangez mangent", "mangé", "manger"),
    special("commencer", "はじめる", "le jeu", "🎲", "commence commences commence commençons commencez commencent", "commencé", "commencer"),
    special("acheter", "かう", "du pain", "🥖", "achète achètes achète achetons achetez achètent", "acheté", "achèter"),
    special("appeler", "よぶ", "Marie", "📣", "appelle appelles appelle appelons appelez appellent", "appelé", "appeller"),
    regular("jouer", "あそぶ", "au ballon", "⚽"),
    regular("écouter", "きく", "la radio", "📻"),
    regular("regarder", "みる", "la mer", "🌊"),
    regular("parler", "はなす", "français", "💬"),
    regular("chercher", "さがす", "la clé", "🔑"),
    regular("trouver", "みつける", "la réponse", "💡"),
    regular("donner", "あげる", "un cadeau", "🎁"),
    regular("porter", "もつ", "un sac", "👜"),
    regular("marcher", "あるく", "dans le parc", "🌳"),
    regular("habiter", "すむ", "à Caen", "🏘️"),
    regular("travailler", "はたらく", "ici", "💼"),
    regular("finir", "おえる", "le puzzle", "🧩"),
    regular("choisir", "えらぶ", "un livre", "📘"),
    regular("réussir", "ごうかくする", "le test", "💮"),
    special("prendre", "のる", "le train", "🚄", "prends prends prend prenons prenez prennent", "pris", "prendr"),
    special("apprendre", "まなぶ", "le français", "🇫🇷", "apprends apprends apprend apprenons apprenez apprennent", "appris", "apprendr"),
    special("comprendre", "りかいする", "la question", "💡", "comprends comprends comprend comprenons comprenez comprennent", "compris", "comprendr"),
    special("boire", "のむ", "de l'eau", "💧", "bois bois boit buvons buvez boivent", "bu", "boir"),
    special("lire", "よむ", "une histoire", "📖", "lis lis lit lisons lisez lisent", "lu", "lir"),
    special("dire", "いう", "bonjour", "👋", "dis dis dit disons dites disent", "dit", "dir"),
    special("écrire", "かく", "une lettre", "✉️", "écris écris écrit écrivons écrivez écrivent", "écrit", "écrir"),
    special("voir", "みえる", "la mer", "🌅", "vois vois voit voyons voyez voient", "vu", "verr"),
    special("savoir", "しっている", "la réponse", "💡", "sais sais sait savons savez savent", "su", "saur"),
    special("pouvoir", "〜できる", "venir", "🎟️", "peux peux peut pouvons pouvez peuvent", "pu", "pourr"),
    special("vouloir", "ほしい", "un jus de pomme", "🧃", "veux veux veut voulons voulez veulent", "voulu", "voudr"),
    special("devoir", "〜しなければならない", "partir", "⏰", "dois dois doit devons devez doivent", "dû", "devr"),
    special("mettre", "きる", "un pull", "🧥", "mets mets met mettons mettez mettent", "mis", "mettr"),
    special("ouvrir", "あける", "la porte", "🚪", "ouvre ouvres ouvre ouvrons ouvrez ouvrent", "ouvert", "ouvrir"),
    special("dormir", "ねむる", "ici", "🛏️", "dors dors dort dormons dormez dorment", "dormi", "dormir"),
    special("courir", "はしる", "au parc", "🏃", "cours cours court courons courez courent", "couru", "courr"),
    special("attendre", "まつ", "le bus", "🚌", "attends attends attend attendons attendez attendent", "attendu", "attendr"),
    special("répondre", "こたえる", "au téléphone", "📞", "réponds réponds répond répondons répondez répondent", "répondu", "répondr"),
    special("envoyer", "おくる", "une carte", "📮", "envoie envoies envoie envoyons envoyez envoient", "envoyé", "enverr"),
    special("connaître", "しっている", "ce quartier", "🗺️", "connais connais connaît connaissons connaissez connaissent", "connu", "connaîtr"),
    special("vivre", "くらす", "à Strasbourg", "🏘️", "vis vis vit vivons vivez vivent", "vécu", "vivr")
  ];

  const takesEtre = new Set(["aller", "venir", "partir", "sortir", "arriver", "rester", "rentrer"]);
  // Keep the example's subject stable for saved reviews, even if verbs are reordered.
  const usesElle = new Set([
    "être", "aller", "venir", "sortir", "rester", "aimer", "commencer", "appeler", "écouter",
    "parler", "trouver", "porter", "habiter", "finir", "réussir", "apprendre", "boire", "dire",
    "voir", "pouvoir", "devoir", "ouvrir", "courir", "répondre", "connaître"
  ]);
  const tenses = [
    ["present", "現在形", "ぶんぽう1", "今のことや、いつもすることを表します。"],
    ["perfect", "複合過去", "ぶんぽう2", "過去に起きた出来事を、ひとまとまりで伝えます。"],
    ["imperfect", "半過去", "ぶんぽう2", "昔の習慣や、そのときの様子を伝えます。"],
    ["future", "単純未来", "ぶんぽう2", "これからのことを表します。"],
    ["conditional", "条件法現在", "ぶんぽう3", "「もし〜なら」の話や、やわらかいお願いに使います。"]
  ];

  function imperfectStem(entry, person) {
    if (entry.verb === "être") return "ét";
    const stem = entry.present[3].slice(0, -3);
    if (person === 3 || person === 4) {
      if (entry.verb === "manger") return "mang";
      if (entry.verb === "commencer") return "commenc";
    }
    return stem;
  }

  function conjugate(entry, subject) {
    const compound = subject.map((pronoun, person) => {
      if (!takesEtre.has(entry.verb)) return avoir[person] + " " + entry.participle;
      const feminine = pronoun === "elle" || pronoun === "elles";
      return etre[person] + " " + entry.participle + (feminine ? "e" : "") + (person >= 3 ? "s" : "");
    });
    return {
      present: entry.present,
      perfect: compound,
      imperfect: imperfectEndings.map((end, i) => imperfectStem(entry, i) + end),
      future: futureEndings.map(end => entry.future + end),
      conditional: imperfectEndings.map(end => entry.future + end)
    };
  }

  // All h-initial forms here are from habiter (h muet).
  function pronounFor(subject, form) {
    return subject === "je" && /^[aeéèêhiou]/.test(form) ? "j'" : subject;
  }

  function explanation(entry, id, person, pronoun, form) {
    const {verb, future} = entry;
    const example = pronoun + (pronoun === "j'" ? "" : " ") + form;
    if (id === "present") {
      const compare = person === 3 ? 4 : 3;
      return verb + " の現在形は " + example + "。 " + (compare === 3 ? "nous " : "vous ") + entry.present[compare] + " と見比べよう。";
    }
    if (id === "perfect") {
      const auxiliary = takesEtre.has(verb) ? "être" : "avoir";
      const [helper, past] = form.split(" ");
      return verb + " の複合過去は、この文では " + auxiliary + " を使います。" +
        "「" + helper + " ＋ " + past + "」で " + example + "。";
    }
    if (id === "imperfect") {
      return verb + " の半過去は「" + imperfectStem(entry, person) + " ＋ " + imperfectEndings[person] + "」で " + example + "。";
    }
    const conditional = id === "conditional";
    const ending = (conditional ? imperfectEndings : futureEndings)[person];
    return (conditional ? "単純未来の語幹に、半過去と同じ語尾をつけます。" : "単純未来の語幹に、主語に合う語尾をつけます。") +
      "「" + future + " ＋ " + ending + "」で " + example + "。";
  }

  function alternatives(forms, id, person) {
    const contrast = {present: "imperfect", perfect: "imperfect", imperfect: "perfect", future: "conditional", conditional: "future"};
    const sameTense = forms[id];
    const otherPersons = [1, 5, 3, 2, 4].map(delta => sameTense[(person + delta) % 6]);
    // je/tu or je/il can share a spelling. Never offer the same answer twice.
    const wrong = new Set([forms[contrast[id]][person], ...otherPersons]);
    wrong.delete(sameTense[person]);
    return [...wrong].slice(0, 3);
  }

  const questions = [];
  for (const entry of verbs) {
    const {verb, ja, e, tail} = entry;
    const third = usesElle.has(verb) ? "elle" : "il";
    const subjects = ["je", "tu", third, "nous", "vous", third + "s"];
    const forms = conjugate(entry, subjects);
    for (const [id, tense, lv, hint] of tenses) {
      const agreement = id === "perfect" && takesEtre.has(verb)
        ? " être の後は主語に合わせます。表の je・tu は男性、nous・vous は男性を含む複数の例です。" : "";
      const rows = forms[id].map((form, i) => [pronounFor(subjects[i], form), form]);
      rows.forEach(([pronoun, fr], person) => {
        const lead = pronoun[0].toUpperCase() + pronoun.slice(1) + (pronoun === "j'" ? "" : " ");
        const q = lead + "___ " + tail + ".";
        questions.push({
          key: "verb:" + verb + ":" + id + ":" + person,
          pos: "gram", lv, verb, tense, person, e, ja, fr, kana: "",
          q, full: q.replace("___", fr), d: alternatives(forms, id, person),
          subjectHint: agreement && person < 2 ? "おとこのひと" :
            agreement && (person === 3 || person === 4) ? "おとこのひとをふくむグループ" : "",
          note: explanation(entry, id, person, pronoun, fr),
          tbl: {t: verb + " · " + tense, h: ["主語", "活用形"], r: rows, hi: person, f: hint + agreement}
        });
      });
    }
  }
  const byKey = new Map(questions.map(item => [item.key, item]));
  return Object.freeze({questions, get: key => byKey.get(key)});
});
