import { render, L } from './render.js';
import { newGame, clickPanel, useHint, accuse, cycleLight, nextHouse, MODES, DIFFS } from './world.js';
import { beep } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
let g = newGame(17);
let modeI = 0, diffI = 1;

function toPanel(e) {
  const r = canvas.getBoundingClientRect();
  const x = (e.clientX - r.left) * 1280 / r.width;
  const y = (e.clientY - r.top) * 800 / r.height;
  return { x, y };
}
canvas.addEventListener('click', e => {
  const { x, y } = toPanel(e);
  if (g.album) { g.album = false; return; }
  for (const p of [L.panelA, L.panelB]) {
    if (x >= p.x && x <= p.x + p.w && y >= p.y && y <= p.y + p.h) {
      const res = clickPanel(g, x - p.x, y - p.y);
      beep(res === 'found' ? 880 : 180);
      return;
    }
  }
  const s = L.side;
  if (x > s.x && y > s.y && y < s.y + 110) { cycleLight(g); beep(660); return; }
  // suspect cards
  const susY = s.y + 14 + 28 + 74 + 108 + 22 + 100 + 22;
  if (x > s.x && y >= susY && y < susY + 4 * 57) {
    const i = Math.floor((y - susY) / 57);
    if (g.found.size >= 12 || g.mode === 'Accuse') { beep(accuse(g, i) ? 990 : 220); }
    else g.toast = 'Find all 12 slips first — then accuse.';
    return;
  }
  if (x > s.x && y > s.y + s.h - 50) {
    if (x < s.x + 110) { useHint(g); beep(520); } else g.album = true;
  }
});
window.addEventListener('keydown', e => {
  if (e.key === 'h') useHint(g);
  if (e.key === 'l') cycleLight(g);
  if (e.key === 'a') g.album = !g.album;
  if (e.key === 'n' && (g.won || g.lost)) g = nextHouse(g);
  if (e.key === 'm') { modeI = (modeI + 1) % MODES.length; g = newGame(g.house.index, MODES[modeI], DIFFS[diffI]); }
  if (e.key === 'd') { diffI = (diffI + 1) % DIFFS.length; g = newGame(g.house.index, MODES[modeI], DIFFS[diffI]); }
  if (['1', '2', '3', '4'].includes(e.key) && g.found.size >= 12) accuse(g, Number(e.key) - 1);
});
function frame(t) { render(ctx, g, t); requestAnimationFrame(frame); }
requestAnimationFrame(frame);
