// A read-only view over the existing journey. Neither outfits nor companions
// add unlock records to the adventure or change the castle requirements.
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(require("./world-data.js"));
  else root.TravelParty = factory(root.WorldData);
})(typeof globalThis !== "undefined" ? globalThis : this, function (WorldData) {
  "use strict";

  const art = id => "img/adventure/party-" + id + ".webp";
  const wardrobe = [
    { id: "classic", name: "いつものルモ", reading: "いつものルモ", asset: "img/adventure/lumo/idle.png", required: 0 },
    { id: "beret", name: "旅のベレー帽", reading: "たびのベレーぼう", asset: art("beret"), required: 3 },
    { id: "lantern", name: "森のランタン", reading: "もりのランタン", asset: art("lantern"), required: 30 },
    { id: "starlight", name: "星空のマント", reading: "ほしぞらのマント", asset: art("starlight"), required: 90 }
  ];

  const visitFriends = [
    { id: "picoli", name: "ピコリ", reading: "ピコリ", asset: art("picoli"), placeId: "seine" },
    { id: "lilane", name: "リラネ", reading: "リラネ", asset: art("lilane"), placeId: "louvre" },
    { id: "cielo", name: "シエロ", reading: "シエロ", asset: art("cielo"), placeId: "strasbourg" }
  ];
  const lines = {
    lumie: [
      ["Suis l’étoile de mon chapeau !", "帽子の星についてきて！", "ぼうしのほしについてきて！"],
      ["Ma boussole danse dans ma main.", "手の中で方位磁針が踊ってるよ。", "てのなかでほういじしんがおどってるよ。"],
      ["Tu ouvres la carte ? Je te guide !", "地図を広げてくれる？ 案内するよ！", "ちずをひろげてくれる？ あんないするよ！"]
    ],
    mare: [
      ["Écoute, un coquillage te parle !", "聞いて、貝がきみに話しかけてる！", "きいて、かいがきみにはなしかけてる！"],
      ["Ma cape bleue fait des vagues.", "青いケープが波みたいにゆれるよ。", "あおいケープがなみみたいにゆれるよ。"],
      ["La mer se retire à petits pas.", "海が少しずつ引いていくよ。", "うみがすこしずつひいていくよ。"]
    ],
    plume: [
      ["Ma plume m’a chatouillé le nez !", "羽ペンが鼻をくすぐったよ！", "はねペンがはなをくすぐったよ！"],
      ["Je note ton mot préféré. C’est lequel ?", "すきな言葉を書くよ。どれがいい？", "すきなことばをかくよ。どれがいい？"],
      ["Une page pour toi, une pour moi.", "きみに一ページ、ぼくに一ページ。", "きみにいちページ、ぼくにいちページ。"]
    ],
    sol: [
      ["Le vent gonfle ma petite voile !", "風で小さな帆がふくらむよ！", "かぜでちいさなほがふくらむよ！"],
      ["Cap sur le prochain port !", "次の港へ、出発！", "つぎのみなとへ、しゅっぱつ！"],
      ["J’ai fait un bateau en papier pour toi.", "きみに紙の船を作ったよ。", "きみにかみのふねをつくったよ。"]
    ],
    miro: [
      ["Mon miroir a attrapé un nuage !", "鏡が、雲をつかまえた！", "かがみが、くもをつかまえた！"],
      ["Je dessine le jardin vu d’en haut.", "上から見た庭の絵をかくよ。", "うえからみたにわのえをかくよ。"],
      ["Combien de pétales sur cette fleur ?", "この花の花びら、何枚かな？", "このはなのはなびら、なんまいかな？"]
    ],
    picoli: [
      ["Cui-cui ! Du courrier pour toi !", "ピヨピヨ！ きみにお手紙だよ！", "ピヨピヨ！ きみにおてがみだよ！"],
      ["Je livre tes cartes à tire-d’aile !", "きみのはがきを、ひとっ飛びで届けるよ！", "きみのはがきを、ひとっとびでとどけるよ！"],
      ["Oups, un timbre sur mon bec !", "あれ、くちばしに切手が！", "あれ、くちばしにきってが！"]
    ],
    lilane: [
      ["Mes moustaches servent de pinceaux !", "このひげ、絵筆にもなるよ！", "このひげ、えふでにもなるよ！"],
      ["Du bleu et du jaune… du vert !", "青と黄色をまぜると……緑！", "あおときいろをまぜると……みどり！"],
      ["Tu poses pour mon prochain tableau ?", "次の絵のモデルになってくれる？", "つぎのえのモデルになってくれる？"]
    ],
    cielo: [
      ["Mes oreilles pointent vers la Lune !", "耳が月のほうを向いてるよ！", "みみがつきのほうをむいてるよ！"],
      ["Tu vois ce lapin entre les étoiles ?", "星のあいだのウサギ、見える？", "ほしのあいだのウサギ、みえる？"],
      ["On fait un vœu ensemble ?", "いっしょに願いごとをしようか？", "いっしょにねがいごとをしようか？"]
    ]
  };

  function status(profile) {
    const state = profile?.adventure;
    const units = Number.isSafeInteger(state?.earnedUnits) && state.earnedUnits >= 0 ? state.earnedUnits : 0;
    const outfits = wardrobe.map(item => ({ ...item, unlocked: units >= item.required }));
    const level = outfits.filter(item => item.unlocked).length;
    const visits = state?.visited || {};
    const order = Object.keys(visits);
    let latest = null, latestTime = -Infinity, latestIndex = -1;
    function friendEntry({ id, name, reading, asset, placeId }, met) {
      const friend = { id, name, reading, asset, placeId, unlocked: !!met, lines: lines[id].map(line => line.slice()) };
      if (friend.unlocked) {
        const date = visits[placeId]?.firstVisitedAt ?? met.metAt;
        const time = typeof date === "string" ? Date.parse(date) : NaN;
        const at = Number.isFinite(time) ? time : -Infinity;
        const index = order.indexOf(placeId);
        // Two arrivals from saved units can share a timestamp. Visit insertion
        // order breaks the tie; returning to an old stop never changes it.
        if (!latest || at > latestTime || (at === latestTime && index > latestIndex)) {
          latest = friend;
          latestTime = at;
          latestIndex = index;
        }
      }
      return friend;
    }
    const friends = [
      ...WorldData.characters.map(person => friendEntry(person, state?.characters?.[person.id])),
      ...visitFriends.map(person => friendEntry(person, visits[person.placeId]))
    ];
    const choice = profile?.travelParty;
    const chosenOutfit = outfits.find(item => item.unlocked && item.id === choice?.outfitId);
    const solo = choice?.friendId === "solo";
    const chosenFriend = friends.find(item => item.unlocked && item.id === choice?.friendId);
    return {
      units, level, next: outfits[level] || null, outfits, friends,
      outfit: chosenOutfit || outfits[level - 1], friend: solo ? null : chosenFriend || latest,
      outfitId: chosenOutfit?.id || "auto", friendId: solo ? "solo" : chosenFriend?.id || "auto"
    };
  }

  function canSelect(profile, choice) {
    if (!profile || !choice || typeof choice !== "object" || Array.isArray(choice)) return false;
    const { outfits, friends } = status(profile);
    return (choice.outfitId === "auto" || outfits.some(item => item.unlocked && item.id === choice.outfitId)) &&
      (choice.friendId === "auto" || choice.friendId === "solo" || friends.some(item => item.unlocked && item.id === choice.friendId));
  }
  return Object.freeze({ status, canSelect });
});
