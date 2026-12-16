// The Conductor's Lie — 18 houses, 216 slips, 4 suspects per house.
// Every slip is a real, auditable change to one big readable object:
// the ring sits exactly on that object in both panels, and the log
// entry for that ring names the same floor, object and slip type.
import { rng, shuffle, pick } from './random.js';

export const SLIP_TYPES = [
  { id: 'vanish', label: 'Vanished', short: 'Vanish', icon: '◌', verb: 'vanished' },
  { id: 'recolor', label: 'Recoloured', short: 'Colour', icon: '●', verb: 'changed colour' },
  { id: 'shift', label: 'Shifted', short: 'Shift', icon: '➜', verb: 'shifted sideways' },
  { id: 'resize', label: 'Resized', short: 'Resize', icon: '⤢', verb: 'grew bigger' },
  { id: 'flip', label: 'Flipped', short: 'Flip', icon: '⇋', verb: 'flipped and leaning' },
  { id: 'mark', label: 'Marked', short: 'Star', icon: '★', verb: 'gained a big gold star' },
];

export const LIGHTS = [
  { id: 'dawn', label: 'Dawn', sky: '#ffd9a0', wall: 0.06, glow: 0.55 },
  { id: 'noon', label: 'Noon', sky: '#bfe8ff', wall: 0.0, glow: 0.25 },
  { id: 'night', label: 'Night', sky: '#3b3f7a', wall: 0.16, glow: 1.0 },
];

const HOUSES = [
  ['Marigold House', '#f7c873', '#c0392b', '#2e7d6b'], ['The Teapot House', '#f9d976', '#8e44ad', '#d35400'],
  ['Captain Brine Cottage', '#a8dadc', '#1d3557', '#e63946'], ['Honeycomb Villa', '#ffe29a', '#e67e22', '#7d5a29'],
  ['The Clockmaker House', '#d9c7a7', '#5d4037', '#b8860b'], ['Poppy Lane House', '#ffc4c4', '#c0392b', '#27ae60'],
  ['Grandma Plum House', '#e6ccff', '#6c3483', '#f39c12'], ['The Beekeeper Lodge', '#fff3b0', '#d4a017', '#386641'],
  ['Sailor Moon Cottage', '#cfe8ff', '#274690', '#f4a259'], ['The Inventor House', '#d5e8d4', '#33691e', '#e67e22'],
  ['Baker Street House', '#ffe0b2', '#a04000', '#6d4c41'], ['The Librarian House', '#e8dcc3', '#4e342e', '#00897b'],
  ['Firefly Cottage', '#d9f2c4', '#2f5233', '#f2c14e'], ['The Tailor House', '#ffd6e0', '#880e4f', '#00838f'],
  ['Harbourmaster House', '#bfe3dd', '#14555a', '#e4572e'], ['The Gardener Villa', '#e2f0cb', '#558b2f', '#d81b60'],
  ['Astronomer House', '#d6dbff', '#283593', '#ffb300'], ['Conductor Marla House', '#ffe8c9', '#7b2d26', '#1b7f79'],
];

// Big readable objects per level (terrace + 3 floors). Slots are wide apart
// so every object — and every ring on it — reads in three seconds.
const LEVELS = [
  { name: 'Terrace', kinds: ['telescope', 'hanglamp', 'plant', 'birdcage', 'chair', 'globe'] },
  { name: 'Floor 3 · Bedrooms', kinds: ['bed', 'wardrobe', 'mirror', 'lamp', 'rockinghorse', 'suitcase'] },
  { name: 'Floor 2 · Kitchen', kinds: ['stove', 'table', 'teapot', 'clock', 'cat', 'dresser'] },
  { name: 'Floor 1 · Parlour', kinds: ['sofa', 'fireplace', 'piano', 'bookshelf', 'gramophone', 'plant'] },
];
export const LEVEL_Y = [118, 268, 428, 588]; // object baseline centres, panel coords
const SLOT_X = [62, 140, 218, 296, 374, 448];

const PALETTE = ['#e63946', '#f4841f', '#f2c14e', '#2a9d8f', '#277da1', '#7b5ea7', '#ef476f', '#43aa8b', '#577590', '#bc6c25'];

// Opposite-hue recolour pairs (index into PALETTE), applied to the whole
// object body: red<->teal, orange<->blue, yellow<->purple, pink<->green,
// slate->orange, brown->blue. Never a similar hue, never an accent-only tint.
export const CONTRAST = [3, 4, 5, 0, 1, 2, 7, 6, 1, 4];
export const PALETTE_HEX = PALETTE;
export const KIND_LABEL = { hanglamp: 'hanging lamp', rockinghorse: 'rocking horse' };
export const kindLabel = k => KIND_LABEL[k] || k;
const INNOCENT_CLUES = ['Was out buying ribbons all morning', 'Slept through the evening lighting',
  'Only visited the garden gate', 'Left before tea, hands empty', 'Mending gloves by the fire all day'];

