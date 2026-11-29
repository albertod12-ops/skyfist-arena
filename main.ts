// SKYFIST ARENA — main.ts
// The entry program: copies game/ and screenshots/ from this repository
// into the output directory and writes /output/dossier.json with
// buildDossier from vendor/makefun-game.ts. Standard library only, no
// network. It never deletes the output directory itself — the grader runs
// it as a bind mount, so it clears only the directory's contents.

import { existsSync, mkdirSync, readdirSync, rmSync, copyFileSync, statSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

function clearOutputContents(dir: string): void {
  mkdirSync(dir, { recursive: true });
  for (const entry of readdirSync(dir)) {
    rmSync(join(dir, entry), { recursive: true, force: true });
  }
}

function copyTree(src: string, dest: string): void {
  mkdirSync(dest, { recursive: true });
  for (const entry of readdirSync(src)) {
    const from = join(src, entry);
    const to = join(dest, entry);
    if (statSync(from).isDirectory()) copyTree(from, to);
    else copyFileSync(from, to);
  }
}

function handInSkyfistArena(): void {
  const gameDir = join(repoRoot, 'game');
  const shotsDir = join(repoRoot, 'screenshots');
  if (!existsSync(gameDir)) throw new Error('SKYFIST ARENA: game/ not found in repository');
  if (!existsSync(shotsDir)) throw new Error('SKYFIST ARENA: screenshots/ not found in repository');
  const shots = readdirSync(shotsDir).filter((f) => !f.startsWith('.'));
  if (shots.length === 0) throw new Error('SKYFIST ARENA: screenshots/ is empty — the judge needs 3-4 shots');
  clearOutputContents(outDir);
  copyTree(gameDir, join(outDir, 'game'));
  copyTree(shotsDir, join(outDir, 'screenshots'));
  const dossier = buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 48 * 1024 * 1024,
    game_path_max_bytes: 1000,
  });
  writeFileSync(join(outDir, 'dossier.json'), dossier);
  console.log(`SKYFIST ARENA: wrote dossier.json (${Buffer.byteLength(dossier)} bytes) from ${shots.length} screenshot(s)`);
}

handInSkyfistArena();
