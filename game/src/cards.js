// The four courts and every card that can be summoned in Tide & Ember.
export const COURTS = {
  ember: { name: "Ember Court", glyph: "▲", color: "#ff7a3c", deep: "#7a2408", word: "swift fire" },
  tide:  { name: "Tide Court",  glyph: "●", color: "#3ec6e0", deep: "#0a4a63", word: "deep water" },
  thorn: { name: "Thorn Court", glyph: "✿", color: "#7ed957", deep: "#1e5c1a", word: "wild growth" },
  star:  { name: "Star Court",  glyph: "◆", color: "#c792ff", deep: "#47156e", word: "old light" },
};

// ability: swift = attacks the turn it lands, guard = must be attacked first,
// drain = heals your hero for the damage it deals, rally = allies gain +1 attack.
export const CARD_POOL = [
  { id: "cinder-imp",     name: "Cinder Imp",     court: "ember", cost: 1, atk: 2, hp: 1, ability: "swift", text: "Swift. Darts in before the smoke clears.", art: "imp" },
  { id: "ash-runner",     name: "Ash Runner",     court: "ember", cost: 2, atk: 3, hp: 2, ability: "swift", text: "Swift. Its footprints still smoulder.", art: "runner" },
  { id: "forge-brute",    name: "Forge Brute",    court: "ember", cost: 4, atk: 5, hp: 4, ability: "",      text: "Hammered out of a fallen gate.", art: "brute" },
  { id: "pyre-drake",     name: "Pyre Drake",     court: "ember", cost: 6, atk: 7, hp: 6, ability: "swift", text: "Swift. The sky catches fire politely.", art: "drake" },
  { id: "tide-sprite",    name: "Tide Sprite",    court: "tide",  cost: 1, atk: 1, hp: 2, ability: "drain", text: "Drain. Every splash mends a heart.", art: "sprite" },
  { id: "reef-warden",    name: "Reef Warden",    court: "tide",  cost: 3, atk: 2, hp: 6, ability: "guard", text: "Guard. The reef does not step aside.", art: "warden" },
  { id: "current-serpent",name: "Current Serpent",court: "tide",  cost: 4, atk: 4, hp: 5, ability: "drain", text: "Drain. It drinks the river uphill.", art: "serpent" },
  { id: "abyss-leviathan",name: "Abyss Leviathan",court: "tide",  cost: 7, atk: 8, hp: 9, ability: "guard", text: "Guard. Older than the shoreline.", art: "leviathan" },
  { id: "sprout-kin",     name: "Sprout Kin",     court: "thorn", cost: 1, atk: 1, hp: 1, ability: "rally", text: "Rally. Allies gain +1 attack.", art: "sprout" },
  { id: "briar-stag",     name: "Briar Stag",     court: "thorn", cost: 3, atk: 4, hp: 3, ability: "",      text: "Antlers full of last spring.", art: "stag" },
  { id: "moss-giant",     name: "Moss Giant",     court: "thorn", cost: 5, atk: 5, hp: 8, ability: "guard", text: "Guard. A hill that decided to walk.", art: "giant" },
  { id: "thorn-queen",    name: "Thorn Queen",    court: "thorn", cost: 6, atk: 6, hp: 7, ability: "rally", text: "Rally. Allies gain +1 attack.", art: "queen" },
  { id: "star-moth",      name: "Star Moth",      court: "star",  cost: 2, atk: 2, hp: 3, ability: "drain", text: "Drain. It sips light, returns warmth.", art: "moth" },
  { id: "comet-lancer",   name: "Comet Lancer",   court: "star",  cost: 3, atk: 5, hp: 2, ability: "swift", text: "Swift. Arrives before its own shadow.", art: "lancer" },
  { id: "void-oracle",    name: "Void Oracle",    court: "star",  cost: 4, atk: 3, hp: 6, ability: "rally", text: "Rally. Allies gain +1 attack.", art: "oracle" },
  { id: "eclipse-titan",  name: "Eclipse Titan",  court: "star",  cost: 8, atk: 10, hp: 10, ability: "",    text: "When it stands, noon goes quiet.", art: "titan" },
];

export function cardById(id) {
  return CARD_POOL.find((c) => c.id === id);
}

// A 28-card deck: two copies of the cheap courts, one of each titan.
export function buildDeck() {
  const ids = [];
  for (const card of CARD_POOL) {
    ids.push(card.id);
    if (card.cost <= 4) ids.push(card.id);
  }
  return ids;
}

let uidCounter = 1;
export function summonInstance(id) {
  const base = cardById(id);
  return { ...base, uid: uidCounter++, hpNow: base.hp, atkNow: base.atk, ready: base.ability === "swift", sick: base.ability !== "swift" };
}
