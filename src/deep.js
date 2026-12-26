// What really swims in the Cold Trench: a gulper eel, a fish on stilts and a goblin shark to fight, and viperfish, hatchetfish and an oarfish to look at.
import * as THREE from 'three';
import { std } from './gfx.js';
import { make, merge, paint, tube, warp, V } from './flora.js';
import { ball } from './heroes.js';
import { fish, flat, forked } from './reef.js';
import { clamp, damp, smooth, lerp, noise3, wrapAngle } from './path.js';
import { GEO, STAT, FISH } from './enemies.js';
import { Local, KINDS } from './locals.js';

const C = c => new THREE.Color(c), T = V(), D = V(), INK = C(0x241c34), PLUM = C(0x5a3a5c), GLOW = C(0x7ff4ff), PINK = C(0xff6ab0), ROSE = C(0xd8a0a4), PALE = C(0xf0d4d0);
Object.assign(STAT, { gulper: { hp: 3.4, r: .95, y: 1.45, pearls: 4 }, tripod: { hp: 3, r: .8, y: 2, pearls: 4 }, goblin: { hp: 6.5, r: 1.1, y: 1.5, pearls: 8 } }); FISH.push('gulper', 'goblin');
const eyes = (x, y, z, r, c = 0xdffcff) => [-1, 1].flatMap(q => [paint(ball(r, 12, 9).translate(q * x, y, z), c), paint(ball(r * .5, 8, 6).translate(q * (x + r * .62), y, z + r * .35), 0x05050a)]);
const needles = (n, w, z0, z1, y, h, up) => Array.from({ length: n }, (_, i) => { const t = i / (n - 1), a = (t - .5) * 2.7, c = new THREE.ConeGeometry(.022, h * (.7 + (i % 3) * .3), 5); if (!up) c.rotateX(Math.PI); return paint(c.translate(Math.sin(a) * w, y, lerp(z0, z1, Math.cos(a))), 0xf4fbff); });
Object.assign(GEO, {
  /** The upper half of the mouth and four metres of whip. The jaw hangs under it, on a hinge of its own. */
  gulper() {
    const h = ball(1, 26, 16); warp(h, v => { v.x *= .56 * (1 - Math.max(0, v.z) * .35); v.y *= v.y > 0 ? .3 : .06; v.z = v.z * .95 + .25; }); const L = [paint(h, (x, y, z) => C(INK).lerp(PLUM, smooth(.5, -.6, z) * .6 + noise3(x * 4, y * 4, z * 4) * .3))];
    const b = tube([V(0, .06, -.4), V(0, 0, -1.2), V(0, .05, -2.2), V(0, .12, -3.2), V(0, .1, -4.4)], .34, .02, 40, 12); L.push(paint(b, (x, y, z) => C(INK).lerp(GLOW, Math.abs(y - .02) < .05 && Math.sin(z * 14) > .55 ? .9 : 0).lerp(PINK, smooth(-3.7, -4.3, z)))); L.push(paint(ball(.09, 10, 8).translate(0, .1, -4.42), 0xff9acc), ...eyes(.2, .17, 1, .07), ...needles(13, .42, .3, 1.06, -.04, .16, false)); return merge(L);
  },
  /** Stands on two long fin rays and the end of its tail, nose into the current, and waits. */
  tripod() {
    const b = fish({ h: .22, w: .17, deep: .3, at: (z, y) => C(0x8a8474).lerp(C(0xe8e0c4), smooth(.1, -.6, y)).lerp(C(0x3a3630), Math.sin(z * 15) > .72 ? .6 : 0), tail: [[[-.44, .06], [-.78, .26], [-.68, 0], [-.8, -.2], [-.44, -.06]], C(0x6a6456)], fins: [[[[.15, .18], [.0, .46], [-.16, .17]], C(0x6a6456)]], eye: .035, eyeAt: [.44, .2] }); b.scale(1.9, 1.9, 1.9); const L = [b];
    for (const q of [-1, 1]) { L.push(paint(tube([V(q * .2, -.2, .4), V(q * .62, -.9, .72), V(q * .85, -2, .95)], .06, .03, 14, 7), 0xf0e8cc, 0x9a8a6a)); for (let i = 0; i < 5; i++) L.push(paint(tube([V(q * .3, .05, .35), V(q * (.75 + i * .08), .3 + i * .14, .1 - i * .06), V(q * (1.15 + i * .06), .62 + i * .22, -.35 - i * .13)], .018, .008, 8, 4), 0xf8f0d8)); L.push(paint(ball(.07, 8, 6).translate(q * .85, -2, .95), 0x8affea)); }
    L.push(paint(tube([V(0, -.1, -1.2), V(0, -.9, -1.55), V(0, -2, -1.75)], .055, .03, 14, 7), 0xf0e8cc, 0x9a8a6a), paint(ball(.07, 8, 6).translate(0, -2, -1.75), 0x8affea)); return merge(L);
  },
  /** Flabby, pink, with a blade for a nose. The jaws are separate, because they leave its face. */
  goblin() {
    const g = fish({ n: 60, rad: 26, h: .2, w: .15, deep: .34, snout: .55, stem: .14, at: (z, y, s) => C(ROSE).lerp(PALE, smooth(.05, -.6, y)).lerp(C(0x7a5a78), smooth(.3, .95, y) * .6 + smooth(-.2, -.5, z) * .25), tail: [[[-.46, .05], [-.96, .36], [-1.04, .37], [-.72, .03], [-.72, -.1], [-.46, -.05]], C(0xa87a8a)], fins: [[[[.02, .18], [-.08, .3], [-.16, .28], [-.14, .16]], C(0xa87a8a)], [[[-.26, .12], [-.34, .2], [-.4, .18], [-.38, .09]], C(0xa87a8a)], [[[-.2, -.14], [-.3, -.25], [-.4, -.1]], C(0xa87a8a)]], eye: 0 }); g.scale(3, 3, 3);
    const n = ball(1, 22, 12); n.scale(.19, .075, .72); n.translate(0, .24, 2.1); const L = [g, paint(n, 0xe8b8b4, 0xf4d8d4), ...eyes(.3, .24, 1.35, .05, 0x101018)]; for (const q of [-1, 1]) { const f = flat([[.75, 0], [-.1, .95], [-.35, .9], [.1, 0]], C(0xa87a8a)); f.rotateZ(-q * 1.9); f.translate(q * .38, -.2, .2); L.push(f); for (let i = 0; i < 4; i++) L.push(paint(new THREE.BoxGeometry(.02, .34, .035).translate(q * .445, 0, .86 - i * .13), 0x8a4a58)); } return merge(L);
  },
});
const scoop = () => { const g = ball(1, 30, 18, 0, 6.29, Math.PI / 2, Math.PI / 2); warp(g, v => { v.x *= .56 * (1 - Math.max(0, v.z) * .3); v.y *= .5; v.z = v.z * .98 + .98; }); return merge([paint(g, (x, y, z) => C(INK).lerp(C(0x8a3a5c), .35 + noise3(x * 5, y * 5, z * 5) * .4)), ...needles(13, .44, 1, 1.86, .06, .16, true)]); };
const jaws = () => { const L = []; for (const up of [1, -1]) { const a = new THREE.TorusGeometry(.27, .055, 8, 22, Math.PI); a.rotateX(-Math.PI / 2); a.rotateY(Math.PI); a.scale(1, 1, 1.35); a.rotateX(up * -.32); a.translate(0, up * .06, 0); L.push(paint(a, 0xe88a94)); for (let i = 0; i < 11; i++) { const t = (i / 10 - .5) * 2.6, c = new THREE.ConeGeometry(.02, .2, 5); if (up > 0) c.rotateX(Math.PI); L.push(paint(c.translate(Math.sin(t) * .27, up * .05, Math.cos(t) * .36), 0xffffff)); } } const th = new THREE.CylinderGeometry(.2, .26, .8, 16, 1, true); th.rotateX(Math.PI / 2); th.translate(0, 0, -.42); L.push(paint(th, 0xc85a6a)); return merge(L); };

