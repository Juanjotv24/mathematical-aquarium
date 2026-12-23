{
const $ = i => document.getElementById(i), cv = $('c');
const i_ = s => `<i>${s}</i>`;
// ---------- Species: points, size, speed (body lengths/s), turning, stiffness and living zone ----------
const SP = [
  { n: 'Veil', N: 11000, L: 1.7, ext: 1.3, v: 0.223, rw: 0.16, w: 0.72, r0: 0, kt: 1.2, y: [1, 5], z: [-10, 2], c: [1, 1],
    e: ['<i>r</i> = (1 + 0.2 sin(9<i>s</i> − 3<i>t</i>)) (0.07<i>b</i> + 0.085 sin²(7.5<i>s</i>) + 0.13<i>s</i><sup>5</sup>)', '<i>u</i> = <i>r</i> cos θ + 0.035<i>s</i> sin(7<i>s</i> − 2<i>t</i>), &ensp;<i>h</i> = <i>r</i> sin θ'], d: 'The first creature of this sea. A squared sine swells its body twice.' },
  { n: 'Jellyfish', N: 11000, L: 1.6, ext: 1.3, v: 0.186, rw: 0.24, w: 0.58, r0: .12, kt: .15, y: [2.6, 7.4], z: [-12, 2.5], c: [4, 3], jelly: 1,
    e: ['<i>r</i> = 0.2 sin φ (1 − 0.15 φ sin 2.4<i>t</i>)', '<i>v</i> = 0.17 (1 − cos φ) (1 + 0.25 sin 2.4<i>t</i>) + 0.008φ<sup>3</sup> cos 8θ'], d: 'Every pulse pushes it forward and plays a note. When something brushes past, it warns the others with a flash.' },
  { n: 'Manta ray', N: 12000, L: 2.4, ext: 1.2, v: 0.186, rw: 0.4, w: 0.54, r0: .38, kt: 1.5, y: [2.2, 6], z: [-12, 2], c: [2, 1],
    e: ['<i>h</i> = 0.26<i>a</i>² sin(2<i>t</i> − 2|<i>a</i>|)', '<i>v</i> = 0.05 + 0.3|<i>a</i>|<sup>1.4</sup> + 0.4<i>q</i> (1 − |<i>a</i>|)<sup>0.75</sup>'], d: 'The 2|a| delay makes the wingtip arrive later than the shoulder.' },
  { n: 'Sea turtle', N: 13000, L: 1.6, ext: 1.0, v: 0.118, rw: 0.32, w: 0.50, r0: 9, kt: 40, y: [0.4, 4.6], z: [-9, 2.5], c: [1, 1],
    e: ['<i>h</i> = 0.17 (1 − ρ²)<sup>0.62</sup>', '<i>f</i> = 0.75<i>q</i> sin 2<i>t</i> + 0.12'], d: 'Shell: half a flattened ellipse. Flippers: an angle that grows towards the tip.' },
  { n: 'Octopus', N: 20000, L: 2.1, ext: 1.1, v: 0.124, rw: .26, w: 0.65, r0: .35, kt: 2.2, y: [-1.9, -1.1], z: [-6, 1.5], c: [1, 1], octo: 1,
    e: ['ψ(<i>q</i>) = 1.28 − 2<i>q</i> − 4.6<i>q</i><sup>4</sup> + 0.42 sin(5<i>q</i> − 1.7<i>t</i> + 2.4<i>k</i>)', '(ρ, <i>v</i>) = 0.74 ∫ (cos ψ, sin ψ) d<i>q</i>'], d: 'Each arm adds up angles little by little. The q⁴ term barely shows at first, then curls the tip.' },
  { n: 'Seahorse', N: 7500, L: 0.95, ext: 1.0, v: 0.043, rw: 0.18, w: 0.72, r0: 9, kt: 40, y: [-3.1, -1.5], z: [-8, 3], c: [2, 1], horse: 1,
    e: ['<i>R</i> = 0.15 e<sup>−0.2<i>a</i></sup>, &ensp;0 ≤ <i>a</i> ≤ 3.1π', '(<i>x</i>, <i>y</i>) = <i>R</i> (−cos <i>a</i>, sin <i>a</i>)'], d: 'Its tail is a logarithmic spiral, the same curve as a nautilus or a galaxy.' },
  { n: 'Whale', N: 30000, L: 9, ext: 1.05, v: 0.043, rw: 0.13, w: 0.36, r0: .45, kt: 1.6, y: [2.6, 5], z: [-13.5, -9], c: [1, 1], whale: 1,
    e: ['<i>r</i> = 0.105 sin(π<i>s</i><sup>0.56</sup>)<sup>0.85</sup>', '<i>h</i> = <i>r</i> sin θ + 0.055<i>s</i>² sin(1.2<i>t</i> − 4.75<i>s</i>)'], d: 'No other creature has as many points. It drifts by in the distance and sings now and then.' },
  { n: 'Shark', N: 13000, L: 3.0, ext: 1.1, v: 0.285, rw: 0.15, w: 0.72, r0: .3, kt: 2.2, y: [-0.4, 3.4], z: [-11, 1.5], c: [1, 1],
    e: ['<i>r</i> = 0.088 sin(π<i>s</i><sup>0.6</sup>)<sup>0.95</sup>', '<i>u</i> = <i>r</i> cos θ + 0.075<i>s</i>² sin(5<i>s</i> − 3<i>t</i>)'], d: 'The s² term keeps the head still and gives all the power to the tail. Schools part as it passes.' },
  { n: 'Nautilus', N: 9000, L: 1.15, ext: .8, v: 0.074, rw: 0.26, w: 0.72, r0: 9, kt: 40, y: [-2.4, 0.6], z: [-9, 2], c: [1, 1], pulse: 1,
    e: ['<i>R</i> = 0.21 e<sup>0.17<i>a</i></sup>', '<i>O</i> = <i>R</i> (1 + 0.48 cos β), &ensp;stripes = sin(8<i>a</i> + 2.2 cos β)'], d: 'It grows without changing shape: each turn is a larger copy of the last.' },
  { n: 'Ribbon eel', N: 9000, L: 2.2, ext: 1.05, v: 0.167, rw: 0.09, w: 0.72, r0: .05, kt: .5, y: [-3.5, -2.3], z: [-8, 2.5], c: [1, 1],
    e: ['<i>u</i> = (0.015 + 0.085<i>s</i>) sin(12<i>s</i> − 4<i>t</i>)', 'fin = 0.02<i>q</i> sin(24<i>s</i> − 6<i>t</i>)'], d: 'A wave travelling backwards pushes the water and carries it forward.' },
  { n: 'Angelfish', N: 7500, L: 0.95, ext: 1.0, v: 0.236, rw: .32, w: 0.79, r0: .45, kt: 5, y: [-2.7, 0.6], z: [-10, 3], c: [3, 2],
    e: ['<i>r</i> = 0.25 sin(π<i>s</i><sup>0.72</sup>)<sup>0.85</sup>', 'stripes = sin(23<i>v</i> − 0.6)'], d: 'A body as thin as a disc. All its stripes come from a single sine.' },
  { n: 'Lionfish', N: 11000, L: 1.2, ext: 1.0, v: 0.087, rw: .30, w: 0.58, r0: .5, kt: 6, y: [-3.2, -1.4], z: [-8, 2.5], c: [1, 1],
    e: ['φ<sub><i>k</i></sub> = −1 + 0.19<i>k</i> + 0.1 sin(1.4<i>t</i> + 0.3<i>k</i>)', '(<i>x</i>, <i>y</i>) = 0.36<i>q</i> (cos φ<sub><i>k</i></sub>, sin φ<sub><i>k</i></sub>)'], d: 'A fan of spines, each at its own angle. It moves slowly because nobody comes near.' },
  { n: 'Dolphin', N: 13000, L: 2.4, ext: 1.1, v: 0.446, rw: .15, w: 0.83, r0: .3, kt: 2.4, y: [5.4, 7.7], z: [-10, 1], c: [1, 1],
    e: ['<i>h</i> = <i>r</i> sin θ + 0.085<i>v</i>² sin(4.6<i>v</i> − 4<i>t</i>)', '<i>r</i> = 0.088 sin(π<i>s</i><sup>0.6</sup>)<sup>0.85</sup>'], d: 'The fastest one. Almost the same formula as the shark, but the wave goes up and down.' },
  { n: 'Pufferfish', N: 8000, L: 0.9, ext: 1.0, v: 0.099, rw: .28, w: 0.72, r0: 9, kt: 40, y: [-2.2, 1.6], z: [-9, 3], c: [1, 1],
    e: ['<i>R</i> = 0.15 (1 + 0.1 sin 0.8<i>t</i> + 0.55 fear)', 'α<sub><i>k</i></sub> = 2.39996 <i>k</i>'], d: 'Its 130 spines are spaced by the golden angle, like sunflower seeds. When scared, it puffs up.' }
];
const small = Math.min(innerWidth, innerHeight) < 560, still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const S = { play: !still, eq: true, tour: true, in: false };

const gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
if (!gl) { $('lead').textContent = 'Your browser does not have WebGL 2 enabled, so the aquarium cannot be drawn. Please try another recent browser.'; $('in1').hidden = $('in0').hidden = true; }
else {
// ---------- Vectors ----------
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(a[0], a[1], a[2]);
const nrm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const mix = (a, b, k) => a + (b - a) * k, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), rnd = (a = 1, b = 0) => b + Math.random() * (a - b);
const sm = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };

