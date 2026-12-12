"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const World = require("../world-data.js");
const UIJa = require("../ui-ja.js");
const { WORDS } = require("../words.js");

const expectedPlaces = ["trocadero", "seine", "eiffel", "champ-de-mars", "mont-saint-michel", "chambord", "marseille", "versailles", "arc-de-triomphe", "louvre", "notre-dame", "caen", "strasbourg"];

test("each stop and the castle have eight distinct, translated lines with readings for every kanji group", () => {
  for (const id of [...expectedPlaces, World.finale.id]) {
    const lines = World.sceneryLines[id];
    assert.equal(lines.length, 8, id);
    assert.equal(new Set(lines.map(([fr]) => fr)).size, lines.length, id);
    for (const line of lines) {
      assert.equal(line.length, 3, id);
      assert.ok(line.every(value => typeof value === 'string' && value.trim()), id);
      const [, jp, reading] = line;
      assert.doesNotMatch(reading, /[\u3400-\u9fff]/u, jp);
      assert.equal((UIJa.ruby(jp, reading).match(/<ruby>/g) || []).length,
        (jp.match(/[\u3400-\u9fff々〆〇]+/gu) || []).length, jp);
    }
  }
});
const hosts = new Set(["www.paris.fr", "www.toureiffel.paris", "www.abbaye-mont-saint-michel.fr", "www.chambord.org", "www.marseille-tourisme.com", "www.chateauversailles.fr", "www.versailles-tourisme.com", "www.paris-arc-de-triomphe.fr", "www.louvre.fr", "parisjetaime.com", "www.caenlamer-tourisme.fr", "www.musees-normandie.fr", "www.strasbourg.eu", "www.visit.alsace"]);

test("thirteen real places retain the original eleven identities in order and complete display metadata", () => {
  assert.deepEqual(World.nodes.map(node => node.id), expectedPlaces);
  assert.equal(new Set(World.nodes.map(node => node.id)).size, World.nodes.length);
  for (const node of World.nodes) {
    assert.equal(World.getNode(node.id), node);
    assert.ok(World.regions.some(region => region.id === node.regionId && region.status === "ready"));
    for (const field of ["name", "reading", "french", "description", "descriptionReading"]) assert.ok(node[field], node.id + " missing " + field);
    assert.ok(["city", "riverside", "park"].includes(node.scene));
    assert.equal(node.illustration, "img/adventure/" + node.id + ".svg");
    assert.match(node.postcard, new RegExp("^img/adventure/(postcard|view)-" + node.id + "\\.webp$"));
    const art = fs.readFileSync(path.join(__dirname, "..", node.postcard));
    assert.equal(art.toString("ascii", 0, 4), "RIFF", node.name);
    assert.equal(art.toString("ascii", 8, 12), "WEBP", node.name);
    assert.equal(Object.hasOwn(node, "locked"), false);
    assert.equal(Object.hasOwn(node, "requiredLevel"), false);
  }
});

test("recommendations refer to real curriculum themes with at least ten questions", () => {
  const original = JSON.stringify(WORDS);
  const ids = new Set();
  for (const node of World.nodes) {
    assert.equal(World.recommendationsFor(node.id), node.recommendations);
    assert.ok(node.recommendations.length >= 2 && node.recommendations.length <= 3);
    const themes = new Set();
    for (const item of node.recommendations) {
      assert.ok(item.id.startsWith(node.id + "-"));
      assert.equal(ids.has(item.id), false, "ambiguous recommendation id " + item.id);
      ids.add(item.id);
      assert.equal(World.getRecommendation(item.id), item);
      assert.ok(item.label && item.labelReading);
      const theme = item.lv + "::" + item.cat;
      assert.equal(themes.has(theme), false, "duplicate recommendation within " + node.id);
      themes.add(theme);
      const matches = WORDS.filter(word => word.lv === item.lv && word.cat === item.cat);
      assert.ok(matches.length >= 10, item.id + " cannot supply a normal ten-question round");
      assert.equal(Object.hasOwn(item, "locked"), false);
      assert.equal(Object.hasOwn(item, "requiredScore"), false);
    }
  }
  assert.equal(ids.size, 39);
  assert.equal(JSON.stringify(WORDS), original, "recommendation lookup must leave curriculum text and keys unchanged");
});

