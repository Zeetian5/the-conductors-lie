// Cover-first layout: twin house panels dominate, giant orange counter,
// and the whole meta on show — three lights, Conductor Marla's log,
// 6 slip types, 4 suspect clue cards. Ring numbers are the found
// order, so the cover, the counter and the log always agree.
import { drawObject, drawStar, rr, circ, shade, INK } from './art.js';
import { SLIP_TYPES, LIGHTS, LEVEL_Y } from './scenes.js';
import { left } from './world.js';

export const L = {
  W: 1280, H: 800,
  panelA: { x: 14, y: 92, w: 502, h: 656 },
  panelB: { x: 530, y: 92, w: 502, h: 656 },
  side: { x: 1046, y: 92, w: 220, h: 656 },
};
const FONT = 'Georgia, "Times New Roman", serif';
const SANS = 'Verdana, Geneva, sans-serif';

function text(c, s, x, y, size, color, align = 'left', font = SANS, weight = 'bold') {
  c.font = `${weight} ${size}px ${font}`; c.fillStyle = color; c.textAlign = align; c.textBaseline = 'middle';
  c.fillText(s, x, y);
}
function pill(c, x, y, w, h, fill) { rr(c, x, y, w, h, h / 2); c.fillStyle = fill; c.fill(); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke(); }

export function render(c, g, t = 0) {
  const house = g.house, light = LIGHTS[g.light];
  // backdrop
  const grad = c.createLinearGradient(0, 0, 0, 800);
  grad.addColorStop(0, '#2b3a67'); grad.addColorStop(0.55, '#574b90'); grad.addColorStop(1, '#8e5ea2');
  c.fillStyle = grad; c.fillRect(0, 0, 1280, 800);
  for (let i = 0; i < 70; i++) {
    c.globalAlpha = 0.35 + ((i * 37) % 10) / 18;
    c.fillStyle = '#ffe9a8'; circ(c, (i * 173) % 1280, (i * 97) % 800, 1.8); c.fill();
  }
  c.globalAlpha = 1;

  // header
  text(c, "THE CONDUCTOR'S LIE", 18, 30, 36, '#ffe9a8', 'left', FONT);
  text(c, '18 houses · 216 slips · 4 suspects — name the liar', 20, 66, 19, '#ffffff');
  // giant orange counter — readable in 3 seconds
  pill(c, 700, 8, 196, 68, '#f4841f');
  text(c, `${left(g)} LEFT`, 798, 43, 46, '#ffffff', 'center', SANS);
  pill(c, 910, 14, 118, 34, '#fff3d6'); text(c, `★ ${g.score}`, 969, 32, 19, INK, 'center');
  pill(c, 910, 54, 118, 30, '#fff3d6');
  text(c, `${'♥'.repeat(Math.max(0, g.hearts))}${'♡'.repeat(Math.max(0, 5 - g.hearts))}`, 969, 70, 16, '#e63946', 'center');
  pill(c, 1040, 14, 222, 34, '#1b7f79'); text(c, `${house.name}`, 1151, 32, 17, '#ffffff', 'center');
  pill(c, 1040, 54, 222, 30, '#fff3d6');
  text(c, `House ${house.index + 1}/18 · ${g.mode} · ${g.diff}`, 1151, 70, 15, INK, 'center');

  drawPanel(c, g, L.panelA, house.objects, 'ORIGINAL', light, t);
  drawPanel(c, g, L.panelB, house.twinObjects, 'THE TWIN', light, t);
  // ≠ badge between panels
  circ(c, 523, 420, 21); c.fillStyle = '#f4841f'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#fff'; c.stroke();
  text(c, '≠', 523, 421, 26, '#ffffff', 'center');

  drawSidebar(c, g, light, t);

  // footer
  pill(c, 14, 756, 1018, 36, 'rgba(255,243,214,0.95)');
  text(c, g.toast || 'Click a difference in either house. Rings mark slips already found — 12 per house.', 28, 775, 16, INK);
  pill(c, 1046, 756, 220, 36, '#f2c14e');
  text(c, `Combo ×${g.combo} · Medals ${g.medals}`, 1156, 775, 16, INK, 'center');

  if (g.album) drawAlbum(c, g);
  if (g.won && g.accused >= 0) drawWin(c, g);
}

