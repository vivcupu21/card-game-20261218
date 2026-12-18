// Tide & Ember — hand-in program for make.fun best-card-game-20261218-0000.
// Copies game/ and screenshots/ to the output directory and writes the
// dossier the judge reads, using the kit's vendor library unchanged.
import { cpSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

// Caps from this competition's gate: dossier text 160 KiB, at most 4
// screenshots of 256 KiB, game/ at most 993 entries and 48 MiB.
const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

function handIn(): void {
  // Deterministic by construction: fixed caps, no clock, no randomness,
  // so the grader's two runs write identical bytes.
  mkdirSync(outDir, { recursive: true });
  cpSync(join(here, "game"), join(outDir, "game"), { recursive: true });
  cpSync(join(here, "screenshots"), join(outDir, "screenshots"), { recursive: true });
  const dossier = buildDossier(here, CAPS);
  writeFileSync(join(outDir, "dossier.json"), dossier);
  console.log(`tide-and-ember: game/ + screenshots/ -> ${outDir}, dossier.json ${dossier.length} bytes`);
}

handIn();