test("map positions preserve approximate geography and the shared projection", () => {
  for (const node of World.nodes) {
    assert.ok(Number.isFinite(node.lat) && node.lat > 41 && node.lat < 52);
    assert.ok(Number.isFinite(node.lon) && node.lon > -6 && node.lon < 10);
    assert.ok(Number.isFinite(node.x) && node.x >= 0 && node.x <= 100);
    assert.ok(Number.isFinite(node.y) && node.y >= 0 && node.y <= 100);
    if (node.regionId === "paris") {
      const bounds = World.mapBounds.paris;
      const x = 100 * (node.lon - bounds.west) / (bounds.east - bounds.west);
      const y = 100 * (bounds.north - node.lat) / (bounds.north - bounds.south);
      assert.ok(Math.abs(x - node.x) < 0.01, node.id + " longitude disagrees with the local map");
      assert.ok(Math.abs(y - node.y) < 0.01, node.id + " latitude disagrees with the local map");
    }
  }
  const trocadero = World.getNode("trocadero");
  const eiffel = World.getNode("eiffel");
  const champ = World.getNode("champ-de-mars");
  assert.ok(trocadero.lat > eiffel.lat && trocadero.lon < eiffel.lon);
  assert.ok(champ.lat < eiffel.lat && champ.lon > eiffel.lon);
  assert.ok(World.getNode("mont-saint-michel").lon < World.getNode("chambord").lon);
  assert.ok(World.getNode("chambord").lat < eiffel.lat);
  for (const region of World.regions) {
    const bounds = World.mapBounds.france;
    assert.ok(region.lon > bounds.west && region.lon < bounds.east);
    assert.ok(region.lat > bounds.south && region.lat < bounds.north);
  }
});

test("real-place descriptions have official references and every region has a visitable place", () => {
  for (const entry of [...World.nodes, ...World.regions]) {
    const url = new URL(entry.source);
    assert.equal(url.protocol, "https:");
    assert.ok(hosts.has(url.hostname), entry.id + " must cite an official place source");
    assert.ok(url.pathname.length > 1);
    if (entry.coordinateSource) assert.ok(hosts.has(new URL(entry.coordinateSource).hostname));
  }
  assert.equal(new Set(World.regions.map(region => region.id)).size, World.regions.length);
  assert.equal(World.regions.length, 6);
  for (const region of World.regions) {
    assert.equal(region.status, "ready");
    assert.ok(World.nodes.some(node => node.regionId === region.id));
  }
  assert.equal(World.getNode("marseille").regionId, "provence");
  assert.equal(World.getNode("versailles").regionId, "versailles");
  assert.deepEqual(World.nodes.filter(node => node.regionId === "normandy").map(node => node.id), ["mont-saint-michel", "caen"]);
  assert.equal(World.getNode("strasbourg").regionId, "alsace");
  const caen = World.getNode("caen"), strasbourg = World.getNode("strasbourg");
  assert.deepEqual([caen.lat, caen.lon], [49.186497, -0.362672]);
  assert.deepEqual([strasbourg.lat, strasbourg.lon], [48.581349, 7.740855]);
  assert.equal(caen.name, "カーン城と大学病院");
  assert.match(caen.description, /大学病院の白い高層棟「コート・ド・ナクル」/);
  assert.equal(caen.towerSource, "https://www.chu-caen.fr/batiments/tour/");
  for (const [label, reading] of [[caen.name, caen.reading], [caen.description, caen.descriptionReading]]) {
    assert.equal((UIJa.ruby(label, reading).match(/<ruby>/g) || []).length, label.match(/[\u3400-\u9fff々〆〇]+/gu).length);
  }
  assert.ok(caen.lon < World.getNode("eiffel").lon && World.getNode("eiffel").lon < strasbourg.lon);
});

test("five fictional characters are tied to existing places and unique assets", () => {
  assert.deepEqual(World.characters.map(character => [character.id, character.placeId]), [
    ["lumie", "eiffel"], ["mare", "mont-saint-michel"], ["plume", "chambord"], ["sol", "marseille"], ["miro", "versailles"]
  ]);
  assert.equal(new Set(World.characters.map(character => character.id)).size, 5);
  for (const character of World.characters) {
    assert.equal(World.getCharacter(character.id), character);
    assert.ok(World.getNode(character.placeId));
    assert.equal(character.fictional, true);
    assert.match(character.description, /空想のオリジナルキャラクター/);
    assert.ok(character.name && character.reading && character.descriptionReading);
    assert.equal(character.asset, "img/adventure/char-" + character.id + ".svg");
  }
});

