// Drawing the table: hero bars, boards, hands, and every card face.
import { COURTS, cardById } from "./cards.js";
import { legalTargets } from "./state.js";

const ART = {
  imp: '<path d="M50 12 L66 44 L88 34 L74 58 L84 88 L50 72 L16 88 L26 58 L12 34 L34 44 Z"/>',
  runner: '<path d="M14 78 Q40 30 62 26 L86 12 L78 40 Q92 62 70 82 L44 66 L24 88 Z"/>',
  brute: '<path d="M30 90 L34 40 L50 18 L66 40 L70 90 L56 90 L54 62 L46 62 L44 90 Z"/><circle cx="50" cy="34" r="7"/>',
  drake: '<path d="M50 14 L60 40 L92 22 L76 52 L88 84 L58 66 L50 92 L42 66 L12 84 L24 52 L8 22 L40 40 Z"/>',
  sprite: '<circle cx="50" cy="42" r="20"/><path d="M50 62 Q30 84 18 78 Q36 66 44 88 Q52 66 82 78 Q68 86 50 62Z"/>',
  warden: '<path d="M50 8 L82 30 L78 74 L50 94 L22 74 L18 30 Z"/><circle cx="50" cy="46" r="13"/>',
  serpent: '<path d="M18 84 Q14 44 44 40 Q82 34 76 16 L92 26 Q84 58 50 60 Q26 62 30 88 Z"/>',
  leviathan: '<path d="M8 62 Q30 24 66 30 L92 14 L86 44 Q96 70 64 82 Q30 92 8 62Z"/><circle cx="72" cy="48" r="5"/>',
  sprout: '<path d="M50 92 L50 52"/><path d="M50 54 Q22 54 16 24 Q46 28 50 54Z"/><path d="M50 46 Q78 46 84 16 Q54 20 50 46Z"/>',
  stag: '<path d="M34 90 L42 52 L30 30 M42 52 L58 52 L70 30 M58 52 L66 90 M30 30 L18 16 M30 30 L40 14 M70 30 L82 16 M70 30 L60 14" fill="none" stroke-width="7"/>',
  giant: '<path d="M28 92 L32 34 Q50 14 68 34 L72 92 L58 92 L54 64 L46 64 L42 92Z"/><circle cx="43" cy="40" r="4"/><circle cx="57" cy="40" r="4"/>',
  queen: '<path d="M22 40 L36 16 L50 36 L64 16 L78 40 L72 84 L28 84Z"/><circle cx="50" cy="58" r="9"/>',
  moth: '<ellipse cx="30" cy="42" rx="22" ry="14" transform="rotate(-28 30 42)"/><ellipse cx="70" cy="42" rx="22" ry="14" transform="rotate(28 70 42)"/><path d="M50 26 L56 78 L44 78Z"/>',
  lancer: '<path d="M16 86 L74 22 L88 10 L80 28 L28 92Z"/><path d="M58 44 L84 58 L52 62Z"/>',
  oracle: '<circle cx="50" cy="50" r="30"/><circle cx="50" cy="50" r="12"/><path d="M50 6 L56 22 L44 22Z M50 94 L56 78 L44 78Z M6 50 L22 56 L22 44Z M94 50 L78 56 L78 44Z"/>',
  titan: '<circle cx="50" cy="44" r="26"/><path d="M14 92 Q50 58 86 92Z"/><circle cx="50" cy="44" r="11" class="art-hole"/>',
};

export function creatureArt(card) {
  const court = COURTS[card.court];
  return `<svg viewBox="0 0 100 100" class="art" aria-hidden="true">
    <defs><linearGradient id="g-${card.uid || card.id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${court.color}"/><stop offset="1" stop-color="${court.deep}"/>
    </linearGradient></defs>
    <rect width="100" height="100" fill="${court.deep}"/>
    <circle cx="50" cy="46" r="34" fill="${court.color}" opacity="0.28"/>
    <g fill="url(#g-${card.uid || card.id})" stroke="${court.color}" stroke-width="2">${ART[card.art] || ART.oracle}</g>
  </svg>`;
}

