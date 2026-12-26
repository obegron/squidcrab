// Everything you hear is synthesised: no files to load.
import { Music } from './music.js';
// The sound of the place itself. bed: how high the constant rush reaches and how loud it is. hum: a steady low note. every: seconds between the small sounds in `one`.
const AMB = {
  kelp: { bed: [230, .12], every: [4, 9], one: s => s.swell(150, 420, 4.5, .12) },
  shore: { bed: [330, .12], every: [5, 10], one: s => s.swell(240, 700, 3.6, .1) },
  trawler: { bed: [300, .13], hum: [55, .05], every: [1.6, 4], one: s => Math.random() < .6 ? s.creak(60 + Math.random() * 30, .07) : s.swell(180, 480, 3, .08) },
  fjord: { bed: [620, .15], every: [3, 8], one: s => s.swell(200, 620, 3.2, .08) },
  mangrove: { bed: [200, .08], every: [.5, 3], one: s => Math.random() < .8 ? s.pop(700 + Math.random() * 900, .05) : s.creak(82 + Math.random() * 30, .05) },
  river: { bed: [560, .13], every: [.6, 2.6], one: s => { for (let i = 0; i < 3; i++) s.pop(260 + Math.random() * 280, .05, i * .07); } },
  mekong: { bed: [380, .1], every: [.7, 3.2], one: s => s.drip() },
  reef: { bed: [260, .07], every: [.12, .6], one: s => { for (let i = 0, n = 1 + Math.random() * 5; i < n; i++) s.snap(i * (.02 + Math.random() * .05)); } }, // snapping shrimp: the loudest thing on a real reef
  hole: { bed: [120, .11], hum: [41, .05], every: [5, 10], one: s => Math.random() < .6 ? s.swell(70, 260, 5.5, .14) : s.drip() }, // it breathes
  lake: { bed: [150, .05], every: [4, 11], one: s => s.drip() },
  tarn: { bed: [170, .07], every: [1.6, 6], one: s => { const q = Math.random(); if (q < .16) for (let i = 0, n = 2 + Math.floor(Math.random() * 3); i < n; i++) { s.tone(660, 655, .16, .045, 'sine', i * .95, s.amb, .9); s.tone(524, 520, .26, .05, 'sine', i * .95 + .3, s.amb, .9); } else if (q < .75) s.pop(420 + Math.random() * 500, .05); else s.creak(96 + Math.random() * 40, .06); } }, // a cuckoo, somewhere above
  delta: { bed: [240, .07], every: [.5, 3.4], one: s => { const q = Math.random(); if (q < .5) for (let i = 0, n = 2 + Math.floor(Math.random() * 4); i < n; i++) s.pop(900 + Math.random() * 300, .035, i * .11); else if (q < .85) s.pop(300 + Math.random() * 300, .05); else s.tone(72, 46, 1.1, .07, 'triangle', 0, s.amb, .5); } }, // reed frogs, and now and then somebody large clearing their throat
  arctic: { bed: [420, .09], hum: [41, .028], every: [2.2, 7], one: s => { const q = Math.random(), o = s.side; if (q < .45) { const f = 1500 + Math.random() * 1400; s.tone(f, f * .12, .3, .06, 'sine', 0, o, 1); s.tone(f * .7, f * .1, .5, .03, 'sine', .05, o, 1); } else if (q < .75) { const f = 700 + Math.random() * 700; for (let i = 0; i < 6; i++) s.tone(f * (1.5 - i * .1), f * (1.42 - i * .1), .1, .035, 'sine', i * .11, o, .9); } else s.creak(52 + Math.random() * 20, .08); } }, // ice that rings when it cracks, and seals that trill
  chart: { bed: [260, .1], every: [3, 9], one: s => { Math.random() < .6 ? s.swell(170, 460, 4.5, .1) : s.pop(300 + Math.random() * 400, .06); } },
  rig: { bed: [170, .1], hum: [49, .03], every: [2.1, 2.1], one: s => { s.tone(62, 34, .5, .11, 'sine', 0, s.amb); s.tone(118, 70, .2, .05, 'triangle', .02, s.amb, .4); if (Math.random() < .13) s.creak(150 + Math.random() * 90, .07); } }, // the pumps never stopped
  trench: { bed: [95, .16], hum: [33, .045], every: [11, 24], one: s => s.call() },
};
const hz = m => 440 * 2 ** ((m - 69) / 12);
const MIX = .72;
export class Sound {
  constructor() { this.vol = { music: .6, sfx: .8 }; this.pearl = 0; this.pt = 0; }
  start() {
    if (this.c) { this.c.resume?.(); return; } const C = window.AudioContext || window.webkitAudioContext; if (!C) return; const c = this.c = new C(); this.master = c.createDynamicsCompressor(); this.master.connect(c.destination);
    this.sfx = c.createGain(); this.mus = c.createGain(); this.sfx.connect(this.master); this.lp = c.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 5200; this.mus.connect(this.lp); this.lp.connect(this.master);
    const n = this.noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const ir = c.createBuffer(2, c.sampleRate * 2.4, c.sampleRate); for (let k = 0; k < 2; k++) { const q = ir.getChannelData(k); for (let i = 0; i < q.length; i++) q[i] = (Math.random() * 2 - 1) * (1 - i / q.length) ** 2.6; } this.rev = c.createConvolver(); this.rev.buffer = ir; const rg = this.rg = c.createGain(); rg.gain.value = .5; this.rev.connect(rg); rg.connect(this.master);
    const bed = c.createBufferSource(); bed.buffer = n; bed.loop = true; const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 240; const g = c.createGain(); g.gain.value = .11; this.bed = { f, g }; const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = .09; lg.gain.value = 110; lfo.connect(lg); lg.connect(f.frequency); lfo.start(); bed.connect(f); f.connect(g); g.connect(this.sfx); bed.start();
    this.lfo = lg; this.amb = c.createGain(); this.amb.connect(this.sfx); this.sides = [-.8, -.35, .35, .8].map(v => { if (!c.createStereoPanner) return this.amb; const p = c.createStereoPanner(); p.pan.value = v; p.connect(this.amb); return p; });
    this.echo = c.createGain(); this.echo.gain.value = 0; this.sfx.connect(this.echo); this.echo.connect(this.rev); // a cave answers everything
    const ho = this.ho = c.createOscillator(), h2 = c.createOscillator(), hg = this.hum = c.createGain(); this.h2 = h2; hg.gain.value = 0; ho.connect(hg); h2.connect(hg); hg.connect(this.amb); ho.start(); h2.start(); this.musWet = c.createGain(); this.musWet.connect(this.rev); this.music = new Music(c, this.mus, this.musWet, n); this.volume();
  }
  volume() { if (this.c) { this.sfx.gain.value = this.vol.sfx; this.mus.gain.value = this.musWet.gain.value = this.vol.music * MIX; } }
/** What the place does to the sound: above water the muffling lifts, a cave closes in and echoes, and salt water dulls it. */
  place(up, cave = 0, salt = 0) {
    if (!this.c || !this.bed || !this.id) return; const n = Math.round(cave * 4) / 4, key = this.id + up + n + (salt > .5); if (key === this.at) return; this.at = key; const A = AMB[this.id], t = this.c.currentTime, k = (p, v) => p.setTargetAtTime(v, t, .3), d = 1 - n * .35 - (salt > .5 ? .3 : 0);
    k(this.lp.frequency, up ? 14000 : 5200 * d); k(this.bed.f.frequency, up ? 950 : A.bed[0] * d); k(this.bed.g.gain, up ? .1 : A.bed[1]); k(this.lfo.gain, up ? 110 : A.bed[0] * d * .4); k(this.rg.gain, .5 + n * .4); k(this.echo.gain, n * .22); k(this.hum.gain, A.hum && !up ? A.hum[1] : 0); if (A.hum) { this.ho.frequency.value = A.hum[0]; this.h2.frequency.value = A.hum[0] * 2.01; }
  }
  // Small sounds for the background, each somewhere to one side.
  get side() { return this.sides[Math.floor(Math.random() * 4)]; }
  pop(f, v, at = 0) { this.tone(f, f * 1.9, .05, v, 'sine', at, this.side, .3); }
  snap(at) { this.hiss(3800 + Math.random() * 3500, 2600, .012, .05 + Math.random() * .1, 1.5, at, 'bandpass', this.side); }
  drip() { const f = 900 + Math.random() * 900, o = this.side; this.tone(f, f * 1.5, .06, .08, 'sine', 0, o, 1); this.tone(f * 1.6, f * 1.2, .09, .04, 'sine', .07, o, 1); }
  creak(f, v) { const o = this.side; for (let i = 0; i < 5; i++) this.tone(f * (1 + i * .05), f * (.96 + i * .04), .11, v, 'triangle', i * (.07 + Math.random() * .04), o, .8); }
  /** Water rolling past: rises, then falls away. */
  swell(f0, f1, t, v) { const c = this.c, s = c.currentTime, o = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); o.buffer = this.noise; o.loop = true; f.type = 'lowpass'; f.frequency.setValueAtTime(f0, s); f.frequency.linearRampToValueAtTime(f1, s + t * .45); f.frequency.linearRampToValueAtTime(f0, s + t); g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v, s + t * .45); g.gain.linearRampToValueAtTime(0, s + t); o.connect(f); f.connect(g); g.connect(this.side); o.start(s, Math.random()); o.stop(s + t + .05); }
  /** Something very large, very far away. */
  call() { const c = this.c, s = c.currentTime, o = c.createOscillator(), g = c.createGain(), w = c.createGain(), f = 95 + Math.random() * 60, t = 3 + Math.random() * 2; o.frequency.setValueAtTime(f, s); o.frequency.linearRampToValueAtTime(f * 1.35, s + t * .4); o.frequency.linearRampToValueAtTime(f * .7, s + t); g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(.05, s + t * .35); g.gain.linearRampToValueAtTime(0, s + t); w.gain.value = 1.4; o.connect(g); g.connect(this.side); g.connect(w); w.connect(this.rev); o.start(s); o.stop(s + t + .05); }
  song(id, boss = false) { this.id = id; this.boss = boss; }
  tone(f0, f1, t, v = .2, type = 'sine', at = 0, out = this.sfx, wet = 0) { if (!this.c) return; const c = this.c, s = c.currentTime + at, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f0, s); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), s + t); g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v, s + .006); g.gain.exponentialRampToValueAtTime(.0008, s + t); o.connect(g); g.connect(out); if (wet) { const w = c.createGain(); w.gain.value = wet; g.connect(w); w.connect(this.rev); } o.start(s); o.stop(s + t + .03); }
  hiss(f0, f1, t, v = .2, q = 1, at = 0, type = 'bandpass', out = this.sfx) { if (!this.c) return; const c = this.c, s = c.currentTime + at, o = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); o.buffer = this.noise; o.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, s); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), s + t); g.gain.setValueAtTime(v, s); g.gain.exponentialRampToValueAtTime(.0008, s + t); o.connect(f); f.connect(g); g.connect(out); o.start(s, Math.random()); o.stop(s + t + .03); }
  /** One syllable of nobody's language. */
  say(f) { this.tone(f * (.88 + Math.random() * .3), f * (.8 + Math.random() * .4), .07, .06, 'triangle'); }
  /** Where the ears are: at the hero, facing the way the camera faces. */
  listen(pos, m) { const e = this.ear ||= {}; e.x = pos.x; e.z = pos.z; const l = Math.hypot(m[0], m[2]) || 1; e.rx = m[0] / l; e.rz = m[2] / l; }
  /** A way out for one sound made at `at`: to its side, quieter with distance, duller behind you. */
  spot(at, a = 1) {
    const c = this.c, g = c.createGain(), e = this.ear; if (!at || !e) { g.gain.value = a; g.connect(this.sfx); return g; } const x = at.x - e.x, z = at.z - e.z, d = Math.hypot(x, z), near = Math.min(1, d / 5), side = d > .01 ? (x * e.rx + z * e.rz) / d : 0, back = d > .01 ? Math.max(0, (-x * e.rz + z * e.rx) / d) : 0; g.gain.value = a * 1.35 / (1 + (d / 14) ** 2); // panning to the middle costs 3 dB
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 14000 * (1 - back * near * .88) / (1 + d / 30); g.connect(f); if (c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = side * near * .68; f.connect(p); p.connect(this.sfx); } else f.connect(this.sfx); return g;
  }
  /** `a` is loudness. Give a position and it is heard from there. */
  play(k, a = 1, from = null) {
    if (!this.c) return; const out = from || (a !== 1 && k !== 'land') ? this.spot(from, a) : this.sfx, T = (f0, f1, t, v, type, at, o = out, wet) => this.tone(f0, f1, t, v, type, at, o, wet), H = (f0, f1, t, v, q, at, type, o = out) => this.hiss(f0, f1, t, v, q, at, type, o), r = .94 + Math.random() * .12;
    ({
      jump: () => { T(240 * r, 520 * r, .16, .16); H(700, 1800, .12, .05); }, kick: () => { T(330 * r, 780 * r, .18, .15); for (let i = 0; i < 3; i++) T(600 + i * 200, 1100 + i * 260, .07, .06, 'sine', i * .035); }, land: () => { T(130, 60, .1, .14 * a); H(500, 180, .1, .1 * a); }, dash: () => H(500, 2600, .24, .22, .8), step: () => H(1500 * r, 800, .03, .025, 3),
      swing: () => H(900 * r, 2400, .1, .11, 1.2), hit: () => { T(210 * r, 80, .12, .32, 'triangle'); H(2200, 500, .08, .22); T(900 * r, 500, .05, .08, 'square'); }, heavy: () => { T(150, 36, .42, .55); H(3000, 120, .32, .36, .6); T(70, 30, .5, .4, 'triangle'); }, clink: () => { T(1900 * r, 1500, .1, .11, 'square'); T(2900 * r, 2500, .14, .06); },
      hurt: () => { T(420, 110, .28, .28, 'sawtooth'); H(900, 200, .2, .22); }, ink: () => { H(300, 90, .7, .4, .8); T(180, 60, .5, .2); }, charge: () => T(120, 900, .5, .06, 'sawtooth'), puff: () => { T(160, 420, .3, .2, 'triangle'); H(400, 1200, .3, .12); }, spines: () => { for (let i = 0; i < 6; i++) H(3000 + i * 300, 1500, .06, .13, 4, i * .018); }, bounce: () => { T(180, 700, .28, .26); T(270, 1050, .3, .12, 'triangle', .03); },
      pearl: () => { const now = this.c.currentTime; this.pearl = now - this.pt < 1.1 ? Math.min(this.pearl + 1, 14) : 0; this.pt = now; const s = [0, 2, 4, 7, 9], m = 76 + s[this.pearl % 5] + 12 * Math.floor(this.pearl / 5); T(hz(m), hz(m), .28, .1, 'sine', 0, this.sfx, .4); T(hz(m + 12), hz(m + 12), .16, .04, 'triangle'); },
      // What the odd ones sound like when they think nobody is listening.
      moray: () => { T(105 * r, 62, .4, .2, 'sawtooth'); H(420, 200, .3, .12, 2); T(1500, 900, .02, .1, 'square', .38); }, mine: () => { T(1240, 1235, .09, .13, 'sine', 0, out, .5); }, rov: () => { T(150 * r, 215 * r, .26, .09, 'square'); T(75, 80, .5, .1, 'triangle'); H(2400, 3200, .2, .03, 6, .1); }, glass: () => { T(640 * r, 1350, .06, .16); T(820 * r, 1600, .06, .14, 'sine', .09); },
      hermit: () => { H(900 * r, 420, .16, .8, 2); H(760 * r, 380, .2, .7, 2, .22); }, mimic: () => { T(hz(79), hz(79), .5, .09, 'sine', 0, out, .7); T(hz(85), hz(84.6), .6, .07, 'sine', .16, out, .7); }, crayfish: () => { for (let i = 0; i < 3; i++) T(2100 * r, 1500, .025, .16, 'square', i * .1); }, gulper: () => { T(70 * r, 48, .7, .22, 'sine'); H(260, 120, .5, .14, 1); }, goblin: () => { T(92 * r, 60, .4, .14, 'triangle'); T(1300, 800, .03, .08, 'square', .3); }, narwhal: () => { for (let i = 0; i < 7; i++) T(1700 * r, 1650, .015, .12, 'square', i * .045); T(880 * r, 1240, .3, .06, 'sine', .34, out, .6); }, walrus: () => { T(112 * r, 74, .42, .2, 'sawtooth'); T(98 * r, 66, .4, .16, 'sawtooth', .3); }, cleaner: () => { for (let i = 0; i < 3; i++) T(1500 + i * 260, 2100 + i * 260, .06, .1, 'sine', i * .07); }, scuttler: () => { for (let i = 0; i < 4; i++) H(2300 * r, 1500, .03, .32, 1.5, i * .055); },
      glug: () => { T(190 * r, 330 * r, .09, .3); T(150 * r, 260, .08, .2, 'sine', .07); }, shatter: () => { H(5200, 2400, .22, .3, .8); for (let i = 0; i < 7; i++) T(2200 + Math.random() * 3200, 2000, .12, .06, 'triangle', .02 + i * .035); },
      want: () => { T(hz(81), hz(81), .5, .12, 'sine', 0, out, .6); T(hz(88), hz(88), .6, .09, 'sine', .14, out, .6); },
      belch: () => { T(104 * r, 46, .8, .4, 'sawtooth'); T(71 * r, 38, .95, .34, 'square'); for (let i = 0; i < 6; i++) T((130 - i * 11) * r, 60, .1, .2, 'sine', .08 + i * .11); H(320, 120, .9, .26, .8); },
      hiss: () => { H(2600, 5200, .9, .13, .6); H(700, 300, .8, .12, .5); }, splash: () => { H(1400 * r, 300, .45, .26, .7); H(3800, 1500, .3, .1, .8, .04); T(190, 70, .16, .14); }, surf: () => { H(260, 900, 1.5, .2, .5); H(1100, 420, 2.4, .26, .5, 1.1); }, zap: () => { H(5200, 1400, .16, .34, 1.4); T(1700 * r, 90, .15, .2, 'sawtooth'); T(70, 40, .3, .3, 'square'); }, tin: () => { T(410 * r, 380, .5, .2, 'triangle'); T(1130 * r, 1090, .34, .12, 'square'); T(1770 * r, 1700, .22, .07, 'square'); H(2400, 900, .12, .2); },
      eat: () => { T(300 * r, 130, .09, .13, 'sine', .05); T(150, 240 * r, .07, .09, 'sine', .13); },
      power: () => [0, 4, 7, 12, 16].forEach((n, i) => T(hz(67 + n), hz(67 + n), .3, .12, 'triangle', i * .055, this.sfx, .5)), moon: () => [0, 7, 11, 14, 19].forEach((n, i) => T(hz(64 + n), hz(64 + n), .7, .11, 'sine', i * .09, this.sfx, .8)), check: () => [0, 7, 12].forEach((n, i) => T(hz(62 + n), hz(62 + n), .6, .13, 'sine', i * .1, this.sfx, .7)), gate: () => { T(90, 50, .8, .3, 'sawtooth'); H(300, 90, .8, .25); }, roar: () => { T(110, 42, 1.3, .42, 'sawtooth'); T(83, 31, 1.4, .4, 'square'); H(420, 90, 1.3, .4, .7); }, warn: () => { T(520, 520, .09, .12, 'square'); T(700, 700, .12, .12, 'square', .1); }, shot: () => T(700 * r, 240, .16, .12, 'triangle'), die: () => { T(300 * r, 60, .3, .24, 'triangle'); for (let i = 0; i < 4; i++) T(500 + Math.random() * 900, 1300, .08, .07, 'sine', i * .05); }, win: () => [0, 4, 7, 12, 7, 12, 16, 19].forEach((n, i) => T(hz(62 + n), hz(62 + n), .6, .15, 'triangle', i * .13, this.sfx, .7)), ui: () => T(660, 760, .05, .06), ok: () => { T(520, 780, .09, .1); T(780, 1040, .1, .07, 'sine', .06); }, no: () => T(200, 150, .16, .12, 'square'), swap: () => { T(400, 900, .1, .1); H(800, 3000, .14, .1); }, buy: () => [0, 5, 9, 12].forEach((n, i) => T(hz(70 + n), hz(70 + n), .35, .12, 'sine', i * .06, this.sfx, .6)),
    })[k]?.();
  }
  update() {
    const c = this.c; if (!c || !this.id || c.state !== 'running') return; this.music.play(this.id, this.boss); this.music.update();
    const A = AMB[this.id]; if (!this.boss && c.currentTime > (this.ambT || 0)) { if (this.ambT) A.one(this); this.ambT = c.currentTime + A.every[0] + Math.random() * (A.every[1] - A.every[0]); }
  }
  /** How hot things are, 0 to 1: the drums come in when somebody is after you. rage: the boss is on its last legs. */
  mood(heat, rage) { const m = this.music; if (m) { m.heat += (heat - m.heat) * .02; m.rage = rage; } }
}