function drawPanel(c, g, p, objects, label, light, t) {
  const house = g.house;
  rr(c, p.x, p.y, p.w, p.h, 18); c.fillStyle = '#fff8e7'; c.fill();
  c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
  c.save(); rr(c, p.x + 4, p.y + 4, p.w - 8, p.h - 8, 14); c.clip();
  c.translate(p.x, p.y);
  // sky behind terrace
  c.fillStyle = light.sky; c.fillRect(0, 0, p.w, 168);
  circ(c, 448, 46, 24); c.fillStyle = g.light === 2 ? '#f4f1de' : '#ffd166'; c.fill();
  c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
  if (g.light === 2) { circ(c, 440, 40, 20); c.fillStyle = light.sky; c.fill(); }
  // house body: 3 floors
  const floors = ['#ffe3ec', '#fff3d6', '#dff3e4'];
  floors.forEach((f, i) => { c.fillStyle = f; c.fillRect(16, 168 + i * 160, p.w - 32, 160); });
  if (light.wall) { c.globalAlpha = light.wall; c.fillStyle = '#2b3a67'; c.fillRect(16, 168, p.w - 32, 480); c.globalAlpha = 1; }
  // wallpaper dots + windows + rugs per floor
  floors.forEach((f, i) => {
    const y0 = 168 + i * 160;
    c.fillStyle = 'rgba(0,0,0,0.07)';
    for (let x = 34; x < p.w - 30; x += 34) for (let y = y0 + 16; y < y0 + 150; y += 34) { circ(c, x, y, 3); c.fill(); }
    for (const wx of [52, 408]) {
      rr(c, wx, y0 + 18, 44, 58, 8); c.fillStyle = g.light === 2 ? '#ffe9a8' : '#bfe8ff'; c.fill();
      c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
      c.beginPath(); c.moveTo(wx + 22, y0 + 18); c.lineTo(wx + 22, y0 + 76); c.stroke();
      c.fillStyle = house.accent; c.fillRect(wx - 4, y0 + 14, 12, 66); c.fillRect(wx + 36, y0 + 14, 12, 66);
    }
    c.beginPath(); c.ellipse(251, y0 + 138, 150, 17, 0, 0, Math.PI * 2);
    c.fillStyle = [house.accent, '#e63946', '#277da1'][i]; c.globalAlpha = 0.35; c.fill(); c.globalAlpha = 1;
    c.lineWidth = 2; c.strokeStyle = INK; c.stroke();
  });
  // beams between floors + level labels
  const labels = ['TERRACE', 'FLOOR 3', 'FLOOR 2', 'FLOOR 1'];
  [168, 328, 488].forEach(y => { c.fillStyle = '#8a5a2b'; c.fillRect(10, y - 7, p.w - 20, 14); c.lineWidth = 2.5; c.strokeStyle = INK; c.strokeRect(10, y - 7, p.w - 20, 14); });
  // roof + terrace railing + string bulbs
  c.beginPath(); c.moveTo(2, 66); c.lineTo(251, 2); c.lineTo(500, 66); c.lineTo(468, 66); c.lineTo(251, 20); c.lineTo(34, 66); c.closePath();
  c.fillStyle = house.roof; c.fill(); c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke();
  rr(c, 398, 6, 34, 44, 4); c.fillStyle = '#9c4a2f'; c.fill(); c.stroke();
  c.strokeStyle = INK; c.lineWidth = 3;
  c.beginPath(); c.moveTo(16, 156); c.lineTo(486, 156); c.stroke();
  for (let x = 28; x < 486; x += 26) { c.beginPath(); c.moveTo(x, 132); c.lineTo(x, 156); c.stroke(); }
  const bulbCols = ['#ef476f', '#ffd166', '#2a9d8f', '#f4841f', '#7b5ea7'];
  for (let i = 0; i < 11; i++) {
    const x = 36 + i * 43, y = 74 + Math.sin(i / 10 * Math.PI) * 16;
    if (light.glow > 0.3) { c.globalAlpha = light.glow * 0.4; circ(c, x, y, 17); c.fillStyle = bulbCols[i % 5]; c.fill(); c.globalAlpha = 1; }
    circ(c, x, y, 8); c.fillStyle = bulbCols[i % 5]; c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke();
  }
  // stairs zigzag right side
  c.strokeStyle = '#8a5a2b'; c.lineWidth = 7; c.beginPath();
  c.moveTo(462, 640); c.lineTo(462, 500); c.lineTo(430, 500); c.lineTo(430, 340); c.lineTo(462, 340); c.lineTo(462, 180); c.stroke();
  // objects
  for (const o of objects) drawObject(c, o, light.glow);
  labels.forEach((s, i) => {
    const ly = [141, 301, 461, 621][i];
    const lx = i === 0 ? 104 : 202; // terrace label clear of ring badges
    pill(c, lx, ly, 98, 26, 'rgba(58,42,32,0.88)');
    text(c, s, lx + 49, ly + 13, 14, '#ffe9a8', 'center');
  });
  // found rings — exactly on the slipped object; the ring number is the
  // found order, identical to the number in Conductor Marla's log.
  const foundOrder = [...g.found];
  for (const slip of house.slips) {
    if (!g.found.has(slip.id)) continue;
    const n = foundOrder.indexOf(slip.id) + 1;
    circ(c, slip.ring.x, slip.ring.y, slip.ring.r);
    c.lineWidth = 11; c.strokeStyle = 'rgba(255,255,255,0.92)'; c.stroke();
    circ(c, slip.ring.x, slip.ring.y, slip.ring.r);
    c.lineWidth = 6; c.strokeStyle = '#ffb703'; c.stroke();
    c.lineWidth = 2; c.strokeStyle = INK; c.stroke();
    circ(c, slip.ring.x - slip.ring.r * 0.72, slip.ring.y + slip.ring.r * 0.72, 13);
    c.fillStyle = '#f4841f'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = '#fff'; c.stroke();
    text(c, String(n), slip.ring.x - slip.ring.r * 0.72, slip.ring.y + slip.ring.r * 0.72 + 1, 15, '#ffffff', 'center');
  }
  if (g.hintSlip >= 0) {
    const s = house.slips[g.hintSlip];
    const pulse = 30 + Math.sin(t / 180) * 8;
    circ(c, s.ring.x, s.ring.y, pulse); c.lineWidth = 4; c.strokeStyle = '#00b4d8'; c.setLineDash([8, 7]); c.stroke(); c.setLineDash([]);
  }
  if (g.wrongAt) {
    c.strokeStyle = '#e63946'; c.lineWidth = 6; c.beginPath();
    c.moveTo(g.wrongAt.x - 14, g.wrongAt.y - 14); c.lineTo(g.wrongAt.x + 14, g.wrongAt.y + 14);
    c.moveTo(g.wrongAt.x + 14, g.wrongAt.y - 14); c.lineTo(g.wrongAt.x - 14, g.wrongAt.y + 14); c.stroke();
  }
  c.restore();
  pill(c, p.x + 14, p.y + 10, 128, 32, label === 'ORIGINAL' ? '#1b7f79' : '#c0392b');
  text(c, label, p.x + 78, p.y + 27, 16, '#ffffff', 'center');
}

