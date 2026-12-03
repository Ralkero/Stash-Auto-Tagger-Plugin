// 0.9.29 regression tests: learned-rule resilience, alias hygiene, franchise-aware
// matching, folder-first Franchise inference and the franchise-scoped write guard.
const test = require("node:test");
const assert = require("node:assert");
const log = console.log;
console.log = () => {};
const plugin = require("../scene-auto-tagger.js");
console.log = log;

const E = plugin.identityEligibility;
const CONFIG = { allowTitleFallbackCharacterTags: true, strictCharacterTagNames: true };
const ALIASES = {
  studios: { "final fantasy": "Final Fantasy", "marvel": "Marvel", "overwatch": "Overwatch",
    "fire emblem": "Fire Emblem", "dead or alive": "Dead or Alive", "atomic heart": "Atomic Heart",
    "teen titans": "Teen Titans" },
  groups: { "pantsushi": "Pantsushi", "axenanim": "AxenAnim" },
  characters: { "the twins": "The Twins", "fire keeper": "Fire Keeper", "widow": "Widowmaker",
    "widowmaker": "Widowmaker", "black widow": "Black Widow", "luna": "Luna Snow", "luna snow": "Luna Snow",
    "tifa": "Tifa Lockhart", "tifa lockhart": "Tifa Lockhart", "raven": "Raven (Stellar Blade)" },
  characterStudios: { "the twins": "Atomic Heart", "widowmaker": "Overwatch", "black widow": "Marvel",
    "luna snow": "Marvel", "tifa lockhart": "Final Fantasy", "raven stellar blade": "Stellar Blade" }
};
function parse(path) {
  return plugin.parseCandidates(plugin.tokenizePathAndName(path, "", ""), ALIASES, CONFIG);
}
const names = list => list.map(c => c.name);

test("first-word aliases skip stop words", () => {
  for (const name of ["The Twins", "Fire Keeper", "One Punch Man", "Mad Moxxi", "Lady Dimitrescu"])
    assert.equal(plugin.firstNameAliasForCharacterTag({ name }), "", name);
  assert.equal(plugin.firstNameAliasForCharacterTag({ name: "Tifa Lockhart" }), "tifa");
});

test("a word inside a longer known name does not nominate another identity", () => {
  const hits = plugin.findAliasMatches("Black Widow Casting Couch", ALIASES.characters, { preferLongestOverlaps: true });
  assert.deepEqual(names(hits), ["Black Widow"]);
  const both = plugin.findAliasMatches("Widow and Black Widow", ALIASES.characters, { preferLongestOverlaps: true });
  assert.deepEqual(names(both), ["Widowmaker", "Black Widow"]);
});

test("folder names are not Character evidence", () => {
  const r = parse("/lib/Rule34/Fire Emblem/byleth_nude.mp4");
  assert.ok(!names(r.characters).includes("Fire Keeper"));
  assert.equal(r.studios[0].name, "Fire Emblem");
});

test("short alias needs a matching franchise folder; full names allow crossovers", () => {
  assert.deepEqual(names(parse("/lib/Rule34/Final Fantasy/Artist - Tifa Wants It [4K].mp4").characters), ["Tifa Lockhart"]);
  assert.deepEqual(names(parse("/lib/Rule34/Dead or Alive/Pantsushi - Luna plays video games [4K].mp4").characters), []);
  assert.deepEqual(names(parse("/lib/Rule34/Dead or Alive/Pantsushi - Luna Snow visits [4K].mp4").characters), ["Luna Snow"]);
  assert.ok(!names(parse("/lib/Rule34/Teen Titans/Artist - Raven Alter Egos [4K].mp4").characters).includes("Raven (Stellar Blade)"));
});

test("a franchise folder outranks a Franchise guessed from a Character", () => {
  const r = parse("/lib/Rule34/Dead or Alive/Pantsushi - Luna Snow visits [4K].mp4");
  assert.equal(r.studios[0].name, "Dead or Alive");
  const oc = parse("/lib/Rule34/Original Character/Artist/Artist - Tifa Lockhart [4K].mp4");
  assert.equal(oc.studios[0].name, "Final Fantasy");
});