export function cardFace(card, opts = {}) {
  const court = COURTS[card.court];
  const atk = card.atkNow ?? card.atk;
  const hp = card.hpNow ?? card.hp;
  const hurt = card.hpNow !== undefined && card.hpNow < card.hp;
  const classes = ["card", `court-${card.court}`, opts.cls || ""].join(" ");
  return `<div class="${classes}" ${opts.attrs || ""} style="--court:${court.color};--deep:${court.deep};${opts.style || ""}">
    <div class="cost" title="Mana cost"><span>${card.cost}</span></div>
    <div class="card-name">${card.name}</div>
    <div class="card-art">${creatureArt(card)}</div>
    <div class="card-court">${court.glyph} ${court.name}</div>
    <div class="card-text">${card.text}</div>
    <div class="atk" title="Attack">⚔ ${atk}</div>
    <div class="hp ${hurt ? "hurt" : ""}" title="Health">♥ ${hp}</div>
    ${opts.badge ? `<div class="state-badge">${opts.badge}</div>` : ""}
  </div>`;
}

function manaPips(side) {
  let pips = "";
  for (let i = 0; i < 10; i++) {
    pips += `<span class="pip ${i < side.mana ? "full" : i < side.manaMax ? "spent" : "locked"}"></span>`;
  }
  return `<span class="mana" title="Mana">${pips}<b>${side.mana}/${side.manaMax}</b></span>`;
}

export function heroBar(side, who, state, selected) {
  const targetable = who === "enemy" && selected && legalTargets(state, "player").includes("hero");
  const hearts = "♥".repeat(Math.max(0, Math.min(20, side.life)));
  return `<div class="portrait ${who} ${targetable ? "targetable" : ""}" data-hero="${who}">
      <span class="portrait-face">${who === "enemy" ? "♜" : "♞"}</span>
      <span class="life-badge">♥ ${Math.max(0, side.life)}</span>
    </div>
    <div class="hero-info">
      <div class="hero-name">${side.name} <small>${side.title}</small></div>
      <div class="hero-meta">${manaPips(side)}
        <span class="deck-count">🂠 deck ${side.deck.length}</span>
        <span class="hand-count">hand ${side.hand.length}</span>
        <span class="hearts">${hearts}</span>
      </div>
    </div>
    ${who === "enemy" ? `<div class="card-backs" title="The Warden's hand">${"<span class='card-back'>♜</span>".repeat(side.hand.length)}</div>` : ""}
    <div class="score-box"><span>SCORE</span><b>${Math.max(0, side.life) * 10 + side.board.length * 25}</b></div>`;
}

export function renderAll(state, ui) {
  const $ = (id) => document.getElementById(id);
  $("enemy-bar").innerHTML = heroBar(state.enemy, "enemy", state, ui.selected);
  $("player-bar").innerHTML = heroBar(state.player, "player", state, ui.selected);
  $("turn-banner").textContent = state.over
    ? (state.over === "win" ? "Victory!" : "Defeat")
    : state.active === "player" ? `Turn ${state.turn} — your move` : `Turn ${state.turn} — the Warden moves…`;
  $("log").innerHTML = state.log.slice(0, 2).map((l, i) => `<div class="${i ? "old" : ""}">${l}</div>`).join("");
  $("end-turn").disabled = state.active !== "player" || !!state.over;

  const targets = ui.selected ? legalTargets(state, "player") : [];
  $("enemy-board").innerHTML = state.enemy.board.length
    ? state.enemy.board.map((c) => cardFace(c, {
        cls: `board-card ${targets.includes(c.uid) ? "targetable" : ""}`,
        attrs: `data-enemy-uid="${c.uid}"`,
        badge: c.ability === "guard" ? "🛡 GUARD" : "",
      })).join("")
    : `<div class="empty-board">The Warden's court is empty — strike the hero!</div>`;

  $("player-board").innerHTML = state.player.board.length
    ? state.player.board.map((c) => cardFace(c, {
        cls: `board-card ${c.ready && state.active === "player" ? "ready" : ""} ${ui.selected === c.uid ? "selected" : ""}`,
        attrs: `data-own-uid="${c.uid}"`,
        badge: c.sick ? "💤 summoning" : c.ready && state.active === "player" ? "⚔ ready" : "",
      })).join("")
    : `<div class="empty-board">Your court awaits — play a card from your hand.</div>`;

  $("hand").innerHTML = state.player.hand.map((id, i) => {
    const card = cardById(id);
    const afford = state.player.mana >= card.cost && state.active === "player" && !state.over;
    return cardFace(card, {
      cls: `hand-card ${afford ? "playable" : "dim"} ${ui.handPick === i ? "selected" : ""}`,
      attrs: `data-hand="${i}"`,
      style: `--tilt:${(i - (state.player.hand.length - 1) / 2) * 2.2}deg`,
      badge: `${i + 1}`,
    });
  }).join("");
}
