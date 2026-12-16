import { newGame, clickPanel, accuse } from './world.js';

// Screenshot states ring only the BIGGEST, unmistakable differences first
// (vanished / resized / recoloured objects) — every gold ring sits on an
// object that visibly differs between the panels. The subtler slips
// (shifted / flipped / marked) stay hidden, so nothing unringed shouts
// louder than a ringed find.
const BIG_FIRST = { recolor: 0, vanish: 1, resize: 2, mark: 3, flip: 4, shift: 5 };
export function ringBiggest(g, count) {
  const ordered = [...g.house.slips].sort((a, b) =>
    BIG_FIRST[a.type] - BIG_FIRST[b.type] || a.level - b.level || a.id - b.id);
  for (const slip of ordered.slice(0, count)) clickPanel(g, slip.ring.x, slip.ring.y);
  return ordered.slice(0, count);
}

export function shotState(name) {
  if (name === 'cover') {
    const g = newGame(17, 'Classic', 'Keen'); // Conductor Marla House
    g.light = 2; g.medals = 2;
    // six found (2 recoloured, 2 vanished, 2 resized), six left
    ringBiggest(g, 6);
    g.score = 1450; g.hearts = 5; g.combo = 3;
    g.toast = 'Found! 6 slips ringed in gold — 6 still hiding in the twin house.';
    return g;
  }
  if (name === 'dawn') {
    const g = newGame(4, 'Blitz', 'Eagle');
    g.light = 0;
    ringBiggest(g, 3);
    g.toast = 'Dawn — the first of three lights. Two more to try.';
    return g;
  }
  if (name === 'album') {
    const g = newGame(17); g.album = true; g.medals = 2;
    return g;
  }
  // win: all 12 found, culprit accused
  const g = newGame(17, 'Accuse', 'Keen');
  for (const slip of g.house.slips) clickPanel(g, slip.ring.x, slip.ring.y);
  accuse(g, g.house.culprit);
  return g;
}
