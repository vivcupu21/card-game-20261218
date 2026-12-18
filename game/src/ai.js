// The Warden's readable brain: plays its biggest affordable card, trades
// favourably, respects Guard, and goes for the hero when the way is clear.
import { cardById } from "./cards.js";
import { attack, canPlay, legalTargets, playCard, say } from "./state.js";

// Returns a list of step functions so the UI can animate them one by one.
export function planWardenTurn(state) {
  const steps = [];
  steps.push(() => {
    let guard = 0;
    while (guard++ < 4) {
      const hand = state.enemy.hand;
      let best = -1, bestCost = -1;
      hand.forEach((id, i) => {
        const c = cardById(id);
        if (canPlay(state, "enemy", i) && c.cost > bestCost) { best = i; bestCost = c.cost; }
      });
      if (best < 0) break;
      playCard(state, "enemy", best);
    }
  });
  steps.push(() => {
    for (const creature of [...state.enemy.board]) {
      if (!creature.ready || state.over) continue;
      const targets = legalTargets(state, "enemy");
      const foeBoard = state.player.board;
      // Take a kill that survives, else kill the biggest threat, else face.
      let choice = targets.includes("hero") ? "hero" : targets[0];
      let bestScore = -Infinity;
      for (const uid of targets) {
        if (uid === "hero") {
          const score = creature.atkNow * 1.4 + (state.player.life <= creature.atkNow ? 100 : 0);
          if (score > bestScore) { bestScore = score; choice = "hero"; }
          continue;
        }
        const def = foeBoard.find((c) => c.uid === uid);
        if (!def) continue;
        const kills = creature.atkNow >= def.hpNow;
        const survives = def.atkNow < creature.hpNow;
        const score = (kills ? def.atkNow + def.cost * 2 : 0) + (kills && survives ? 6 : 0) - (survives ? 0 : creature.cost);
        if (score > bestScore) { bestScore = score; choice = uid; }
      }
      attack(state, "enemy", creature.uid, choice);
    }
    if (!state.over) say(state, "The Warden watches. Your move.");
  });
  return steps;
}