test("unknown identifiers cannot select another place or curriculum implicitly", () => {
  for (const id of [undefined, null, "", "missing", "__proto__", "constructor"]) {
    assert.equal(World.getNode(id), null);
    assert.equal(World.getCharacter(id), null);
    assert.equal(World.getVehicle(id), null);
    assert.equal(World.getMemory(id), null);
    assert.equal(World.getRecommendation(id), null);
    assert.deepEqual(World.recommendationsFor(id), []);
  }
});

test("catalog and nested recommendations remain immutable across lookups", () => {
  assert.ok(Object.isFrozen(World));
  for (const list of [World.nodes, World.regions, World.characters, World.vehicles, World.memoryThemes, World.memories]) {
    assert.ok(Object.isFrozen(list));
    assert.ok(list.every(Object.isFrozen));
  }
  assert.ok(Object.isFrozen(World.nodes[0].recommendations));
  assert.ok(Object.isFrozen(World.nodes[0].recommendations[0]));
  assert.throws(() => { World.nodes[0].lat = 0; }, TypeError);
  assert.throws(() => { World.nodes[0].recommendations[0].lv = "C2"; }, TypeError);
  assert.throws(() => { World.mapBounds.paris.north = 0; }, TypeError);
  assert.ok(World.vehicles.every(vehicle => Object.isFrozen(vehicle.rider)));
  assert.ok(Object.isFrozen(World.finale));
  assert.ok(Object.isFrozen(World.finale.requiredCharacterIds));
  assert.ok(Object.isFrozen(World.finale.requiredVehicleIds));
  assert.throws(() => { World.vehicles[0].rider.x = 0; }, TypeError);
  assert.throws(() => { World.finale.requiredVehicleIds.push("missing"); }, TypeError);
  assert.throws(() => { World.memoryThemes[0].caption = "changed"; }, TypeError);
  assert.throws(() => { World.memories.push({}); }, TypeError);
  assert.throws(() => { World.getMemory("trocadero--dawn").requiredCorrect = 1; }, TypeError);
});

test("plain browser script exposes the same catalog without a module loader", () => {
  const browser = {};
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, "..", "world-data.js"), "utf8"), browser, { filename: "world-data.js" });
  assert.ok(browser.WorldData);
  assert.equal(browser.WorldData.nodes.length, 13);
  assert.equal(browser.WorldData.getCharacter("lumie").placeId, "eiffel");
  assert.equal(browser.WorldData.getRecommendation("trocadero-aller").cat, "アレ");
  assert.equal(browser.WorldData.getVehicle("dragon").requiredUnits, 120);
  assert.equal(browser.WorldData.finale.requiredCorrect, 10);
  assert.equal(browser.WorldData.getNode(browser.WorldData.finale.id), null);
  assert.equal(browser.WorldData.memoryThemes.length, 3);
  assert.equal(browser.WorldData.memories.length, 39);
  assert.equal(browser.WorldData.getMemory("notre-dame--starlight").placeId, "notre-dame");
  assert.equal(JSON.stringify(browser.WorldData.memories), JSON.stringify(World.memories));
});

test("three memory themes provide readable storybook captions without time or weather gates", () => {
  assert.deepEqual(World.memoryThemes.map(theme => theme.id), ["dawn", "sunset", "starlight"]);
  assert.equal(new Set(World.memoryThemes.map(theme => theme.id)).size, 3);
  for (const theme of World.memoryThemes) {
    for (const field of ["name", "reading", "caption", "captionReading"]) assert.ok(typeof theme[field] === "string" && theme[field].trim(), theme.id + " missing " + field);
    for (const field of ["reading", "captionReading"]) assert.doesNotMatch(theme[field], /[\u3400-\u9fff]/, theme.id + " has unread kanji in " + field);
    for (const [field, reading] of [["name", "reading"], ["caption", "captionReading"]]) {
      assert.equal((UIJa.ruby(theme[field], theme[reading]).match(/<ruby>/g) || []).length, (theme[field].match(/[\u3400-\u9fff々〆〇]+/g) || []).length, theme.id + " must render kanji readings for " + field);
    }
    for (const field of ["requiredHour", "requiredDate", "requiredWeather", "timeLimit", "requiredLevel"]) assert.equal(Object.hasOwn(theme, field), false);
  }
});

