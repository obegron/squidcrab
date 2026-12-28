// How you get into the city, and how you get out of it: in the feet of a gull, and off the end of the quay.
import * as THREE from 'three';
import { V } from './flora.js';
import { Bird, GULL, CROW } from './street.js';
import { STREET, SEA, END } from './town.js';
import { clamp, damp, lerp, smooth, wrapAngle } from './path.js';

const T = V(), D = V(), L = V(), LONG = 15.5, FIGHT = 8.4, way = P => new THREE.CatmullRomCurve3(P.map(p => V(...p)), false, 'centripetal');
const feathers = (g, at, n, c) => { for (let i = 0; i < n; i++) g.gfx.parts.emit(at.x + Math.random() - .5, at.y + Math.random(), at.z + Math.random() - .5, (Math.random() - .5) * 9, Math.random() * 4, (Math.random() - .5) * 9, .3 + Math.random() * .4, c, 1.6 + Math.random(), 2, { g: -2.4 }); };
/** The gull takes you off the beach and flies you the wrong way. A crow would like what the gull has got. */
export class Snatch {
  constructor(W) {
    this.W = W; this.gull = new Bird(GULL); this.gull.g.scale.setScalar(2.1); this.crow = new Bird(CROW); this.crow.g.scale.setScalar(1.9); W.g.add(this.gull.g, this.crow.g); this.vd = 0; this.reset();
    this.path = way([[112, 11, -478], [106, 24, -520], [84, 52, -585], [38, 84, -628], [-14, 96, -600], [-22, 88, -520], [-6, 84, -440], [8, 82, -350], [2, 80, -262], [-8, 76, -190], [4, 74, -120], [2, 68, -60], [-12, 58, -16], [-8, 50, 14]]);
  }
  reset() { this.wait = 0; this.st = 'sky'; this.gull.g.visible = this.crow.g.visible = false; this.t = 0; }
  place(b, p, yaw, pitch = 0, roll = 0) { b.g.position.copy(p); b.g.rotation.set(pitch, yaw, roll, 'YXZ'); }
  step(g, dt) {
    const p = g.lead, W = this.W; if (this.st === 'sky' && g.state === 'play' && !p.ride && p.s < 14 && p.pos.x > 60) { this.wait += dt; if (this.wait > 2.4) { this.st = 'dive'; this.t = 0; g.sound.play('gullcry', 1, T.copy(p.pos).setY(p.pos.y + 14)); g.sound.play('warn', 1, p.pos); } }
    if (this.st === 'dive') { this.t += dt; const k = clamp(this.t / 1.25, 0, 1), e = k * k * (3 - 2 * k); this.gull.g.visible = true; T.set(p.pos.x + 20 * (1 - e), p.pos.y + 1.6 + 34 * (1 - e) ** 1.4, p.pos.z + 34 * (1 - e)); this.gull.flap(dt, 9, .5, .75); this.place(this.gull, T, Math.PI + .5 * (1 - e), .7 * (1 - e) + .1); for (const l of this.gull.legs) l.rotation.x = -.7 * e; g.mark({ x: p.pos.x, y: W.under(p.pos.x, p.pos.y + .4, p.pos.z), z: p.pos.z, r: 1 + 2 * e, t: .1 }); if (k >= 1) this.grab(g, p); }
    if (this.st === 'gone') { this.t += dt; const k = this.t; T.set(-8 + k * 13, 50 + k * 5, 14 + k * 12); this.gull.flap(dt, 13, .9); this.place(this.gull, T, .8, -.15); T.x -= 8 - Math.sin(k * 3) * 2; T.z -= 6; T.y += 1.5; this.crow.flap(dt, 15, .95); this.place(this.crow, T, .85, -.1); if (k > 7) { this.st = 'done'; this.gull.g.visible = this.crow.g.visible = false; } }
  }
  grab(g, p) {
    this.st = 'fly'; this.t = 0; this.hits = 0; p.ride = this; p.on = null; p.slam = p.dash = p.charge = 0; p.puff = p.hover = false; p.atk = -1; p.buf = p.abuf = p.dbuf = 0; p.inv = 1; this.from = p.pos.clone(); this.roll = 0; this.jolt = 0; this.cam = null; this.known = !!g.save.s.seen['city-fly']; g.save.commit(s => { s.seen['city-fly'] = true; }); g.clearFoe(); g.sound.play('gullcry', 1, p.pos); g.sound.play('flutter', 1, p.pos); g.sound.play('heavy', .6, p.pos); g.gfx.shake = .5; g.gfx.parts.burst(p.pos, 26, { speed: 7, size: .6, color: 0xe6cfa2, life: .8, kind: 2, up: 3 }); feathers(g, p.pos, 6, 0xffffff); g.ui.quiet(); g.ui.toast('Hey!'); g.input.rumble?.(.8, .5, 300); if (this.known) g.after(1.6, () => { if (this.st === 'fly') g.ui.toast('Jump to skip the flight'); });
  }
  /** Where the bird is t seconds in. */
  where(t, o) { return this.path.getPointAt(clamp(t / LONG, 0, 1) ** .94, o); }
  slide(p, dt) {
    const g = p.game, t = this.t += dt; p.prev.copy(p.pos); if (this.known && t > .8 && p.buf > 0 && t < LONG - .6) { this.t = LONG - .5; g.gfx.fade = 1; this.where(this.t, p.pos); p.prev.copy(p.pos); this.cam = null; this.hits = 3; } p.inv = 1; p.grounded = false; p.vel.set(0, 0, 0); for (const k of ['buf', 'abuf', 'dbuf']) p[k] = 0; this.where(t, T); T.y += Math.sin(t * 2.1) * .5 - this.jolt * 3; const k = smooth(0, .9, t); p.pos.lerpVectors(this.from, T, k); this.where(t + .25, D); D.sub(T).normalize(); this.dir = Math.atan2(D.x, D.z); this.jolt = Math.max(0, this.jolt - dt * 1.5); p.s = 16; p.u = 0; this.vd = 12;
    if (t > LONG - .02) this.drop(g, p);
  }
  drop(g, p) { p.ride = null; this.st = 'gone'; this.t = 0; p.vel.set(Math.sin(this.dir) * 3, 2, Math.cos(this.dir) * 3); p.inv = 2.5; p.jumps = 1; p.adash = 1; g.slow = .9; g.sound.play('gullcry', 1, p.pos); g.sound.play('kick', 1, p.pos); feathers(g, p.pos, 16, 0xffffff); g.cam.yaw = Math.PI; g.cam.look.copy(p.pos); for (const k in p.models) p.models[k].g.rotation.set(0, p.yaw, 0); g.after(1.4, () => g.ui.hint('giants')); }
  off(p) { p.ride = null; this.reset(); for (const k in p.models) p.models[k].g.rotation.set(0, p.yaw, 0); }
  pose(m) { const t = this.t, w = Math.sin(t * 5) * .16 * (1 + this.jolt * 4); m.g.rotation.set(.35 + w, this.dir ?? 0, Math.sin(t * 3.1) * .2 + this.roll * .6, 'YXZ'); }
  /** Both birds, drawn where the hero is drawn. */
  fight(g, at, dt) {
    const t = this.t, b = this.gull, dir = this.dir ?? 0, k = t - FIGHT; let turn = 0; for (let i = 0; i < 3; i++) { const q = k - .9 - i * 1.75; if (q > 0 && this.hits <= i) { this.hits = i + 1; this.jolt = .8; this.side = i % 2 ? -1 : 1; g.gfx.shake = .55; g.sound.play('caw', 1, at); g.sound.play('hit', 1, at); g.sound.play(i === 2 ? 'gullcry' : 'flutter', 1, at); feathers(g, T.copy(at).setY(at.y + 2.4), 14, i % 2 ? 0x23262e : 0xffffff); g.input.rumble?.(.6, .6, 180); } } turn = (this.side || 0) * this.jolt * .9; this.roll = damp(this.roll, turn, 8, dt); b.g.visible = true; b.flap(dt, 9 + this.jolt * 9 + smooth(3, 0, t) * 7, .72, t > 3.5 && t < FIGHT - 1 ? .55 + Math.sin(t) * .3 : 0); T.copy(at).y += 1.5 + b.dip * .16; this.place(b, T, dir, -.1 + this.jolt * .3, this.roll); b.legs.forEach((l, i) => { l.rotation.x = -.15; l.rotation.z = i ? -.12 : .12; });
    const c = this.crow; c.g.visible = k > -1.6; if (!c.g.visible) return; const ph = ((k - .9) / 1.75 % 1 + 1) % 1, i = Math.floor((k - .9) / 1.75), s = i % 2 ? 1 : -1, in0 = k < .9 ? smooth(-1.6, .9, k) : 1, r = k < .9 ? lerp(60, 0, in0 ** .7) : Math.sin(ph * Math.PI) * 11, a = dir + Math.PI + s * (.5 + ph * 1.6); T.set(at.x + Math.sin(a) * r + Math.cos(dir) * 1.2 * s, at.y + 3.2 + r * .42, at.z + Math.cos(a) * r - Math.sin(dir) * 1.2 * s); const face = Math.atan2(at.x - T.x, at.z - T.z), go = ph > .5 || k < .9 ? face : dir; this.cy = r < .5 ? dir : (this.cy ?? go) + wrapAngle(go - (this.cy ?? go)) * Math.min(1, dt * 7); c.flap(dt, 14, .85, ph > .72 ? .7 : 0); this.place(c, T, this.cy, ph > .6 ? .4 : -.2, Math.sin(ph * 6.28) * .5 * s); for (const l of c.legs) l.rotation.x = r < 5 ? -.9 : .6;
  }
  camera(g, alpha, dt) {
    const cam = g.gfx.cam, p = g.heroes.find(q => q.ride === this) || g.player, t = this.t; T.lerpVectors(p.prev, p.pos, alpha); const at = L.copy(T).clone(); this.fight(g, at, dt || .001); const dir = this.dir ?? 0, F = t - FIGHT, a = dir + Math.PI + (F > 0 ? .75 + Math.sin(F * .5) * .7 : lerp(.9, -.35, smooth(0, 7, t))), r = F > 0 ? 12.5 : lerp(9, 11.5, smooth(0, 3, t)), h = F > 0 ? 2.6 : lerp(1.2, 5.4, smooth(1, 5, t)); D.set(at.x + Math.sin(a) * r, Math.max(at.y + h, SEA + 1.4), at.z + Math.cos(a) * r); if (!this.cam) { this.cam = cam.position.clone(); if (t > LONG - 2) this.cam.copy(D); } const k = 1 - Math.exp(-(2 + smooth(0, 2, t) * 5) * dt); this.cam.lerp(D, k); this.cam.y = Math.max(this.cam.y, SEA + 1.2); cam.position.copy(this.cam); cam.up.set(0, 1, 0); L.set(at.x + Math.sin(dir) * 5 * (F > 0 ? 0 : 1), at.y + (F > 0 ? 1.6 : -1.4), at.z + Math.cos(dir) * 5 * (F > 0 ? 0 : 1)); cam.lookAt(L); g.cam.yaw = Math.PI; g.cam.look.copy(at); g.cam.dist = 8; if (Math.abs(cam.fov - 66) > .1) { cam.fov = damp(cam.fov, 66, 3, dt); cam.updateProjectionMatrix(); }
  }
}