function drawSidebar(c, g, light, t) {
  const s = L.side, house = g.house;
  rr(c, s.x, s.y, s.w, s.h, 18); c.fillStyle = '#fff3d6'; c.fill();
  c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
  let y = s.y + 14;
  // three lights
  text(c, 'THREE LIGHTS', s.x + 110, y + 10, 15, INK, 'center'); y += 28;
  LIGHTS.forEach((lt, i) => {
    const x = s.x + 14 + i * 66;
    rr(c, x, y, 60, 62, 12);
    c.fillStyle = i === g.light ? '#ffd166' : '#e8dcc3'; c.fill();
    c.lineWidth = i === g.light ? 4 : 2; c.strokeStyle = i === g.light ? '#f4841f' : INK; c.stroke();
    drawObject(c, { kind: 'hanglamp', x: x + 30, y: y + 28, s: 0.62, flip: 1, color: ['#f4841f', '#f2c14e', '#ef476f'][i], visible: true }, i === g.light ? 1 : 0.15);
    text(c, lt.label.split(' ')[0], x + 30, y + 54, 12, INK, 'center');
  });
  y += 74;
  // conductor's log
  rr(c, s.x + 10, y, 200, 100, 12); c.fillStyle = '#fff8e7'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke();
  text(c, "✎ Conductor Marla's Log", s.x + 20, y + 16, 15, '#7b2d26');
  const entries = g.log.length ? g.log.slice(0, 3) : ['12 slips hidden in this house.', 'Rings mark every find.', 'Accuse when all 12 are found.'];
  entries.forEach((e, i) => text(c, wrap(e, 38)[0], s.x + 16, y + 42 + i * 20, 11.5, INK, 'left', SANS, 'normal'));
  y += 108;
  // 6 slip types with counts
  text(c, '6 SLIP TYPES', s.x + 110, y + 8, 15, INK, 'center'); y += 22;
  SLIP_TYPES.forEach((st, i) => {
    const x = s.x + 10 + (i % 3) * 68, yy = y + Math.floor(i / 3) * 47;
    const total = house.slips.filter(sl => sl.type === st.id).length;
    const got = house.slips.filter(sl => sl.type === st.id && g.found.has(sl.id)).length;
    rr(c, x, yy, 62, 42, 10); c.fillStyle = got === total ? '#b7e4c7' : '#ffffff'; c.fill();
    c.lineWidth = 2; c.strokeStyle = INK; c.stroke();
    text(c, st.icon, x + 31, yy + 14, 16, '#c0392b', 'center');
    text(c, `${st.short} ${got}/${total}`, x + 31, yy + 33, 11, INK, 'center');
  });
  y += 100;
  // 4 suspects with clue cards
  text(c, '4 SUSPECTS', s.x + 110, y + 8, 15, INK, 'center'); y += 22;
  house.suspects.forEach((su, i) => {
    rr(c, s.x + 10, y, 200, 52, 12);
    c.fillStyle = g.accused === i ? (su.culprit ? '#b7e4c7' : '#ffc4c4') : '#ffffff'; c.fill();
    c.lineWidth = g.accused === i ? 4 : 2; c.strokeStyle = g.accused === i ? '#f4841f' : INK; c.stroke();
    // face + hat
    circ(c, s.x + 36, y + 30, 17); c.fillStyle = su.skin; c.fill(); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke();
    c.beginPath(); c.arc(s.x + 36, y + 24, 18, Math.PI, 0); c.fillStyle = su.hat; c.fill(); c.stroke();
    c.fillStyle = su.hat; c.fillRect(s.x + 13, y + 22, 46, 6);
    c.fillStyle = INK; circ(c, s.x + 30, y + 32, 2.2); c.fill(); circ(c, s.x + 42, y + 32, 2.2); c.fill();
    c.beginPath(); c.arc(s.x + 36, y + 38, 6, 0.15 * Math.PI, 0.85 * Math.PI); c.lineWidth = 2; c.stroke();
    text(c, su.name, s.x + 60, y + 13, 12.5, INK);
    wrap(su.clue, 27).slice(0, 2).forEach((ln, li) =>
      text(c, ln, s.x + 60, y + 30 + li * 14, 10.5, '#5a4632', 'left', SANS, 'normal'));
    y += 57;
  });
  // hint / album buttons
  pill(c, s.x + 10, y + 2, 96, 34, '#00b4d8'); text(c, `Hint ×${g.hints}`, s.x + 58, y + 20, 15, '#ffffff', 'center');
  pill(c, s.x + 114, y + 2, 96, 34, '#7b5ea7'); text(c, 'Album 18', s.x + 162, y + 20, 15, '#ffffff', 'center');
}
function wrap(s, n) {
  const words = s.split(' '), lines = []; let cur = '';
  for (const w of words) { if ((cur + ' ' + w).trim().length > n) { lines.push(cur.trim()); cur = w; } else cur += ' ' + w; }
  if (cur.trim()) lines.push(cur.trim());
  return lines;
}
function drawAlbum(c, g) {
  c.fillStyle = 'rgba(30,20,50,0.72)'; c.fillRect(0, 0, 1280, 800);
  rr(c, 190, 110, 900, 580, 22); c.fillStyle = '#fff8e7'; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
  text(c, 'THE 18 HOUSES', 640, 150, 34, INK, 'center', FONT);
  text(c, '216 slips in total · 12 in every house · a culprit in each', 640, 186, 17, '#5a4632', 'center');
  for (let i = 0; i < 18; i++) {
    const x = 230 + (i % 6) * 140, y = 220 + Math.floor(i / 6) * 150;
    rr(c, x, y, 120, 130, 14); c.fillStyle = i === g.house.index ? '#ffd166' : '#ffe3ec'; c.fill();
    c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
    c.beginPath(); c.moveTo(x + 8, y + 44); c.lineTo(x + 60, y + 12); c.lineTo(x + 112, y + 44); c.closePath();
    c.fillStyle = '#c0392b'; c.fill(); c.stroke();
    c.fillStyle = '#fff3d6'; c.fillRect(x + 22, y + 44, 76, 58); c.strokeRect(x + 22, y + 44, 76, 58);
    for (const wy of [56, 78]) for (const wx of [34, 72]) { c.fillStyle = '#ffe9a8'; c.fillRect(x + wx, y + wy - 44 + 44, 16, 14); }
    text(c, `House ${i + 1}`, x + 60, y + 116, 14, INK, 'center');
  }
}
function drawWin(c, g) {
  c.fillStyle = 'rgba(30,20,50,0.55)'; c.fillRect(0, 0, 1280, 800);
  rr(c, 340, 250, 600, 300, 24); c.fillStyle = '#fff8e7'; c.fill(); c.lineWidth = 5; c.strokeStyle = '#f4841f'; c.stroke();
  drawStar(c, 640, 330, 44, '#ffb703');
  text(c, 'CASE CLOSED!', 640, 412, 44, INK, 'center', FONT);
  text(c, g.toast, 640, 458, 19, '#5a4632', 'center');
  text(c, `Score ★ ${g.score} · Best combo ×${g.bestCombo} · Next house awaits`, 640, 500, 18, INK, 'center');
}