test("each real place has three distinct ten-correct memory cards with stable lookup identities", () => {
  const before = JSON.stringify(World);
  assert.equal(World.memories.length, 39);
  assert.equal(new Set(World.memories.map(card => card.id)).size, 39);
  assert.equal(new Set(World.memories.map(card => card.name)).size, 39);
  assert.equal(new Set(World.memories.map(card => card.message)).size, 39, "each visit should tell its own short scene");
  for (const place of World.nodes) {
    const cards = World.memories.filter(card => card.placeId === place.id);
    assert.deepEqual(cards.map(card => card.themeId), World.memoryThemes.map(theme => theme.id), place.id + " has an incomplete theme set");
    for (const card of cards) {
      assert.equal(card.id, card.placeId + "--" + card.themeId);
      assert.equal(World.getMemory(card.id), card);
      assert.equal(World.getNode(card.placeId), place);
      assert.ok(World.memoryThemes.some(theme => theme.id === card.themeId));
      assert.equal(card.requiredCorrect, 10);
      assert.ok(card.name.startsWith(place.name + "の"));
      assert.ok(card.reading.startsWith(place.reading + "の"));
      for (const field of ["name", "reading", "message", "messageReading"]) assert.ok(typeof card[field] === "string" && card[field].trim(), card.id + " missing " + field);
      for (const field of ["reading", "messageReading"]) assert.doesNotMatch(card[field], /[\u3400-\u9fff]/, card.id + " has unread kanji in " + field);
      for (const [field, reading] of [["name", "reading"], ["message", "messageReading"]]) {
        assert.equal((UIJa.ruby(card[field], card[reading]).match(/<ruby>/g) || []).length, (card[field].match(/[\u3400-\u9fff々〆〇]+/g) || []).length, card.id + " must render kanji readings for " + field);
      }
      assert.equal(World.getNode(card.id), null, "a memory does not add a geographic place");
      assert.deepEqual(World.recommendationsFor(card.id), [], "memory identifiers must not select curriculum");
      for (const field of ["requiredHour", "requiredDate", "requiredWeather", "timeLimit", "requiredLevel", "requiredUnits", "cost"]) assert.equal(Object.hasOwn(card, field), false);
    }
  }
  assert.equal(World.getMemory(World.finale.id), null);
  for (const place of World.nodes) assert.equal(World.getMemory(place.id), null);
  assert.equal(JSON.stringify(World), before, "reading cards must not change memory or existing catalog data");
});

test("four vehicles have stable acquisition milestones and valid independent artwork", () => {
  assert.deepEqual(World.vehicles.map(vehicle => [vehicle.id, vehicle.requiredUnits]), [
    ["bicycle", 3], ["car", 24], ["balloon", 72], ["dragon", 120]
  ]);
  assert.equal(new Set(World.vehicles.map(vehicle => vehicle.id)).size, World.vehicles.length);
  for (const vehicle of World.vehicles) {
    assert.equal(World.getVehicle(vehicle.id), vehicle);
    assert.ok(vehicle.name && vehicle.reading);
    assert.equal(vehicle.asset, "img/adventure/vehicle-" + vehicle.id + ".webp");
    assert.equal(vehicle.mountedAsset, "img/adventure/mounted-" + vehicle.id + ".webp");
    const pictures = [vehicle.asset, vehicle.mountedAsset].map(asset => fs.readFileSync(path.join(__dirname, "..", asset)));
    assert.ok(!pictures[0].equals(pictures[1]), "the travelling illustration includes the passenger");
    for (const artwork of pictures) {
      assert.equal(artwork.toString("ascii", 0, 4), "RIFF");
      assert.equal(artwork.readUInt32LE(4) + 8, artwork.length);
      assert.equal(artwork.toString("ascii", 8, 12), "WEBP");
      const header = artwork.toString("ascii", 12, 16);
      const hasAlpha = (header === "VP8X" && (artwork[20] & 0x10)) ||
        (header === "VP8L" && artwork[20] === 0x2f && (artwork.readUInt32LE(21) & 0x10000000));
      assert.ok(hasAlpha, vehicle.id + " must let the scenery show through");
    }
    for (const axis of ["x", "y"]) assert.ok(Number.isFinite(vehicle.rider[axis]) && vehicle.rider[axis] >= 0 && vehicle.rider[axis] <= 100);
    for (const field of ["requiredLevel", "timeLimit", "cost", "placeId"]) assert.equal(Object.hasOwn(vehicle, field), false);
  }
  assert.equal(World.getVehicle("dragon").fictional, true);
});