// ---------- Programs ----------
const prog = (v, f) => { const p = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(k); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(p, h); }
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(p)); for (const h of gl.getAttachedShaders(p)) console.error(gl.getShaderInfoLog(h)); return { p, u: {} }; }
  const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const m = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[m] = gl.getUniformLocation(p, m); } return { p, u }; };
let PC, PS, PF, PL, PD, PB, PX;
gl.bindVertexArray(gl.createVertexArray()); gl.clearColor(0, 0, 0, 1);
const hdr = !!gl.getExtension('EXT_color_buffer_float') || !!gl.getExtension('EXT_color_buffer_half_float');
const RT = [0, 1, 2, 3, 4, 5, 6].map(() => ({ t: gl.createTexture(), f: gl.createFramebuffer(), w: 0, h: 0 }));
const size = (r, w, h) => { w = Math.max(2, w); h = Math.max(2, h); if (r.w === w && r.h === h) return; r.w = w; r.h = h; gl.bindTexture(gl.TEXTURE_2D, r.t);
  gl.texImage2D(gl.TEXTURE_2D, 0, hdr ? gl.RGBA16F : gl.RGBA8, w, h, 0, gl.RGBA, hdr ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, null);
  for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
  gl.bindFramebuffer(gl.FRAMEBUFFER, r.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, r.t, 0); gl.clear(gl.COLOR_BUFFER_BIT); };
// ---------- World state ----------
let W = innerWidth, H = innerHeight, T = 20, qual = small ? .85 : 1, dens = small ? .6 : 1, expo = 0, day = 1, uid = 0;
const C = [], foods = []; let wv = [0, -99, 0, 0], wa = 0;
// Colour variants within each species (hue rotation)
const HUE = { 0: [0, 1.6, -1.2], 1: [0, 1.5, -2.2, 3.1, .8, -1.2], 2: [0, 1.1], 3: [0, -.5], 4: [0, -.9], 5: [0, -.7, 1.9], 10: [0, 1.3, -1.0, 2.6], 12: [0, 1.0], 8: [0, .5], 13: [0, 1.0] };
const born = (k, at) => { const s = SP[k], a = uid * 2.4, z = (uid * .618) % 1, L = s.L * (k === 6 ? 1 : (.9 + .3 * z) * 1.18); uid++;
  const p = at || [0, 0, -5];
  const d = s.jelly || s.horse || s.octo ? [0, 1, 0] : s.whale ? [1, 0, .05] : nrm([-Math.sin(a), 0, Math.cos(a)]);
  const c = { k, s, L, p, d, om: [0, 0, 0], t: uid * 2.4, roll: 0, fl: 0, cd: 0, q: null, qt: 0, fc: nrm([Math.cos(a), 0, 1]), nd: [], buf: new Float32Array(K_SPINE * 3), v: 0, song: 6, sp: .8 + .4 * ((uid * .7549) % 1), hue: k === 6 ? 0 : HUE[k] ? HUE[k][C.filter(c => c.k === k).length % HUE[k].length] : 0, bt: -1, hit: [0, 0, 0], puff: 0, em: -1, gone: 0, ap: 1, by: null, far: false, off: true, out: false, stay: 0, rest: 0, k0: uid * 3, nn: 0 };
  for (let j = 0; j < K_SPINE; j++) c.nd.push(add(p, d, -j * L * s.ext / (K_SPINE - 1))); C.push(c); return c; };
