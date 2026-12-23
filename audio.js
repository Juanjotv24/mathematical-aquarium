// Music made only with maths, no recordings.
// Notes: small-number ratios (3/2, 4/3, 5/4...). Melody: the golden ratio. Rhythm: the same sine that moves each animal.
const Sea = (() => {
  const PHI = (Math.sqrt(5) - 1) / 2;
  let x, master, wet, dry, next = 0, bar = 0, nextBub = 0, on = false, voices = 0;
  // n stacked perfect fifths (3/2 each), folded back into one octave
  const fifth = n => { let f = 1.5 ** n; while (f >= 2) f /= 2; return f; };
  const SCALE = [0, 2, 4, 1, 3].map(fifth);                        // 1, 9/8, 81/64, 3/2, 27/16
  const ROOT = [1, 27 / 32, 2 / 3, 3 / 4];                          // the bass moves by those same ratios
  const CHORD = [[1, 1.25, 1.5, 1.875], [1, 1.2, 1.5, 1.8], [1, 1.25, 1.5, 2.25], [1, 1.2, 1.5, 2]];
  const BASE = 110;
  const V = { // timbre and register of each species
    0: { o: 2, w: 'sine', a: .25, d: 2.6, g: .040, m: 3 }, 1: { o: 4, w: 'sine', a: .012, d: 2.8, g: .050, m: 1, fm: 2.76 },
    2: { o: 1, w: 'triangle', a: .7, d: 3.2, g: .060, m: 1 }, 3: { o: 2, w: 'triangle', a: .012, d: 1.5, g: .070, m: 1 },
    4: { o: 2, w: 'sine', a: .05, d: 1.3, g: .055, m: 1, sl: 1.5 }, 5: { o: 8, w: 'sine', a: .008, d: .9, g: .022, m: 1 },
    7: { o: .5, w: 'triangle', a: .06, d: 1.6, g: .110, m: 2 }, 8: { o: 4, w: 'triangle', a: .012, d: 1.1, g: .026, m: 2, arp: 4 },
    9: { o: 4, w: 'sine', a: .02, d: .7, g: .028, m: 2, arp: 2 }, 10: { o: 4, w: 'triangle', a: .01, d: 1.2, g: .034, m: 2 },
    11: { o: 1, w: 'sine', a: .5, d: 3, g: .050, m: 1, fm: 1.5 }, 12: { o: 8, w: 'sine', a: .04, d: .5, g: .020, m: 4, sl: 1.33 },
    13: { o: 1, w: 'sine', a: .02, d: .6, g: .080, m: 1, sl: 1.25 } };
  const env = (g, t, a, peak, d) => { g.gain.setValueAtTime(1e-4, t); g.gain.exponentialRampToValueAtTime(Math.max(2e-4, peak), t + a); g.gain.exponentialRampToValueAtTime(1e-4, t + a + d); };
  const out = pan => { const p = x.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan || 0)); p.connect(dry); p.connect(wet); return p; };
  const osc = (type, f, t, len, node) => { const o = x.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.connect(node); o.start(t); o.stop(t + len + .1); voices++; o.onended = () => voices--; return o; };
  const init = () => {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
    x = new AC(); master = x.createGain(); master.gain.value = 0; const comp = x.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 5; master.connect(comp); comp.connect(x.destination); Sea.node = comp;
    dry = x.createGain(); dry.gain.value = .6; dry.connect(master);
    const n = x.sampleRate * 5 | 0, ir = x.createBuffer(2, n, x.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let l = 0; for (let i = 0; i < n; i++) { l += (Math.random() * 2 - 1 - l) * .35; d[i] = l * (1 - i / n) ** 2.6; } }
    wet = x.createConvolver(); wet.buffer = ir; const wg = x.createGain(); wg.gain.value = .85; wet.connect(wg); wg.connect(master);
    const m = x.sampleRate * 4 | 0, nb = x.createBuffer(1, m, x.sampleRate), d = nb.getChannelData(0); let b = 0;
    for (let i = 0; i < m; i++) { b = (b + .02 * (Math.random() * 2 - 1)) / 1.02; d[i] = b * 3.2; }
    for (let i = 0; i < 4000; i++) { const f = i / 4000; d[i] = d[i] * f + d[m - 4000 + i] * (1 - f); }
    const ns = x.createBufferSource(); ns.buffer = nb; ns.loop = true; ns.loopEnd = (m - 4000) / x.sampleRate;
    const lp = x.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 340; const ng = x.createGain(); ng.gain.value = .26;
    const lfo = x.createOscillator(), lg = x.createGain(); lfo.frequency.value = .07; lg.gain.value = .11; lfo.connect(lg); lg.connect(ng.gain); lfo.start(); ns.connect(lp); lp.connect(ng); ng.connect(master); ns.start();
    return true;
  };
  const live = () => x && on && x.state === 'running';
  const root = () => BASE * ROOT[(bar + ROOT.length - 1) % ROOT.length];
  const pad = t => { const k = bar++ % ROOT.length, r = BASE * ROOT[k];
    [[.5, .10, 'sine'], ...CHORD[k].map(q => [q, .030, 'triangle']), [CHORD[k][2] * 2, .014, 'sine']].forEach(([q, g0, w], i) => { const g = x.createGain(), f = x.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(260, t); f.frequency.linearRampToValueAtTime(950, t + 5); f.frequency.linearRampToValueAtTime(260, t + 12);
      env(g, t, 4.5, g0, 8.5); f.connect(g); g.connect(out((i % 2 ? 1 : -1) * i * .13)); osc(w, r * q, t, 13, f); osc('sine', r * q * 1.004, t, 13, f); }); };
  return {
    get on() { return on; }, V,
    async set(v) { if (v && !x && !init()) return false; on = v; if (x) { if (v) { try { await x.resume(); } catch (e) { return false; } } master.gain.cancelScheduledValues(x.currentTime); master.gain.setTargetAtTime(v ? .9 : 0, x.currentTime, v ? 1.2 : .25); } return true; },
    // Each animal sings when its sine crosses zero. k is the note number: 5*frac(k*phi) picks the scale degree
    note(kind, k, pan, near) { const v = V[kind]; if (!live() || !v || near < .06 || voices > 90) return false; const t = x.currentTime;
      for (let j = 0; j < (v.arp || 1); j++) { const s = t + j * .13, q = ((k + j) * PHI) % 1, f = BASE * v.o * SCALE[Math.floor(q * 5)], g = x.createGain(); env(g, s, v.a, v.g * near, v.d); g.connect(out(pan)); const o = osc(v.w, f, s, v.a + v.d, g);
        if (v.sl) o.frequency.exponentialRampToValueAtTime(f * v.sl, s + v.a + v.d * .5); if (v.fm) { const h = x.createGain(); env(h, s, .01, v.g * near * .28, v.d * .4); h.connect(out(pan)); osc('sine', f * v.fm, s, v.d * .5, h); } } return true; },
    whale(near) { if (!live()) return; const t = x.currentTime, g = x.createGain(), bp = x.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.6; bp.frequency.setValueAtTime(240, t); bp.frequency.linearRampToValueAtTime(620, t + 2); bp.frequency.linearRampToValueAtTime(260, t + 4.4);
      env(g, t, .9, .22 * near, 3.8); bp.connect(g); g.connect(wet); const a = root(), b = a * 1.5;
      for (const [ty, m] of [['sine', 1], ['triangle', 2.01], ['sine', 3.02]]) { const o = osc(ty, a * m, t, 5, bp); o.frequency.exponentialRampToValueAtTime(b * m, t + 1.9); o.frequency.exponentialRampToValueAtTime(a * .75 * m, t + 4.4); } },
    // Burst: the points leave (a rising cascade that scatters) and return (the same one reversed)
    burst(pan) { if (!live()) return; const t = x.currentTime, g = x.createGain(); env(g, t, .006, .30, 1.1); g.connect(out(pan)); const o = osc('sine', 165, t, 1.2, g); o.frequency.exponentialRampToValueAtTime(41, t + .5);
      const one = (s, i, k) => { const h = x.createGain(), f = BASE * 4 * SCALE[Math.floor(((i * PHI) % 1) * 5)] * (i % 3 ? 1 : 2); env(h, s, .006, k, .9); h.connect(out(pan + Math.sin(i * 2.4) * .7)); osc('sine', f, s, 1, h); };
      for (let i = 0; i < 16; i++) one(t + .03 + .9 * (i / 16) ** 1.7, i, .035 * (1 - i / 22)); for (let i = 0; i < 16; i++) one(t + 2.6 + 2.2 * (1 - (1 - i / 16) ** 1.8), 15 - i, .012 + .024 * i / 16); },
    // Hunt: two low beats that repeat; on capture, a fall; on return, the scale rises
    chase(pan) { if (!live()) return; const t = x.currentTime; for (const d of [0, .16]) { const g = x.createGain(); env(g, t + d, .012, d ? .04 : .065, .32); g.connect(out(pan)); osc('sine', BASE * .5, t + d, .4, g).frequency.exponentialRampToValueAtTime(BASE * .375, t + d + .3); } },
    gulp(pan) { if (!live()) return; const t = x.currentTime; for (let i = 0; i < 9; i++) { const g = x.createGain(), s = t + i * .07; env(g, s, .006, .040 * (1 - i / 12), .5); g.connect(out(pan)); osc('triangle', BASE * 4 * SCALE[4 - i % 5] / 2 ** (i / 5 | 0), s, .6, g); } const g = x.createGain(); env(g, t + .55, .02, .20, .7); g.connect(out(pan)); osc('sine', 130, t + .55, .8, g).frequency.exponentialRampToValueAtTime(55, t + 1); },
    back(pan, near) { if (!live() || near < .05) return; const t = x.currentTime; for (let i = 0; i < 8; i++) { const g = x.createGain(), s = t + i * .22; env(g, s, .02, .022 * near, 1.4); g.connect(out(pan)); osc('sine', BASE * 4 * [1, 1.125, 1.265625, 1.5, 1.6875, 2, 2.25, 3][i], s, 1.5, g); } },
    drop() { if (!live()) return; const t = x.currentTime, g = x.createGain(); env(g, t, .008, .16, .5); g.connect(out(0)); osc('sine', 330, t, .6, g).frequency.exponentialRampToValueAtTime(880, t + .13); },
    tick() { if (!live()) return; const t = x.currentTime; if (t > next) { pad(t + .05); next = t + 9; }
      if (t > nextBub) { nextBub = t + 2 + Math.random() * 6; const p = out(Math.random() * 1.6 - .8), n = 2 + Math.random() * 4 | 0; for (let i = 0; i < n; i++) { const e = x.createGain(), s = t + i * .07 + Math.random() * .04, f = 500 + Math.random() * 900; env(e, s, .005, .010, .09); e.connect(p); osc('sine', f, s, .12, e).frequency.exponentialRampToValueAtTime(f * 1.7, s + .09); } } }
  };
})();
