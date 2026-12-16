// Game state: hunt slips, read Conductor Marla's log, accuse a suspect.
import { buildHouse, LIGHTS, HOUSE_COUNT, SLIP_TYPES } from './scenes.js';

export const MODES = ['Classic', 'Blitz', 'Zen', 'Accuse'];
export const DIFFS = ['Cosy', 'Keen', 'Eagle'];

export function newGame(houseIndex = 0, mode = 'Classic', diff = 'Keen') {
  return {
    house: buildHouse(houseIndex), mode, diff,
    found: new Set(), score: 0, combo: 0, bestCombo: 0,
    hearts: diff === 'Eagle' ? 3 : 5, hints: 3, time: mode === 'Blitz' ? 180 : 0,
    light: 2, log: [], toast: '', accused: -1, won: false, lost: false,
    album: false, hintSlip: -1, wrongAt: null, medals: 0,
  };
}
export const left = g => g.house.slips.length - g.found.size;

// Click in panel coordinates (either panel). Returns 'found'|'wrong'|'done'.
export function clickPanel(g, x, y) {
  if (g.won || g.lost) return 'done';
  for (const slip of g.house.slips) {
    if (g.found.has(slip.id)) continue;
    const d = Math.hypot(x - slip.ring.x, y - slip.ring.y);
    if (d <= slip.ring.r + 6) {
      g.found.add(slip.id);
      g.combo++; g.bestCombo = Math.max(g.bestCombo, g.combo);
      const pts = 100 + (g.combo - 1) * 25;
      g.score += pts;
      g.log.unshift(`#${g.found.size} ${slip.levelName.split(' ·')[0]} ${slip.kindLabel} — ${SLIP_TYPES.find(t => t.id === slip.type).label}`);
      g.toast = `Found! ${slip.log}. ${left(g)} still hiding.`;
      g.hintSlip = -1;
      if (left(g) === 0) { g.won = true; g.medals++; g.toast = 'All 12 slips found — now name the slip-maker!'; }
      return 'found';
    }
  }
  g.combo = 0;
  if (g.mode !== 'Zen') g.hearts--;
  g.wrongAt = { x, y };
  g.toast = g.hearts > 0 ? 'Nothing slipped there. Marla shakes her head.' : 'Out of hearts — the house keeps its secrets.';
  if (g.hearts <= 0) g.lost = true;
  return 'wrong';
}
export function useHint(g) {
  if (g.hints <= 0 || left(g) === 0) return -1;
  g.hints--; g.score = Math.max(0, g.score - 40);
  const next = g.house.slips.find(s => !g.found.has(s.id));
  g.hintSlip = next.id;
  g.toast = `Marla's log hints: look on the ${next.levelName.split(' ·')[0].toLowerCase()}.`;
  return next.id;
}
export function accuse(g, i) {
  g.accused = i;
  const right = g.house.suspects[i].culprit;
  if (right) { g.score += 500; g.toast = `${g.house.suspects[i].name} did it! +500. Case closed.`; }
  else { g.score = Math.max(0, g.score - 150); g.toast = `${g.house.suspects[i].name} is innocent. −150.`; }
  return right;
}
export function cycleLight(g) { g.light = (g.light + 1) % LIGHTS.length; return LIGHTS[g.light]; }
export function nextHouse(g) {
  const n = newGame((g.house.index + 1) % HOUSE_COUNT, g.mode, g.diff);
  n.medals = g.medals; n.score = g.score;
  return n;
}