const alive = c => !c.off && c.em < 0 && c.gone <= 0;
const fill = () => { SP.forEach((s, k) => { for (let i = 0; i < s.c[small ? 1 : 0]; i++) { const c = born(k); c.rest = Math.random(); } }); for (let i = 0; i < 12; i++) { swap = 0; stage(0); } for (const c of C) if (!c.off) { c.ap = 1; if (!c.s.whale) { c.p = place(c.s, c); c.nd.forEach((_, j) => { c.nd[j] = add(c.p, c.d, -j * c.L * c.s.ext / (K_SPINE - 1)); }); c.stay = rnd(120, 25); } } };
// Placement: out of several spots in its zone, pick the one farthest from the others
// Distance is measured as seen on screen, so animals do not cover each other either
const scr = q => { const k = 15 / (11 - q[2]); return [q[0] * k, (q[1] - 1.7) * k, q[2] * .22]; };
const place = (s, me) => { let b = null, bd = -1e9; for (let i = 0; i < 18; i++) { const p = [rnd(9.5, -9.5) * (small ? .5 : 1), rnd(s.y[1], s.y[0]), rnd(s.z[1], s.z[0])], a = scr(p); let d = 99; const f = q => len(sub(scr(q), a)); for (const o of C) if (o !== me && !o.s.whale && alive(o)) d = Math.min(d, f(o.p) - o.L * .4, o.q ? f(o.q) : 99); if (d > bd) { bd = d; b = p; } } return b; };
// ---------- Casting: only a few at a time, by depth layer, entering and leaving calmly ----------
const LAY = [[1, 2, 12], [3, 0, 7], [10, 13, 8], [4, 5, 11, 9]], QUOTA = small ? [2, 1, 1, 1] : [3, 1, 3, 2]; let swap = 0;
const layer = k => LAY.findIndex(l => l.includes(k));
const enter1 = (c, near) => { const s = c.s; c.off = c.out = false; c.gone = 0; c.em = c.bt = -1; c.by = null; c.fl = 0; c.ap = 0; c.om = [0, 0, 0]; c.v = 0; c.vv = null; c.stay = rnd(130, 75);
  if (s.whale) { const e = Math.random() < .5 ? -1 : 1; c.p = [near ? 5 * e : 15 * e, rnd(s.y[1], s.y[0]), rnd(s.z[1], s.z[0])]; c.d = [-e, 0, .02]; c.q = [-19 * e, c.p[1], c.p[2]]; c.qt = 400; }
  else { c.p = place(s, c); const up = s.jelly || s.horse || s.octo; if (near) c.p[2] = clamp(c.p[2], -5, 1); else if (!up) { c.p[0] = (c.p[0] < 0 ? -1 : 1) * (small ? 6 : 10.5); } c.d = up ? [0, 1, 0] : nrm([c.p[0] < 0 ? 1 : -1, 0, rnd(.3, -.3)]); c.q = null; }
  c.nd.forEach((_, j) => { c.nd[j] = add(c.p, c.d, -j * c.L * s.ext / (K_SPINE - 1)); }); };
const stage = dt => { if ((swap -= dt) > 0) return; for (let l = 0; l < 4; l++) { const on = C.filter(c => LAY[l].includes(c.k) && !c.off && !c.out);
    if (on.length < QUOTA[l]) { const same = k => on.filter(o => o.k === k).length, a = C.filter(c => LAY[l].includes(c.k) && c.off).sort((x, y) => same(x.k) - same(y.k) || x.rest - y.rest); if (a.length) { enter1(a[0]); swap = 5; return; } }
    const old = on.find(c => c.stay < 0 && c.bt < 0 && alive(c) && !(shot.c === c && shot.m === 'follow') && !(hunt && (hunt.c === c || hunt.o === c))); if (old && on.length >= QUOTA[l] && C.some(c => LAY[l].includes(c.k) && c.off)) { old.out = true; swap = 7; return; } }
  const w = C.find(c => c.s.whale); if (w.off && T > w.rest) { enter1(w); swap = 5; } };
const summon = k => { const c = C.find(c => c.k === k && c.off); if (!c) return null; const l = layer(k), on = l < 0 ? [] : C.filter(o => LAY[l].includes(o.k) && alive(o) && !o.out); if (on.length >= QUOTA[l]) on.sort((a, b) => a.stay - b.stay)[0].out = true; enter1(c, true); return c; };
const goal = c => place(c.s, c);
const flash = (c, f) => { if (c.cd > 0) return; c.fl = f; c.cd = 5; if (c.s.jelly) for (const o of C) if (o !== c && o.s.jelly && o.cd <= 0) { const d = len(sub(o.p, c.p)); if (d < 6) o.late = d * .28; } };

// ---------- Who eats whom ----------
const PREY = { 3: [1], 7: [10, 2], 4: [8], 12: ['s', 10], 11: ['s'], 9: ['s'] }, BOOST = { 3: 3, 7: 2, 4: 3.4, 12: 1.25, 11: 4, 9: 2.6 }, TURNS = [3, 12, 7, 11, 4, 9];
const TALE = { 3: 'Many sea turtles eat jellyfish.', '7-10': 'The shark goes for the closest fish.', '7-2': 'Large sharks sometimes attack manta rays.', 4: 'Some octopuses drill through a nautilus shell to eat it.', 12: 'The dolphin cuts through the school at full speed.', 11: 'The lionfish corners small fish with its fins spread wide.', 9: 'The eel rises from the seabed and surprises the school.' };
let hunt = null, hNext = 55, hTurn = 0;
const startHunt = k => { for (let n = 0; n < TURNS.length; n++) { const kk = k ?? TURNS[hTurn++ % TURNS.length], a = C.filter(c => c.k === kk && alive(c) && !c.out && c.ap > .9 && c.bt < 0); if (!a.length) continue; let best = null, bd = 99;
  for (const c of a) for (const t of PREY[kk]) { if (t === 's') { for (const s of SC) { const d = len(sub(s.p, c.p)); if (s.nl > s.n * .6 && d < bd) { bd = d; best = { c, s, o: null }; } } } else for (const o of C) if (o.k === t && alive(o) && !o.out && o.ap > .9 && o.bt < 0) { const d = len(sub(o.p, c.p)); if (d < bd) { bd = d; best = { c, o, s: null }; } } }
  if (best) { hunt = { ...best, t: 0, beat: 0, bites: 0, done: 0, d: bd }; return true; } if (k !== undefined) break; } return false; };
const target = h => h.o ? mid(h.o) : h.s.p;
const panOf = p => { const v = view(p); return clamp(v[0] / Math.max(1, v[2]) * 1.6, -1, 1); };
const hunting = dt => {
  if (!hunt) { if ((hNext -= dt) < 0 && S.in) { hNext = 12; if (startHunt() && S.tour && shot.t > 4) { shot.m = 'hunt'; shot.t = 0; } } return; }
  const h = hunt, c = h.c; h.t += dt; if (h.done) { if ((h.done -= dt) <= 0) end(); return; }
  if (!alive(c) || c.bt >= 0 || (h.o && (!alive(h.o) || h.o.bt >= 0))) { end(); return; }
  const m = add(c.p, c.d, c.s.octo ? -c.L * .4 : 0), p = target(h), d = len(sub(p, m)); h.d = d;
  if ((h.beat -= dt) < 0) { h.beat = clamp(d * .3, .9, 2); if (view(c.p)[2] < 16) Sea.chase(panOf(c.p)); }
  if (h.o && d < h.o.L * .30 + c.L * (c.s.octo ? .34 : .14)) { h.o.em = 0; h.o.by = c; c.fl = 1; Sea.gulp(panOf(m)); if (shot.c === h.o) shot.c = c; h.done = 2.6; }
  else if (h.s && d < h.s.R * (h.bites ? .9 : .65) + (c.s.whale ? 1 : 0)) { if (!h.bites) Sea.gulp(panOf(m)); h.bites = 1; h.s.nl = Math.max(h.s.n * .25, h.s.nl - dt * h.s.n * (c.s.whale ? .5 : .28)); c.fl = Math.max(c.fl, .7); if ((h.eat = (h.eat || 0) + dt) > 1.6) h.done = 2; }
  if (h.t > 28) end();
};
const end = () => { if (shot.m === 'hunt') { shot.m = 'follow'; shot.c = hunt.c; shot.t = 7; } hunt = null; hNext = rnd(110, 70); };
// After being eaten, it is born again elsewhere from a cloud of points
const reborn = c => { const s = c.s; c.gone = 0; c.em = -1; c.by = null; c.p = place(s, c); c.q = null; c.om = [0, 0, 0]; c.v = 0; if (s.jelly || s.octo || s.horse) c.d = [0, 1, 0]; else c.d = nrm([rnd(1, -1), 0, rnd(1, -1) + .01]); c.nd.forEach((_, j) => { c.nd[j] = add(c.p, c.d, -j * c.L * s.ext / (K_SPINE - 1)); }); c.bt = 1.9; c.hit = mid(c); c.ap = 0; c.cd = 6; Sea.back(panOf(c.p), clamp(1.2 - view(c.p)[2] / 20, 0, 1)); };