/** The end of the quay. There is a bird waiting, of course, but this time you know about birds. */
export class Leap {
  constructor(W) { this.W = W; this.vd = 0; this.gull = W.snatch.gull; }
  reset() { this.on = false; }
  step(g) { if (this.on || g.state !== 'play') return; const p = g.up.find(p => !p.ride && p.pos.z < END + 3.4 && Math.abs(p.pos.x) < 40 && p.pos.y > STREET - 3); if (p) this.enter(g, p); }
  enter(g, p) {
    this.on = true; this.t = 0; this.wet = this.miss = false; p.ride = this; p.inv = 9; p.on = null; p.slam = p.dash = p.charge = 0; p.puff = p.hover = false; p.atk = -1; const { x, y, z } = p.pos; this.path = way([[x, y, z], [x * .9, y + 4.2, z - 6], [x * .7, y + 7, z - 13], [x * .5, y + 4, z - 20], [x * .4, SEA, z - 25.5], [x * .4 + 1, SEA - 5, z - 31], [x * .4 + 2, SEA - 6.5, z - 40]]); this.W.sweep.st = 'done'; this.W.sweep.v = 0; this.W.snatch.st = 'done'; g.clearFoe(); g.sound.play('jump', 1, p.pos); g.sound.play('kick', 1, p.pos); g.sound.play('gullcry', 1, p.pos); g.ui.quiet(); this.mid = V(x * .7, y + 7, z - 13); this.cam = null;
  }
  slide(p, dt) {
    const g = p.game, t = this.t += dt; p.prev.copy(p.pos); p.grounded = false; p.vel.set(0, 0, 0); p.s = this.W.path.len; p.u = 0; const k = clamp(t / 4, 0, 1); this.path.getPoint(k, p.pos); this.vd = 15;
    if (!this.miss && t > .95) { this.miss = true; g.slow = 1.5; g.sound.play('caw', .4, p.pos); g.sound.play('swing', 1, p.pos); feathers(g, T.copy(p.pos).setY(p.pos.y + 2), 12, 0xffffff); g.input.rumble?.(.3, .6, 200); }
    if (!this.wet && p.pos.y < SEA) { this.wet = true; g.sound.play('splash', 1, p.pos); g.sound.play('surf', 1, p.pos); T.copy(p.pos).setY(SEA + .2); g.gfx.parts.burst(T, 90, { speed: 11, size: .55, kind: 1, life: 1.3, up: 7, spread: 1.5 }); g.gfx.rings.spawn(T, .5, 9, 1, 0xdff6ff, { y: 0 }); } if (this.wet && Math.random() < dt * 70) g.gfx.parts.emit(p.pos.x + Math.random() - .5, p.pos.y + Math.random(), p.pos.z + Math.random() - .5, 0, 2, 0, .35, 0xffffff, 1.2, 1);
    if (k >= 1) { this.off(p); g.home(); }
  }
  off(p) { p.ride = null; this.gull.g.visible = false; for (const k in p.models) p.models[k].g.rotation.set(0, p.yaw, 0); }
  pose(m) { m.g.rotation.set(this.t < 2.4 ? this.t * 2.6 : .4, Math.PI, 0); }
  camera(g, alpha, dt) {
    const cam = g.gfx.cam, p = g.heroes.find(q => q.ride === this) || g.player, t = this.t; T.lerpVectors(p.prev, p.pos, alpha); const at = T.clone(), b = this.gull, q = (t - 1.05) / 1.1; b.g.visible = t < 3; D.set(this.mid.x + q * 26, this.mid.y + 2.6 + q * q * 12, this.mid.z + 3 - q * 9); b.flap(dt, 10, .6, q > -.6 && q < .2 ? .9 : 0); b.g.position.copy(D); b.g.rotation.set(q < 0 ? .5 : -.35, 1.9, q * .4, 'YXZ'); for (const l of b.legs) l.rotation.x = -1 + Math.abs(q);
    D.set(at.x - 9.5, 0, at.z - 10); D.y = at.y > SEA + .6 ? Math.max(SEA + 1.8, at.y + 1) : Math.min(SEA - 1, at.y + 1); this.cam ||= cam.position.clone(); const cross = this.wet && (this.cam.y > SEA) !== (D.y > SEA); this.cam.x = damp(this.cam.x, D.x, 3.6, dt); this.cam.z = damp(this.cam.z, D.z, 3.6, dt); this.cam.y = cross ? D.y : damp(this.cam.y, D.y, 4, dt); cam.position.copy(this.cam); cam.up.set(0, 1, 0); cam.lookAt(at);
  }
}