test("the fictional finale requires all existing companions and vehicles without joining the real map", () => {
  const finale = World.finale;
  assert.equal(finale.id, "sky-castle");
  assert.equal(finale.fictional, true);
  assert.equal(finale.scene, "sky");
  assert.match(finale.description, /空想の城/);
  for (const field of ["name", "reading", "descriptionReading", "treasureName", "treasureReading"]) assert.ok(finale[field]);
  assert.equal(finale.requiredCorrect, 10);
  assert.deepEqual([...finale.requiredCharacterIds].sort(), World.characters.map(character => character.id).sort());
  assert.deepEqual([...finale.requiredVehicleIds].sort(), World.vehicles.map(vehicle => vehicle.id).sort());
  assert.equal(new Set(finale.requiredCharacterIds).size, finale.requiredCharacterIds.length);
  assert.equal(new Set(finale.requiredVehicleIds).size, finale.requiredVehicleIds.length);
  assert.equal(World.getNode(finale.id), null);
  assert.equal(World.regions.some(region => region.id === finale.id), false);
  assert.deepEqual(World.recommendationsFor(finale.id), []);
  for (const field of ["cost", "lat", "lon", "x", "y", "regionId", "source", "requiredLevel"]) assert.equal(Object.hasOwn(finale, field), false);
  for (const file of [finale.illustration, finale.treasureAsset]) {
    assert.ok(file.startsWith("img/adventure/"));
    assert.ok(fs.existsSync(path.join(__dirname, "..", file)), file);
  }
});

test("the wider Paris map preserves real coordinates while reprojecting display positions", () => {
  const oldPositions = [
    ["trocadero", 48.86297, 2.287, 13.64, 53.22],
    ["seine", 48.8609, 2.2934, 20.91, 59.69],
    ["eiffel", 48.8584, 2.2945, 22.16, 67.5],
    ["champ-de-mars", 48.8555, 2.2985, 26.7, 76.56],
    ["mont-saint-michel", 48.6361, -1.5115, 50, 50],
    ["chambord", 47.6161, 1.5163, 50, 50],
    ["marseille", 43.2965, 5.3698, 50, 50],
    ["versailles", 48.804328, 2.120936, 50, 50]
  ];
  for (const [id, lat, lon, x, y] of oldPositions) {
    const node = World.getNode(id);
    assert.deepEqual([node.lat, node.lon, node.x, node.y], [lat, lon, x, y], id);
  }
  assert.deepEqual(World.mapBounds.paris, { west: 2.275, east: 2.363, north: 48.88, south: 48.848 });
  const paris = World.getNode("eiffel");
  const versailles = World.getNode("versailles");
  assert.equal(versailles.lat, 48.804328);
  assert.equal(versailles.lon, 2.120936);
  assert.ok(versailles.lat < paris.lat && versailles.lon < paris.lon);
  assert.ok(versailles.lon < World.mapBounds.paris.west);
  assert.notEqual(versailles.regionId, "paris");
  const provence = World.regions.find(region => region.id === "provence");
  assert.deepEqual([provence.lat, provence.lon], [43.2965, 5.3698]);
  assert.ok(World.getNode("marseille").lat < World.getNode("chambord").lat);
});

test("three new Paris landmarks have distinct recommendations and fit the geographic map bounds", () => {
  const expected = [
    ["arc-de-triomphe", 48.8738, 2.295, "www.paris-arc-de-triomphe.fr"],
    ["louvre", 48.8606, 2.3376, "www.louvre.fr"],
    ["notre-dame", 48.853, 2.3499, "parisjetaime.com"]
  ];
  for (const [id, lat, lon, host] of expected) {
    const node = World.getNode(id), bounds = World.mapBounds.paris;
    assert.equal(node.regionId, "paris");
    assert.deepEqual([node.lat, node.lon], [lat, lon]);
    assert.ok(lat > bounds.south && lat < bounds.north && lon > bounds.west && lon < bounds.east);
    assert.equal(new URL(node.source).hostname, host);
    assert.equal(World.recommendationsFor(id).length, 3);
    for (const item of World.recommendationsFor(id)) assert.equal(World.getRecommendation(item.id), item);
    assert.equal(World.characters.some(character => character.placeId === id), false, "new places do not add finale requirements");
  }
  assert.equal(World.nodes.filter(node => node.regionId === "paris").length, 7);
  assert.ok(World.getNode("arc-de-triomphe").y < World.getNode("trocadero").y);
  assert.ok(World.getNode("louvre").x > World.getNode("eiffel").x);
  assert.ok(World.getNode("notre-dame").x > World.getNode("louvre").x);
  assert.ok(World.getNode("notre-dame").y > World.getNode("louvre").y);
});