/** Drifts up, unhinges its jaw and swallows a room full of water, you included. Afterwards it is too full to do anything. */
class Gulper extends Local {
  build() { this.k = 0; this.fat = 0; this.jaw = new THREE.Mesh(scoop(), this.m.material); this.jaw.castShadow = true; this.jaw.position.set(0, -.02, -.72); this.m.add(this.jaw); this.m.material.emissive.set(0x2a5a78); this.m.material.emissiveIntensity = .55; }
  update(dt) {
    if (!this.begin(dt)) return; const g = this.game, at = Math.atan2(this.dx, this.dz); let mx = 0, mz = 0, turn = 2.6, open = .12, fat = 0; if (!this.calm) this.cd -= dt;
    if (this.calm) { open = .4; if (this.st === 'aim' || this.st === 'suck') { this.st = 'full'; this.cd = 1.2; } }
    else if (this.st === 'idle') { const near = this.sees && this.d < 14 && Math.abs(this.dy) < 4.5; if (near) { mx = this.dx / this.d * 2.3; mz = this.dz / this.d * 2.3; if (this.d < 7.5 && this.cd <= 0) { this.st = 'aim'; this.cd = .75; g.sound.play('warn', 1, this.pos); g.ui.hint('gulper'); } } else { const x = this.home.x - this.pos.x, z = this.home.z - this.pos.z; mx = x * .4; mz = z * .4; } this.yaw += wrapAngle((near ? at : this.yaw + .5) - this.yaw) * Math.min(1, dt * turn); }
    else if (this.st === 'aim') { open = .75; this.flash.value.set(1, .3, .5, .25 + Math.sin(this.t * 40) * .2); this.yaw += wrapAngle(at - this.yaw) * Math.min(1, dt * 5); if (this.cd <= 0) { this.st = 'suck'; this.cd = 1.5; g.sound.play('charge', 1, this.pos); } }
    else if (this.st === 'suck') {
      open = 1; this.yaw += wrapAngle(at - this.yaw) * Math.min(1, dt * .8); let bit = false; const sx = Math.sin(this.yaw), sz = Math.cos(this.yaw), y = this.pos.y;
      if (g.state === 'play') g.each(p => { D.subVectors(this.pos, p.pos); const h = Math.abs(D.y - .7); D.y = 0; const d = D.length() || .1; if (d > 9 || h > 3.4 || p.dash > 0 || p.cloak > 0 || Math.abs(wrapAngle(Math.atan2(-D.x, -D.z) - this.yaw)) > .85) return; const v = 5.4 * smooth(10, 4, d); p.pos.x += D.x / d * v * dt; p.pos.z += D.z / d * v * dt; if (d < 1.75 && h < 1.7 && p.hurt(1, this.pos)) bit = true; });
      for (let i = 0; i < 2; i++) { const r = 2 + Math.random() * 6, a = this.yaw + (Math.random() - .5) * 1.4; T.set(this.pos.x + Math.sin(a) * r, y + (Math.random() - .5) * 2, this.pos.z + Math.cos(a) * r); D.set(this.pos.x + sx * .8, y - .2, this.pos.z + sz * .8).sub(T).multiplyScalar(2.6); g.gfx.parts.emit(T.x, T.y, T.z, D.x, D.y, D.z, .16, 0x9fe8ff, .36, i); }
      if (bit || this.cd <= 0) { this.st = 'full'; this.cd = 2.4; g.sound.play('clink', 1, this.pos); }
    } else { fat = 1; open = .05; if (Math.random() < dt * 9) g.gfx.parts.emit(this.pos.x, this.pos.y, this.pos.z, 0, 1.4, 0, .2, 0xffffff, 1, 1); if (this.cd <= 0) { this.st = 'idle'; this.cd = 1.8; } }
    this.k = damp(this.k, open, this.st === 'full' ? 16 : 8, dt); this.fat = damp(this.fat, fat, 7, dt); this.glide(mx, mz, dt); this.pos.y = damp(this.pos.y, this.fy + this.yo - this.fat * .35 + Math.sin(this.t * 1.7) * .18, 6, dt); this.settle(); this.jaw.rotation.x = this.k * .85; this.jaw.scale.set(1 + this.k * .25 + this.fat * .5, 1 + this.k * 1.2 + this.fat * 1.05, 1 - this.fat * .12); this.m.rotation.x = -this.k * .3; this.touch(this.st === 'idle');
  }
}
/** Leaps like a very slow flea and comes down on its points. */
class Tripod extends Local {
  build() { this.sc = 1.05; this.fold = 0; this.m.material.side = 2; this.m.material.emissive.set(0x6ac0c0); this.m.material.emissiveIntensity = .16; }
  update(dt) {
    if (!this.begin(dt)) return; const g = this.game; let up = 0, turn = Math.atan2(this.dx, this.dz); if (!this.calm) this.cd -= dt; const near = this.sees && this.d < 13 && Math.abs(this.dy) < 5;
    if (this.calm && this.st !== 'go') this.st = 'idle';
    if (this.st === 'idle') { if (!near) turn = this.yaw; else if (!this.calm && this.cd <= 0) { this.st = 'aim'; this.cd = .5; g.sound.play('warn', 1, this.pos); } this.glide(0, 0, dt); }
    else if (this.st === 'aim') { this.flash.value.set(1, .5, .2, .3 + Math.sin(this.t * 42) * .25); this.glide(0, 0, dt); if (this.cd <= 0) { const l = Math.min(1, 7 / this.d); this.a0 = this.pos.clone(); this.to = V(this.pos.x + this.dx * l, 0, this.pos.z + this.dz * l); const y = g.world.ground(this.to.x, this.to.z); if (Math.abs(y - this.fy) > 1.7) { this.to.x = this.pos.x; this.to.z = this.pos.z; } this.st = 'go'; this.cd = .95; g.mark({ x: this.to.x, y: g.world.ground(this.to.x, this.to.z), z: this.to.z, r: 1.9, t: .95 }); g.sound.play('dash', .7, this.pos); } }
    else { turn = this.yaw; const k = clamp(1 - this.cd / .95, 0, 1); this.pos.x = lerp(this.a0.x, this.to.x, k); this.pos.z = lerp(this.a0.z, this.to.z, k); this.fy = g.world.ground(this.pos.x, this.pos.z); up = Math.sin(k * Math.PI) * 3.2; this.vel.set(0, 0, 0);
      if (this.cd <= 0) { this.st = 'idle'; this.cd = 1.9; this.squash = .8; g.sound.play('heavy', .5, this.pos); T.set(this.pos.x, this.fy + .1, this.pos.z); g.gfx.rings.spawn(T, .4, 2.6, .35, 0x8affea, { y: 0 }); g.gfx.parts.burst(T, 10, { speed: 4, size: .5, color: g.world.def.pal.sandA, life: .6, kind: 2, grow: 1 }); if (g.state === 'play') g.each(p => { if (Math.hypot(p.pos.x - this.pos.x, p.pos.z - this.pos.z) < 1.9 && p.pos.y < this.fy + 1.6) p.hurt(1, this.pos); }); } }
    this.fold = damp(this.fold, this.calm ? 1 : this.st === 'aim' ? .45 : 0, 9, dt); this.pos.y = this.st === 'go' ? this.fy + this.yo + up : damp(this.pos.y, this.fy + this.yo * (1 - this.fold * .5), 14, dt); this.yaw += wrapAngle(turn - this.yaw) * Math.min(1, dt * 4); this.settle(); this.m.scale.y *= 1 - this.fold * .5; this.m.rotation.z = Math.sin(this.t * 1.3) * .03; this.touch(false);
  }
}
/** Circles just out of reach, then its jaws arrive before the rest of it does. */
class Goblin extends Local {
  build() { this.k = 0; this.side = Math.random() < .5 ? -1 : 1; this.jaw = new THREE.Mesh(jaws(), this.m.material); this.jaw.castShadow = true; this.jaw.position.set(0, -.1, 1.45); this.m.add(this.jaw); this.m.material.emissive.set(0x6a5a78); this.m.material.emissiveIntensity = .14; }
  update(dt) {
    if (!this.begin(dt)) return; const g = this.game, at = Math.atan2(this.dx, this.dz); let mx = 0, mz = 0, ty = this.yaw, jaw = 0, v = 9; if (!this.calm) this.cd -= dt; const near = this.sees && this.d < 17 && Math.abs(this.dy) < 5;
    if (this.calm) { jaw = .4; if (this.st !== 'rest') { this.st = 'idle'; this.cd = Math.max(this.cd, .6); } }
    else if (this.st === 'idle') {
      if (near) { const a = at + this.side * (Math.PI / 2 - clamp((this.d - 6.5) * .22, -1, 1.2)); mx = Math.sin(a) * 5.4; mz = Math.cos(a) * 5.4; if (this.cd <= 0 && this.d < 10.5) { this.st = 'aim'; this.cd = .6; g.sound.play('warn', 1, this.pos); g.ui.hint('goblin'); } } else { const a = this.t * .45; mx = Math.sin(a) * 2 + (this.home.x - this.pos.x) * .35; mz = Math.cos(a) * 2 + (this.home.z - this.pos.z) * .35; } ty = Math.atan2(this.vel.x, this.vel.z);
    } else if (this.st === 'aim') { ty = at; jaw = .12; this.flash.value.set(1, .3, .2, .3 + Math.sin(this.t * 44) * .28); mx = -this.dx / this.d * 1.4; mz = -this.dz / this.d * 1.4; if (this.cd <= 0) { this.st = 'go'; this.cd = .5; this.yaw = at; this.dir = V(this.dx / this.d, 0, this.dz / this.d); g.sound.play('dash', 1, this.pos); } }
    else if (this.st === 'go') { mx = this.dir.x * 15; mz = this.dir.z * 15; jaw = 1; v = 22; if (g.state === 'play') g.each(p => { D.subVectors(p.pos, this.pos); const y = Math.abs(D.y + .7), f = D.x * this.dir.x + D.z * this.dir.z, s = Math.abs(D.x * this.dir.z - D.z * this.dir.x); if (y < 1.5 && f > 0 && f < 1.9 + this.k * 1.6 && s < .95 && p.cloak <= 0) p.hurt(1, this.pos); }); if (this.cd <= 0) { this.st = 'rest'; this.cd = 1.7; g.sound.play('clink', 1, this.pos); } }
    else { jaw = .85 - smooth(1, 0, this.cd) * .7; if (this.cd <= 0) { this.st = 'idle'; this.cd = 1.8; this.side = -this.side; } }
    if (!this.glide(mx, mz, dt) && this.st === 'idle') this.side = -this.side; this.k = damp(this.k, jaw, v, dt); this.pos.y = damp(this.pos.y, this.fy + this.yo + Math.sin(this.t * 1.4) * .15, 7, dt); this.yaw += wrapAngle(ty - this.yaw) * Math.min(1, dt * 7); this.settle(); this.jaw.position.z = 1.32 + this.k * 1.45; this.jaw.position.y = -.12 - this.k * .1; this.jaw.rotation.x = Math.sin(this.t * 7) * .1 * this.k; this.touch(this.st === 'go');
  }
}
Object.assign(KINDS, { gulper: Gulper, tripod: Tripod, goblin: Goblin });

