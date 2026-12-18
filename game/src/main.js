// Boot, input (mouse + keyboard), the Warden's animated turn, and endings.
import { COURTS, summonInstance } from "./cards.js";
import { attack, beginTurn, endTurn, newMatch, playCard, say } from "./state.js";
import { planWardenTurn } from "./ai.js";
import { renderAll } from "./render.js";

const ui = { selected: null, handPick: null, busy: false };
let state = null;
const $ = (id) => document.getElementById(id);

function show(screen) {
  $("title-screen").hidden = screen !== "title";
  $("table").hidden = screen === "title";
  $("end-screen").hidden = screen !== "end";
}

function refresh() {
  if (state) renderAll(state, ui);
  if (state && state.over) window.setTimeout(showEnding, 650);
}

function showEnding() {
  if (!state || !state.over) return;
  const win = state.over === "win";
  $("end-emblem").textContent = win ? "♛" : "☠";
  $("end-title").textContent = win ? "VICTORY" : "DEFEAT";
  $("end-text").innerHTML = win
    ? "The Ninth Gate swings open.<br>The four courts bow to their new keeper."
    : "Your hearts are spent and the gate swings shut.<br>The Warden keeps the courts… this time.";
  $("end-stats").innerHTML =
    `<div><span>TURNS</span><b>${state.turn}</b></div>` +
    `<div><span>CARDS PLAYED</span><b>${state.stats.played}</b></div>` +
    `<div><span>ATTACKS</span><b>${state.stats.attacks}</b></div>` +
    `<div><span>DAMAGE DEALT</span><b>${state.stats.damageDealt}</b></div>` +
    `<div><span>YOUR LIFE</span><b>${Math.max(0, state.player.life)} ♥</b></div>` +
    `<div><span>WARDEN LIFE</span><b>${Math.max(0, state.enemy.life)} ♥</b></div>`;
  show("end");
}

function startMatch() {
  state = newMatch();
  ui.selected = null; ui.handPick = null; ui.busy = false;
  show("table");
  refresh();
}

function tryPlayHand(index) {
  if (!state || ui.busy || state.active !== "player") return;
  const played = playCard(state, "player", index);
  if (played) { ui.handPick = null; ui.selected = played.ready ? played.uid : null; }
  else say(state, "Not enough mana, or your court is full (4).");
  refresh();
}

function tryAttack(target) {
  if (!state || !ui.selected || ui.busy) return;
  if (attack(state, "player", ui.selected, target)) ui.selected = null;
  else say(state, "That target is shielded — a Guard must fall first.");
  refresh();
}

function wardenTurn() {
  if (!state || state.over) return;
  ui.busy = true; ui.selected = null;
  endTurn(state); // hands over to the Warden (mana + draw)
  refresh();
  const steps = planWardenTurn(state);
  let i = 0;
  const next = () => {
    if (i < steps.length && !state.over) { steps[i++](); refresh(); window.setTimeout(next, 850); return; }
    ui.busy = false;
    if (!state.over) { endTurn(state); say(state, `Turn ${state.turn}: mana ${state.player.manaMax}. Strike true.`); }
    refresh();
  };
  window.setTimeout(next, 700);
}

function wireInput() {
  $("start-btn").addEventListener("click", startMatch);
  $("again-btn").addEventListener("click", startMatch);
  $("end-turn").addEventListener("click", () => { if (!ui.busy && state && state.active === "player") wardenTurn(); });
  document.addEventListener("click", (event) => {
    if (!state || ui.busy || state.active !== "player" || state.over) return;
    const hand = event.target.closest("[data-hand]");
    const own = event.target.closest("[data-own-uid]");
    const foe = event.target.closest("[data-enemy-uid]");
    const hero = event.target.closest("[data-hero='enemy']");
    if (hand) tryPlayHand(Number(hand.dataset.hand));
    else if (own) { ui.selected = ui.selected === Number(own.dataset.ownUid) ? null : Number(own.dataset.ownUid); refresh(); }
    else if (foe) tryAttack(Number(foe.dataset.enemyUid));
    else if (hero) tryAttack("hero");
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "r" || event.key === "R") { startMatch(); return; }
    if (!$("title-screen").hidden && (event.key === "Enter" || event.key === " ")) { startMatch(); return; }
    if (!state || ui.busy || state.active !== "player") return;
    if (event.key >= "1" && event.key <= "7") {
      ui.handPick = Number(event.key) - 1;
      if (ui.handPick < state.player.hand.length) refresh();
    } else if (event.key === "Enter" && ui.handPick !== null) tryPlayHand(ui.handPick);
    else if (event.key === "e" || event.key === "E") wardenTurn();
    else if (event.key === "Escape") { ui.selected = null; ui.handPick = null; refresh(); }
  });
}

function courtChips() {
  $("court-row").innerHTML = Object.values(COURTS).map((c) =>
    `<div class="court-chip" style="--court:${c.color};--deep:${c.deep}">
       <div class="glyph">${c.glyph}</div><b>${c.name}</b><small>${c.word}</small></div>`).join("");
}

// Fixed showcase positions, reached with ?scene=table|win|loss, so the
// screenshots are real renders of exactly the states a player can reach.
function showcase(scene) {
  state = newMatch(() => 0.42);
  const put = (side, id, ready, hpNow) => {
    const c = summonInstance(id);
    c.ready = ready; c.sick = !ready && c.ability !== "swift";
    if (hpNow) c.hpNow = hpNow;
    state[side].board.push(c);
    return c;
  };
  state.turn = 6;
  state.player.life = 14; state.enemy.life = 11;
  state.player.manaMax = 6; state.player.mana = 3;
  state.enemy.manaMax = 6; state.enemy.mana = 1;
  state.player.hand = ["pyre-drake", "tide-sprite", "briar-stag", "star-moth", "sprout-kin"];
  state.enemy.hand = ["forge-brute", "void-oracle", "cinder-imp"];
  put("enemy", "reef-warden", false, 4);
  put("enemy", "comet-lancer", false);
  put("enemy", "moss-giant", false);
  const drake = put("player", "ash-runner", true);
  put("player", "current-serpent", true, 3);
  put("player", "thorn-queen", false);
  ui.selected = drake.uid;
  state.stats = { played: 9, attacks: 7, damageDealt: 13 };
  say(state, "Ash Runner is ready — the Reef Warden's Guard blocks the Warden. Choose a target!");
  say(state, "Current Serpent drained 4 and mended your hearts.");
  show("table");
  refresh();
  if (scene === "win") { state.enemy.life = 0; state.over = "win"; showEnding(); }
  if (scene === "loss") { state.player.life = 0; state.over = "loss"; showEnding(); }
}

courtChips();
wireInput();
const scene = new URLSearchParams(location.search).get("scene");
if (scene === "table" || scene === "win" || scene === "loss") showcase(scene);
else show("title");