test("one missing learned target does not disable the other rules", () => {
  const store = { schemaVersion: 1, revision: 2, rules: [
    { id: "a", type: "character_alias", signal: "spidey", status: "active", targetObjectType: "tag", targetId: "945" },
    { id: "b", type: "character_alias", signal: "jane", status: "active", targetObjectType: "tag", targetId: "5" },
    { id: "c", type: "ignore_character", signal: "phoenix", status: "active" }
  ], history: [] };
  const runtime = { gql: { Do: (query, v) => {
    if (v.tag_ids.includes("945")) throw new Error("tag with id 945 not found");
    return { findStudios: { studios: [] }, findGroups: { groups: [] },
      findTags: { tags: v.tag_ids.map(id => ({ id, name: "Black Cat", aliases: [], ignore_auto_tag: false, parents: [] })) } };
  } } };
  console.log = () => {};
  const map = plugin.learnedAliasOverrideFromStore(store, runtime, "test");
  console.log = log;
  assert.equal(map.characters.jane, "Black Cat");
  assert.equal(map.characters.spidey, undefined);
  assert.equal(map.ignoredCharacters.phoenix, true);
});

test("franchise labels match across naming differences", () => {
  assert.ok(E.franchisesMatch("Final Fantasy", "Final Fantasy VII"));
  assert.ok(E.franchisesMatch("DC Comics", "DC / Teen Titans"));
  assert.ok(E.franchisesMatch("Legend of Zelda", "The Legend of Zelda"));
  assert.ok(E.franchisesMatch("Soul Calibur", "Soulcalibur"));
  assert.ok(!E.franchisesMatch("Dead or Alive", "Marvel"));
  assert.ok(!E.franchisesMatch("Overwatch", "Mixed, including Atomic Heart"));
});

test("write guard: short forms count only with a matching franchise folder", () => {
  const rec = { nativeName: "Tifa Lockhart", canonical: "Tifa Lockhart", franchise: "Final Fantasy VII",
    associationMode: "exact-phrase", matchNames: ["Tifa Lockhart"] };
  const scene = (path, title) => ({ title: title || "", files: [{ path, basename: path.split("/").pop() }] });
  assert.ok(E.associated(scene("/lib/Rule34/Final Fantasy/A - Tifa Wants It.mp4"), rec));
  assert.ok(!E.associated(scene("/lib/Rule34/Overwatch/A - Tifa Wants It.mp4"), rec));
  assert.ok(!E.associated(scene("/lib/Other/A - Tifa Wants It.mp4"), rec));
  assert.ok(E.associated(scene("/lib/Rule34/Overwatch/A - Tifa Lockhart visits.mp4"), rec));
  assert.ok(!E.associated(scene("/lib/Rule34/Final Fantasy/A - Aerith alone.mp4"), rec));
  const dva = { nativeName: "D.Va", canonical: "D.Va", franchise: "Overwatch", associationMode: "exact-phrase", matchNames: ["D.Va"] };
  assert.ok(E.associated(scene("/lib/Rule34/Overwatch/A - Dva nightclub.mp4"), dva));
  const widow = { nativeName: "Black Widow", canonical: "Natasha Romanoff (Black Widow)", franchise: "Marvel",
    associationMode: "exact-phrase", matchNames: ["Natasha Romanoff (Black Widow)"] };
  assert.ok(E.associated(scene("/lib/Rule34/Marvel/A - Black Widow Casting.mp4"), widow));
  assert.ok(!E.associated(scene("/lib/Rule34/Marvel/A - Black Cat.mp4"), widow));
  const held = { ...rec, associationMode: "review-required" };
  assert.ok(!E.associated(scene("/lib/Rule34/Final Fantasy/A - Tifa Lockhart.mp4"), held));
});
