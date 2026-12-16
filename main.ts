// The Conductor's Lie entry program (Node 22): copies game/ and screenshots/
// to /output and writes dossier.json. Screenshot gate enforced here:
// 3-4 JPEG/PNG, each at most 256 KiB, long side at most 1280,
// short side at least 480.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function imageSize(buf: Buffer): { w: number; h: number } | null {
  if (buf.length > 24 && buf[0] === 0x89 && buf[1] === 0x50) {
    return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
  }
  if (buf.length > 4 && buf[0] === 0xff && buf[1] === 0xd8) {
    let i = 2;
    while (i + 9 < buf.length) {
      if (buf[i] !== 0xff) { i++; continue; }
      const marker = buf[i + 1];
      const len = buf.readUInt16BE(i + 2);
      if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
        return { h: buf.readUInt16BE(i + 5), w: buf.readUInt16BE(i + 7) };
      }
      i += 2 + len;
    }
  }
  return null;
}

const shotsDir = join(here, 'screenshots');
// audit-zoom.jpg is a proof sheet for the author, never a submitted shot.
const shots = existsSync(shotsDir)
  ? readdirSync(shotsDir).filter(f => !f.startsWith('.') && f !== 'audit-zoom.jpg').sort() : [];
if (shots.length < 3 || shots.length > 4) throw new Error(`screenshots: need 3-4, found ${shots.length}`);
for (const name of shots) {
  const path = join(shotsDir, name);
  const size = statSync(path).size;
  const dim = imageSize(readFileSync(path));
  if (!dim) throw new Error(`screenshots/${name}: not a PNG or JPEG`);
  const longSide = Math.max(dim.w, dim.h);
  const shortSide = Math.min(dim.w, dim.h);
  if (size > 262144) throw new Error(`screenshots/${name}: ${size} bytes over 256 KiB gate`);
  if (longSide > 1280) throw new Error(`screenshots/${name}: long side ${longSide} over 1280 gate`);
  if (shortSide < 480) throw new Error(`screenshots/${name}: short side ${shortSide} under 480 gate`);
  console.log(`screenshot ${name}: ${dim.w}x${dim.h}, ${size} bytes, gate ok`);
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
for (const name of shots) cpSync(join(shotsDir, name), join(out, 'screenshots', name));

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
const dossier = buildDossier(out, caps);
writeFileSync(join(out, 'dossier.json'), dossier);
console.log(`dossier.json written: ${Buffer.byteLength(dossier)} bytes`);