const viper = () => { const g = fish({ h: .1, w: .06, deep: .2, snout: .4, stem: .12, n: 30, rad: 12, at: (z, y) => y < -.35 && Math.sin(z * 60) > .3 ? GLOW : C(0x1c2c4a).lerp(C(0x7ab0d0), smooth(-.2, .5, y) * .6), tail: forked(C(0x3a6a8a), .1, -.72), fins: [[[[.36, .08], [.42, .42], [.52, .5], [.4, .36], [.33, .08]], GLOW], [[[-.3, -.05], [-.36, -.16], [-.44, -.04]], C(0x3a6a8a)]], eye: .03, eyeAt: [.52, .2] }), L = [g, paint(ball(.03, 8, 6).translate(0, .5, .52), 0xffffff)]; for (const q of [-1, 1]) for (let i = 0; i < 3; i++) { const c = new THREE.ConeGeometry(.009, .16 - i * .03, 4); L.push(paint(c.translate(q * .04, -.0, .62 - i * .05), 0xffffff)); } return merge(L); };
const hatchet = () => fish({ h: .34, w: .06, deep: .36, snout: 1, stem: .12, n: 20, rad: 16, at: (z, y) => y < -.75 ? GLOW : C(0xc8dce8).lerp(C(0x3a5a7a), smooth(.3, .9, y)), tail: forked(C(0x8ab0c8), .16, -.8), eye: .07, eyeAt: [.4, .3] });
let a, b; export const DEEP = [[() => a ||= viper(), 7, 2.3], [() => b ||= hatchet(), 16, .85]].map(([geo, n, size]) => ({ geo, n, size }));
/** Eleven metres of silver ribbon with a red crest. */
make.oarfish = () => { const N = 120, p = [], c = [], ix = [], put = (x, y, z, k) => { p.push(x, y, z); c.push(k.r, k.g, k.b); }; for (let i = 0; i <= N; i++) { const t = i / N, z = 5 - t * 11, h = .55 * Math.pow(Math.sin(Math.min(1, t * 7) * 1.57), .5) * (1 - t * .85), w = .13 * (1 - t * .7), sp = Math.sin(z * 5 + 1) > .7; for (const [x, y] of [[0, h], [w, h * .4], [w, -h * .4], [0, -h], [-w, -h * .4], [-w, h * .4]]) put(x, y, z, sp ? C(0x5a7a9a) : C(0xdcecf4)); const r = t < .06 ? 1.5 - t * 14 : .3 * (1 - t * .6) * (1 + Math.sin(i * 1.9) * .2); put(0, h, z, C(0xff5a6a)); put(0, h + r, z - r * .3, C(0xffa0a0)); } const K = 8; for (let i = 0; i < N; i++) { for (let j = 0; j < 6; j++) { const q = i * K + j, s = i * K + (j + 1) % 6; ix.push(q, s, q + K, s, s + K, q + K); } const f = i * K + 6; ix.push(f, f + 1, f + K, f + 1, f + K + 1, f + K); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix); g.computeVertexNormals(); return merge([g, ...eyes(.12, .1, 4.75, .09)]); };
