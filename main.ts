// The Conductor's Lie — hand-in program.
//
// Copies the playable game and its four screenshots into the output
// directory, refuses any screenshot that breaks the bounty's size gate,
// then writes dossier.json with the kit library so the sealed scorer
// rebuilds exactly the same bytes from the same files.

import {
  copyFileSync,
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR
  ? resolve(process.env.MAKEFUN_OUTPUT_DIR)
  : '/output';

const SHOT_WIDTH = 1280;
const SHOT_HEIGHT = 800;
const SHOT_MAX_BYTES = 256 * 1024;
const SHOT_COUNT = 4;

type ShotInfo = {
  name: string;
  bytes: number;
  width: number;
  height: number;
};

function fail(message: string): never {
  throw new Error(`conductor hand-in: ${message}`);
}

function pngSize(data: Buffer): { width: number; height: number } | null {
  const signature = [137, 80, 78, 71, 13, 10, 26, 10];
  if (data.length < 24) return null;
  for (let i = 0; i < signature.length; i += 1) {
    if (data[i] !== signature[i]) return null;
  }
  if (data.toString('ascii', 12, 16) !== 'IHDR') return null;
  return { width: data.readUInt32BE(16), height: data.readUInt32BE(20) };
}

function jpegSize(data: Buffer): { width: number; height: number } | null {
  if (data.length < 4 || data[0] !== 0xff || data[1] !== 0xd8) return null;
  let offset = 2;
  while (offset + 9 < data.length) {
    if (data[offset] !== 0xff) return null;
    const marker = data[offset + 1];
    // Start-of-frame markers carry the frame size; skip the ones that
    // are not frames (restart markers, Huffman tables, arithmetic).
    const isFrame =
      marker >= 0xc0 &&
      marker <= 0xcf &&
      marker !== 0xc4 &&
      marker !== 0xc8 &&
      marker !== 0xcc;
    const segmentLength = data.readUInt16BE(offset + 2);
    if (isFrame) {
      return {
        height: data.readUInt16BE(offset + 5),
        width: data.readUInt16BE(offset + 7),
      };
    }
    if (segmentLength < 2) return null;
    offset += 2 + segmentLength;
  }
  return null;
}

function inspectScreenshot(dir: string, name: string): ShotInfo {
  const path = join(dir, name);
  const stat = lstatSync(path);
  if (!stat.isFile()) fail(`screenshots/${name} is not a regular file`);
  if (stat.size > SHOT_MAX_BYTES) {
    fail(`screenshots/${name} is ${stat.size} bytes, over the 256 KiB cap`);
  }
  const data = readFileSync(path);
  const size = pngSize(data) ?? jpegSize(data);
  if (!size) fail(`screenshots/${name} is neither a whole PNG nor a JPEG`);
  if (size.width !== SHOT_WIDTH || size.height !== SHOT_HEIGHT) {
    fail(
      `screenshots/${name} is ${size.width}x${size.height}, ` +
        `the gate wants ${SHOT_WIDTH}x${SHOT_HEIGHT}`,
    );
  }
  return { name, bytes: stat.size, width: size.width, height: size.height };
}

function copyTree(from: string, to: string): number {
  let copied = 0;
  mkdirSync(to, { recursive: true });
  const entries = readdirSync(from, { withFileTypes: true }).sort((a, b) =>
    a.name < b.name ? -1 : a.name > b.name ? 1 : 0,
  );
  for (const entry of entries) {
    const source = join(from, entry.name);
    const target = join(to, entry.name);
    if (entry.isSymbolicLink()) fail(`${source} is a symbolic link`);
    if (entry.isDirectory()) {
      copied += copyTree(source, target);
    } else if (entry.isFile()) {
      copyFileSync(source, target);
      copied += 1;
    } else {
      fail(`${source} is neither a file nor a directory`);
    }
  }
  return copied;
}

function main(): void {
  const gameDir = join(here, 'game');
  const shotsDir = join(here, 'screenshots');
  if (!existsSync(join(gameDir, 'index.html'))) {
    fail('game/index.html is missing');
  }

  const shotNames = readdirSync(shotsDir)
    .filter((name) => !name.startsWith('.'))
    .sort();
  if (shotNames.length !== SHOT_COUNT) {
    fail(`screenshots/ holds ${shotNames.length} files, want ${SHOT_COUNT}`);
  }
  const shots = shotNames.map((name) => inspectScreenshot(shotsDir, name));

  mkdirSync(outputDir, { recursive: true });
  for (const stale of ['game', 'screenshots', 'dossier.json']) {
    rmSync(join(outputDir, stale), { recursive: true, force: true });
  }

  const gameFiles = copyTree(gameDir, join(outputDir, 'game'));
  mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
  for (const shot of shots) {
    copyFileSync(join(shotsDir, shot.name), join(outputDir, 'screenshots', shot.name));
  }

  const dossier = buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: SHOT_COUNT, max_bytes: SHOT_MAX_BYTES },
    game_max_files: 993,
    game_max_bytes: 48 * 1024 * 1024,
    game_path_max_bytes: 1000,
  });
  writeFileSync(join(outputDir, 'dossier.json'), dossier);

  const shotSummary = shots
    .map((shot) => `${shot.name} ${shot.width}x${shot.height} ${shot.bytes}B`)
    .join(', ');
  console.log(
    `The Conductor's Lie handed in: ${gameFiles} game files, ` +
      `${shots.length} screenshots (${shotSummary}), ` +
      `dossier.json ${Buffer.byteLength(dossier)} bytes -> ${outputDir}`,
  );
}

main();