const swim = (c, dt) => {
  if (c.off) return; c.stay -= dt;
  if (c.gone > 0) { if ((c.gone -= dt) <= 0) reborn(c); return; }
  if (c.em >= 0 && (c.em += dt) > 1.25) { c.gone = rnd(14, 8); return; } c.ap = clamp(c.ap + dt * (c.out ? -.18 : .24), 0, 1); if (c.out && c.ap <= 0) { c.off = true; c.out = false; c.rest = c.s.whale ? T + rnd(70, 40) : T; if (shot.c === c) { shot.m = 'wide'; shot.c = null; } return; }
  if (c.s.whale && len(sub(c.q, c.p)) < 3) { c.out = true; c.rest = T; }
  const pred = hunt && hunt.c === c && !hunt.done, prey = hunt && hunt.o === c && !hunt.done;
  const s = c.s, L = c.L; c.t += dt * s.w * (.55 + .45 * c.sp); if (c.bt >= 0 && (c.bt += dt) > 7) c.bt = -1; sing(c);
  if (!s.whale && (!c.q || len(sub(c.q, c.p)) < 1.4 || (c.qt -= dt) < 0)) { c.q = goal(c); c.qt = rnd(40, 22); }
  let q = c.q, eat = null; if (!s.whale || pred) { let best = s.whale || c.k === 7 ? 0 : 7; for (const f of foods) { const d = len(sub(f.p, c.p)); if (d < best) { best = d; q = f.p; eat = f; } } if (pred) { q = target(hunt); eat = null; } if (eat && best < L * .4) { eat.a -= dt * 1.4; c.fl = Math.max(c.fl, .5); } }
  let w = nrm(sub(q, c.p));
  for (const o of C) if (o !== c && !o.s.whale && alive(o) && !(pred && hunt.o === o)) { const e = sub(c.p, o.p); e[2] *= .45; const d = len(e), R = 1.6 + (L + o.L) * .95; if (d < R && d > .01) w = add(w, e, (pred ? .5 : 2) * (1 - d / R) / d); if (d < R * .35 && o.v > .3) flash(c, .4); }
  if (wa > .05) { const e = sub(c.p, wv), d = len(e); if (Math.abs(d - wv[3]) < .4) flash(c, 1); }
  if (c.k === 13) { let f = 0; for (const o of C) if (o.k === 7 || o.k === 12) f = Math.max(f, sm((2.8 - len(sub(o.p, c.p))) / 1.4)); if (c.bt >= 0 || (wa > .06 && len(sub(c.p, wv)) < 2.5)) f = 1; c.puff += (f - c.puff) * (1 - Math.exp(-dt * (f > c.puff ? 5 : .6))); }
  if (prey) { const e = sub(c.p, hunt.c.p), d = len(e); if (d < 4.5) w = add([w[0] * .3, w[1] * .3, w[2] * .3], e, 1.4 / d); }
  if (c.p[1] < -3.2) w[1] += .8; if (c.p[1] > 7.9) w[1] -= .9; if (c.p[2] > 4.2) w[2] -= 1.2; if (Math.abs(c.p[0]) > 12 && !s.whale) w[0] -= Math.sign(c.p[0]) * 1.2;
  let sp = s.v * L * c.sp * (eat ? 1.35 : 1) * (pred ? BOOST[c.k] : prey && hunt.d < 5 ? 1.55 : 1) * (c.k === 12 ? 1 + .35 * Math.sin(T * .5 + c.k0) : 1);
  if (s.jelly) w = nrm([w[0] * .42, 1, w[2] * .42]); else if (s.horse || s.octo) w = [0, 1, 0]; else { w = nrm(w); w[1] = clamp(w[1], -.5, .5); w = nrm(w); }
  // Smooth turning: limited and filtered angular velocity
  const lim = s.jelly ? .5 : s.whale ? .10 : clamp(sp / (L * .42), .22, .75) * (pred || prey ? 2 : 1), ax = cross(c.d, w), al = len(ax), an = Math.atan2(al, dot(c.d, w)), g = Math.min(an * .9, lim) / (al || 1);
  for (let i = 0; i < 3; i++) c.om[i] += (ax[i] * g - c.om[i]) * (1 - Math.exp(-dt * 1.7)); c.d = nrm(add(c.d, cross(c.om, c.d), dt));
  if (s.jelly) { const up = clamp((c.q[1] - c.p[1]) * .35 + .55, .12, 1.15), th = Math.max(0, Math.cos(2.4 * c.t)); c.v += (sp * 2.6 * th * up - c.v) * (1 - Math.exp(-dt * 3.2)); c.p = add(c.p, c.d, c.v * dt); c.p[1] -= dt * .19 * L * .5;
    const e = nrm(sub(q, c.p)); c.p[0] += e[0] * dt * .10; c.p[2] += e[2] * dt * .10;
    }
  else if (s.octo) { const e = nrm(sub(q, c.p)), pu = 1 + .8 * Math.sin(2 * c.t); c.vv = c.vv || [0, 0, 0]; for (let i = 0; i < 3; i++) { c.vv[i] += (e[i] * sp * pu - c.vv[i]) * (1 - Math.exp(-dt * 1.3)); c.p[i] += c.vv[i] * dt; } c.fc = nrm(add(c.fc, nrm([c.vv[0], 0, c.vv[2] + .02]), dt * .8)); const g = nrm([c.vv[0] * .9, 1, c.vv[2] * .9]); c.d = nrm(add(c.d, sub(g, c.d), 1 - Math.exp(-dt * 1.4))); }
  else if (s.horse) { const e = nrm(sub(q, c.p)); c.vv = c.vv || [0, 0, 0]; for (let i = 0; i < 3; i++) { c.vv[i] += (e[i] * sp * 1.6 - c.vv[i]) * (1 - Math.exp(-dt * .8)); c.p[i] += c.vv[i] * dt; } c.p[1] += Math.sin(c.t * 1.3) * .06 * dt; c.fc = nrm(add(c.fc, nrm([c.vv[0], 0, c.vv[2]]), dt * .9)); c.d = nrm([c.vv[0] * .3, 1, c.vv[2] * .3]); }
  else { const m = s.pulse ? sp * (1 + .75 * Math.sin(2 * c.t)) : sp; c.v += (m - c.v) * (1 - Math.exp(-dt * 2)); c.p = add(c.p, c.d, c.v * dt); }
  c.roll += (clamp(-c.om[1] * (s.whale ? 1.5 : .9), -.7, .7) * (s.jelly || s.horse || s.octo || s.pulse ? 0 : 1) - c.roll) * (1 - Math.exp(-dt * 1.5));
  c.fl *= Math.exp(-dt * 1.5); c.cd -= dt; if (c.late > 0 && (c.late -= dt) <= 0) flash(c, 1);
  if (s.whale && (c.song -= dt) < 0) { c.song = rnd(38, 20); const x = view(add(c.p, c.d, -L * .4)); Sea.whale(clamp(1.3 - x[2] / 22, .35, 1)); }
  if (!(len(c.p) < 60) || !(len(c.d) < 2)) { C[C.indexOf(c)] = null; const k = c.k; C.splice(C.indexOf(null), 1); born(k); return; }
  // Spine: each node follows the previous one; stiffness decides how much it bends
  const n = c.nd, gap = L * s.ext / (K_SPINE - 1); n[0] = c.p.slice(); let pd = c.d.map(x => -x);
  for (let j = 1; j < K_SPINE; j++) { const x = j / (K_SPINE - 1), k = mix(60, s.kt, sm((x - s.r0 + .08) / .3)); if (s.jelly) n[j][1] -= dt * .16;
    let e = nrm(sub(n[j], n[j - 1])), b = 1 - Math.exp(-dt * k); e = nrm([mix(e[0], pd[0], b), mix(e[1], pd[1], b), mix(e[2], pd[2], b)]); n[j] = add(n[j - 1], e, gap); pd = e; }
};
const mid = c => c.nd[Math.min(K_SPINE - 1, Math.round((c.s.jelly ? .32 : .42) / c.s.ext * (K_SPINE - 1)))];

