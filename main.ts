// Hand-in program: copies game/ and screenshots/ to the output
// directory and writes dossier.json with the kit's buildDossier.
// Deterministic: sorted walks, no timestamps, no randomness, and it
// never deletes the output directory it was handed.

import { cpSync, mkdirSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const repoDir = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

function requireDir(name: string): string {
  const path = join(repoDir, name);
  if (!existsSync(path)) throw new Error("missing " + name + "/ in repository");
  return path;
}

function copyTree(name: string): void {
  const from = requireDir(name);
  const to = join(outputDir, name);
  mkdirSync(to, { recursive: true });
  cpSync(from, to, { recursive: true, force: true });
}

function main(): void {
  mkdirSync(outputDir, { recursive: true });
  copyTree("game");
  copyTree("screenshots");
  const dossier = buildDossier(repoDir, DOSSIER_CAPS);
  writeFileSync(join(outputDir, "dossier.json"), dossier);
  console.log("dossier.json written: " + dossier.length + " bytes");
}

main();
