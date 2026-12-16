let ctx = null;
export function beep(freq) {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator(), gn = ctx.createGain();
    o.frequency.value = freq; o.type = 'sine';
    gn.gain.setValueAtTime(0.12, ctx.currentTime);
    gn.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);
    o.connect(gn).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 0.2);
  } catch {}
}