// ---------- Camera: damped spring towards the chosen shot ----------
const cam = { p: [0, 2.2, 11], pv: [0, 0, 0], g: [0, 1.7, -4], gv: [0, 0, 0], yaw: 0, pit: 0, zo: 1, foc: 9, F: [0, 0, -1], R: [1, 0, 0], U: [0, 1, 0] };
const shot = { m: 'wide', c: null, t: 0, i: 0, az: 0 };
const TOUR = ['wide', 'pet', 'pet', 'deep', 'pet', 'wide', 'pet', 'school', 'top', 'pet'];
const spring = (x, v, to, k, dt) => { const c = 2 * Math.sqrt(k); for (let i = 0; i < 3; i++) { v[i] += (k * (to[i] - x[i]) - c * v[i]) * dt; x[i] += v[i] * dt; } };
const camera = dt => {
  const asp = W / H, fit = asp < 1 ? Math.min(1.75, 1 / asp ** .72) : 1; let g, D, az = .4 * Math.sin(T * .028), el = .07 + .04 * Math.sin(T * .035), k = .22;
  if (shot.m === 'hunt' && hunt) { const a = mid(hunt.c), b = target(hunt), f = hunt.done ? 0 : .5; g = [mix(a[0], b[0], f), mix(a[1], b[1], f), mix(a[2], b[2], f)]; D = Math.max(hunt.c.L * (hunt.c.s.whale ? 1.1 : 2), len(sub(a, b)) * 1.25 + 1.6) * fit + .6; k = .5; el = .10; }
  else if (shot.m === 'follow' && C.includes(shot.c)) { const c = shot.c; g = c.s.whale ? add(mid(c), c.d, .5) : mid(c); D = c.L * (c.s.whale ? 1.05 : 1.75) * fit + .7; k = .42; el = c.s.whale ? .04 : .14;
    // Looks for the profile: three-quarter view relative to the heading, on the side already facing the camera
    const hd = c.s.horse || c.s.octo ? c.fc : c.d; let a = 0; if (!c.s.jelly) { const t = Math.atan2(hd[0], hd[2]), o = c.s.octo ? .5 : 1.25, x = t + o, y = t - o; a = Math.cos(x) > Math.cos(y) ? x : y; a = clamp(Math.atan2(Math.sin(a), Math.cos(a)), -1.25, 1.25); } shot.az += (a - shot.az) * (dt > 0 ? 1 - Math.exp(-dt * .45) : 1); az = shot.az + az * .4; }
  else if (shot.m === 'school') { g = SC[0].p; D = 6.5 * fit; k = .3; }
  else { const top = shot.m === 'top', deep = shot.m === 'deep'; g = [1.6 * Math.sin(T * .03), top ? 4.9 : deep ? -2 : 1.7, -4]; D = (top || deep ? 10.5 : 14.5) * Math.min(fit, 1.3); if (deep) el = .10; if (top) el = -.10; }
  D *= cam.zo; az += cam.yaw; el = clamp(el + cam.pit, -.5, 1.2);
  let to = add(g, [Math.sin(az) * Math.cos(el) * D, Math.sin(el) * D, Math.cos(az) * Math.cos(el) * D]); to[1] = clamp(to[1], -3.3, 8);
  if (dt > 0) { const n = Math.ceil(dt / .02); for (let i = 0; i < n; i++) { spring(cam.p, cam.pv, to, k, dt / n); spring(cam.g, cam.gv, g, k * 1.8, dt / n); } } else { cam.p = to; cam.g = g.slice(); }
  cam.F = nrm(sub(cam.g, cam.p)); cam.R = nrm(cross(cam.F, [0, 1, 0])); cam.U = cross(cam.R, cam.F); cam.foc += (len(sub(cam.g, cam.p)) - cam.foc) * (dt > 0 ? 1 - Math.exp(-dt * 2) : 1); veil(dt || 9); clr += ((shot.m === 'follow' || shot.m === 'hunt' ? 1 : 0) - clr) * (1 - Math.exp(-(dt || 9) * 1.2));
};
const FL = 2.25, view = p => { const r = sub(p, cam.p); return [dot(r, cam.R), dot(r, cam.U), dot(r, cam.F)]; };
// Dims anyone crossing between the camera and the creature being followed
const veil = dt => { for (const c of C) { let k = 1; if (shot.m === 'follow' && c !== shot.c) { const v = view(mid(c)), o = Math.hypot(v[0], v[1]) / Math.max(.6, v[2]), near = sm((cam.foc * .95 - v[2]) / (cam.foc * .3)); k = 1 - .88 * near * (1 - sm((o - .18 - .25 * c.L / Math.max(1, v[2])) / .3)); } c.vis = (c.vis ?? 1) + (k - (c.vis ?? 1)) * (1 - Math.exp(-dt * 2.5)); } };
const toPx = p => { const v = view(p); return v[2] < .3 ? null : [(v[0] * FL / v[2] * H / W * .5 + .5) * W, (.5 - v[1] * FL / v[2] * .5) * H, v[2]]; };
// Each animal plays a note when its own sine crosses zero, and glows as it sings
const RATE = { 0: 3, 1: 2.4, 2: 2, 3: 2, 4: 2, 5: 1.3, 7: 3, 8: 2, 9: 4, 10: 3, 11: 1.4, 12: 4, 13: .8 };
const lead = {};
const sing = c => { const w = RATE[c.k]; if (!w || !S.in) return; const n = Math.floor(c.t * w / (2 * Math.PI)); if (n === c.nn) return; const first = !c.nn; c.nn = n; if (first || n % Sea.V[c.k].m || lead[c.k] !== c) return; const v = view(c.p); if (v[2] < 0) return; if (Sea.note(c.k, c.k0 + n, v[0] / v[2] * 1.6, clamp(1.2 - v[2] / 19, 0, 1) * (shot.c === c && shot.m === 'follow' ? 1.25 : .8))) c.fl = Math.max(c.fl, .30); };