const SUSPECT_POOL = [
  { name: 'Pippa the Postgirl', hat: '#e63946', skin: '#f2c49b', trait: 'always near the terrace' },
  { name: 'Tomas the Clockmaker', hat: '#5d4037', skin: '#d9a066', trait: 'smells of brass polish' },
  { name: 'Madame Violette', hat: '#7b5ea7', skin: '#f6d7b0', trait: 'wears violet gloves' },
  { name: 'Bram the Baker', hat: '#f4f1de', skin: '#c68642', trait: 'flour on his sleeves' },
  { name: 'Nixie the Sweep', hat: '#333333', skin: '#e8b88a', trait: 'soot on one cheek' },
  { name: 'Captain Rook', hat: '#1d3557', skin: '#b07d4f', trait: 'never without his telescope' },
  { name: 'Auntie Fern', hat: '#2e7d6b', skin: '#f2c49b', trait: 'carries a watering can' },
  { name: 'Little Maestro Leo', hat: '#b8860b', skin: '#f6d7b0', trait: 'hums while he walks' },
];

export function buildHouse(index) {
  const [name, wall, roof, accent] = HOUSES[index % HOUSES.length];
  const r = rng(9000 + index * 733);
  const objects = [];
  LEVELS.forEach((level, li) => {
    const kinds = shuffle(r, level.kinds);
    kinds.forEach((kind, si) => {
      objects.push({
        id: `${li}-${si}`, kind, level: li, levelName: level.name,
        x: SLOT_X[si] + Math.round((r() - 0.5) * 10),
        y: LEVEL_Y[li] + Math.round((r() - 0.5) * 8),
        s: 1, color: pick(r, PALETTE), flip: r() < 0.5 ? 1 : -1, rot: 0, mark: false, visible: true,
      });
    });
  });

  // 12 slips: exactly 3 per level, each of the 6 types exactly twice.
  const typeBag = shuffle(r, [...SLIP_TYPES, ...SLIP_TYPES].map(t => t.id));
  const slips = [];
  let ti = 0;
  for (let li = 0; li < 4; li++) {
    const inLevel = shuffle(r, objects.filter(o => o.level === li)).slice(0, 3);
    for (const obj of inLevel) {
      const type = typeBag[ti++];
      const twin = { ...obj };
      if (type === 'vanish') twin.visible = false;
      // Every slip must be UNMISTAKABLE even at thumbnail size: opposite-hue
      // recolour of the whole object body, a 36px shift, 1.6x resize,
      // a mirrored-and-leaning flip (never a symmetric no-op), a big star.
      if (type === 'recolor') twin.color = PALETTE[CONTRAST[PALETTE.indexOf(obj.color)]];
      if (type === 'shift') {
        // 36px toward the middle, unless that crowds another slipped
        // object on this level — then shift away from it (within bounds).
        let dir = obj.x > 250 ? -1 : 1;
        const crowded = inLevel.some(o => o !== obj && Math.sign(o.x - obj.x) === dir && Math.abs(o.x - obj.x) < 100);
        if (crowded && obj.x - dir * 36 >= 48 && obj.x - dir * 36 <= 454) dir = -dir;
        twin.x = obj.x + dir * 36;
      }
      if (type === 'resize') { twin.s = 1.6; twin.x = Math.max(80, Math.min(422, obj.x)); }
      if (type === 'flip') { twin.flip = -obj.flip; twin.rot = obj.flip * 0.34; }
      if (type === 'mark') twin.mark = true;
      const ring = { x: Math.round((obj.x + twin.x) / 2), y: obj.y, r: type === 'resize' ? 54 : 46 };
      slips.push({
        id: slips.length, objectId: obj.id, kind: obj.kind, kindLabel: kindLabel(obj.kind), type,
        level: li, levelName: obj.levelName, orig: obj, twin, ring,
        log: `${obj.levelName.split(' ·')[0]} ${kindLabel(obj.kind)} ${SLIP_TYPES.find(t => t.id === type).verb}`,
      });
    }
  }
  const twinById = new Map(slips.map(s => [s.objectId, s.twin]));
  const twinObjects = objects.map(o => twinById.get(o.id) || o);

  // 4 suspects with clue cards; the culprit's clues match the real slip log.
  const suspects = shuffle(r, SUSPECT_POOL).slice(0, 4).map(s => ({ ...s }));
  const culprit = Math.floor(r() * 4);
  const topLevel = LEVELS[mode(slips.map(s => s.level))].name.split(' ·')[0];
  const topType = SLIP_TYPES.find(t => t.id === mode(slips.map(s => s.type))).label.toLowerCase();
  suspects.forEach((s, i) => {
    s.clue = i === culprit
      ? `Seen on the ${topLevel.toLowerCase()} — ${topType} slips nearby`
      : INNOCENT_CLUES[(i + index) % INNOCENT_CLUES.length];
    s.culprit = i === culprit;
  });

  return { index, name, wall, roof, accent, objects, twinObjects, slips, suspects, culprit };
}
function mode(arr) {
  const counts = {};
  let best = arr[0], n = 0;
  for (const v of arr) { counts[v] = (counts[v] || 0) + 1; if (counts[v] > n) { n = counts[v]; best = v; } }
  return best;
}
export const HOUSE_COUNT = 18;
export const TOTAL_SLIPS = HOUSE_COUNT * 12;
