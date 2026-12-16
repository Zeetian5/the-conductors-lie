// Big, readable house objects — chunky silhouettes, saturated colour,
// thick outlines. Every object is ~64px so slips read at a glance.
// Detail rule: a slip changes the object's whole body or removes it
// outright, never a tiny accent a player could argue about.
const INK = '#3a2a20';
function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function shape(c, fill, draw) {
  c.beginPath(); draw(); c.fillStyle = fill; c.fill();
  c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
}
const circ = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); };

export function drawObject(c, o, glow) {
  if (!o.visible) return;
  c.save();
  c.translate(o.x, o.y);
  if (o.rot) c.rotate(o.rot);
  c.scale(o.flip * o.s, o.s);
  const col = o.color;
  switch (o.kind) {
    case 'sofa':
      shape(c, shade(col, 18), () => rr(c, -30, -38, 28, 30, 9));
      shape(c, shade(col, 18), () => rr(c, 2, -38, 28, 30, 9));
      shape(c, col, () => rr(c, -34, -14, 68, 30, 10));
      shape(c, shade(col, -25), () => rr(c, -38, -8, 16, 30, 7));
      shape(c, shade(col, -25), () => rr(c, 22, -8, 16, 30, 7));
      shape(c, '#fff3d6', () => rr(c, -20, -18, 17, 17, 4));
      shape(c, '#ffd166', () => rr(c, 4, -18, 17, 17, 4));
      break;
    case 'lamp':
      shape(c, '#8a5a2b', () => rr(c, -3, -6, 6, 34, 2));
      shape(c, col, () => { c.moveTo(-20, -6); c.lineTo(20, -6); c.lineTo(11, -36); c.lineTo(-11, -36); c.closePath(); });
      if (glow > 0.3) { c.globalAlpha = glow * 0.5; circ(c, 0, -20, 30); c.fillStyle = '#ffd166'; c.fill(); c.globalAlpha = 1; }
      break;
    case 'plant':
      shape(c, '#b5533c', () => { c.moveTo(-16, 2); c.lineTo(16, 2); c.lineTo(11, 30); c.lineTo(-11, 30); c.closePath(); });
      for (const [dx, dy, r] of [[-16, -14, 14], [0, -26, 17], [16, -14, 14], [-7, -6, 12], [8, -7, 12]]) {
        shape(c, col === '#f2c14e' ? '#43aa8b' : col, () => circ(c, dx, dy, r));
      }
      shape(c, '#ef476f', () => circ(c, -8, -22, 5));
      shape(c, '#ffd166', () => circ(c, 10, -16, 5));
      break;
    case 'clock':
      shape(c, col, () => rr(c, -20, -38, 40, 76, 8));
      shape(c, '#fff8e7', () => circ(c, 0, -18, 15));
      c.strokeStyle = INK; c.lineWidth = 3; c.beginPath();
      c.moveTo(0, -18); c.lineTo(0, -29); c.moveTo(0, -18); c.lineTo(9, -13); c.stroke();
      shape(c, '#ffd166', () => circ(c, 0, 16, 9));
      break;
    case 'bookshelf':
      shape(c, col, () => rr(c, -28, -40, 56, 78, 4));
      ['#e63946', '#f2c14e', '#2a9d8f', '#277da1', '#ef476f'].forEach((b, i) =>
        shape(c, b, () => rr(c, -23 + i * 10, -34, 8, 28, 2)));
      ['#43aa8b', '#f4841f', '#7b5ea7', '#e63946'].forEach((b, i) =>
        shape(c, b, () => rr(c, -23 + i * 12, 2, 9, 30, 2)));
      shape(c, '#fff3d6', () => circ(c, 17, 18, 8));
      break;
    case 'bed':
      shape(c, '#8a5a2b', () => rr(c, -38, -30, 10, 58, 4));
      shape(c, '#fff8e7', () => rr(c, -30, -8, 66, 30, 6));
      shape(c, col, () => rr(c, -16, -10, 52, 32, 6));
      shape(c, '#ffffff', () => rr(c, -28, -20, 24, 15, 6));
      break;
    case 'table':
      shape(c, col, () => rr(c, -38, -16, 76, 15, 4));
      shape(c, shade(col, -32), () => rr(c, -30, -1, 9, 35, 2));
      shape(c, shade(col, -32), () => rr(c, 21, -1, 9, 35, 2));
      shape(c, '#ef476f', () => circ(c, -14, -22, 10));
      shape(c, '#fff3d6', () => rr(c, 6, -26, 20, 13, 3));
      break;
    case 'teapot':
      shape(c, col, () => { c.ellipse(0, 6, 26, 20, 0, 0, Math.PI * 2); });
      shape(c, shade(col, -30), () => { c.moveTo(22, -2); c.lineTo(42, -16); c.lineTo(40, -2); c.lineTo(24, 8); c.closePath(); });
      c.lineWidth = 6; c.strokeStyle = shade(col, -30); c.beginPath(); c.arc(-28, 4, 12, Math.PI * 0.6, Math.PI * 1.5); c.stroke();
      shape(c, '#ffd166', () => circ(c, 0, -17, 7));
      break;
    case 'stove':
      shape(c, col, () => rr(c, -28, -30, 56, 62, 8));
      shape(c, '#3a2a20', () => rr(c, -19, -12, 38, 30, 5));
      shape(c, '#ffd166', () => { c.moveTo(0, 12); c.quadraticCurveTo(-11, -2, 0, -10); c.quadraticCurveTo(11, -2, 0, 12); });
      shape(c, '#222', () => circ(c, -14, -22, 6)); shape(c, '#222', () => circ(c, 14, -22, 6));
      break;
    case 'chair':
      shape(c, col, () => rr(c, -20, -38, 12, 44, 5));
      shape(c, shade(col, -20), () => rr(c, -20, 2, 44, 11, 4));
      shape(c, shade(col, -34), () => rr(c, -16, 13, 7, 20, 2));
      shape(c, shade(col, -34), () => rr(c, 16, 13, 7, 20, 2));
      break;
    case 'cat':
      shape(c, col, () => { c.ellipse(0, 12, 26, 16, 0, 0, Math.PI * 2); });
      shape(c, col, () => circ(c, -20, -8, 15));
      shape(c, col, () => { c.moveTo(-32, -18); c.lineTo(-30, -34); c.lineTo(-20, -22); c.closePath(); });
      shape(c, col, () => { c.moveTo(-16, -22); c.lineTo(-8, -34); c.lineTo(-5, -18); c.closePath(); });
      c.fillStyle = INK; circ(c, -25, -10, 2.6); c.fill(); circ(c, -14, -10, 2.6); c.fill();
      c.lineWidth = 7; c.strokeStyle = shade(col, -25); c.beginPath();
      c.moveTo(24, 10); c.quadraticCurveTo(42, 2, 38, -20); c.stroke();
      break;
    case 'piano':
      shape(c, col, () => rr(c, -36, -34, 72, 46, 6));
      shape(c, '#ffffff', () => rr(c, -32, -2, 64, 13, 2));
      for (let i = 0; i < 8; i++) shape(c, '#2b2b3a', () => rr(c, -28 + i * 8, -2, 4, 8, 1));
      shape(c, '#ffd166', () => circ(c, 0, -22, 9));
      shape(c, '#2b2b3a', () => rr(c, -30, 12, 8, 20, 2));
      shape(c, '#2b2b3a', () => rr(c, 22, 12, 8, 20, 2));
      break;
    case 'telescope':
      c.save(); c.rotate(-0.6);
      shape(c, col, () => rr(c, -34, -9, 68, 18, 8));
      shape(c, '#ffd166', () => rr(c, 26, -11, 12, 22, 4));
      c.restore();
      c.lineWidth = 6; c.strokeStyle = '#8a5a2b'; c.beginPath();
      c.moveTo(0, 8); c.lineTo(-18, 34); c.moveTo(0, 8); c.lineTo(18, 34); c.moveTo(0, 8); c.lineTo(0, 34); c.stroke();
      break;
    case 'hanglamp':
      if (glow > 0.2) { c.globalAlpha = glow * 0.55; circ(c, 0, -4, 34); c.fillStyle = '#ffcf6e'; c.fill(); c.globalAlpha = 1; }
      shape(c, col, () => { c.ellipse(0, -4, 21, 27, 0, 0, Math.PI * 2); });
      c.strokeStyle = shade(col, -35); c.lineWidth = 2.5;
      for (const dx of [-12, 0, 12]) { c.beginPath(); c.ellipse(dx * 0.4, -4, 8, 26, 0, 0, Math.PI * 2); c.stroke(); }
      shape(c, '#8a5a2b', () => rr(c, -10, -36, 20, 7, 3));
      shape(c, '#e63946', () => rr(c, -3, 23, 6, 14, 3));
      break;
    case 'mirror':
      shape(c, col, () => { c.ellipse(0, -8, 24, 34, 0, 0, Math.PI * 2); });
      shape(c, shade(col, 62), () => { c.ellipse(0, -8, 18, 28, 0, 0, Math.PI * 2); });
      c.strokeStyle = '#ffffff'; c.lineWidth = 5; c.beginPath(); c.moveTo(-9, 8); c.lineTo(7, -24); c.stroke();
      shape(c, '#ffd166', () => circ(c, 0, 30, 7));
      break;
    case 'dresser':
      shape(c, col, () => rr(c, -32, -26, 64, 58, 6));
      shape(c, shade(col, 22), () => rr(c, -26, -20, 24, 20, 4));
      shape(c, shade(col, 22), () => rr(c, 3, -20, 24, 20, 4));
      shape(c, shade(col, 22), () => rr(c, -26, 6, 53, 20, 4));
      shape(c, '#ffd166', () => circ(c, -14, -10, 4)); shape(c, '#ffd166', () => circ(c, 15, -10, 4));
      shape(c, '#ffd166', () => circ(c, 0, 16, 4));
      break;
    case 'fireplace':
      shape(c, col, () => rr(c, -34, -36, 68, 70, 6));
      shape(c, '#3a2a20', () => { c.moveTo(-20, 34); c.lineTo(-20, -2); c.quadraticCurveTo(0, -22, 20, -2); c.lineTo(20, 34); c.closePath(); });
      shape(c, '#f4841f', () => { c.moveTo(0, 30); c.quadraticCurveTo(-16, 10, -4, -8); c.quadraticCurveTo(2, 4, 8, -12); c.quadraticCurveTo(18, 12, 0, 30); });
      shape(c, '#ffd166', () => { c.moveTo(0, 30); c.quadraticCurveTo(-8, 16, 0, 2); c.quadraticCurveTo(9, 16, 0, 30); });
      shape(c, '#8a5a2b', () => rr(c, -38, -42, 76, 9, 4));
      break;
    case 'gramophone':
      shape(c, '#8a5a2b', () => rr(c, -24, 8, 48, 24, 5));
      shape(c, col, () => { c.moveTo(-4, 10); c.lineTo(-34, -34); c.quadraticCurveTo(-6, -44, 22, -36); c.lineTo(6, 8); c.closePath(); });
      shape(c, shade(col, 30), () => { c.ellipse(-6, -37, 27, 9, -0.12, 0, Math.PI * 2); });
      break;
    case 'globe':
      shape(c, '#8a5a2b', () => rr(c, -16, 26, 32, 8, 3));
      shape(c, col, () => circ(c, 0, -6, 27));
      shape(c, '#fff3d6', () => { c.ellipse(-10, -14, 12, 8, 0.5, 0, Math.PI * 2); });
      shape(c, '#43aa8b', () => { c.ellipse(11, 4, 10, 7, -0.4, 0, Math.PI * 2); });
      break;
    case 'birdcage':
      shape(c, shade(col, 58), () => { c.moveTo(-24, 30); c.lineTo(-24, -14); c.quadraticCurveTo(0, -42, 24, -14); c.lineTo(24, 30); c.closePath(); });
      c.strokeStyle = shade(col, -30); c.lineWidth = 2.5;
      for (const dx of [-14, 0, 14]) { c.beginPath(); c.moveTo(dx, -30 + Math.abs(dx)); c.lineTo(dx, 30); c.stroke(); }
      shape(c, col, () => { c.ellipse(0, 8, 13, 10, 0, 0, Math.PI * 2); });
      shape(c, col, () => circ(c, -11, -2, 8));
      shape(c, '#f4841f', () => { c.moveTo(-18, -2); c.lineTo(-27, 1); c.lineTo(-18, 4); c.closePath(); });
      break;
    case 'wardrobe':
      shape(c, col, () => rr(c, -30, -42, 60, 80, 6));
      c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -42); c.lineTo(0, 38); c.stroke();
      shape(c, '#ffd166', () => circ(c, -7, -2, 4)); shape(c, '#ffd166', () => circ(c, 7, -2, 4));
      shape(c, shade(col, 25), () => rr(c, -24, -36, 18, 26, 4));
      shape(c, shade(col, 25), () => rr(c, 7, -36, 18, 26, 4));
      break;
    case 'rockinghorse':
      shape(c, col, () => { c.ellipse(0, -6, 28, 15, 0, 0, Math.PI * 2); });
      shape(c, col, () => { c.moveTo(18, -14); c.lineTo(34, -34); c.lineTo(44, -26); c.lineTo(28, -4); c.closePath(); });
      shape(c, '#8a5a2b', () => { c.moveTo(20, -32); c.lineTo(12, -14); c.lineTo(22, -12); c.closePath(); });
      c.lineWidth = 6; c.strokeStyle = '#8a5a2b'; c.beginPath();
      c.moveTo(-34, 26); c.quadraticCurveTo(0, 40, 34, 26); c.stroke();
      shape(c, shade(col, -20), () => rr(c, -20, 4, 8, 22, 3));
      shape(c, shade(col, -20), () => rr(c, 12, 4, 8, 22, 3));
      break;
    case 'suitcase':
      shape(c, col, () => rr(c, -34, -16, 68, 46, 9));
      shape(c, shade(col, -30), () => rr(c, -34, 2, 68, 8, 3));
      c.lineWidth = 6; c.strokeStyle = '#8a5a2b'; c.beginPath(); c.arc(0, -16, 13, Math.PI, 0); c.stroke();
      shape(c, '#ffd166', () => rr(c, -24, -8, 14, 10, 2));
      shape(c, '#ef476f', () => circ(c, 18, 18, 7));
      break;
    default:
      shape(c, col, () => circ(c, 0, 0, 26));
  }
  if (o.mark) { circ(c, 27, -27, 20); c.fillStyle = '#ffffff'; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); drawStar(c, 27, -27, 16, '#ffb703'); }
  c.restore();
}
export function drawStar(c, x, y, r, fill) {
  c.save(); c.translate(x, y); c.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 ? r * 0.45 : r, a = -Math.PI / 2 + i * Math.PI / 5;
    c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rad, Math.sin(a) * rad);
  }
  c.closePath(); c.fillStyle = fill; c.fill(); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke(); c.restore();
}
export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const f = v => Math.max(0, Math.min(255, v + amt));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}
export { rr, circ, INK };