// ---------- School of fish ----------
const SC = [{ R: 1.7, n: small ? 80 : 130, sd: 1.3, tone: [1, .58, .04], p: [5, 1.4, -7], v: [-.4, 0, 0], d: [-1, 0, 0], q: null, qt: 0 }];
for (const s of SC) s.nl = s.n + 14;
const schools = dt => { for (const s of SC) { s.nl = Math.min(s.n + 14, s.nl + dt * s.n / 40); if (!s.q || len(sub(s.q, s.p)) < 2 || (s.qt -= dt) < 0) { s.q = place({ y: [-.5, 4], z: [-9, -2] }); s.q[0] = (s.p[0] > 0 ? -1 : 1) * rnd(8, 4) * (small ? .55 : 1); s.qt = 45; }
  let to = s.q; if (foods.length && len(sub(foods[foods.length - 1].p, s.p)) < 6) to = foods[foods.length - 1].p; const w = nrm(sub(to, s.p)); w[1] *= .4; s.d = nrm(add(s.d, sub(w, s.d), 1 - Math.exp(-dt * .28))); if (len(s.d) < .5) s.d = [1, 0, 0]; const run = hunt && hunt.s === s && hunt.d < 4 ? .9 : .42; s.sp = (s.sp || .42) + (run - (s.sp || .42)) * (1 - Math.exp(-dt)); s.v = s.d.map(x => x * s.sp); s.p = add(s.p, s.v, dt); } };

const step = dt => {
  T += dt; Sea.tick(); day = .62 + .38 * Math.cos(T * .035); for (const k in lead) delete lead[k]; const ld = {}; for (const c of C) if (alive(c)) { const z = view(c.p)[2], d = z < 0 ? 99 : c === shot.c ? 0 : z; if (!(d >= ld[c.k])) { ld[c.k] = d; lead[c.k] = c; } } stage(dt); hunting(dt); for (const c of C.slice()) swim(c, dt); schools(dt);
  for (const f of foods) { f.p[1] -= dt * .22; f.a -= dt * .055; if (f.p[1] < -3.6) f.a -= dt * .4; } for (let i = foods.length; i--;) if (foods[i].a <= 0) foods.splice(i, 1);
  wv[3] += dt * 3.4; wa *= Math.exp(-dt * 1.3);
  shot.t += dt; if (S.tour && S.in && shot.t > 24) tourNext();
};
const tourNext = () => { for (let n = 0; n < TOUR.length; n++) { shot.i = (shot.i + 1) % TOUR.length; const m = TOUR[shot.i]; if (m === 'pet') { const a = C.filter(c => alive(c) && !c.out && c.ap > .8 && c !== shot.c).sort((x, y) => (x.seen || 0) - (y.seen || 0)); if (a.length) { a[0].seen = T; a[0].stay = Math.max(a[0].stay, 30); follow(a[0]); return; } continue; } if (typeof m === 'string') { shot.m = m; shot.t = 0; return; } const c = pick(m); if (c) { follow(c); return; } } };
const pick = k => { const a = C.filter(c => c.k === k && alive(c) && !c.out); if (!a.length) return null; const i = a.indexOf(shot.c); return i >= 0 ? a[(i + 1) % a.length] : a.sort((x, y) => len(sub(x.p, cam.p)) - len(sub(y.p, cam.p)))[0]; };
const follow = c => { shot.m = 'follow'; shot.c = c; shot.t = 0; cam.zo = 1; cam.yaw *= .3; cam.pit = 0; };

