# Tide & Ember — Duel of the Four Courts

[![make.fun bounty](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/vivcupu21/card-game-20261218/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/vivcupu21/card-game-20261218/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme)

An original, complete card battler that plays offline in a desktop browser.
You are the Challenger; across the felt sits the Warden, Keeper of the
Ninth Gate. Both heroes start with 20 life. Each turn your mana grows by
one — spend it to summon creatures from the four courts, then attack.

## The four courts

- **▲ Ember Court** — swift fire: cheap, fast, fragile.
- **● Tide Court** — deep water: guards and drain that mends your hearts.
- **✿ Thorn Court** — wild growth: rally cries that raise every ally.
- **◆ Star Court** — old light: strange, heavy hitters.

## How to play

- Click a hand card to play it (its blue diamond is the mana cost).
- Click one of your ready creatures, then an enemy creature or the
  Warden's portrait, to attack. A **Guard** must be attacked first.
- **Swift** creatures attack the turn they land; **Drain** heals your
  hero; **Rally** gives allies +1 attack. Board limit: 4 per side.
- Keyboard: `1–7` pick a hand card, `Enter` play it, `E` end turn,
  `Esc` cancel, `R` restart.
- Reduce the Warden to 0 life before your own hearts run out. Empty
  decks bite back with escalating fatigue.

## Run it

Serve `game/` with any static file server and open `index.html` — no
build step, no network requests, no dependencies.

## Layout

- `game/index.html` + `game/style.css` — the table and its felt.
- `game/src/cards.js` — the four courts and the 16-card pool.
- `game/src/state.js` — match state and duel rules.
- `game/src/ai.js` — the Warden's readable brain.
- `game/src/render.js` — card faces, hero bars, boards, hands.
- `game/src/main.js` — boot, input, animated Warden turns, endings.
- `main.ts` — hand-in program: copies `game/` + `screenshots/` to the
  output directory and writes `dossier.json` via `vendor/makefun-game.ts`.
- `screenshots/` — real renders of the game (table, title, victory, defeat).

MIT licensed; see `LICENSE`.
