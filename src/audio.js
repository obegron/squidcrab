// Everything you hear is synthesised: no files to load.
import { Music, songs } from './music.js';
// The sound of the place itself. bed: how high the constant rush reaches and how loud it is. hum: a steady low note. every: seconds between the small sounds in `one`.
const AMB = {
  city: { bed: [210, .075], hum: [61.7, .014], every: [2.5, 6], one: s => { const q = Math.random(); if (q < .4) s.swell(120, 340, 3, .07); else if (q < .6) { for (let i = 0; i < 2; i++) s.tone(1318, 1310, .7, .012, 'sine', i * .28, s.amb, .8); } else if (q < .8) s.tone(370, 366, .5, .01, 'square', 0, s.amb, .7); else for (let i = 0; i < 3; i++) s.tone(1900 + Math.random() * 500, 1500, .1, .009, 'sine', i * .16, s.amb, .6); } }, // engines, a tram bell, a horn far away, and sparrows
  koi: { bed: [260, .06], hum: [73.42, .012], every: [4, 9], one: s => { const n = [74, 75, 79, 81, 82][Math.floor(Math.random() * 5)], f = 440 * 2 ** ((n - 69) / 12); if (Math.random() < .6) s.tone(f, f * .995, 2.2, .025, 'sine', 0, s.amb, .8); else for (let i = 0; i < 3; i++) s.pop(700 + Math.random() * 500, .04, i * .09); } },
  ghost: { bed: [150, .1], hum: [48.99, .03], every: [2.5, 7], one: s => { const q = Math.random(); if (q < .55) s.creak(44 + Math.random() * 26, .09); else if (q < .8) s.drip(); else s.tone(293.7, 220, 3.4, .012, 'sine', 0, s.amb, .9); } }, // and now and then somebody whistles
  atlantis: { bed: [300, .1], hum: [58.27, .024], every: [3, 8], one: s => Math.random() < .5 ? s.creak(58.27, .05) : s.drip() },
  geode: { bed: [175, .085], hum: [77.78, .019], every: [3, 7], one: s => Math.random() < .6 ? s.drip() : s.creak(77.78, .044) },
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
  constructor() { this.vol = { music: .6, sfx: .8 }; this.pearl = 0; this.pt = -Infinity; this.sources = new Set(); }
  start() {
    if (this.c) {
      if (this.c.state !== 'running') this.c.resume?.().catch(() => {});
      return;
    }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return; const c = this.c = new C(); this.master = c.createDynamicsCompressor(); this.master.connect(c.destination);
    this.sfx = c.createGain(); this.mus = c.createGain(); this.sfx.connect(this.master); this.lp = c.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 5200; this.mus.connect(this.lp); this.lp.connect(this.master);
    const n = this.noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const ir = c.createBuffer(2, c.sampleRate * 2.4, c.sampleRate); for (let k = 0; k < 2; k++) { const q = ir.getChannelData(k); for (let i = 0; i < q.length; i++) q[i] = (Math.random() * 2 - 1) * (1 - i / q.length) ** 2.6; } this.rev = c.createConvolver(); this.rev.buffer = ir; const rg = this.rg = c.createGain(); rg.gain.value = .5; this.rev.connect(rg); rg.connect(this.master);
    const bed = c.createBufferSource(); bed.buffer = n; bed.loop = true; const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 240; const g = c.createGain(); g.gain.value = .11; this.bed = { f, g }; const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = .09; lg.gain.value = 110; lfo.connect(lg); lg.connect(f.frequency); lfo.start(); bed.connect(f); f.connect(g); g.connect(this.sfx); bed.start();
    this.lfo = lg; this.amb = c.createGain(); this.amb.connect(this.sfx); this.sides = [-.8, -.35, .35, .8].map(v => { if (!c.createStereoPanner) return this.amb; const p = c.createStereoPanner(); p.pan.value = v; p.connect(this.amb); return p; });
    this.fxWet = c.createGain(); this.fxWet.connect(this.rev);
    this.echo = c.createGain(); this.echo.gain.value = 0; this.sfx.connect(this.echo); this.echo.connect(this.rev); // a cave answers everything
    const ho = this.ho = c.createOscillator(), h2 = c.createOscillator(), hg = this.hum = c.createGain(); this.h2 = h2; hg.gain.value = 0; ho.connect(hg); h2.connect(hg); hg.connect(this.amb); ho.start(); h2.start(); this.musWet = c.createGain(); this.musWet.connect(this.rev); this.music = new Music(c, this.mus, this.musWet, n); this.volume();
  }
  volume() { if (this.c) { this.sfx.gain.value = this.fxWet.gain.value = this.vol.sfx; this.mus.gain.value = this.musWet.gain.value = this.vol.music * MIX; } }
/** What the place does to the sound: above water the muffling lifts, a cave closes in and echoes, and salt water dulls it. */
  place(up, cave = 0, salt = 0) {
    if (!this.c || !this.bed || !this.id) return; const n = Math.round(cave * 4) / 4, key = this.id + up + n + (salt > .5); if (key === this.at) return; this.at = key; this.up = up; const A = AMB[this.id], t = this.c.currentTime, k = (p, v) => p.setTargetAtTime(v, t, .3), d = 1 - n * .35 - (salt > .5 ? .3 : 0);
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
  call() { const c = this.c, s = c.currentTime, o = c.createOscillator(), g = c.createGain(), w = c.createGain(), f = 95 + Math.random() * 60, t = 3 + Math.random() * 2; o.frequency.setValueAtTime(f, s); o.frequency.linearRampToValueAtTime(f * 1.35, s + t * .4); o.frequency.linearRampToValueAtTime(f * .7, s + t); g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(.05, s + t * .35); g.gain.linearRampToValueAtTime(0, s + t); w.gain.value = 1.4; o.connect(g); g.connect(this.side); g.connect(w); w.connect(this.fxWet); o.start(s); o.stop(s + t + .05); }
  song(id, boss = false) { if (this.id !== id) { this.ambT = 0; this.pt = -Infinity; this.sources.clear(); } this.id = id; this.boss = boss; }
  tone(f0, f1, t, v = .2, type = 'sine', at = 0, out = this.sfx, wet = 0) { if (!this.c) return; const c = this.c, s = c.currentTime + at, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f0, s); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), s + t); g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v, s + .006); g.gain.exponentialRampToValueAtTime(.0008, s + t); o.connect(g); g.connect(out); if (out.spatial) out.spatial.end = Math.max(out.spatial.end, s + t); if (wet && !out.spatial?.sent) { if (out.spatial) out.spatial.sent = true; const w = c.createGain(); w.gain.value = wet; (out.spatial?.tail || g).connect(w); w.connect(this.fxWet); } o.start(s); o.stop(s + t + .03); }
  hiss(f0, f1, t, v = .2, q = 1, at = 0, type = 'bandpass', out = this.sfx) { if (!this.c) return; const c = this.c, s = c.currentTime + at, o = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); o.buffer = this.noise; o.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, s); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), s + t); g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v, s + .003); g.gain.exponentialRampToValueAtTime(.0008, s + t); o.connect(f); f.connect(g); g.connect(out); if (out.spatial) out.spatial.end = Math.max(out.spatial.end, s + t); o.start(s, Math.random()); o.stop(s + t + .03); }
  /** One syllable of nobody's language. */
  say(f) { this.tone(f * (.88 + Math.random() * .3), f * (.8 + Math.random() * .4), .07, .06, 'triangle'); }
  /** Where the ears are: at the hero, facing the way the camera faces. */
  listen(pos, m) {
    const l = Math.hypot(m[0], m[2]) || 1;
    this.ear = { x: pos.x, y: pos.y ?? 0, z: pos.z, rx: m[0] / l, rz: m[2] / l };
    for (const source of this.sources) {
      if (source.end <= this.c.currentTime) this.sources.delete(source);
      else this.position(source, true);
    }
  }
  position({ at, gain, filter, pan, level, important }, smooth) {
    const e = this.ear, x = at.x - e.x, z = at.z - e.z;
    const d = Math.hypot(x, z, ((at.y ?? e.y) - e.y) * .55);
    const side = (x * e.rx + z * e.rz) / Math.max(2.4, d);
    const back = Math.max(0, z * e.rx - x * e.rz) / Math.max(3, d);
    const set = (p, v) => {
      if (smooth) p.setTargetAtTime(v, this.c.currentTime, .02);
      else p.value = v;
    };
    const falloff = 1 / (1 + (d / 15) ** 2);
    set(gain, level * (pan ? 1.35 : 1) * (important ? .45 + .55 * falloff : falloff));
    set(filter, (this.up ? 17000 : 10500) * (1 - .84 * back) / (1 + d / 28));
    if (pan) set(pan, .92 * side);
  }
  spot(at, level = 1, follow = false, important = false) {
    const c = this.c, g = c.createGain();
    if (!at || !this.ear) { g.gain.value = level; g.connect(this.sfx); return g; }
    const f = c.createBiquadFilter(), p = c.createStereoPanner?.();
    f.type = 'lowpass';
    g.connect(f);
    if (p) f.connect(p);
    (p || f).connect(this.sfx);
    // Impacts often pass a reusable scratch vector. Only moving cues retain the emitter.
    const source = g.spatial = {
      at: follow ? at : { x: at.x, y: at.y, z: at.z }, gain: g.gain, filter: f.frequency,
      pan: p?.pan, tail: p || f, level, important, end: 0,
    };
    this.position(source, false);
    this.sources.add(source);
    return g;
  }
  /** `a` is loudness. Give a position and it is heard from there. */
  play(k, a = 1, from = null, pitch = 75) {
    if (!this.c) return; const follow = ['roar', 'charge', 'dash', 'warn'].includes(k);
    const important = ['hurt', 'warn', 'charge', 'gate', 'check'].includes(k);
    const out = from || a !== 1 ? this.spot(from, a, follow, important) : this.sfx;
    const T = (f0, f1, t, v, type, at, o = out, wet) => this.tone(f0, f1, t, v, type, at, o, wet), H = (f0, f1, t, v, q, at, type, o = out) => this.hiss(f0, f1, t, v, q, at, type, o), r = .94 + Math.random() * .12;
    ({
      tok: () => { T(620 * r, 540 * r, .09, .3, 'triangle', 0, out, .25); T(1240 * r, 1000 * r, .04, .12, 'sine'); H(1800, 900, .03, .1, 2); T(310 * r, 290 * r, .16, .12, 'sine', .005, out, .3); },
      bell: () => { for (const [q, v, t] of [[1, .2, 3.4], [2, .1, 2.2], [2.4, .08, 1.7], [3.01, .05, 1.1], [4.5, .03, .6], [.5, .12, 4]]) T(415 * q, 414 * q, t, v, 'sine', 0, out, .8); H(3000, 1200, .05, .16, 2); },
      mirror: () => { T(hz(74), hz(74), .9, .1, 'sine', 0, out, .5); T(hz(81), hz(81), .5, .04, 'triangle', .02); H(2600, 1200, .12, .08, 3); },
      crystal: () => {
        for (const [ratio, v, t] of [[1, .105, 1.45], [2.01, .032, .8], [3.98, .015, .35]]) {
          const f = hz(pitch) * ratio;
          T(f, f, t, v, 'sine', 0, out, .85);
        }
      },
      chimer: () => { T(hz(70), hz(70), .38, .08); T(hz(75), hz(75), .56, .07, 'sine', .15); },
      skater: () => { H(2200, 700, .25, .13, 2); T(620, 280, .16, .08, 'triangle'); },
      jump: () => { H(420, 1450, .18, .16); T(205 * r, 390 * r, .17, .11); },
      kick: () => { H(380, 1500, .25, .21); for (let i = 0; i < 3; i++) T((330 + i * 120) * r, 760 + i * 200, .09, .07, 'sine', i * .04); },
      land: () => {
        T(145 * r, 57, .15, .16); H(700, 160, .16, .15);
        if (this.id === 'rig' || this.id === 'trawler') T(580 * r, 570 * r, .21, .046, 'triangle');
        else if (this.id === 'arctic') T(1440 * r, 1420 * r, .2, .035);
        else H(2400 * r, 860, .11, .065, 1, .02);
      },
      dash: () => { H(310, 2600, .25, .29, .65); H(1650, 320, .24, .17, 1, .08); T(155, 70, .2, .1); },
      step: () => H(1500 * r, 800, .03, .025, 3),
      swing: () => { H(570 * r, 2400, .13, .17, 1.2); H(1400, 440, .11, .08, 1, .06); },
      hit: () => { T(225 * r, 67, .16, .22, 'triangle'); H(2200, 500, .09, .21); T(760 * r, 480, .055, .075); },
      heavy: () => { T(162 * r, 42, .38, .32); H(2600, 120, .35, .29, .6); T(88, 34, .54, .18, 'triangle', .025); },
      clink: () => { H(3400, 800, .05, .13); T(1220 * r, 1210 * r, .24, .1); T(2570 * r, 2560 * r, .15, .048); },
      hurt: () => { T(388, 95, .29, .2, 'triangle'); T(194, 58, .34, .14); H(900, 200, .2, .2); }, ink: () => { H(300, 90, .7, .4, .8); T(180, 60, .5, .2); }, charge: () => { H(350, 2400, .56, .12); for (let i = 0; i < 5; i++) T(155 + i * 76, 310 + i * 116, .2, .055 + .012 * i, 'triangle', i * .085); }, puff: () => { T(160, 420, .3, .2, 'triangle'); H(400, 1200, .3, .12); }, spines: () => { for (let i = 0; i < 6; i++) H(3000 + i * 300, 1500, .06, .13, 4, i * .018); }, bounce: () => { T(180, 700, .28, .26); T(270, 1050, .3, .12, 'triangle', .03); },
      pearl: () => {
        const now = this.c.currentTime;
        if (now - this.pt < .035) return;
        this.pearl = now - this.pt < 1.1 ? Math.min(this.pearl + 1, 9) : 0;
        this.pt = now;
        const song = songs[this.id], scale = song?.scale || [0, 2, 4, 7, 9];
        const m = 72 + ((song?.root ?? 52) % 12) + scale[this.pearl % scale.length] + 12 * Math.floor(this.pearl / scale.length);
        T(hz(m), hz(m), .35, .086, 'sine', 0, out, .32);
        T(hz(m + 12), hz(m + 12), .17, .026);
      },
      // What the odd ones sound like when they think nobody is listening.
      moray: () => { T(105 * r, 62, .4, .2, 'sawtooth'); H(420, 200, .3, .12, 2); T(1500, 900, .02, .1, 'square', .38); }, mine: () => { T(1240, 1235, .09, .13, 'sine', 0, out, .5); }, rov: () => { T(150 * r, 215 * r, .26, .09, 'square'); T(75, 80, .5, .1, 'triangle'); H(2400, 3200, .2, .03, 6, .1); }, glass: () => { T(640 * r, 1350, .06, .16); T(820 * r, 1600, .06, .14, 'sine', .09); },
      hermit: () => { H(900 * r, 420, .16, .8, 2); H(760 * r, 380, .2, .7, 2, .22); }, mimic: () => { T(hz(79), hz(79), .5, .09, 'sine', 0, out, .7); T(hz(85), hz(84.6), .6, .07, 'sine', .16, out, .7); }, crayfish: () => { for (let i = 0; i < 3; i++) T(2100 * r, 1500, .025, .16, 'square', i * .1); }, gulper: () => { T(70 * r, 48, .7, .22, 'sine'); H(260, 120, .5, .14, 1); }, goblin: () => { T(92 * r, 60, .4, .14, 'triangle'); T(1300, 800, .03, .08, 'square', .3); }, narwhal: () => { for (let i = 0; i < 7; i++) T(1700 * r, 1650, .015, .12, 'square', i * .045); T(880 * r, 1240, .3, .06, 'sine', .34, out, .6); }, walrus: () => { T(112 * r, 74, .42, .2, 'sawtooth'); T(98 * r, 66, .4, .16, 'sawtooth', .3); }, cleaner: () => { for (let i = 0; i < 3; i++) T(1500 + i * 260, 2100 + i * 260, .06, .1, 'sine', i * .07); }, scuttler: () => { for (let i = 0; i < 4; i++) H(2300 * r, 1500, .03, .32, 1.5, i * .055); },
      glug: () => { T(190 * r, 330 * r, .09, .3); T(150 * r, 260, .08, .2, 'sine', .07); }, shatter: () => { H(5200, 2400, .22, .3, .8); for (let i = 0; i < 7; i++) T(2200 + Math.random() * 3200, 2000, .12, .06, 'triangle', .02 + i * .035); },
      want: () => { T(hz(81), hz(81), .5, .12, 'sine', 0, out, .6); T(hz(88), hz(88), .6, .09, 'sine', .14, out, .6); },
      belch: () => { T(104 * r, 46, .8, .4, 'sawtooth'); T(71 * r, 38, .95, .34, 'square'); for (let i = 0; i < 6; i++) T((130 - i * 11) * r, 60, .1, .2, 'sine', .08 + i * .11); H(320, 120, .9, .26, .8); },
      hiss: () => { H(2600, 5200, .9, .13, .6); H(700, 300, .8, .12, .5); }, splash: () => { H(1400 * r, 300, .45, .26, .7); H(3800, 1500, .3, .1, .8, .04); T(190, 70, .16, .14); }, surf: () => { H(260, 900, 1.5, .2, .5); H(1100, 420, 2.4, .26, .5, 1.1); }, zap: () => { H(5200, 1400, .16, .34, 1.4); T(1700 * r, 90, .15, .2, 'sawtooth'); T(70, 40, .3, .3, 'square'); }, tin: () => { T(410 * r, 380, .5, .2, 'triangle'); T(1130 * r, 1090, .34, .12, 'square'); T(1770 * r, 1700, .22, .07, 'square'); H(2400, 900, .12, .2); },
      squeal: () => { T(1900 * r, 1480, .8, .045, 'sawtooth'); T(2530 * r, 2100, .7, .03, 'triangle', .05); H(2600, 1700, .8, .16, 5); }, toll: () => { for (const [f, v, t] of [[196, .2, 2.6], [392, .1, 1.9], [466, .09, 1.6], [587, .06, 1.1], [784, .05, .8]]) T(f, f * .998, t, v, 'sine', 0, out, .6); H(1200, 500, .06, .2, 1); }, bark: () => { T(330 * r, 190, .15, .3, 'sawtooth'); H(1000, 420, .13, .34, 1.2); T(310 * r, 170, .13, .24, 'sawtooth', .2); H(900, 400, .11, .28, 1.2, .2); }, growl: () => { for (let i = 0; i < 9; i++) T(94 * r + i % 2 * 14, 82, .07, .16, 'sawtooth', i * .058); }, creak: () => { T(620 * r, 780, .16, .05, 'sawtooth'); T(760 * r, 560, .2, .045, 'sawtooth', .17); }, zip: () => { H(700, 3400, 1.5, .26, 3); H(3400, 1500, 1.1, .2, 3, 1.4); T(210, 460, 2.4, .06, 'sawtooth'); }, honk: () => { for (const f of [392, 494]) T(f * r, f * r * .99, .42, .16, 'sawtooth', 0, out, .3); }, ding: () => { for (let i = 0; i < 3; i++) { T(1568, 1560, .5, .14, 'triangle', i * .17, out, .4); T(3150, 3140, .2, .05, 'sine', i * .17); } }, vroom: () => { H(240, 1100, .35, .3, .5); H(1100, 180, .7, .3, .5, .3); T(96 * r, 62, .9, .16, 'sawtooth'); }, tread: () => { T(92 * r, 40, .16, .32); H(900 * r, 180, .1, .2, .8); }, brush: () => { H(1700 * r, 3000, .22, .26, .7); H(3000, 1500, .2, .2, .7, .2); T(74, 70, .4, .12, 'sawtooth'); },
      squeak: () => { T(2300 * r, 3100 * r, .07, .1, 'sine'); T(2900 * r, 2200 * r, .09, .08, 'sine', .08); }, meow: () => { T(520 * r, 860 * r, .22, .16, 'triangle'); T(860 * r, 430 * r, .5, .16, 'triangle', .2); T(1720 * r, 880, .45, .04, 'sine', .22); }, yowl: () => { T(420 * r, 1050, .3, .2, 'sawtooth'); T(1050, 300, .55, .18, 'sawtooth', .28); H(2600, 5200, .5, .16, .7); }, coo: () => { T(360 * r, 430 * r, .16, .12, 'sine'); T(430 * r, 330 * r, .34, .13, 'sine', .15); }, flutter: () => { for (let i = 0; i < 7; i++) H(700 * r, 260, .055, .3 - i * .03, 1, i * .075); }, gullcry: () => { for (let i = 0; i < 3; i++) { T(1250 * r, 1750 * r, .1, .13, 'sawtooth', i * .34, out, .4); T(1750 * r, 980 * r, .24, .12, 'sawtooth', i * .34 + .09, out, .4); } }, caw: () => { for (let i = 0; i < 2; i++) { T(620 * r, 430 * r, .24, .2, 'sawtooth', i * .3); H(1500, 800, .22, .2, 2, i * .3); } },
      eat: () => { T(300 * r, 130, .09, .13, 'sine', .05); T(150, 240 * r, .07, .09, 'sine', .13); },
      power: () => [0, 4, 7, 12, 16].forEach((n, i) => T(hz(67 + n), hz(67 + n), .3, .12, 'triangle', i * .055, out, .5)), moon: () => [0, 7, 11, 14, 19].forEach((n, i) => T(hz(64 + n), hz(64 + n), .7, .11, 'sine', i * .09, out, .8)), check: () => [0, 7, 12].forEach((n, i) => T(hz(62 + n), hz(62 + n), .6, .13, 'sine', i * .1, out, .7)), gate: () => { T(90, 50, .8, .3, 'sawtooth'); H(300, 90, .8, .25); }, roar: () => { T(142 * r, 39, 1.25, .24, 'triangle'); T(87 * r, 34, 1.38, .23); H(560, 105, 1.3, .38, 1.4); H(370, 140, .9, .2, 2, .18); }, warn: () => { T(490, 570, .14, .15, 'triangle'); T(735, 850, .18, .15, 'triangle', .115); H(3100, 1100, .07, .09); }, shot: () => T(700 * r, 240, .16, .12, 'triangle'), die: () => { T(300 * r, 60, .3, .24, 'triangle'); for (let i = 0; i < 4; i++) T(500 + Math.random() * 900, 1300, .08, .07, 'sine', i * .05); }, win: () => [0, 4, 7, 12, 7, 12, 16, 19].forEach((n, i) => T(hz(62 + n), hz(62 + n), .6, .15, 'triangle', i * .13, out, .7)), ui: () => T(660, 760, .05, .06), ok: () => { T(520, 780, .09, .1); T(780, 1040, .1, .07, 'sine', .06); }, no: () => T(200, 150, .16, .12, 'square'), swap: () => { T(400, 900, .1, .1); H(800, 3000, .14, .1); }, buy: () => [0, 5, 9, 12].forEach((n, i) => T(hz(70 + n), hz(70 + n), .35, .12, 'sine', i * .06, out, .6)),
    })[k]?.();
  }
  update() {
    const c = this.c; if (!c || !this.id || c.state !== 'running') return; this.music.play(this.id, this.boss); this.music.update();
    const A = AMB[this.id]; if (!this.boss && c.currentTime > (this.ambT || 0)) { if (this.ambT) A.one(this); this.ambT = c.currentTime + A.every[0] + Math.random() * (A.every[1] - A.every[0]); }
  }
  /** How hot things are, 0 to 1: the drums come in when somebody is after you. rage: the boss is on its last legs. */
  mood(heat, rage) { const m = this.music; if (m) { m.heat += (heat - m.heat) * .02; m.rage = rage; } }
}
