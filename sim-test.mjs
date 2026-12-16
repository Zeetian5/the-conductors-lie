// Bot proof + ring audit: every ring must sit exactly on an object that
// genuinely differs between the panels, per Conductor Marla's log.
// A ring on an identical object fails here before it can reach a cover.
import { buildHouse, HOUSE_COUNT, TOTAL_SLIPS, SLIP_TYPES, CONTRAST, PALETTE_HEX } from './game/src/scenes.js';
import { newGame, clickPanel, useHint, accuse, cycleLight, left } from './game/src/world.js';
import { shotState } from './game/src/shots.js';

let pass = 0, fail = 0;
const ok = (cond, msg) => { if (cond) pass++; else { fail++; console.log('FAIL', msg); } };

ok(HOUSE_COUNT === 18 && TOTAL_SLIPS === 216, 'claims 18 houses / 216 slips');

for (let h = 0; h < HOUSE_COUNT; h++) {
  const house = buildHouse(h);
  ok(house.slips.length === 12, `house ${h} has 12 slips`);
  ok(house.suspects.length === 4, `house ${h} has 4 suspects`);
  ok(house.suspects.filter(s => s.culprit).length === 1, `house ${h} one culprit`);
  for (const t of SLIP_TYPES) {
    ok(house.slips.filter(s => s.type === t.id).length === 2, `house ${h} type ${t.id} x2`);
  }
  for (let li = 0; li < 4; li++) {
    ok(house.slips.filter(s => s.level === li).length === 3, `house ${h} level ${li} x3`);
  }
  // RING AUDIT 12/12: ring centre on the object in BOTH panels, and the
  // object genuinely differs (visible/colour/pos/scale/flip/mark).
  let audited = 0;
  for (const slip of house.slips) {
    const { orig, twin, ring } = slip;
    const differs = orig.visible !== twin.visible || orig.color !== twin.color ||
      orig.x !== twin.x || orig.s !== twin.s || orig.flip !== twin.flip || orig.mark !== twin.mark;
    // VISIBILITY audit: the difference must be obvious at screenshot size,
    // never a symmetric flip / tiny shift / similar-hue recolour no-op.
    const obvious =
      (slip.type === 'vanish' && orig.visible && !twin.visible) ||
      (slip.type === 'recolor' && twin.color === PALETTE_HEX[CONTRAST[PALETTE_HEX.indexOf(orig.color)]]) ||
      (slip.type === 'shift' && Math.abs(twin.x - orig.x) >= 34) ||
      (slip.type === 'resize' && twin.s >= 1.6) ||
      (slip.type === 'flip' && twin.flip === -orig.flip && Math.abs(twin.rot) >= 0.3) ||
      (slip.type === 'mark' && twin.mark && !orig.mark);
    ok(obvious, `house ${h} slip ${slip.id} ${slip.type} visibly obvious`);
    const onOrig = Math.hypot(ring.x - orig.x, ring.y - orig.y) <= ring.r;
    const onTwin = Math.hypot(ring.x - twin.x, ring.y - twin.y) <= ring.r;
    const twinInPanel = house.twinObjects.find(o => o.id === slip.objectId);
    const panelMatches = JSON.stringify(twinInPanel) === JSON.stringify(twin);
    if (differs && onOrig && onTwin && panelMatches && slip.log.includes(slip.kindLabel)) audited++;
    else console.log('AUDIT FAIL', h, slip.id, slip.type, { differs, onOrig, onTwin, panelMatches });
  }
  ok(audited === 12, `house ${h} ring audit 12/12 (got ${audited})`);
  // no two rings overlap (readable, unambiguous clicks)
  for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) {
    const a = house.slips[i].ring, b = house.slips[j].ring;
    ok(Math.hypot(a.x - b.x, a.y - b.y) > 48, `house ${h} rings ${i}/${j} separated`);
  }
  // full hunt wins
  const g = newGame(h);
  for (const slip of g.house.slips) ok(clickPanel(g, slip.ring.x, slip.ring.y) === 'found', `house ${h} click slip ${slip.id}`);
  ok(g.won && left(g) === 0 && g.log.length === 12, `house ${h} won with full log`);
  ok(accuse(g, g.house.culprit) === true, `house ${h} culprit accusation`);
}

// mechanics
{
  const g = newGame(0);
  ok(clickPanel(g, 250, 60) === 'wrong' && g.hearts === 4, 'wrong click costs heart');
  const hinted = useHint(g);
  ok(hinted >= 0 && g.hints === 2, 'hint works');
  const before = g.light; cycleLight(g); cycleLight(g); cycleLight(g);
  ok(g.light === before, 'three lights cycle');
  const g2 = newGame(1, 'Accuse');
  ok(accuse(g2, (g2.house.culprit + 1) % 4) === false, 'innocent accusation rejected');
}
// COVER audit: 6 ringed = the biggest differences, 6 left, log names them.
{
  const g = shotState('cover');
  const ringed = g.house.slips.filter(s => g.found.has(s.id));
  ok(ringed.length === 6 && left(g) === 6, 'cover 6 ringed / 6 LEFT');
  ok(ringed.every(s => ['vanish', 'resize', 'recolor'].includes(s.type)),
    'cover rings only on vanished/resized/recoloured objects');
  for (const t of ['vanish', 'resize', 'recolor'])
    ok(ringed.filter(s => s.type === t).length === 2, `cover ringed ${t} x2`);
  ok(g.house.slips.filter(s => !g.found.has(s.id))
      .every(s => ['shift', 'flip', 'mark'].includes(s.type)),
    'cover hidden slips are the subtler shift/flip/mark');
  ok(g.log.length === 6 && g.log.every(e => ringed.some(s =>
      e.includes(s.kindLabel) && e.includes(s.levelName.split(' ·')[0]))),
    'cover log entries name ringed floor+object');
  // ring number == log number: log is newest-first, found order is ring order
  const foundOrder = [...g.found];
  ok(g.log.every((e, i) => {
    const s = g.house.slips[foundOrder[5 - i]];
    return e.startsWith(`#${6 - i} `) && e.includes(s.kindLabel);
  }), 'cover log numbers match ring numbers');
  console.log('cover ringed:', ringed.map(s => `${s.levelName.split(' ·')[0]} ${s.kindLabel} ${s.type}`).join(' | '));
  console.log('cover log top3:', g.log.slice(0, 3).join(' | '));
}
console.log(`bot proof: ${pass} passed, ${fail} failed`);
if (fail) process.exit(1);