// ---------- Drawing ----------
let clr = 0;
const u3 = (l, v) => gl.uniform3f(l, v[0], v[1], v[2]);
const common = (P, hp) => { gl.useProgram(P.p); const u = P.u; u3(u.cam, cam.p); u3(u.cR, cam.R); u3(u.cU, cam.U); u3(u.cF, cam.F); gl.uniform2f(u.pj, FL * H / W, FL); gl.uniform1f(u.hpx, hp / 2); gl.uniform1f(u.focus, cam.foc); gl.uniform1f(u.T, T); gl.uniform1f(u.day, day); gl.uniform4fv(u.wv, wv); gl.uniform1f(u.wa, wa); gl.uniform1f(u.clr, clr); return u; };
const quad = (P, to, tx, fn) => { gl.useProgram(P.p); gl.bindFramebuffer(gl.FRAMEBUFFER, to ? to.f : null); gl.viewport(0, 0, to ? to.w : cv.width, to ? to.h : cv.height); tx.forEach((r, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, r.t); gl.uniform1i(P.u['abe'[i]], i); }); gl.activeTexture(gl.TEXTURE0); fn && fn(P.u); gl.drawArrays(gl.TRIANGLES, 0, 3); };
const FN = [[0, 40, 900], [1, 13, 2800], [2, 10, 2000], [3, 12, 4200], [4, 9, 3000], [5, 13, 700]];
const draw = dt => {
  const r = Math.min(devicePixelRatio || 1, 2) * qual, w = Math.max(16, Math.round(W * r)), h = Math.max(16, Math.round(H * r)); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  size(RT[0], w, h); for (const k of [1, 2, 3]) size(RT[k], w >> 2, h >> 2); for (const k of [4, 5, 6]) size(RT[k], w >> 4, h >> 4);
  gl.bindFramebuffer(gl.FRAMEBUFFER, RT[0].f); gl.viewport(0, 0, w, h); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
  // Seabed, surface, reef
  let u = common(PF, h); const nx = Math.round(320 * Math.sqrt(dens)); gl.uniform1f(u.nx, nx); gl.uniform1i(u.top, 0); gl.drawArrays(gl.POINTS, 0, nx * Math.round(nx * .72)); gl.uniform1f(u.nx, 170); gl.uniform1i(u.top, 1); gl.drawArrays(gl.POINTS, 0, 170 * 122);
  u = common(PL, h); for (const [ty, n, N] of FN) { const m = Math.round(N * dens); gl.uniform1i(u.type, ty); gl.uniform1f(u.N, m); gl.drawArraysInstanced(gl.POINTS, 0, m, n); }
  // Particles
  u = common(PD, h); const hd = new Float32Array(56); let hn = 0; for (const c of C) if (hn < 14 && alive(c)) { hd.set(mid(c), hn * 4); hd[hn * 4 + 3] = c.L; hn++; } gl.uniform4fv(u.hd, hd); gl.uniform1i(u.hn, hn);
  const fd = new Float32Array(24); foods.slice(-6).forEach((f, i) => { fd.set(f.p, i * 4); fd[i * 4 + 3] = clamp(f.a, 0, 1); }); gl.uniform4fv(u.fd, fd);
  gl.uniform1i(u.mode, 0); gl.drawArrays(gl.POINTS, 0, Math.round(5200 * dens)); gl.uniform1i(u.mode, 1); gl.drawArrays(gl.POINTS, 0, 900); if (foods.length) { gl.uniform1i(u.mode, 2); gl.drawArrays(gl.POINTS, 0, 540); }
  // School
  u = common(PS, h); const pr = new Float32Array(24); (hunt ? [hunt.c] : []).concat(C.filter(c => [7, 12, 3, 2].includes(c.k) && alive(c) && !(hunt && hunt.c === c)).sort((a, b) => [7, 12, 3, 2].indexOf(a.k) - [7, 12, 3, 2].indexOf(b.k))).slice(0, 5).forEach((c, i) => { pr.set(mid(c), i * 4); pr[i * 4 + 3] = c.k === 6 ? 2 : c.k === 7 ? 1.5 : 1; }); if (wa > .02) { pr.set(wv.slice(0, 3), 20); pr[23] = 1.7 * Math.min(1, wa * 2); } gl.uniform4fv(u.pred, pr);
  for (const s of SC) { u3(u.cs, s.p); u3(u.cv, s.d); u3(u.tone, s.tone); gl.uniform1f(u.R, s.R); gl.uniform1f(u.seed, s.sd); gl.uniform1f(u.nl, s.nl); gl.drawArrays(gl.POINTS, 0, s.n * 48); }
  // Creatures
  u = common(PC, h); const cnt = c => Math.round(c.s.N * dens);
  for (const c of C) { const s = c.s; if (c.off || c.gone > 0) continue; const vm = view(mid(c)), z = vm[2], pad = c.L * .75 + (c.bt >= 0 ? 3 : 0); if (z < -pad || Math.abs(vm[0]) > Math.max(0, z) * W / H / FL + pad * 1.3 || Math.abs(vm[1]) > Math.max(0, z) / FL + pad * 1.3) continue;
    if (!s.whale) { if (z > 11.5) c.far = true; else if (z < 9.5) c.far = false; } const lod = c.far && c.bt < 0 ? .5 : 1, n = Math.round(cnt(c) * lod); c.nd.forEach((q, j) => c.buf.set(q, j * 3)); gl.uniform3fv(u.sp, c.buf); u3(u.ref, s.jelly ? [.1, 0, 1] : s.horse || s.octo ? c.fc : [0, 1, 0]); gl.uniform1f(u.L, c.L); gl.uniform1f(u.ext, s.ext); gl.uniform1f(u.t, c.t); gl.uniform1f(u.N, n); gl.uniform1f(u.roll, c.roll); gl.uniform1f(u.fl, c.fl); gl.uniform1i(u.kind, c.k); gl.uniform1f(u.bt, c.bt); u3(u.hit, c.hit); gl.uniform1f(u.hue, c.hue); gl.uniform1f(u.puff, c.puff); gl.uniform1f(u.em, c.em); gl.uniform1f(u.ap, c.ap); if (c.by) u3(u.mouth, add(c.by.p, c.by.d, c.by.s.octo ? -c.by.L * .42 : -c.by.L * .02));
    gl.uniform1f(u.al, (s.whale ? 1.6 : .70) * (lod < 1 ? 1.5 : 1) * (c.vis ?? 1) / Math.sqrt(dens)); gl.drawArrays(gl.POINTS, 0, n); }
  // Glow at two scales. Fully recomputed every frame: nothing carries over
  gl.disable(gl.BLEND); const pass = (a, b, x, y, m) => quad(PB, b, [a], u => { gl.uniform2f(u.d, x / a.w, y / a.h); gl.uniform1f(u.mode, m); });
  pass(RT[0], RT[1], 1, 1, 0); pass(RT[1], RT[4], 1, 1, 0); pass(RT[1], RT[2], 1.4, 0, 1); pass(RT[2], RT[3], 0, 1.4, 1); pass(RT[4], RT[5], 1.4, 0, 1); pass(RT[5], RT[6], 0, 1.4, 1);
  quad(PX, null, [RT[0], RT[3], RT[6]], u => { gl.uniform2f(u.pj, FL * H / W, FL); u3(u.cam, cam.p); u3(u.cR, cam.R); u3(u.cU, cam.U); u3(u.cF, cam.F); gl.uniform1f(u.T, T); gl.uniform1f(u.day, day); gl.uniform1f(u.expo, expo); });
};

// ---------- Label with the equation ----------
let shown = '';
const label = () => {
  let key = '', n = '', e = [], d = ''; if (shot.m === 'follow' && C.includes(shot.c)) { const c = shot.c; key = 'c' + c.k; n = c.s.n; e = c.s.e; d = c.s.d; }
  else if (shot.m === 'hunt' && hunt) { const h = hunt; key = 'h' + h.c.k + (h.o ? h.o.k : 's'); n = `${h.c.s.n} hunts ${h.o ? h.o.s.n.toLowerCase() : 'fish'}`; e = ['d<i>x</i>/d<i>t</i> = <i>v</i> (<i>p</i> − <i>x</i>) / |<i>p</i> − <i>x</i>|']; d = `${TALE[h.c.k] || TALE[h.c.k + '-' + h.o.k]} This is a pursuit curve: always moving towards where the prey is.`; }
  else if (shot.m === 'school') { key = 's'; n = 'School of fish'; e = ['<i>x</i> = 1.55<i>R l</i>, &ensp;<i>y</i> = 0.4<i>R</i> (1 − 0.65<i>l</i>²) √<i>n</i> sin α', '<i>p</i> ← <i>p</i> + 1.1<i>w</i> e<sup>−(<i>d</i>/<i>w</i>)²</sup>']; d = 'Each fish keeps its place and they all face the way the school is going. The second line is fear: they move away from whoever comes close.'; }
  if (!S.eq) key = '';
  if (key !== shown) { const box = $('label'); { box.classList.add('off'); clearTimeout(label.t); if (key) label.t = setTimeout(() => { box.querySelector('h2').textContent = n; box.querySelector('.eq').innerHTML = e.map(x => `<div>${x}</div>`).join(''); box.querySelector('p').textContent = d; box.classList.remove('off'); }, 700); } shown = key; }
  const sel = shot.m === 'follow' && shot.c ? shot.c.k : shot.m === 'school' ? 's' : shot.m === 'wide' ? 'w' : ''; for (const b of $('chips').children) b.setAttribute('aria-pressed', b.dataset.k === String(sel));
};
setInterval(() => S.in && label(), 200);

