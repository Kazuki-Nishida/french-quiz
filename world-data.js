/* Real places and optional curriculum suggestions. Travel rules live in adventure.js. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.WorldData = factory();
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  function freeze(value) {
    if (value && typeof value === "object") {
      Object.keys(value).forEach(function (key) { freeze(value[key]); });
      Object.freeze(value);
    }
    return value;
  }

  // These are display bounds, not walking routes, distances, or administrative borders.
  // x/y are percentages of the north-up local Paris map; the national map uses lat/lon.
  const mapBounds = freeze({
    paris: { west: 2.275, east: 2.363, north: 48.88, south: 48.848 },
    france: { west: -5.2, east: 10, north: 51.5, south: 40.8 }
  });

  const sources = {
    trocadero: "https://www.paris.fr/lieux/jardins-du-trocadero-1789",
    seine: "https://www.paris.fr/pages/lifting-reussi-pour-les-cavaliers-du-pont-d-iena-27479",
    eiffel: "https://www.toureiffel.paris/en/access-map",
    champ: "https://www.paris.fr/lieux/parc-du-champ-de-mars-1807",
    mont: "https://www.abbaye-mont-saint-michel.fr/visiter/informations-pratiques",
    chambord: "https://www.chambord.org/fr/histoire/le-chateau/architecture/",
    marseille: "https://www.marseille-tourisme.com/decouvrez-marseille/culture-et-patrimoine/sites-et-monuments/le-vieux-port/",
    versailles: "https://www.chateauversailles.fr/decouvrir/domaine/chateau/galerie-glaces",
    versaillesCoordinates: "https://www.versailles-tourisme.com/chateau-de-versailles.html",
    arc: "https://www.paris-arc-de-triomphe.fr/decouvrir/histoire-de-l-arc-de-triomphe",
    louvre: "https://www.louvre.fr/en/explore/the-palace/a-pyramid-for-a-symbol",
    notreDame: "https://parisjetaime.com/article/balade-decouverte-autour-de-la-cathedrale-notre-dame-de-paris-a1798",
    caen: "https://www.caenlamer-tourisme.fr/patrimoine-culturel/le-chateau-de-caen/",
    caenHospitalTower: "https://www.chu-caen.fr/batiments/tour/",
    caenCoordinates: "https://www.musees-normandie.fr/musees-normandie/musee-de-normandie-chateau-de-caen",
    strasbourg: "https://www.strasbourg.eu/lieu/-/entity/sig/961_CUL_112",
    strasbourgCoordinates: "https://www.visit.alsace/sit/223007616-la-petite-france/"
  };

  // Regions are visitor-facing groupings, not claims about administrative boundaries.
  const regions = freeze([
    { id: "paris", name: "パリ", reading: "パリ", markerName: "パリ", markerReading: "パリ", lat: 48.8584, lon: 2.2945, status: "ready",
      description: "セーヌ川のそばから、パリを歩こう。", descriptionReading: "セーヌがわのそばから、パリをあるこう。", source: sources.eiffel },
    { id: "normandy", name: "ノルマンディー", reading: "ノルマンディー", markerName: "カーン／モン・サン・ミシェル", markerReading: "カーン／モン・サン・ミシェル", lat: 48.6361, lon: -1.5115, status: "ready",
      description: "湾に浮かぶモン・サン・ミシェル。その北東の街、カーンには古城と大学病院の白い塔があります。", descriptionReading: "わんにうかぶモン・サン・ミシェル。そのほくとうのまち、カーンにはこじょうとだいがくびょういんのしろいとうがあります。", source: sources.mont },
    { id: "loire", name: "ロワール地方", reading: "ロワールちほう", markerName: "シャンボール城", markerReading: "シャンボールじょう", lat: 47.6161, lon: 1.5163, status: "ready",
      description: "ロワール地方の城を訪ねよう。", descriptionReading: "ロワールちほうのしろをたずねよう。", source: sources.chambord },
    { id: "provence", name: "プロヴァンス", reading: "プロヴァンス", markerName: "マルセイユ", markerReading: "マルセイユ", lat: 43.2965, lon: 5.3698, status: "ready",
      description: "船の並ぶマルセイユの旧港へ。", descriptionReading: "ふねのならぶマルセイユのきゅうこうへ。", source: sources.marseille },
    { id: "versailles", name: "ヴェルサイユ", reading: "ヴェルサイユ", markerName: "ヴェルサイユ宮殿", markerReading: "ヴェルサイユきゅうでん", lat: 48.804328, lon: 2.120936, status: "ready",
      description: "庭園と鏡の回廊のある宮殿へ。", descriptionReading: "ていえんとかがみのかいろうのあるきゅうでんへ。", source: sources.versailles, coordinateSource: sources.versaillesCoordinates },
    { id: "alsace", name: "アルザス", reading: "アルザス", markerName: "ストラスブール", markerReading: "ストラスブール", lat: 48.581349, lon: 7.740855, status: "ready",
      description: "フランス北東のアルザスで、水辺の町を歩こう。", descriptionReading: "フランスほくとうのアルザスで、みずべのまちをあるこう。", source: sources.strasbourg, coordinateSource: sources.strasbourgCoordinates }
  ]);

  function recommendation(placeId, slug, label, reading, lv, cat) {
    // Both place suggestions and the phrasebook use exact curriculum categories.
    return { id: placeId + "-" + slug, label: label, labelReading: reading, lv: lv, cat: cat };
  }

  const phrasebook = freeze([
    recommendation("carnet", "when", "いつ・どれくらい", "いつ・どれくらい", "A1", "いつ・どのくらい"),
    recommendation("carnet", "where", "場所と方向", "ばしょとほうこう", "A1", "ばしょとほうこう"),
    recommendation("carnet", "bag", "毎日の持ち物", "まいにちのもちもの", "A1", "まいにちのもちもの"),
    recommendation("carnet", "how", "程度と様子", "ていどとようす", "A2", "ていどとようす"),
    recommendation("carnet", "town", "街で使う言葉", "まちでつかうことば", "A2", "まちでつかうことば"),
    recommendation("carnet", "repeat", "聞き返す", "ききかえす", "はなし", "ききかえし"),
    recommendation("carnet", "meet", "待ち合わせる", "まちあわせる", "はなし", "まちあわせ")
  ]);

  const nodes = freeze([
    {
      id: "trocadero", name: "トロカデロ", reading: "トロカデロ", french: "Trocadéro", regionId: "paris",
      lat: 48.86297, lon: 2.287, x: 13.64, y: 53.22, scene: "city", illustration: "img/adventure/trocadero.svg", postcard: "img/adventure/postcard-trocadero.webp",
      description: "エッフェル塔を見渡せる庭園のある、パリの出発地点。",
      descriptionReading: "エッフェルとうをみわたせるていえんのある、パリのしゅっぱつちてん。", source: sources.trocadero,
      recommendations: [
        recommendation("trocadero", "greetings", "あいさつ", "あいさつ", "A1", "あいさつ"),
        recommendation("trocadero", "directions", "道案内の会話", "みちあんないのかいわ", "はなし3", "みち"),
        recommendation("trocadero", "aller", "allerと行き先", "アレといきさき", "ぶんぽう1", "アレ")
      ]
    },
    {
      id: "seine", name: "セーヌ川（イエナ橋）", reading: "セーヌがわ（イエナばし）", french: "La Seine, près du pont d’Iéna", regionId: "paris",
      lat: 48.8609, lon: 2.2934, x: 20.91, y: 59.69, scene: "riverside", illustration: "img/adventure/seine.svg", postcard: "img/adventure/postcard-seine.webp",
      description: "トロカデロとエッフェル塔をつなぐイエナ橋の近くで、セーヌ川を眺める場所。",
      descriptionReading: "トロカデロとエッフェルとうをつなぐイエナばしのちかくで、セーヌがわをながめるばしょ。", source: sources.seine,
      recommendations: [
        recommendation("seine", "nature", "自然の言葉", "しぜんのことば", "A1", "しぜん"),
        recommendation("seine", "transport", "乗り物の言葉", "のりもののことば", "A1", "のりもの"),
        recommendation("seine", "directions", "道案内の会話", "みちあんないのかいわ", "はなし3", "みち")
      ]
    },
    {
      id: "eiffel", name: "エッフェル塔", reading: "エッフェルとう", french: "La tour Eiffel", regionId: "paris",
      lat: 48.8584, lon: 2.2945, x: 22.16, y: 67.5, scene: "city", illustration: "img/adventure/eiffel.svg", postcard: "img/adventure/postcard-eiffel.webp",
      description: "パリのシャン・ド・マルスに立つ塔。近くをセーヌ川が流れています。",
      descriptionReading: "パリのシャン・ド・マルスにたつとう。ちかくをセーヌがわがながれています。", source: sources.eiffel,
      recommendations: [
        recommendation("eiffel", "numbers", "数の言葉", "かずのことば", "A1", "かず"),
        recommendation("eiffel", "town", "街の言葉", "まちのことば", "A2", "まち"),
        recommendation("eiffel", "adjectives", "形容詞の性・数", "けいようしのせい・すう", "ぶんぽう1", "けいようし")
      ]
    },
    {
      id: "champ-de-mars", name: "シャン・ド・マルス公園", reading: "シャン・ド・マルスこうえん", french: "Le Champ-de-Mars", regionId: "paris",
      lat: 48.8555, lon: 2.2985, x: 26.7, y: 76.56, scene: "park", illustration: "img/adventure/champ-de-mars.svg", postcard: "img/adventure/postcard-champ-de-mars.webp",
      description: "エッフェル塔のそばに広がる公園。中央には大きな芝生があります。",
      descriptionReading: "エッフェルとうのそばにひろがるこうえん。ちゅうおうにはおおきなしばふがあります。", source: sources.champ,
      recommendations: [
        recommendation("champ-de-mars", "food", "食べ物の言葉", "たべもののことば", "A1", "たべもの"),
        recommendation("champ-de-mars", "play", "遊びの会話", "あそびのかいわ", "はなし", "あそび"),
        recommendation("champ-de-mars", "nature", "自然の言葉", "しぜんのことば", "A1", "しぜん")
      ]
    },
    {
      id: "mont-saint-michel", name: "モン・サン・ミシェル", reading: "モン・サン・ミシェル", french: "Le Mont-Saint-Michel", regionId: "normandy",
      lat: 48.6361, lon: -1.5115, x: 50, y: 50, scene: "riverside", illustration: "img/adventure/mont-saint-michel.svg", postcard: "img/adventure/view-mont-saint-michel.webp",
      description: "海に開いた湾の奥に、小さな岩の島があります。潮が満ちると、修道院の足元まで海が広がります。",
      descriptionReading: "うみにひらいたわんのおくに、ちいさないわのしまがあります。しおがみちると、しゅうどういんのあしもとまでうみがひろがります。", source: sources.mont,
      recommendations: [
        recommendation("mont-saint-michel", "nature", "自然の言葉", "しぜんのことば", "A1", "しぜん"),
        recommendation("mont-saint-michel", "weather", "天気の会話", "てんきのかいわ", "はなし", "てんき"),
        recommendation("mont-saint-michel", "future", "これからのことを話す文法", "これからのことをはなすぶんぽう", "ぶんぽう2", "みらい")
      ]
    },
    {
      id: "chambord", name: "シャンボール城", reading: "シャンボールじょう", french: "Le château de Chambord", regionId: "loire",
      lat: 47.6161, lon: 1.5163, x: 50, y: 50, scene: "park", illustration: "img/adventure/chambord.svg", postcard: "img/adventure/view-chambord.webp",
      description: "ルネサンス時代の城。中心には、2つのらせんが重なる階段があります。",
      descriptionReading: "ルネサンスじだいのしろ。ちゅうしんには、ふたつのらせんがかさなるかいだんがあります。", source: sources.chambord,
      recommendations: [
        recommendation("chambord", "town", "街の言葉", "まちのことば", "A1", "まち"),
        recommendation("chambord", "stories", "物語の言葉", "ものがたりのことば", "B1", "ものがたり"),
        recommendation("chambord", "past", "過去のことを話す文法", "かこのことをはなすぶんぽう", "ぶんぽう2", "ふくごうかこ")
      ]
    },
    {
      id: "marseille", name: "マルセイユ旧港", reading: "マルセイユきゅうこう", french: "Le Vieux-Port de Marseille", regionId: "provence",
      // Keep the existing regional marker: this is an approximate Old Port location, not an entrance or a walking waypoint.
      lat: 43.2965, lon: 5.3698, x: 50, y: 50, scene: "riverside", illustration: "img/adventure/marseille.svg", postcard: "img/adventure/view-marseille.webp",
      description: "地中海につながる港。水辺に船が並び、入口を2つの砦が見守ります。",
      descriptionReading: "ちちゅうかいにつながるみなと。みずべにふねがならび、いりぐちをふたつのとりでがみまもります。", source: sources.marseille,
      recommendations: [
        recommendation("marseille", "transport", "乗り物の言葉", "のりもののことば", "A1", "のりもの"),
        recommendation("marseille", "town", "街の言葉", "まちのことば", "A2", "まち"),
        recommendation("marseille", "restaurant", "レストランの会話", "レストランのかいわ", "はなし3", "レストラン")
      ]
    },
    {
      id: "versailles", name: "ヴェルサイユ宮殿", reading: "ヴェルサイユきゅうでん", french: "Le château de Versailles", regionId: "versailles",
      lat: 48.804328, lon: 2.120936, x: 50, y: 50, scene: "park", illustration: "img/adventure/versailles.svg", postcard: "img/adventure/view-versailles.webp",
      description: "庭園と「鏡の回廊」がある宮殿。回廊では窓の向かいに鏡が並びます。",
      descriptionReading: "ていえんと「かがみのかいろう」があるきゅうでん。かいろうではまどのむかいにかがみがならびます。", source: sources.versailles,
      coordinateSource: sources.versaillesCoordinates,
      recommendations: [
        recommendation("versailles", "colors", "色の言葉", "いろのことば", "A1", "いろ"),
        recommendation("versailles", "home", "家や部屋の言葉", "いえやへやのことば", "A1", "いえ"),
        recommendation("versailles", "comparison", "比べて話す文法", "くらべてはなすぶんぽう", "ぶんぽう2", "ひかく")
      ]
    },
    {
      id: "arc-de-triomphe", name: "凱旋門", reading: "がいせんもん", french: "L’Arc de triomphe", regionId: "paris",
      lat: 48.8738, lon: 2.295, x: 22.73, y: 19.38, scene: "city", illustration: "img/adventure/arc-de-triomphe.svg", postcard: "img/adventure/postcard-arc-de-triomphe.webp",
      description: "エトワール広場に立つ大きな門。1836年に完成し、パリの歴史を伝えています。",
      descriptionReading: "エトワールひろばにたつおおきなもん。1836ねんにかんせいし、パリのれきしをつたえています。", source: sources.arc,
      recommendations: [
        recommendation("arc-de-triomphe", "town", "街の言葉", "まちのことば", "A1", "まち"),
        recommendation("arc-de-triomphe", "directions", "道案内の会話", "みちあんないのかいわ", "はなし3", "みち"),
        recommendation("arc-de-triomphe", "past", "過去のことを話す文法", "かこのことをはなすぶんぽう", "ぶんぽう2", "ふくごうかこ")
      ]
    },
    {
      id: "louvre", name: "ルーヴル美術館", reading: "ルーヴルびじゅつかん", french: "Le musée du Louvre", regionId: "paris",
      lat: 48.8606, lon: 2.3376, x: 71.14, y: 60.63, scene: "city", illustration: "img/adventure/louvre.svg", postcard: "img/adventure/postcard-louvre.webp",
      description: "かつての宮殿を使った美術館。中庭にはガラスのピラミッドがあります。",
      descriptionReading: "かつてのきゅうでんをつかったびじゅつかん。なかにわにはガラスのピラミッドがあります。", source: sources.louvre,
      recommendations: [
        recommendation("louvre", "colors", "色の言葉", "いろのことば", "A1", "いろ"),
        recommendation("louvre", "stories", "物語の言葉", "ものがたりのことば", "B1", "ものがたり"),
        recommendation("louvre", "adjectives", "形容詞の性・数", "けいようしのせい・すう", "ぶんぽう1", "けいようし")
      ]
    },
    {
      id: "notre-dame", name: "ノートルダム大聖堂", reading: "ノートルダムだいせいどう", french: "La cathédrale Notre-Dame de Paris", regionId: "paris",
      lat: 48.853, lon: 2.3499, x: 85.11, y: 84.38, scene: "riverside", illustration: "img/adventure/notre-dame.svg", postcard: "img/adventure/postcard-notre-dame.webp",
      description: "セーヌ川に浮かぶシテ島の大聖堂。2つの塔と、丸いステンドグラスの窓が目印です。",
      descriptionReading: "セーヌがわにうかぶシテとうのだいせいどう。ふたつのとうと、まるいステンドグラスのまどがめじるしです。", source: sources.notreDame,
      recommendations: [
        recommendation("notre-dame", "colors", "色の言葉", "いろのことば", "A1", "いろ"),
        recommendation("notre-dame", "town", "街の言葉", "まちのことば", "A2", "まち"),
        recommendation("notre-dame", "comparison", "比べて話す文法", "くらべてはなすぶんぽう", "ぶんぽう2", "ひかく")
      ]
    },
    {
      id: "caen", name: "カーン城と大学病院", reading: "カーンじょうとだいがくびょういん", french: "Le château de Caen et la tour du CHU", regionId: "normandy",
      lat: 49.186497, lon: -0.362672, x: 50, y: 50, scene: "city", illustration: "img/adventure/caen.svg", postcard: "img/adventure/postcard-caen.webp",
      description: "カーン城は、ノルマンディー公ギヨームが1060年ごろに築いた城。町の北には、カーン大学病院の白い高層棟「コート・ド・ナクル」がそびえます。",
      descriptionReading: "カーンじょうは、ノルマンディーこうギヨームが1060ねんごろにきずいたしろ。まちのきたには、カーンだいがくびょういんのしろいこうそうとう「コート・ド・ナクル」がそびえます。", source: sources.caen, towerSource: sources.caenHospitalTower, coordinateSource: sources.caenCoordinates,
      recommendations: [
        recommendation("caen", "directions", "場所と方向の言葉", "ばしょとほうこうのことば", "A1", "ばしょとほうこう"),
        recommendation("caen", "meet", "待ち合わせの会話", "まちあわせのかいわ", "はなし", "まちあわせ"),
        recommendation("caen", "past", "過去のことを話す文法", "かこのことをはなすぶんぽう", "ぶんぽう2", "ふくごうかこ")
      ]
    },
    {
      id: "strasbourg", name: "ストラスブールの水辺", reading: "ストラスブールのみずべ", french: "La Petite France à Strasbourg", regionId: "alsace",
      lat: 48.581349, lon: 7.740855, x: 50, y: 50, scene: "riverside", illustration: "img/adventure/strasbourg.svg", postcard: "img/adventure/postcard-strasbourg.webp",
      description: "プティット・フランス地区では、イル川がいくつもの流れに分かれます。水辺に並ぶ家には、壁に木の柱や梁が見えます。",
      descriptionReading: "プティット・フランスちくでは、イルがわがいくつものながれにわかれます。みずべにならぶいえには、かべにきのはしらやはりがみえます。", source: sources.strasbourg, coordinateSource: sources.strasbourgCoordinates,
      recommendations: [
        recommendation("strasbourg", "town", "街で使う言葉", "まちでつかうことば", "A2", "まちでつかうことば"),
        recommendation("strasbourg", "repeat", "聞き返す会話", "ききかえすかいわ", "はなし", "ききかえし"),
        recommendation("strasbourg", "requests", "お願いの文法", "おねがいのぶんぽう", "ぶんぽう1", "できること")
      ]
    }
  ]);

  // Fictional original characters. Their roles and appearance are not historical claims.
  const characters = freeze([
    { id: "lumie", name: "ルミエ", reading: "ルミエ", placeId: "eiffel", fictional: true, asset: "img/adventure/char-lumie.svg",
      description: "星の飾りをつけた、旅の案内役。新しい景色を見つけるのが好きな、空想のオリジナルキャラクター。",
      descriptionReading: "ほしのかざりをつけた、たびのあんないやく。あたらしいけしきをみつけるのがすきな、くうそうのオリジナルキャラクター。" },
    { id: "mare", name: "マレ", reading: "マレ", placeId: "mont-saint-michel", fictional: true, asset: "img/adventure/char-mare.svg",
      description: "青いケープをまとった、潮を眺める仲間。水面の変化を見つけるのが好きな、空想のオリジナルキャラクター。",
      descriptionReading: "あおいケープをまとった、しおをながめるなかま。すいめんのへんかをみつけるのがすきな、くうそうのオリジナルキャラクター。" },
    { id: "plume", name: "プリュム", reading: "プリュム", placeId: "chambord", fictional: true, asset: "img/adventure/char-plume.svg",
      description: "羽ペンの帽子をかぶった、旅の記録係。発見を手帳に書くのが好きな、空想のオリジナルキャラクター。",
      descriptionReading: "はねペンのぼうしをかぶった、たびのきろくがかり。はっけんをてちょうにかくのがすきな、くうそうのオリジナルキャラクター。" },
    { id: "sol", name: "ソル", reading: "ソル", placeId: "marseille", fictional: true, asset: "img/adventure/char-sol.svg",
      description: "帆の飾りの帽子をかぶった、港の旅仲間。風の向きや船の帆を見つけるのが好きな、空想のオリジナルキャラクター。",
      descriptionReading: "ほのかざりのぼうしをかぶった、みなとのたびなかま。かぜのむきやふねのほをみつけるのがすきな、くうそうのオリジナルキャラクター。" },
    { id: "miro", name: "ミロ", reading: "ミロ", placeId: "versailles", fictional: true, asset: "img/adventure/char-miro.svg",
      description: "小さな手帳を持った、庭園の旅仲間。鏡の光や庭の形を観察するのが好きな、空想のオリジナルキャラクター。",
      descriptionReading: "ちいさなてちょうをもった、ていえんのたびなかま。かがみのひかりやにわのかたちをかんさつするのがすきな、くうそうのオリジナルキャラクター。" }
  ]);

  // Prototype thresholds use cumulative learning units, not level, speed, or currency.
  // The garage and the travelling pair have separate artwork. Older views use the rider anchors.
  const vehicles = freeze([
    { id: "bicycle", name: "自転車", reading: "じてんしゃ", requiredUnits: 3, asset: "img/adventure/vehicle-bicycle.webp", mountedAsset: "img/adventure/mounted-bicycle.webp", rider: { x: 77.8, y: 44 },
      french: "un vélo", description: "ルモは前のカゴにちょこん。風をきって、すいすい！" },
    { id: "car", name: "車", reading: "くるま", requiredUnits: 24, asset: "img/adventure/vehicle-car.webp", mountedAsset: "img/adventure/mounted-car.webp", rider: { x: 40, y: 54.6 },
      french: "une voiture", description: "青い車が走りだす。ルモは丸い窓から街をのぞくよ。" },
    { id: "balloon", name: "気球", reading: "ききゅう", requiredUnits: 72, asset: "img/adventure/vehicle-balloon.webp", mountedAsset: "img/adventure/mounted-balloon.webp", rider: { x: 48.5, y: 90.5 },
      french: "une montgolfière", description: "カゴがふわりと浮かぶ。ルモと空から街を眺めよう。" },
    { id: "dragon", name: "ドラゴン", reading: "ドラゴン", requiredUnits: 120, asset: "img/adventure/vehicle-dragon.webp", mountedAsset: "img/adventure/mounted-dragon.webp", fictional: true, rider: { x: 55, y: 57.4 },
      french: "un dragon", description: "ドラゴンの背中に乗って、ルモといっしょに空へ！" }
  ]);

  // An imaginary closing adventure, separate from every real place and geographic coordinate.
  // Its ten new correct answers are counted by the finale engine, never paid from travel carryover.
  const finale = freeze({
    id: "sky-castle", name: "星あかりの城", reading: "ほしあかりのしろ", fictional: true, scene: "sky",
    illustration: "img/adventure/sky-castle.svg",
    description: "旅で出会った仲間たちと向かう、空想の城。星あかりの下で、ことばの王冠を探そう。",
    descriptionReading: "たびでであったなかまたちとむかう、くうそうのしろ。ほしあかりのしたで、ことばのおうかんをさがそう。",
    requiredCharacterIds: ["lumie", "mare", "plume", "sol", "miro"],
    requiredVehicleIds: ["bicycle", "car", "balloon", "dragon"],
    requiredCorrect: 10, treasureName: "ことばの王冠", treasureReading: "ことばのおうかん",
    treasureAsset: "img/adventure/treasure-crown.svg"
  });

  // Storybook scenes, not live weather, opening hours, or a requirement to wait for a time of day.
  // Memory progress is separate from the unchanged geographic and learning catalogs above.
  const memoryThemes = freeze([
    { id: "dawn", name: "朝の光", reading: "あさのひかり",
      caption: "朝の光を思い描いて、旅の一枚を作ろう。", captionReading: "あさのひかりをおもいえがいて、たびのいちまいをつくろう。" },
    { id: "sunset", name: "夕暮れ", reading: "ゆうぐれ",
      caption: "夕暮れ色の景色に、仲間との思い出を重ねよう。", captionReading: "ゆうぐれいろのけしきに、なかまとのおもいでをかさねよう。" },
    { id: "starlight", name: "星の便り", reading: "ほしのたより",
      caption: "空想の星を添えて、旅の便りを届けよう。", captionReading: "くうそうのほしをそえて、たびのたよりをとどけよう。" }
  ]);

  function memory(placeId, themeId, message, messageReading) {
    const place = getNode(placeId);
    const suffix = { dawn: ["朝", "あさ"], sunset: ["夕暮れ", "ゆうぐれ"], starlight: ["星", "ほし"] }[themeId];
    return { id: placeId + "--" + themeId, placeId: placeId, themeId: themeId,
      name: place.name + "の" + suffix[0] + "の思い出", reading: place.reading + "の" + suffix[1] + "のおもいで",
      message: message, messageReading: messageReading, requiredCorrect: 10 };
  }

  const memories = freeze([
    memory("trocadero", "dawn", "庭園から塔を見つけて、仲間とおはようのごあいさつ。旅の始まりを、もう一度。",
      "ていえんからとうをみつけて、なかまとおはようのごあいさつ。たびのはじまりを、もういちど。"),
    memory("trocadero", "sunset", "夕暮れ色の塔を眺めながら、最初にここへ来た日の話。あのころより、伝えたい言葉が増えたね。",
      "ゆうぐれいろのとうをながめながら、さいしょにここへきたひのはなし。あのころより、つたえたいことばがふえたね。"),
    memory("trocadero", "starlight", "旅の地図を広げて、出発地点に星をひとつ。仲間とたどった道が、きらきらの線になった。",
      "たびのちずをひろげて、しゅっぱつちてんにほしをひとつ。なかまとたどったみちが、きらきらのせんになった。"),
    memory("seine", "dawn", "川にゆれる光を指さすと、仲間もにっこり。見つけたきらめきを、手帳に波の線で描いた。",
      "かわにゆれるひかりをゆびさすと、なかまもにっこり。みつけたきらめきを、てちょうになみのせんでえがいた。"),
    memory("seine", "sunset", "橋の丸い形と、水面のゆらゆらを描き比べた。仲間の絵と並べると、同じ川なのに少し違っておもしろい。",
      "はしのまるいかたちと、みなものゆらゆらをえがきくらべた。なかまのえとならべると、おなじかわなのにすこしちがっておもしろい。"),
    memory("seine", "starlight", "川の絵に、星を運ぶ小さな紙の船を描いた。仲間へのありがとうも、いっしょに乗せよう。",
      "かわのえに、ほしをはこぶちいさなかみのふねをえがいた。なかまへのありがとうも、いっしょにのせよう。"),
    memory("eiffel", "dawn", "塔のてっぺんまで目でたどったら、仲間と同じ顔で上を向いていた。思わず笑って、朝の一枚。",
      "とうのてっぺんまでめでたどったら、なかまとおなじかおでうえをむいていた。おもわずわらって、あさのいちまい。"),
    memory("eiffel", "sunset", "夕暮れの紙に、塔の形をすっとひと筆。仲間が横に小さな自分たちを描き足してくれた。",
      "ゆうぐれのかみに、とうのかたちをすっとひとふで。なかまがよこにちいさなじぶんたちをえがきたしてくれた。"),
    memory("eiffel", "starlight", "塔の絵のまわりを、好きな言葉の星で飾った。いちばん大きな星には、仲間の名前。",
      "とうのえのまわりを、すきなことばのほしでかざった。いちばんおおきなほしには、なかまのなまえ。"),
    memory("champ-de-mars", "dawn", "緑の芝生を前に、仲間とぐうっと背伸び。広い景色に、元気なあいさつを届けた。",
      "みどりのしばふをまえに、なかまとぐうっとせのび。ひろいけしきに、げんきなあいさつをとどけた。"),
    memory("champ-de-mars", "sunset", "塔と芝生を一枚に描こうと、仲間と紙を横長につないだ。ふたりの絵が、ひとつの公園になった。",
      "とうとしばふをいちまいにえがこうと、なかまとかみをよこながにつないだ。ふたりのえが、ひとつのこうえんになった。"),
    memory("champ-de-mars", "starlight", "公園の絵に星を置いて、仲間と空想の星座を作った。名前は、ふたりだけのひみつ。",
      "こうえんのえにほしをおいて、なかまとくうそうのせいざをつくった。なまえは、ふたりだけのひみつ。"),
    memory("mont-saint-michel", "dawn", "岩山の上の修道院を見つけて、仲間と指で道をたどった。てっぺんを指す手が重なって、ふたりでにっこり。",
      "いわやまのうえのしゅうどういんをみつけて、なかまとゆびでみちをたどった。てっぺんをさすてがかさなって、ふたりでにっこり。"),
    memory("mont-saint-michel", "sunset", "村の屋根をひとつずつ、夕暮れ色の絵に写した。仲間の描いた小さな旗が、旅のしるしになった。",
      "むらのやねをひとつずつ、ゆうぐれいろのえにうつした。なかまのえがいたちいさなはたが、たびのしるしになった。"),
    memory("mont-saint-michel", "starlight", "岩山と修道院の輪郭を、星の点でつないでみた。できあがったカードを見て、仲間がそっと拍手。",
      "いわやまとしゅうどういんのりんかくを、ほしのてんでつないでみた。できあがったカードをみて、なかまがそっとはくしゅ。"),
    memory("chambord", "dawn", "城の屋根の形を、仲間と交代で見つけっこ。とがった形、丸い形、手帳が発見でいっぱいに。",
      "しろのやねのかたちを、なかまとこうたいでみつけっこ。とがったかたち、まるいかたち、てちょうがはっけんでいっぱいに。"),
    memory("chambord", "sunset", "重なるらせんの階段を思い出し、紙にくるくる線を描いた。仲間の線と並んで、終わらない旅の模様になった。",
      "かさなるらせんのかいだんをおもいだし、かみにくるくるせんをえがいた。なかまのせんとならんで、おわらないたびのもようになった。"),
    memory("chambord", "starlight", "城を描いたカードに、仲間と星の飾りを足した。屋根の上には、小さな願いをひとつずつ。",
      "しろをえがいたカードに、なかまとほしのかざりをたした。やねのうえには、ちいさなねがいをひとつずつ。"),
    memory("marseille", "dawn", "港に並ぶ船を、仲間と声をそろえて数えた。途中で笑ってしまって、もう一度、最初から。",
      "みなとにならぶふねを、なかまとこえをそろえてかぞえた。とちゅうでわらってしまって、もういちど、さいしょから。"),
    memory("marseille", "sunset", "港の絵に使う色を、仲間とひとつずつ選んだ。船も水辺も、自分たちらしい夕暮れ色に。",
      "みなとのえにつかういろを、なかまとひとつずつえらんだ。ふねもみずべも、じぶんたちらしいゆうぐれいろに。"),
    memory("marseille", "starlight", "船の絵に星の帆を描いて、旅の便りを作った。まだ見ぬ冒険へ、仲間といっしょに出発する絵だよ。",
      "ふねのえにほしのほをえがいて、たびのたよりをつくった。まだみぬぼうけんへ、なかまといっしょにしゅっぱつするえだよ。"),
    memory("versailles", "dawn", "庭園の形を手帳になぞると、仲間も隣に描き始めた。線をつないで、ふたりの散歩の地図ができた。",
      "ていえんのかたちをてちょうになぞると、なかまもとなりにえがきはじめた。せんをつないで、ふたりのさんぽのちずができた。"),
    memory("versailles", "sunset", "鏡の回廊を思い出して、仲間のポーズをまねっこ。ふたりで笑った顔を、夕暮れ色のカードに残した。",
      "かがみのかいろうをおもいだして、なかまのポーズをまねっこ。ふたりでわらったかおを、ゆうぐれいろのカードにのこした。"),
    memory("versailles", "starlight", "庭園を描いた地図に、星の道を描き足した。仲間への便りには、またいっしょに歩こうのひと言。",
      "ていえんをえがいたちずに、ほしのみちをえがきたした。なかまへのたよりには、またいっしょにあるこうのひとこと。"),
    memory("arc-de-triomphe", "dawn", "大きな門の形を、仲間と腕を合わせて作ってみた。ふたりで作る小さな門も、なかなか立派。",
      "おおきなもんのかたちを、なかまとうでをあわせてつくってみた。ふたりでつくるちいさなもんも、なかなかりっぱ。"),
    memory("arc-de-triomphe", "sunset", "門を額ぶちに見立てて、仲間の笑顔を描いた。今日の思い出を飾るのに、ぴったりの一枚。",
      "もんをがくぶちにみたてて、なかまのえがおをえがいた。きょうのおもいでをかざるのに、ぴったりのいちまい。"),
    memory("arc-de-triomphe", "starlight", "星で飾った門の絵に、旅で覚えた好きな言葉を書いた。仲間の言葉も並んで、宝物のページになった。",
      "ほしでかざったもんのえに、たびでおぼえたすきなことばをかいた。なかまのことばもならんで、たからもののページになった。"),
    memory("louvre", "dawn", "ガラスのピラミッドを見て、仲間と三角探し。手帳のすみには、小さな三角のサインを残した。",
      "ガラスのピラミッドをみて、なかまとさんかくさがし。てちょうのすみには、ちいさなさんかくのサインをのこした。"),
    memory("louvre", "sunset", "中庭の絵に、仲間がお気に入りの色をひとつ足した。自分の色も重ねたら、ふたりだけの作品になった。",
      "なかにわのえに、なかまがおきにいりのいろをひとつたした。じぶんのいろもかさねたら、ふたりだけのさくひんになった。"),
    memory("louvre", "starlight", "ピラミッドの絵の中に、星のかけらを描き込んだ。仲間と考えた題名は、旅のひみつの宝箱。",
      "ピラミッドのえのなかに、ほしのかけらをえがきこんだ。なかまとかんがえただいめいは、たびのひみつのたからばこ。"),
    memory("notre-dame", "dawn", "並ぶ塔と丸い窓を、仲間と交代で指さした。見つけた形を言葉にすると、景色がもっと近くなる。",
      "ならぶとうとまるいまどを、なかまとこうたいでゆびさした。みつけたかたちをことばにすると、けしきがもっとちかくなる。"),
    memory("notre-dame", "sunset", "丸い窓を思い出し、色のかけらで輪を描いた。仲間の色と自分の色が、ひとつの模様になった。",
      "まるいまどをおもいだし、いろのかけらでわをえがいた。なかまのいろとじぶんのいろが、ひとつのもようになった。"),
    memory("notre-dame", "starlight", "ふたつの塔を描いた便りに、星をひとつずつ添えた。離れていても、この旅の話でまた笑えるね。",
      "ふたつのとうをえがいたたよりに、ほしをひとつずつそえた。はなれていても、このたびのはなしでまたわらえるね。"),
    memory("caen", "dawn", "朝の城門の前で待ち合わせ。「ここだよ！」と手を振ると、仲間が駆けてきた。",
      "あさのじょうもんのまえでまちあわせ。「ここだよ！」とてをふると、なかまがかけてきた。"),
    memory("caen", "sunset", "城壁の影が長く伸びた。手帳を横にして、ぎざぎざの影を端から端まで描いた。",
      "じょうへきのかげがながくのびた。てちょうをよこにして、ぎざぎざのかげをはしからはしまでえがいた。"),
    memory("caen", "starlight", "星をつないで、空にもうひとつのカーン城を描いた。いちばん明るい星を、門の明かりにしよう。",
      "ほしをつないで、そらにもうひとつのカーンじょうをえがいた。いちばんあかるいほしを、もんのあかりにしよう。"),
    memory("strasbourg", "dawn", "橋の上からのぞくと、水にも家が並んでいた。魚がはねて、逆さの屋根がゆらりと揺れた。",
      "はしのうえからのぞくと、みずにもいえがならんでいた。さかながはねて、さかさのやねがゆらりとゆれた。"),
    memory("strasbourg", "sunset", "水辺の家で、壁の木が作る三角を探した。向こう岸の仲間も同じ形を指さした。",
      "みずべのいえで、かべのきがつくるさんかくをさがした。むこうぎしのなかまもおなじかたちをゆびさした。"),
    memory("strasbourg", "starlight", "橋から見つけた星を、川と空にひとつずつ描いた。おそろいの光が浮かぶ絵はがきの完成！",
      "はしからみつけたほしを、かわとそらにひとつずつえがいた。おそろいのひかりがうかぶえはがきのかんせい！")
  ]);

  function getNode(id) { return nodes.find(function (node) { return node.id === id; }) || null; }
  function getCharacter(id) { return characters.find(function (character) { return character.id === id; }) || null; }
  // Lumo's observations are tied to the view on the postcard, including route previews.
  const sceneryLines = freeze({
    trocadero: [
      ["Tu vois la tour Eiffel ?", "エッフェル塔が見える？", "エッフェルとうがみえる？"],
      ["Quelle vue !", "いい眺めだね！", "いいながめだね！"],
      ["Les jets d’eau montent haut !", "噴水の水、高く上がるね！", "ふんすいのみず、たかくあがるね！"],
      ["Oh ! Une goutte sur mon nez !", "あっ！ 鼻にしずくが！", "あっ！ はなにしずくが！"],
      ["Tu me prends en photo devant la tour ?", "塔の前で写真を撮ってくれる？", "とうのまえでしゃしんをとってくれる？"],
      ["On descend par l’escalier ?", "階段で下りようか？", "かいだんでおりようか？"],
      ["J’adore le bruit des fontaines.", "噴水の音が大好き。", "ふんすいのおとがだいすき。"],
      ["Coucou, je suis près des fleurs !", "やっほー、花のそばにいるよ！", "やっほー、はなのそばにいるよ！"]
    ],
    seine: [
      ["On traverse le pont ?", "橋を渡ってみる？", "はしをわたってみる？"],
      ["Regarde la Seine !", "セーヌ川を見て！", "セーヌがわをみて！"],
      ["Un bateau passe sous le pont.", "船が橋の下を通るよ。", "ふねがはしのしたをとおるよ。"],
      ["Je fais coucou aux passagers !", "船に乗ってる人たちに手を振るよ！", "ふねにのってるひとたちにてをふるよ！"],
      ["Dans l’eau, le pont est à l’envers !", "水に映った橋は、逆さまだね！", "みずにうつったはしは、さかさまだね！"],
      ["Tu préfères marcher ou prendre le bateau ?", "歩くのと船に乗るの、どっちが好き？", "あるくのとふねにのるの、どっちがすき？"],
      ["On suit la Seine jusqu’au prochain pont ?", "次の橋までセーヌ川に沿って行こうか？", "つぎのはしまでセーヌがわにそっていこうか？"],
      ["Oups, mon écharpe s’envole !", "あっ、マフラーが飛んでいく！", "あっ、マフラーがとんでいく！"]
    ],
    eiffel: [
      ["Qu’elle est haute !", "高い塔だね！", "たかいとうだね！"],
      ["On lève la tête ?", "見上げてみる？", "みあげてみる？"],
      ["Je vois le ciel entre les barres de fer.", "鉄の棒の間から空が見えるよ。", "てつのぼうのあいだからそらがみえるよ。"],
      ["Tu vois les triangles dans la tour ?", "塔の中に三角形が見える？", "とうのなかにさんかくけいがみえる？"],
      ["Zut, ma tour est de travers sur mon dessin !", "あれ、絵の中の塔が傾いちゃった！", "あれ、えのなかのとうがかたむいちゃった！"],
      ["On recule un peu pour la photo ?", "写真を撮るのに、少し後ろに下がろうか？", "しゃしんをとるのに、すこしうしろにさがろうか？"],
      ["J’aimerais voir Paris de là-haut.", "あの上からパリを見てみたいな。", "あのうえからパリをみてみたいな。"],
      ["C’est par où, l’ascenseur ?", "エレベーターはどっちかな？", "エレベーターはどっちかな？"]
    ],
    "champ-de-mars": [
      ["On s’assoit dans l’herbe ?", "芝生に座ってみる？", "しばふにすわってみる？"],
      ["J’aime ce parc.", "この公園が好き。", "このこうえんがすき。"],
      ["J’ai apporté une pomme pour le goûter.", "おやつにリンゴを持ってきたよ。", "おやつにリンゴをもってきたよ。"],
      ["Viens, il y a de la place à l’ombre.", "おいで、日陰に座れる場所があるよ。", "おいで、ひかげにすわれるばしょがあるよ。"],
      ["Tu entends les oiseaux dans les arbres ?", "木の上の鳥の声、聞こえる？", "きのうえのとりのこえ、きこえる？"],
      ["Une feuille est tombée sur mon sac !", "葉っぱがかばんの上に落ちてきた！", "はっぱがかばんのうえにおちてきた！"],
      ["Tu préfères jouer ou te reposer ?", "遊ぶのと休むの、どっちがいい？", "あそぶのとやすむの、どっちがいい？"],
      ["On se retrouve près du grand arbre ?", "大きな木のそばで待ち合わせしようか？", "おおきなきのそばでまちあわせしようか？"]
    ],
    "mont-saint-michel": [
      ["Regarde, tout en haut !", "ほら、てっぺんを見て！", "ほら、てっぺんをみて！"],
      ["On monte au village ?", "村まで登ってみる？", "むらまでのぼってみる？"],
      ["L’abbaye est encore plus haut.", "修道院はもっと上にあるよ。", "しゅうどういんはもっとうえにあるよ。"],
      ["Ça sent bon les crêpes !", "クレープのいい匂い！", "クレープのいいにおい！"],
      ["On fait une pause ici ?", "ここでひと休みしようか？", "ここでひとやすみしようか？"],
      ["Ma carte a failli s’envoler !", "地図が飛んでいきそうだったよ！", "ちずがとんでいきそうだったよ！"],
      ["J’adore ces petites ruelles.", "こういう細い路地が大好き。", "こういうほそいろじがだいすき。"],
      ["Après toi !", "お先にどうぞ！", "おさきにどうぞ！"]
    ],
    chambord: [
      ["Combien de cheminées vois-tu ?", "煙突がいくつ見える？", "えんとつがいくつみえる？"],
      ["Quel grand château !", "大きなお城だね！", "おおきなおしろだね！"],
      ["Cet escalier tourne !", "この階段、ぐるぐる回ってるよ！", "このかいだん、ぐるぐるまわってるよ！"],
      ["Tu préfères quelle tour ?", "どの塔がいちばん好き？", "どのとうがいちばんすき？"],
      ["Oh, j’ai dessiné le toit de travers !", "あっ、屋根を斜めに描いちゃった！", "あっ、やねをななめにえがいちゃった！"],
      ["On entre par où ?", "どこから入るのかな？", "どこからはいるのかな？"],
      ["J’aimerais bien explorer la forêt.", "森も探検してみたいな。", "もりもたんけんしてみたいな。"],
      ["Tiens, je te prête mon crayon.", "はい、鉛筆を貸してあげる。", "はい、えんぴつをかしてあげる。"]
    ],
    marseille: [
      ["Tu vois les bateaux ?", "船が見える？", "ふねがみえる？"],
      ["On longe le port ?", "港に沿って歩こうか？", "みなとにそってあるこうか？"],
      ["Ça sent la mer !", "海の匂いがする！", "うみのにおいがする！"],
      ["Comment s’appelle ce bateau ?", "この船の名前は何かな？", "このふねのなまえはなにかな？"],
      ["Les mâts bougent doucement.", "マストがゆっくり揺れてるね。", "マストがゆっくりゆれてるね。"],
      ["Je prendrais bien une glace.", "アイスを食べたいな。", "アイスをたべたいな。"],
      ["On se retrouve sur le quai ?", "岸壁で待ち合わせる？", "がんぺきでまちあわせる？"],
      ["Tu l’entends, le goéland ?", "カモメの声、聞こえる？", "カモメのこえ、きこえる？"]
    ],
    versailles: [
      ["On se promène dans le jardin ?", "庭を散歩しようか？", "にわをさんぽしようか？"],
      ["Regarde toutes ces fenêtres !", "たくさんの窓を見て！", "たくさんのまどをみて！"],
      ["Coucou ! Tu me vois dans le miroir ?", "やっほー！ 鏡の中のルモが見える？", "やっほー！ かがみのなかのルモがみえる？"],
      ["À gauche ou tout droit ?", "左に行く？ それともまっすぐ？", "ひだりにいく？ それともまっすぐ？"],
      ["Les arbres sont bien alignés.", "木がきれいに並んでるね。", "きがきれいにならんでるね。"],
      ["J’ai trouvé une feuille en forme de cœur.", "ハート形の葉っぱを見つけたよ。", "ハートがたのはっぱをみつけたよ。"],
      ["J’aime bien le bruit des fontaines.", "噴水の音が好き。", "ふんすいのおとがすき。"],
      ["On s’assoit cinq minutes ?", "ちょっと座る？ 5分くらい。", "ちょっとすわる？ 5ふんくらい。"]
    ],
    "arc-de-triomphe": [
      ["Regarde sous l’arc !", "アーチの下を見て！", "アーチのしたをみて！"],
      ["Quelle grande porte !", "大きな門だね！", "おおきなもんだね！"],
      ["Les voitures tournent autour de l’Arc.", "凱旋門の周りを車がぐるっと走っているよ。", "がいせんもんのまわりをくるまがぐるっとはしっているよ。"],
      ["Tu vois les personnages sculptés dans la pierre ?", "石に彫られた人たちが見える？", "いしにほられたひとたちがみえる？"],
      ["Cette avenue a l’air sans fin !", "この大通り、どこまでも続きそう！", "このおおどおり、どこまでもつづきそう！"],
      ["Ça y est, j’ai trouvé l’Arc sur mon plan !", "やった、地図で凱旋門を見つけた！", "やった、ちずでがいせんもんをみつけた！"],
      ["Pour aller à l’Arc, on passe sous la place.", "凱旋門へは、広場の下を通って行くよ。", "がいせんもんへは、ひろばのしたをとおっていくよ。"],
      ["Tu veux explorer quelle avenue ?", "どの大通りを探検してみたい？", "どのおおどおりをたんけんしてみたい？"]
    ],
    louvre: [
      ["Tu vois la pyramide ?", "ピラミッドが見える？", "ピラミッドがみえる？"],
      ["On entre au musée ?", "美術館に入ってみる？", "びじゅつかんにはいってみる？"],
      ["Tiens, il y a aussi une petite pyramide !", "あれ、小さなピラミッドもあるよ！", "あれ、ちいさなピラミッドもあるよ！"],
      ["Le ciel se reflète dans le verre.", "ガラスに空が映っているよ。", "ガラスにそらがうつっているよ。"],
      ["Moi, j’aimerais voir les tableaux.", "絵を見てみたいな。", "えをみてみたいな。"],
      ["Les billets ? Ils sont dans mon sac !", "チケット？ かばんの中にあるよ！", "チケット？ かばんのなかにあるよ！"],
      ["Tu choisis la première salle ?", "最初に行く部屋、選んでくれる？", "さいしょにいくへや、えらんでくれる？"],
      ["Pardon, où est l’entrée du musée ?", "すみません、美術館の入り口はどこですか？", "すみません、びじゅつかんのいりぐちはどこですか？"]
    ],
    "notre-dame": [
      ["Regarde les deux tours !", "二つの塔を見て！", "ふたつのとうをみて！"],
      ["Tu vois la fenêtre ronde ?", "丸い窓が見える？", "まるいまどがみえる？"],
      ["La grande fenêtre ressemble à une fleur.", "あの大きな窓、お花みたい。", "あのおおきなまど、おはなみたい。"],
      ["Je dessine une tour, tu dessines l’autre ?", "片方の塔を描くね。もう片方を描いてくれる？", "かたほうのとうをかくね。もうかたほうをかいてくれる？"],
      ["Je sais imiter les cloches. Ding dong !", "鐘のまねができるよ。ディン、ドン！", "かねのまねができるよ。ディン、ドン！"],
      ["J’ai repéré une étoile sur le sol !", "足元に星を見つけた！", "あしもとにほしをみつけた！"],
      ["On compte les portes ? Une, deux, trois !", "扉を数えようか？ 一つ、二つ、三つ！", "とびらをかぞえようか？ ひとつ、ふたつ、みっつ！"],
      ["À l’intérieur, on parle tout bas.", "中では小さな声で話そうね。", "なかではちいさなこえではなそうね。"]
    ],
    caen: [
      ["On passe la porte ?", "門をくぐってみる？", "もんをくぐってみる？"],
      ["Regarde les remparts !", "お城の壁を見て！", "おしろのかべをみて！"],
      ["Tu vois la tour blanche de l’hôpital ?", "病院の白い塔が見える？", "びょういんのしろいとうがみえる？"],
      ["Cette pierre est toute claire.", "この石、明るい色だね。", "このいし、あかるいいろだね。"],
      ["Tu me montres la cour sur le plan ?", "中庭がどこか、地図で教えてくれる？", "なかにわがどこか、ちずでおしえてくれる？"],
      ["J’ai failli tourner à gauche !", "うっかり左に曲がるところだった！", "うっかりひだりにまがるところだった！"],
      ["J’aime bien le bruit de nos pas.", "ふたりの足音って、いいね。", "ふたりのあしおとって、いいね。"],
      ["C’est par là, l’entrée ?", "入口はあっちかな？", "いりぐちはあっちかな？"]
    ],
    strasbourg: [
      ["Les maisons se reflètent dans l’eau.", "水に家が映っているよ。", "みずにいえがうつっているよ。"],
      ["On suit la rivière ?", "川に沿って行こうか？", "かわにそっていこうか？"],
      ["Les poutres dessinent des triangles.", "木の梁が三角の形を作ってるよ。", "きのはりがさんかくのかたちをつくってるよ。"],
      ["On traverse au prochain pont ?", "次の橋を渡ろうか？", "つぎのはしをわたろうか？"],
      ["Tiens, un canard sous le pont !", "あっ、橋の下にカモがいる！", "あっ、はしのしたにカモがいる！"],
      ["Ma maison préférée, c’est celle du coin.", "いちばん好きなのは、あの角の家。", "いちばんすきなのは、あのかどのいえ。"],
      ["Tu m’attends de l’autre côté ?", "向こう側で待っててくれる？", "むこうがわでまっててくれる？"],
      ["Une petite photo de nous deux ?", "ふたりで写真を撮ろうか？", "ふたりでしゃしんをとろうか？"]
    ],
    "sky-castle": [
      ["Où est le trésor ?", "宝物はどこかな？", "たからものはどこかな？"],
      ["On cherche ensemble ?", "一緒に探そうか？", "いっしょにさがそうか？"],
      ["On dirait un bateau, ce nuage !", "あの雲、船みたい！", "あのくも、ふねみたい！"],
      ["Tu as vu quelque chose qui brille ?", "何か光るものを見た？", "なにかひかるものをみた？"],
      ["J’aime bien explorer avec toi.", "きみと探検するの、好きだな。", "きみとたんけんするの、すきだな。"],
      ["Je te suis !", "きみについていくよ！", "きみについていくよ！"],
      ["Oh, une étoile sur la porte !", "あっ、扉に星がついてる！", "あっ、とびらにほしがついてる！"],
      ["On donne un nom à cette étoile ?", "この星に名前をつけようか？", "このほしになまえをつけようか？"]
    ]
  });
  function getVehicle(id) { return vehicles.find(function (vehicle) { return vehicle.id === id; }) || null; }
  function getMemory(id) { return memories.find(function (card) { return card.id === id; }) || null; }
  function recommendationsFor(id) {
    const node = getNode(id);
    return node ? node.recommendations : [];
  }
  function getRecommendation(id) {
    for (const node of nodes) {
      const match = node.recommendations.find(function (item) { return item.id === id; });
      if (match) return match;
    }
    return phrasebook.find(function (item) { return item.id === id; }) || null;
  }

  return freeze({ nodes: nodes, regions: regions, characters: characters, vehicles: vehicles, finale: finale, mapBounds: mapBounds,
    memoryThemes: memoryThemes, memories: memories, phrasebook: phrasebook, sceneryLines: sceneryLines,
    getNode: getNode, getCharacter: getCharacter, getVehicle: getVehicle, getMemory: getMemory, recommendationsFor: recommendationsFor, getRecommendation: getRecommendation });
});
