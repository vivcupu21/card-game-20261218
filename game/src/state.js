// Match state and the rules of a duel: mana, playing cards, combat, endings.
import { buildDeck, summonInstance } from "./cards.js";

export const MAX_BOARD = 4;
export const START_LIFE = 20;

function shuffled(ids, rng) {
  const a = [...ids];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function makeSide(name, title, rng) {
  return {
    name, title, life: START_LIFE, mana: 0, manaMax: 0,
    deck: shuffled(buildDeck(), rng), hand: [], board: [], fatigue: 0,
  };
}

export function newMatch(rng = Math.random) {
  const state = {
    turn: 1, active: "player", over: null, log: [],
    player: makeSide("You", "Challenger of the Courts", rng),
    enemy: makeSide("The Warden", "Keeper of the Ninth Gate", rng),
    stats: { played: 0, attacks: 0, damageDealt: 0 },
  };
  for (let i = 0; i < 4; i++) { drawCard(state, "player"); drawCard(state, "enemy"); }
  beginTurn(state, "player");
  say(state, "The duel begins. Spend mana, summon a court, strike the Warden.");
  return state;
}

export function say(state, text) {
  state.log.unshift(text);
  state.log = state.log.slice(0, 3);
}

export function drawCard(state, who) {
  const side = state[who];
  if (side.deck.length === 0) {
    side.fatigue += 1;
    side.life -= side.fatigue;
    say(state, `${side.name} has no cards left — fatigue bites for ${side.fatigue}.`);
    checkEnd(state);
    return null;
  }
  const id = side.deck.pop();
  if (side.hand.length < 7) side.hand.push(id);
  return id;
}

export function beginTurn(state, who) {
  const side = state[who];
  state.active = who;
  side.manaMax = Math.min(10, side.manaMax + 1);
  side.mana = side.manaMax;
  for (const c of side.board) { c.ready = true; c.sick = false; }
  if (state.turn > 1 || who === "enemy") drawCard(state, who);
}

export function canPlay(state, who, handIndex) {
  const side = state[who];
  const id = side.hand[handIndex];
  if (!id || state.over || state.active !== who) return false;
  const probe = summonInstance(id);
  return side.mana >= probe.cost && side.board.length < MAX_BOARD;
}

export function playCard(state, who, handIndex) {
  if (!canPlay(state, who, handIndex)) return null;
  const side = state[who];
  const [id] = side.hand.splice(handIndex, 1);
  const creature = summonInstance(id);
  side.mana -= creature.cost;
  side.board.push(creature);
  if (creature.ability === "rally") {
    for (const ally of side.board) if (ally !== creature) ally.atkNow += 1;
    say(state, `${creature.name} rallies the court — allies +1 attack.`);
  } else {
    say(state, `${side.name} summon${who === "player" ? "" : "s"} ${creature.name} (${creature.atkNow}/${creature.hpNow}).`);
  }
  if (who === "player") state.stats.played += 1;
  return creature;
}

export function legalTargets(state, who) {
  const foe = state[who === "player" ? "enemy" : "player"];
  const guards = foe.board.filter((c) => c.ability === "guard");
  return guards.length ? guards.map((c) => c.uid) : [...foe.board.map((c) => c.uid), "hero"];
}

export function attack(state, who, attackerUid, target) {
  const side = state[who];
  const foeKey = who === "player" ? "enemy" : "player";
  const foe = state[foeKey];
  const attacker = side.board.find((c) => c.uid === attackerUid);
  if (!attacker || !attacker.ready || state.over || state.active !== who) return false;
  if (!legalTargets(state, who).includes(target)) return false;
  attacker.ready = false;
  if (who === "player") state.stats.attacks += 1;

  if (target === "hero") {
    foe.life -= attacker.atkNow;
    if (who === "player") state.stats.damageDealt += attacker.atkNow;
    if (attacker.ability === "drain") side.life = Math.min(START_LIFE + 10, side.life + attacker.atkNow);
    say(state, `${attacker.name} strikes ${foe.name} for ${attacker.atkNow}! Life ${Math.max(0, foe.life)}.`);
  } else {
    const defender = foe.board.find((c) => c.uid === target);
    defender.hpNow -= attacker.atkNow;
    attacker.hpNow -= defender.atkNow;
    if (attacker.ability === "drain") side.life = Math.min(START_LIFE + 10, side.life + attacker.atkNow);
    say(state, `${attacker.name} (${attacker.atkNow}) clashes with ${defender.name} (${defender.atkNow}).`);
    foe.board = foe.board.filter((c) => c.hpNow > 0);
    side.board = side.board.filter((c) => c.hpNow > 0);
  }
  checkEnd(state);
  return true;
}

export function checkEnd(state) {
  if (state.over) return state.over;
  if (state.enemy.life <= 0) state.over = "win";
  else if (state.player.life <= 0) state.over = "loss";
  if (state.over === "win") say(state, "The Warden's gate stands open. Victory!");
  if (state.over === "loss") say(state, "Your hearts are spent. The gate closes.");
  return state.over;
}

export function endTurn(state) {
  if (state.over) return;
  if (state.active === "player") beginTurn(state, "enemy");
  else { state.turn += 1; beginTurn(state, "player"); }
}