// ---------- Controls ----------
const hot = window.claude?.hot, keep = () => { hot?.snapshot?.(() => ({ ...S, tour: S.tour })); };
const say = m => { $('msg').textContent = m; $('msg').classList.add('on'); clearTimeout(say.t); say.t = setTimeout(() => $('msg').classList.remove('on'), 4200); };
const press = (id, v) => $(id).setAttribute('aria-pressed', v);
const redraw = () => { if (!S.play && ready) { for (let i = 0; i < 3; i++) draw(1); } };
const ui = () => { $('play').textContent = S.play ? 'Pause' : 'Resume'; press('eqs', S.eq); press('tour', S.tour); press('snd', Sea.on); };
$('chips').innerHTML = `<button data-k="w">Wide view</button>` + [1, 12, 2, 3, 4, 7, 6, 5, 10, 11, 13, 8, 9, 0].map(i => `<button data-k="${i}">${SP[i].n}</button>`).join('') + `<button data-k="s">School of fish</button>`;
const free = () => { S.tour = false; press('tour', false); }, run = () => { if (!S.play) { S.play = true; ui(); } };
$('chips').onclick = e => { const k = e.target.dataset.k; if (k === undefined) return; free(); run(); if (k === 'w' || k === 's') { shot.m = k === 'w' ? 'wide' : 'school'; shot.c = null; cam.zo = 1; cam.yaw = cam.pit = 0; } else { const c = pick(+k) || summon(+k); if (c) follow(c); else say('It has just been eaten. It will be back in a few seconds.'); } label(); };
$('tour').onclick = () => { S.tour = !S.tour; cam.yaw = cam.pit = 0; cam.zo = 1; if (S.tour) { run(); shot.t = 99; } ui(); keep(); };
const sound = async v => { if (!await Sea.set(v) && v) say('Your browser blocked the sound. Press “Sound” to try again.'); ui(); };
$('snd').onclick = () => sound(!Sea.on);
$('play').onclick = () => { S.play = !S.play; ui(); keep(); }; $('eqs').onclick = () => { S.eq = !S.eq; ui(); keep(); };
const root = document.documentElement; if (!root.requestFullscreen) $('full').hidden = true;
$('full').onclick = () => { const p = document.fullscreenElement ? document.exitFullscreen() : root.requestFullscreen(); p?.catch?.(() => { $('full').hidden = true; }); };
document.addEventListener('fullscreenchange', () => { $('full').textContent = document.fullscreenElement ? 'Exit full screen' : 'Full screen'; });
const enter = s => { S.in = true; S.play = true; $('intro').classList.add('go'); setTimeout(() => { $('intro').hidden = true; }, 1700); $('ui').classList.add('on'); shot.t = 6; ui(); wake(); if (s) sound(true); setTimeout(() => say('Tap an animal or the water. Drag to look around.'), 3500); document.activeElement?.blur(); keep(); };
$('in1').onclick = () => enter(true); $('in0').onclick = () => enter(false);
let idle; const wake = () => { $('ui').classList.remove('idle'); clearTimeout(idle); idle = setTimeout(() => { if (S.play) { $('ui').classList.add('idle'); if ($('ui').contains(document.activeElement)) document.activeElement.blur(); } }, 6000); };
for (const k of ['pointermove', 'pointerdown', 'keydown']) addEventListener(k, wake);
// Dragging looks around; a tap drops food or bursts an animal
const pts = new Map(); let moved = 0, pinch = 0;
const zoom = k => { cam.zo = clamp(cam.zo * k, .45, 2); };
cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 1) moved = 0; pinch = 0; };
cv.onpointermove = e => { const p = pts.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; pts.set(e.pointerId, [e.clientX, e.clientY]); moved += Math.abs(dx) + Math.abs(dy); if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) zoom(pinch / d); pinch = d; moved = 99; return; } if (moved > 6) { cam.yaw = clamp(cam.yaw - dx * .005, -3, 3); cam.pit = clamp(cam.pit + dy * .004, -.6, 1.1); } };
cv.onpointercancel = e => pts.delete(e.pointerId);
cv.onpointerup = e => { pts.delete(e.pointerId); pinch = 0; if (moved > 6 || !S.in) return; run(); tap(e.clientX, e.clientY); };
// Tap: if there is an animal under the finger, it bursts into points and forms again. If there is only water, food falls
const under = (x, y) => { let b = null, bd = 1; for (const c of C) { if (c.vis < .4 || c.ap < .4 || !alive(c)) continue; const e = Math.min(K_SPINE - 1, Math.round((K_SPINE - 1) / c.s.ext)); let pr = null; for (let j = 0; j <= e; j++) { const v = view(c.nd[j]), q = toPx(c.nd[j]); if (!q) { pr = null; continue; } const R = Math.max(small ? 24 : 15, c.L * c.s.rw * FL / q[2] * H / 2);
    let px = q[0], py = q[1]; if (pr) { const dx = pr[0] - px, dy = pr[1] - py, k = clamp(((x - px) * dx + (y - py) * dy) / (dx * dx + dy * dy + 1e-6), 0, 1); px += dx * k; py += dy * k; } pr = q; const d = Math.hypot(px - x, py - y) / R * (1 + v[2] * .012); if (d < bd) { bd = d; b = { c, z: v[2] }; } } } return b; };
const ray = (x, y, D) => add(add(add(cam.p, cam.F, D), cam.R, (x / W * 2 - 1) * W / H / FL * D), cam.U, (1 - y / H * 2) / FL * D);
const burst = (c, p) => { if (c.bt >= 0 && c.bt < 4.6) return; c.bt = 0; c.hit = p; wv = [...p, 0]; wa = .22; const v = view(p); Sea.burst(clamp(v[0] / v[2] * 1.6, -1, 1)); };
const tap = (x, y) => { const b = under(x, y); if (b) { burst(b.c, ray(x, y, b.z)); return; }
  const p = ray(x, y, clamp(cam.foc * .92, 2, 9)); p[1] = Math.max(-3.5, p[1]); wv = [...p, 0]; wa = .34; foods.push({ p: p.slice(), a: 1 }); if (foods.length > 6) foods.shift(); Sea.drop(); };
cv.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(e.deltaY * .0012)); }, { passive: false });
cv.onkeydown = e => { const k = { ArrowLeft: [-.12, 0], ArrowRight: [.12, 0], ArrowUp: [0, .1], ArrowDown: [0, -.1] }[e.key]; if (k) { e.preventDefault(); cam.yaw = clamp(cam.yaw + k[0], -3, 3); cam.pit = clamp(cam.pit + k[1], -.6, 1.1); } else if (e.key === '+' || e.key === '-') zoom(e.key === '+' ? .88 : 1.14); else if (e.key === ' ') { e.preventDefault(); S.play = !S.play; ui(); } else if (e.key === 'Enter' && S.in) tap(W / 2, H / 2); };
addEventListener('resize', () => { W = innerWidth; H = innerHeight; if (!S.play && ready) { camera(0); redraw(); } });

// ---------- Loop ----------
let last = 0, slow = 0, nf = 0, ready = false;
const loop = t => { const raw = t - last, dt = clamp(raw / 1000, 0, .05); last = t;
  if (S.play && !document.hidden) { expo += (1.12 - expo) * (1 - Math.exp(-dt * .55)); const d = dt; step(d); camera(dt); draw(dt || .016);
    if (raw < 300) { slow += raw; if (++nf === 80) { const a = slow / 80; if (a > 26) { if (qual > .5) qual *= .82; else if (dens > .4) dens *= .8; } slow = nf = 0; } } }
  if (!window.hold) requestAnimationFrame(loop); };
const boot = () => { PC = prog(CREATURE, DOT); PS = prog(SCHOOL, DOT); PF = prog(FLOOR, DOT); PL = prog(FLORA, DOT); PD = prog(DUST, DOT); PB = prog(QUAD, BLUR); PX = prog(QUAD, COMP); ready = true; fill(); for (let i = 0; i < 120; i++) step(1 / 30); camera(0); ui(); if (still) { expo = 1.12; redraw(); } requestAnimationFrame(loop); };
const start = d => { if (d && 'in' in d) { const on = d.in; Object.assign(S, d, { in: false }); setTimeout(boot, 30); if (on) setTimeout(() => enter(false), 60); } else setTimeout(boot, 30); };
hot?.ready ? hot.ready(start) : start();
}
}
