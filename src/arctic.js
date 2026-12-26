// The far north: pack ice overhead, breathing holes, brinicles, seals that want to play and penguins who took a wrong turn.
import * as THREE from 'three';
import { std } from './gfx.js';
import { make, merge, paint, tube, warp, rock, V } from './flora.js';
import { ball } from './heroes.js';
import { fish, flat, forked } from './reef.js';
import { rng, damp, smooth, lerp, clamp, noise3, wrapAngle } from './path.js';
import { GEO, STAT } from './enemies.js';
import { Local, KINDS } from './locals.js';
import { Boss } from './bosses.js';

const C = c => new THREE.Color(c), T = V(), D = V(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = V(), S = V(), vc = (o = {}, a = {}) => std(0xffffff, { vertexColors: true, ...o }, a);
const SNOW = C(0xf6fbff), ICE = C(0x9ad4f0), DEEPICE = C(0x3a86b8), INK = C(0x10161e), GREY = C(0x7c8890), CREAM = C(0xf2ead8);
let ice; export const iceM = () => ice ||= vc({ roughness: .16, side: 2, emissive: 0x3a90c8, emissiveIntensity: .14 }, { bump: .5, rim: .55, clear: 1 });
const eye = (x, y, z, r) => [-1, 1].flatMap(q => [paint(ball(r, 14, 10).translate(q * x, y, z), 0x0a0808), paint(ball(r * .3, 6, 5).translate(q * (x + r * .5), y + r * .45, z + r * .66), 0xffffff)]);
/** A body turned round the z axis: [z, half width, half height, lift] from the nose back, coloured by `at(x, y, z, t)`. */
const body = (rows, at, n = 40, rad = 28) => {
  const pos = [], ix = [], col = [], c = new THREE.CatmullRomCurve3(rows.map(([z, w, h]) => V(z, w, h)), false, 'centripetal'), y = new THREE.CatmullRomCurve3(rows.map(([z, , , l = 0]) => V(z, l, 0)), false, 'centripetal');
  for (let i = 0; i <= n; i++) { const p = c.getPoint(i / n), l = y.getPoint(i / n).y; for (let j = 0; j <= rad; j++) { const a = j / rad * 6.2832, x = Math.sin(a) * Math.max(0, p.y), v = Math.cos(a) * Math.max(0, p.z) + l; pos.push(x, v, p.x); const k = at(x, Math.cos(a), p.x, i / n); col.push(k.r, k.g, k.b); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < rad; j++) { const a = i * (rad + 1) + j, b = a + rad + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
};
/** A paddle: root at the origin, reaching out along +x. */
const paddle = (l, w, c, c2 = c) => { const g = ball(1, 18, 10); warp(g, v => { const t = (v.x + 1) / 2; v.z = v.z * w * (1.1 - t * .6) - t * t * w * .9; v.y *= .05 + (1 - t) * .05; v.x = t * l; }); return paint(g, (x) => C(c).lerp(C(c2), x / l)); };
const pair = (l, w, c, c2, x, y, z, out, down) => [-1, 1].map(q => { const g = paddle(l, w, c, c2); g.rotateZ(-down); g.rotateY(-out); if (q < 0) { g.scale(-1, 1, 1); g.index.array.reverse(); } return g.translate(q * x, y, z); });
const spots = (x, y, z, k, a) => noise3(x * k, y * k, z * k) > a;

Object.assign(make, {
  /** Swimming flat out: a black and white torpedo with an orange beak, nose along +z. */
  penguin() {
    const g = body([[.98, .015, .02], [.9, .06, .07], [.72, .15, .16, .02], [.5, .17, .17, .02], [.2, .27, .27], [-.2, .31, .31], [-.6, .2, .2], [-.85, .05, .06, .02]], (x, y, z) => y < -.12 - (z > .55 ? .3 : 0) ? SNOW : z > .42 && z < .6 && y < .25 && y > -.42 ? C(0xffb030) : INK), L = [g, ...eye(.13, .09, .74, .025)];
    L.push(paint(new THREE.ConeGeometry(.045, .3, 8).rotateX(Math.PI / 2).translate(0, .01, 1.06), 0xff8a2a, 0xff8a2a)); for (const q of [-1, 1]) { const f = ball(.12, 10, 6); f.scale(.7, .2, 1.5); L.push(paint(f.translate(q * .1, -.06, -.98), 0xff8a2a)); } return merge(L.concat(pair(.62, .16, 0x18202a, 0x18202a, .24, 0, .2, .55, .2)));
  },
  /** Ringed seal: a barrel with a cat's face. */
  seal() {
    const g = body([[1.5, .02, .02, .06], [1.44, .12, .1, .05], [1.25, .23, .22, .08], [.95, .3, .3, .06], [.4, .5, .47], [-.3, .52, .48], [-.95, .3, .28], [-1.4, .12, .1], [-1.5, .06, .05]], (x, y, z) => { const n = noise3(x * 4.5, y * 2, z * 4.5), ring = Math.abs(n - .22) < .075; return C(0xd8dcd8).lerp(C(0x5c6870), smooth(-.3, .5, y)).lerp(C(0xe8ece8), ring && y > -.2 && z < 1 ? .8 : 0); }, 56, 36), L = [g, ...eye(.16, .15, 1.31, .055), paint(ball(.05, 10, 8).scale(1.2, .8, .7).translate(0, .09, 1.5), 0x14100e)];
    for (const q of [-1, 1]) { L.push(paint(ball(.09, 12, 8).translate(q * .065, .015, 1.42), 0xf0ece0)); for (let i = 0; i < 4; i++) L.push(paint(tube([V(q * .1, .02 - i * .02, 1.44), V(q * .3, .06 - i * .05, 1.5), V(q * .42, .02 - i * .07, 1.44)], .006, .003, 6, 3), 0xf8f8f0)); } return merge([...L, ...pair(.5, .16, 0x4c565e, 0x3a444c, .4, -.22, .55, .7, .5), ...pair(.55, .17, 0x4c565e, 0x3a444c, .04, 0, -1.4, 1.25, .05)]);
  },
  /** A white whale with a very wide back. The top of it is at zero, because people stand there. */
  beluga() {
    const g = body([[1.72, .02, .02, -.4], [1.62, .24, .2, -.36], [1.35, .42, .36, -.3], [1.05, .52, .4, -.32], [.6, .86, .5, -.42], [0, 1, .52, -.45], [-.6, .82, .46, -.42], [-1.2, .36, .28, -.36], [-1.7, .1, .1, -.34]], (x, y, z) => C(0xdfe9ee).lerp(C(0xffffff), smooth(-.4, .6, y)), 48, 36); warp(g, v => { if (v.y > -.06 && v.z < 1) v.y = -.06 + (v.y + .06) * .3; });
    const mel = ball(.34, 20, 14); mel.scale(1, .8, .9); const L = [g, paint(mel.translate(0, -.16, 1.38), 0xffffff), ...eye(.4, -.3, 1.3, .04), paint(tube([V(-.24, -.42, 1.5), V(-.1, -.47, 1.66), V(0, -.47, 1.7), V(.1, -.47, 1.66), V(.24, -.42, 1.5)], .018, .018, 14, 5), 0x7a8c98), ...pair(.7, .24, 0xe8f0f4, 0xc8d8e0, .7, -.55, .75, .5, .35)]; for (const q of [-1, 1]) { const f = paddle(.75, .3, 0xe8f0f4, 0xb8ccd6); f.rotateY(q > 0 ? -.55 : Math.PI + .55); L.push(f.translate(0, -.34, -1.62)); } return merge(L);
  },
  /** A plate of sea ice, a metre across each way and top at 0. */
  floe(seed = 1) { const n = 34, g = new THREE.CylinderGeometry(1, .82, .5, n, 4); g.translate(0, -.25, 0); warp(g, v => { const a = Math.atan2(v.z, v.x), q = Math.hypot(v.x, v.z), k = 1 + noise3(Math.cos(a) * 1.4 + seed * 5, 0, Math.sin(a) * 1.4) * .22 + noise3(Math.cos(a) * 5 + seed, 2, Math.sin(a) * 5) * .06; v.x *= k; v.z *= k; if (v.y < -.4) v.y -= Math.max(0, noise3(v.x * 2 + seed, 1, v.z * 2) + .3) * .5 * (1 - q * .5); if (v.y > -.01 && q > .9) v.y -= .05; }); return paint(g, (x, y, z) => C(SNOW).lerp(ICE, smooth(-.03, -.2, y)).lerp(DEEPICE, smooth(-.3, -.8, y) * .7 + noise3(x * 3, y * 3, z * 3) * .2)); },
  /** Blocks of ice pushed up on top of each other. */
  hummock(seed = 1) { const r = rng(seed * 43), L = []; for (let i = 0; i < 9; i++) { const h = 1.4 + r() * 3.6, w = .5 + r() * .9, g = new THREE.CylinderGeometry(w * (.35 + r() * .4), w, h, 5 + Math.floor(r() * 2), 4), a = r() * 6.28, q = Math.sqrt(r()) * 1.9, sd = r() * 9; g.translate(0, h * .4, 0); warp(g, v => { const k = 1 + noise3(v.x + sd, v.y * .8, v.z) * .3; v.x *= k; v.z *= k; }); g.rotateZ((r() - .5) * .8); g.rotateX((r() - .5) * .8); g.rotateY(a); g.translate(Math.cos(a) * q, 0, Math.sin(a) * q); L.push(paint(g.toNonIndexed(), (x, y, z) => C(DEEPICE).lerp(ICE, smooth(-.5, 1.6, y)).lerp(SNOW, smooth(1.4, 4, y + noise3(x, y, z) * 1.5)))); } const g = merge(L); g.computeVertexNormals(); return g; },
  /** An icicle of brine, growing down from the ice and freezing the sea as it goes. */
  brinicle(seed = 1) { const r = rng(seed * 29), L = []; for (let i = 0; i < 4; i++) { const l = 3 + r() * 6, x = (r() - .5) * 1.6, z = (r() - .5) * 1.6, pts = []; for (let k = 0; k <= 9; k++) pts.push(V(x + Math.sin(k * 1.9 + i) * .13 * k / 4, .3 - k / 9 * l, z + Math.cos(k * 1.5 + i) * .13 * k / 4)); L.push(paint(tube(pts, .26, .05, 30, 9), (X, y) => C(ICE).lerp(SNOW, .4 + Math.sin(y * 9) * .3))); } return merge(L); },
  /** A bundle of icicles, points up. Caves hang it the other way. */
  icicle(seed = 1) { const r = rng(seed * 31), L = []; const one = (L0, r0, n) => { const g = new THREE.CylinderGeometry(.03, 1, L0, n, 10, true); g.translate(0, L0 / 2, 0); warp(g, v => { const t = v.y / L0, a = Math.atan2(v.z, v.x), k = r0 * (Math.pow(Math.max(0, 1 - t), 1.2) + .03) * (1 + Math.sin(v.y * 7) * .09 + noise3(Math.cos(a) * 2 + seed, v.y, Math.sin(a) * 2) * .25); v.x = Math.cos(a) * k; v.z = Math.sin(a) * k; }); return paint(g, (x, y) => C(0x5ab0dc).lerp(SNOW, smooth(0, L0, y) * .6 + .25 + Math.sin(y * 7) * .12)); }; L.push(one(3.6, .5, 14)); for (let i = 0; i < 6; i++) { const a = r() * 6.28, q = .45 + r() * .7, d = one(.8 + r() * 1.9, .14 + r() * .16, 9); d.translate(Math.cos(a) * q, 0, Math.sin(a) * q); L.push(d); } return merge(L); },
  /** What light there is in the ice: a cluster of clear crystals. */
  crystal() { const r = rng(9), L = []; for (let i = 0; i < 7; i++) { const g = new THREE.CylinderGeometry(0, .12, .6 + r() * .5, 6, 1).toNonIndexed(); g.rotateX(Math.PI + (r() - .5) * 1.1); g.rotateZ((r() - .5) * 1.1); g.translate((r() - .5) * .3, 0, (r() - .5) * .3); L.push(paint(g, 0x7ad8ff, 0xe8fbff)); } return merge(L); },
});

Object.assign(STAT, { narwhal: { hp: 5, r: 1.05, y: 1.6, pearls: 7 }, walrus: { hp: 6, r: 1.25, y: 1.05, pearls: 8 } });
Object.assign(GEO, {
  narwhal() {
    const g = body([[1.3, .02, .02, -.02], [1.24, .2, .22], [1.02, .33, .36, .02], [.5, .46, .46], [-.2, .42, .42], [-.9, .22, .22], [-1.45, .07, .07]], (x, y, z) => C(0xe4e8e4).lerp(C(0x5a6670), smooth(-.3, .6, y)).lerp(C(0x2a323a), y > -.3 && spots(x, y, z, 5, .16) ? .8 : 0), 56, 36), L = [g, ...eye(.3, .02, 1.06, .04), ...pair(.42, .18, 0x59656e, 0x2a323a, .34, -.24, .6, .6, .5)];
    const tk = tube([V(-.08, .06, 1.2), V(-.08, .07, 2), V(-.08, .06, 2.95)], .062, .012, 50, 12); warp(tk, v => { const a = Math.atan2(v.y - .065, v.x + .08), k = 1 + Math.sin(a * 2 + v.z * 26) * .24; v.x = -.08 + (v.x + .08) * k; v.y = .065 + (v.y - .065) * k; }); L.push(paint(tk, 0xe8d8b0, 0xfffaf0)); for (const q of [-1, 1]) { const f = paddle(.62, .24, 0x59656e, 0x2a323a); f.rotateY(q > 0 ? -.7 : Math.PI + .7); L.push(f.translate(0, 0, -1.4)); } return merge(L);
  },
  /** All neck and moustache. Zero is its middle; it lies on the bottom. */
  walrus() {
    const skin = (x, y, z) => C(0xb07858).lerp(C(0x7a4a38), noise3(x * 2.4, y * 2.4, z * 2.4) * .7 + .3).lerp(C(0xd8a08a), y < -.4 ? .5 : 0), g = body([[1.5, .04, .04, .62], [1.42, .3, .24, .62], [1.15, .42, .4, .68], [.8, .62, .62, .42], [.2, .95, .84, 0], [-.6, .88, .74, -.14], [-1.4, .42, .34, -.52], [-1.8, .1, .08, -.72]], skin, 60, 40); warp(g, v => { const w = Math.sin(v.z * 9 + v.y * 3) * .03; v.x *= 1 + w; v.y *= 1 + w; }); const L = [g, ...eye(.3, .9, 1.22, .05), paint(ball(.09, 12, 8).scale(1.3, .8, .8).translate(0, .78, 1.52), 0x2a1a18)];
    for (const q of [-1, 1]) { L.push(paint(ball(.2, 16, 12).scale(1, .85, .9).translate(q * .15, .58, 1.44), 0xd8a890)); for (let i = 0; i < 14; i++) { const a = i * 2.4, k = Math.sqrt(i / 14) * .15; L.push(paint(tube([V(q * .15 + Math.cos(a) * k, .56 + Math.sin(a) * k, 1.58), V(q * .2 + Math.cos(a) * k * 1.6, .44 + Math.sin(a) * k, 1.74)], .011, .005, 3, 4), 0xfff4d8)); } L.push(paint(tube([V(q * .15, .5, 1.44), V(q * .2, .1, 1.62), V(q * .17, -.36, 1.58)], .075, .025, 14, 9), 0xfff8e4, 0xe8d8b0)); } return merge([...L, ...pair(.85, .3, 0x7a4a38, 0x5a342a, .74, -.35, .55, .5, .55), ...pair(.6, .25, 0x7a4a38, 0x5a342a, .2, -.62, -1.6, 1.1, .1)]);
  },
});
/** Carries a lance, and knows it. Nothing gets past the point, but the point gets stuck. */
class Narwhal extends Local {
  build() { this.nod = 0; this.side = Math.random() < .5 ? -1 : 1; }
  guarded(from, o) { if (!from || o.heavy || this.calm || this.stun > 0 || this.st === 'stuck') return false; const x = from.x - this.pos.x, z = from.z - this.pos.z; return (x * Math.sin(this.yaw) + z * Math.cos(this.yaw)) / (Math.hypot(x, z) || 1) > .55; }
  hit(d, from, o = {}) { const r = super.hit(d, from, o); if (r === 'clink' && !o.quiet) this.game.ui.hint('narwhal'); return r; }
  update(dt) {
    if (!this.begin(dt)) return; const g = this.game, at = Math.atan2(this.dx, this.dz); let mx = 0, mz = 0, ty = this.yaw, nod = 0, turn = 3; if (!this.calm) this.cd -= dt; const near = this.sees && this.d < 16 && Math.abs(this.dy) < 5;
    if (this.calm) { nod = this.st === 'stuck' ? .55 : 0; if (this.st !== 'stuck') this.st = 'idle'; }
    else if (this.st === 'idle') { if (near) { ty = at; const a = at + this.side * 1.57, k = clamp((this.d - 8) * .5, -2.4, 2.4); mx = Math.sin(a) * 2.4 + Math.sin(at) * k; mz = Math.cos(a) * 2.4 + Math.cos(at) * k; if (this.cd <= 0 && this.d < 12) { this.st = 'aim'; this.cd = .7; g.sound.play('warn', 1, this.pos); g.ui.hint('narwhal'); } } else { const a = this.t * .5 * this.side; mx = Math.cos(a) * 1.8 + (this.home.x - this.pos.x) * .4; mz = -Math.sin(a) * 1.8 + (this.home.z - this.pos.z) * .4; ty = Math.atan2(this.vel.x, this.vel.z); } }
    else if (this.st === 'aim') { ty = this.cd > .18 ? at : this.yaw; turn = 9; nod = -.12; this.flash.value.set(1, .4, .2, .3 + Math.sin(this.t * 44) * .26); mx = -Math.sin(this.yaw) * 1.4; mz = -Math.cos(this.yaw) * 1.4; if (this.cd <= 0) { this.st = 'go'; this.cd = .72; this.dir = V(Math.sin(this.yaw), 0, Math.cos(this.yaw)); g.sound.play('dash', 1, this.pos); } }
    else if (this.st === 'go') { mx = this.dir.x * 19; mz = this.dir.z * 19; if (Math.random() < .7) g.gfx.parts.emit(this.pos.x, this.pos.y, this.pos.z, 0, 0, 0, .22, 0xffffff, .5, 1); if (g.state === 'play') g.each(p => { D.subVectors(p.pos, this.pos); const f = D.x * this.dir.x + D.z * this.dir.z, s = Math.abs(D.x * this.dir.z - D.z * this.dir.x); if (f > 0 && f < 3.2 && s < .75 && Math.abs(D.y + .7) < 1.3 && p.cloak <= 0) p.hurt(1, this.pos); }); if (this.cd <= 0) this.stick(); }
    else { nod = .55 + Math.sin(this.t * 17) * .06; if (Math.random() < dt * 14) { T.set(this.pos.x + Math.sin(this.yaw) * 2.6, this.fy + .1, this.pos.z + Math.cos(this.yaw) * 2.6); g.gfx.parts.emit(T.x, T.y, T.z, (Math.random() - .5) * 3, 2, (Math.random() - .5) * 3, .3, 0xe8f8ff, .5); } if (this.cd <= 0) { this.st = 'idle'; this.cd = 1.8; this.side = -this.side; } }
    if (!this.glide(mx, mz, dt)) { if (this.st === 'go') this.stick(); else this.side = -this.side; } this.nod = damp(this.nod, nod, 11, dt); this.pos.y = damp(this.pos.y, this.fy + this.yo - Math.max(0, this.nod) * .5 + Math.sin(this.t * 1.5) * .14, 7, dt); this.yaw += wrapAngle(ty - this.yaw) * Math.min(1, dt * turn); this.settle(); this.m.rotation.x = this.nod; this.m.rotation.y = Math.sin(this.t * 4) * .05; this.touch(this.st === 'go');
  }
  stick() { const g = this.game; this.st = 'stuck'; this.cd = 1.9; g.sound.play('heavy', .7, this.pos); T.set(this.pos.x + Math.sin(this.yaw) * 2.4, this.fy + .3, this.pos.z + Math.cos(this.yaw) * 2.4); g.gfx.parts.burst(T, 18, { speed: 6, size: .4, color: 0xe8f8ff, life: .6, up: 2 }); }
}
/** Comes along slowly, gets up slowly, and comes down all at once. */
class Walrus extends Local {
  build() { this.up = 0; this.sc = 1.1; }
  hit(d, from, o = {}) { const v = this.vel.clone(), r = super.hit(d, from, o); if (r && this.st !== 'rest') this.vel.lerp(v, .75); return r; } // you don't push a walrus
  update(dt) {
    if (!this.begin(dt)) return; const g = this.game, at = Math.atan2(this.dx, this.dz); let v = 0, turn = 0, up = 0, k = 7; if (!this.calm) this.cd -= dt; const near = this.sees && this.d < 13 && Math.abs(this.dy) < 4;
    if (this.calm) { if (this.st === 'aim') this.st = 'idle'; }
    else if (this.st === 'idle') { if (near) { turn = 2.4; v = this.d > 2.6 ? 1.2 + Math.max(0, Math.sin(this.t * 5)) * 2.6 : 0; if (this.d < 5.4 && this.cd <= 0) { this.st = 'aim'; this.cd = .8; g.sound.play('warn', 1, this.pos); g.ui.hint('walrus'); } } }
    else if (this.st === 'aim') { turn = 3; up = 1; this.flash.value.set(1, .4, .2, .28 + Math.sin(this.t * 42) * .25); if (this.cd <= 0) { this.st = 'slam'; this.cd = .16; } }
    else if (this.st === 'slam') { up = -.15; k = 24; if (this.cd <= 0) { this.st = 'rest'; this.cd = 1.7; g.sound.play('heavy', 1, this.pos); g.gfx.shake = Math.max(g.gfx.shake, .3 * clamp(1.4 - this.d / 14, 0, 1)); T.set(this.pos.x + Math.sin(this.yaw) * 1.3, this.fy, this.pos.z + Math.cos(this.yaw) * 1.3); g.wave(T.x, this.fy, T.z, 2, 12); g.gfx.parts.burst(T, 22, { speed: 7, size: .5, color: 0xe8f8ff, life: .7, up: 2 }); if (g.state === 'play') g.each(p => { if (Math.hypot(p.pos.x - T.x, p.pos.z - T.z) < 1.5 && p.pos.y < this.fy + 2) p.hurt(1, this.pos); }); } }
    else { up = -.1; if (this.cd <= 0) { this.st = 'idle'; this.cd = 1.4; } }
    this.glide(Math.sin(this.yaw) * v, Math.cos(this.yaw) * v, dt); if (turn) this.yaw += wrapAngle(at - this.yaw) * Math.min(1, dt * turn); this.up = damp(this.up, up, k, dt); this.pos.y = damp(this.pos.y, this.fy + this.yo + Math.max(0, this.up) * .75 + Math.max(0, Math.sin(this.t * 5)) * .1 * Math.min(1, v), 16, dt); this.settle(); this.m.rotation.x = -this.up * .62; this.m.rotation.z = Math.sin(this.t * 5) * .05 * Math.min(1, v); this.touch(this.st === 'idle' || this.st === 'slam');
  }
}
Object.assign(KINDS, { narwhal: Narwhal, walrus: Walrus });

/** Leonora: a leopard seal. She sings, she charges, and she has a way of arriving from above. */
class Leopard extends Boss {
  constructor(g) {
    super(g, 44); this.top = 1.8; this.alt = this.h = 1.7; this.pos.y = this.fy + 1.7; this.jaw = 0; this.pitch = 0; this.lift = 0; this.beat = 1; const B = this.b = new THREE.Group(), Z = 1.55; this.g.add(B); B.scale.setScalar(Z);
    const hide = (x, y, z) => C(0xe4e6e2).lerp(C(0x5c6a76), smooth(-.25, .55, y)).lerp(C(0x1e262e), (y > -.1 ? spots(x, y, z, 4.2, .2) : spots(x, y, z, 5, .3)) ? .8 : 0), sk = this.mat({ roughness: .3, side: 2, emissive: 0x3a5a78, emissiveIntensity: .25 }, { rim: .55, clear: 1 });
    this.mesh(merge([body([[.55, .3, .3, .02], [.2, .36, .36], [-.3, .56, .54], [-1, .5, .48], [-1.8, .27, .25], [-2.4, .1, .09], [-2.5, .04, .04]], hide, 70, 44)]), sk, [0, 0, 0], B); this.fins = [1, -1].map(q => { const f = paddle(1.05, .27, 0x44525e, 0x1e262e); if (q < 0) { f.scale(-1, 1, 1); f.index.array.reverse(); } return this.mesh(f, sk, [q * .46, -.2, -.25], B); }); this.tail = new THREE.Group(); this.tail.position.set(0, 0, -2.35); B.add(this.tail); this.mesh(merge(pair(.7, .22, 0x44525e, 0x1e262e, .03, 0, 0, 1.2, 0)), sk, [0, 0, 0], this.tail);
    // A long reptile of a head that opens much too far.
    const hd = this.hd = new THREE.Group(); hd.position.set(0, .04, .45); B.add(hd); this.mesh(body([[1.02, .02, .02, .02], [.95, .17, .11, .02], [.6, .24, .16, .05], [.25, .34, .27, .05], [-.1, .33, .32, 0], [-.3, .28, .28, 0]], (x, y, z) => y < -.45 ? C(0xe8e6da) : hide(x, y, z), 44, 36), sk, [0, 0, 0], hd); const tm = this.mat({ roughness: .2 }); this.eye = this.mat({ emissive: 0xff9040, emissiveIntensity: .2, roughness: .1 }); for (const q of [-1, 1]) { this.mesh(paint(ball(.075, 16, 12), 0x2a1408), this.eye, [q * .195, .16, .5], hd); this.mesh(paint(ball(.02, 8, 6), 0xffffff), tm, [q * .235, .205, .56], hd); } this.mesh(paint(ball(.06, 12, 8).scale(1.3, .7, .7), 0x14100e), tm, [0, .09, 1], hd);
    const lo = this.lo = new THREE.Group(); lo.position.set(0, -.08, .1); hd.add(lo); const jw = ball(1, 28, 14); warp(jw, v => { v.x *= .22 * (1 - Math.max(0, v.z) * .2); v.y *= .1; v.z = v.z * .43 + .42; if (v.y > .02) v.y = .02; }); this.mesh(paint(jw, (x, y) => y > .01 ? C(0xc84a5a) : C(0xe4e2d8)), sk, [0, -.05, 0], lo); const U = [], L = []; for (const q of [-1, 1]) for (let i = 0; i < 6; i++) { const big = i === 1, h = big ? .2 : .1, c = new THREE.ConeGeometry(big ? .036 : .03, h, 6); U.push(paint(c.clone().rotateX(Math.PI).translate(q * (.09 + i * .02), -.1, .92 - i * .115), 0xfffbea)); L.push(paint(c.translate(q * (.08 + i * .02), .03, .8 - i * .11), 0xfffbea)); } this.mesh(merge(U), tm, [0, 0, 0], hd); this.mesh(merge(L), tm, [0, 0, 0], lo);
    this.spheres = [{ pos: this.pos, r: 1.25, owner: this }, ...[1.7, -1.9].map(d => ({ d, pos: V(), r: 1, owner: this }))];
    const fg = make.floe(2); this.fall = Array.from({ length: 8 }, () => { const m = this.mesh(fg, iceM(), [0, -90, 0], g.world.g); m.scale.set(1.5, 2, 1.5); m.visible = false; return { m, t: -1 }; }); this.seg = this.fall.map(f => ({ m: f.m, loose: true }));
  }
  drop(x, z, t) { const f = this.fall.find(f => f.t === -1); if (!f) return; this.game.mark({ x, z, r: 2, t }); f.t = f.max = t; f.m.position.set(x, this.fy + 30, z); f.m.scale.set(1.5, 2, 1.5); f.m.visible = true; }
  *script() {
    const g = this.game, p = g.prey; let i = 0; yield* this.wait(.4);
    for (; ;) {
      const k = (this.rage ? ['charge', 'breach', 'song', 'breach', 'charge'] : ['charge', 'song', 'breach'])[i % (this.rage ? 5 : 3)], s = i++ % 2 ? 1 : -1; this.touch = 1; yield* this.wait(this.rage ? .6 : 1.2, dt => { const a = Math.atan2(this.pos.x - this.c.x, this.pos.z - this.c.z) + s * .5, x = this.c.x + Math.sin(a) * 13, z = this.c.z + Math.cos(a) * 13; this.face(dt, 5, Math.atan2(x - this.pos.x, z - this.pos.z)); this.pos.addScaledVector(this.dir(), 11 * dt); this.wall(3); });
      if (k === 'charge') { // three rushes. After the last one she keeps sliding
        for (let n = this.rage ? 4 : 3; n--;) { yield* this.wait(.32, dt => { this.face(dt, 13); this.jaw = damp(this.jaw, .5, 10, dt); }); this.yaw = Math.atan2(p.pos.x - this.pos.x, p.pos.z - this.pos.z); const last = !n, len = last ? 40 : 17; g.sound.play('warn', 1, this.pos); g.mark({ line: 1, x: this.pos.x, z: this.pos.z, yaw: this.yaw, w: 2.8, len, t: .52 }); yield* this.wait(.52); const d = this.dir(); let far = 0; this.beat = 3.5; g.sound.play('dash', 1, this.pos); while (far < len - 2) { const dt = yield; this.pos.addScaledVector(d, 28 * dt); far += 28 * dt; this.jaw = far > len - 6 && !last ? 0 : 1; if (Math.random() < .8) g.gfx.parts.emit(this.pos.x, this.pos.y, this.pos.z, 0, .5, 0, .26, 0xffffff, .6, 1); if (this.wall(2.6) && far > 4) break; } this.beat = 1; this.jaw = 0; g.sound.play('clink', 1, this.pos); if (!last) yield* this.wait(.1); }
        this.crash(.6); g.ui.toast('She has knocked herself silly on the ice', 'silly'); this.lean = 1; yield* this.open(3.2); this.lean = 0;
      } else if (k === 'breach') { // up through the ice, and down where you are
        for (let n = this.rage ? 3 : 2; n--;) {
          this.touch = 0; g.sound.play('jump', 1, this.pos); let t = 0; yield* this.wait(.65, dt => { t += dt; this.pitch = damp(this.pitch, -1.35, 10, dt); this.lift += 38 * dt; }); this.away = true; yield* this.wait(this.rage ? .35 : .6); const x = p.pos.x, z = p.pos.z; this.pos.x = x; this.pos.z = z; this.wall(3); g.mark({ x: this.pos.x, z: this.pos.z, r: 3.3, t: .85 }); g.sound.play('warn', 1, this.pos); if (this.rage) for (let j = 0; j < 4; j++) { const a = j * 1.57 + Math.random(), q = 6 + Math.random() * 4; this.drop(this.pos.x + Math.sin(a) * q, this.pos.z + Math.cos(a) * q, 1); }
          this.pitch = 1.35; this.away = false; yield* this.wait(.85, (dt, l) => { this.lift = 26 * Math.max(0, l / .85) ** 1.4; }); this.lift = 0; this.touch = 1; this.crash(.7); g.wave(this.pos.x, this.fy, this.pos.z, 19, 15); g.each(q => { if (Math.hypot(q.pos.x - this.pos.x, q.pos.z - this.pos.z) < 3.1 && q.pos.y < this.fy + 2.6) q.hurt(1, this.pos); }); yield* this.wait(.4, dt => { this.pitch = damp(this.pitch, 0, 8, dt); });
        } this.pitch = 0; this.lean = 1; yield* this.open(2.9); this.lean = 0;
      } else { // leopard seals do sing, for hours. This one brings the ceiling down
        yield* this.wait(.7, dt => { const dx = this.c.x - this.pos.x, dz = this.c.z - this.pos.z, d = Math.hypot(dx, dz); if (d > 1.5) { this.face(dt, 8, Math.atan2(dx, dz)); this.pos.addScaledVector(this.dir(), Math.min(17, d * 4) * dt); } }); const N = this.rage ? 4 : 3;
        for (let w = 0; w < N; w++) { this.pitch = -.4; this.jaw = 1; const f = [392, 494, 330, 587][w % 4]; g.sound.tone(f, f * .55, .9, .16, 'sine', 0, g.sound.sfx, .8); g.sound.tone(f * 1.5, f * .8, .8, .06, 'triangle', .05, g.sound.sfx, .8); g.gfx.rings.spawn(this.pos, 1, 13, .7, 0x9ae0ff); const a0 = w * .35, n = this.rage ? 13 : 11; for (let j = 0; j < n; j++) { const y = a0 + j / n * 6.283; T.copy(this.pos).setY(this.fy + .85); g.shoot({ pos: T, vel: V(Math.sin(y) * 8.6, 0, Math.cos(y) * 8.6), r: .36, dmg: 1, life: 3, color: 0xbfeaff, spine: true, size: 1.8 }); } this.drop(p.pos.x, p.pos.z, 1.05); yield* this.wait(.8, dt => { this.yaw += dt * .9; this.jaw = .8 + Math.sin(this.t * 24) * .2; }); }
        this.pitch = 0; this.jaw = .4; yield* this.open(2.7); this.jaw = 0;
      }
      yield* this.wait(.25);
    }
  }
  anim(dt) {
    const g = this.game; this.h = damp(this.h, this.vul ? 1.25 : this.alt, 6, dt); this.pos.y = this.fy + this.h + this.lift + Math.sin(this.t * 1.8) * .08; const d = this.dir(), c = Math.cos(this.pitch), sn = -Math.sin(this.pitch); for (const s of this.spheres) if (s.d) s.pos.copy(this.pos).addScaledVector(d, s.d * c).setY(this.pos.y + s.d * sn); this.tilt = damp(this.tilt || 0, this.lean ? .6 + Math.sin(this.t * 5) * .15 : 0, 6, dt); this.b.visible = !this.away;
    this.b.rotation.set(this.pitch, this.yaw, this.tilt, 'YXZ'); this.hd.rotation.set(this.lean ? Math.sin(this.t * 4) * .2 : 0, Math.sin(this.t * 2.2) * .1, this.lean ? Math.sin(this.t * 3) * .3 : 0); this.lo.rotation.x = damp(this.lo.rotation.x, clamp(this.jaw, 0, 1) * .85, 18, dt); this.eye.emissiveIntensity = this.vul ? 1.8 : .2; this.fins.forEach((f, i) => { const q = i ? -1 : 1; f.rotation.set(0, q * -(.5 + Math.sin(this.t * 3 * this.beat) * .25), q * -(.3 + Math.sin(this.t * 3 * this.beat + .6) * .35)); }); this.tail.rotation.y = Math.sin(this.t * 6 * this.beat) * .4;
    for (const f of this.fall) if (f.t !== -1) { f.t -= dt; const m = f.m; if (f.t > 0) { const k = f.t / f.max; m.position.y = this.fy + 1 + k * k * 26; m.rotation.x += dt * 2; m.rotation.z += dt; } else { m.visible = false; f.t = -1; g.sound.play('clink', .8, m.position); g.gfx.parts.burst(m.position, 20, { speed: 8, size: .5, color: 0xd8f2ff, life: .7, up: 2 }); g.gfx.shake = Math.max(g.gfx.shake, .22); if (this.on && !this.dead) g.each(p => { if (Math.hypot(p.pos.x - m.position.x, p.pos.z - m.position.z) < 1.9 && p.pos.y < this.fy + 2.3) p.hurt(1, m.position.clone()); }); } }
    if (this.dead) for (const f of this.fall) { f.m.visible = false; f.t = -1; }
  }
}
export const ICY = { leopard: Leopard };

const cod = () => fish({ h: .14, w: .09, deep: .32, n: 22, rad: 14, at: (z, y) => C(0xf0f0e4).lerp(C(0x8a7e5c), smooth(-.3, .5, y)).lerp(C(0x4a4430), y > 0 && spots(z, y * .3, 1, 16, .15) ? .8 : 0), tail: forked(0x5a5440, .15, -.8), fins: [[[[.24, .13], [.16, .24], [.06, .13]], 0x6a6248], [[[.02, .13], [-.06, .22], [-.18, .1]], 0x6a6248], [[[-.22, .08], [-.3, .16], [-.4, .05]], 0x6a6248]], eye: .04, eyeAt: [.44, .2] });
let k0; export const POLAR = [{ geo: () => k0 ||= cod(), n: 26, size: 1.1 }];

/** Ice above, ice at the sides, ice underfoot, and the animals that don't mind. */
export function arctic(W, geo) {
  const p = W.path, F = W.def.surface, r = rng(W.def.seed + 7), im = iceM(), cave = s => W.def.items.some(i => i[0] === 'cave' && s > i[1] - 6 && s < i[2] + 6);
  for (const k of [1, 2, 3]) W.scatter(geo('floe', k), im, 150, { u: [-9, 34], size: [1.6, 6.5], steep: 0, hang: true, lean: .03, shadow: false });
  for (const k of [1, 2, 3, 4]) W.scatter(geo('hummock', k), im, 62, { u: [.6, 15], size: [.6, 2.3], steep: .06, y: -.3, bias: 1.3, lean: .3 }); for (const k of [1, 2]) { W.scatter(geo('brinicle', k), im, 55, { u: [-5, 16], size: [.6, 1.5], steep: 0, hang: true, shadow: false }); W.scatter(geo('hummock', k), im, 16, { in: true, min: 6, size: [.14, .32], lean: .5 }); }
  const soft = vc({ side: 2 }, { sway: 'soft', rim: .3 }); W.scatter(geo('anemone', 46, 1), soft, 60, { u: [-1.4, 6], size: [.3, .75], cols: [0xff9a7a, 0xffe0c0, 0xd86a8a], steep: .4 }); for (const k of [1, 2]) W.scatter(geo('fan', k), soft, 44, { u: [-1, 6], size: [.4, 1], cols: [0xe85a6a, 0xffb07a, 0xf8f0e0], steep: .35 }); W.scatter(geo('sponge', 1), vc({}, { rim: .2 }), 60, { u: [-1.2, 6], size: [.4, .9], cols: [0xffd88a, 0xf0f0e8, 0xe89a7a], steep: .4 });
  // The slippery stretches: a skin of ice over the bottom, so you can see where they are.
  const sheen = vc({ roughness: .05, side: 2, transparent: true, opacity: .8, emissive: 0x2a86c0, emissiveIntensity: .12 }, { rim: .5, bump: .25 }); for (const [k, s0, s1] of W.def.items) if (k === 'ice') { const nu = 20, ns = Math.ceil(s1 - s0), pos = [], col = [], ix = []; for (let i = 0; i <= ns; i++) for (let j = 0; j <= nu; j++) { const s = lerp(s0, s1, i / ns) + (i % ns ? 0 : Math.sin(j * 2.1) * .6), w = p.width(s) + 1.2, u = lerp(-w, w, j / nu), q = p.P(s, u), a = noise3(q.x * .5, 2, q.z * .5), c = C(0x4a9cc8).lerp(SNOW, .22 + a * .7 + (Math.abs(noise3(q.x * .9, 7, q.z * .9)) < .05 ? .4 : 0)); pos.push(q.x, W.ground(q.x, q.z) + .06, q.z); col.push(c.r, c.g, c.b); if (i < ns && j < nu) { const o = i * (nu + 1) + j; ix.push(o, o + 1, o + nu + 1, o + 1, o + nu + 2, o + nu + 1); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(ix); g.computeVertexNormals(); const m = W.mesh(g, sheen, 0, 0, 0); m.castShadow = false; }
  // Penguins, in a hurry. Each bird follows the one in front through long loops, trailing bubbles.
  const N = 14, pen = new THREE.InstancedMesh(geo('penguin'), vc({ roughness: .35, side: 2 }, { rim: .35 }), N); pen.frustumCulled = false; pen.castShadow = true; W.g.add(pen);
  const way = (d, k, o) => { const s = clamp(d, 2, p.len - 2), q = p.P(s, Math.sin(d * .06 + k * .4) * (p.width(s) + 1) + Math.sin(k * 5) * 1.6); return o.set(q.x, Math.min(F - 1.6, p.floor(s) + (cave(s) ? 4.5 : 6.5) + Math.sin(d * .085 + k * .3) * (cave(s) ? 1 : 3) + Math.cos(k * 3) * .8), q.z); }, a = V(), b = V();
  // Seals: they come and have a look at you, turn over, and lose interest.
  const seals = Array.from({ length: 5 }, (_, i) => { const m = W.mesh(geo('seal'), vc({ roughness: .3, side: 2 }, { rim: .4 }), 0, 0, 0, 0, 1.15 + (i % 3) * .15); m.rotation.order = 'YXZ'; return { m, s: (i + .6) / 5 * p.len, o: i * 1.9, v: V(), pos: null, roll: 0 }; });
  let lead = 40, t = 0; W.locals = (dt, hero) => {
    t += dt; const n = p.nearest(hero.x, hero.z); lead += dt * 11; if (lead > n.s + 75 || lead < n.s - 60) lead = Math.max(-25, n.s - 45); const parts = W.gfx.parts;
    for (let i = 0; i < N; i++) { const d = lead - i * 1.9 - (i % 3) * .6; way(d, i % 5, a); way(d + .7, i % 5, b); D.subVectors(b, a); const y = Math.atan2(D.x, D.z), hid = d < 3 || d > p.len - 3; pen.setMatrixAt(i, M.compose(a, Q.setFromEuler(E.set(-Math.asin(clamp(D.y / (D.length() || 1), -1, 1)), y, Math.sin(t * 7 + i) * .3, 'YXZ')), S.setScalar(hid ? .001 : .85))); if (!hid && Math.random() < dt * 16) parts.emit(a.x, a.y, a.z, 0, .5, 0, .12 + Math.random() * .1, 0xffffff, .9, 1); } pen.instanceMatrix.needsUpdate = true;
    for (const q of seals) { const far = Math.abs(q.s - n.s); q.m.visible = far < 85; if (!q.m.visible) { q.pos = null; continue; } const see = far < 26 && Math.sin(t * .22 + q.o) > -.2, c = see ? p.P(clamp(n.s + 5, 0, p.len), 0) : p.P(q.s, 0), R = see ? 6.5 : 8, w = t * (see ? .5 : .3) + q.o; T.set(c.x + Math.sin(w) * R, Math.min(F - 1.8, p.floor(see ? n.s : q.s) + 5.4 + Math.sin(t * .6 + q.o) * 1.6), c.z + Math.cos(w) * R); if (!q.pos) q.pos = T.clone(); D.subVectors(T, q.pos); const l = D.length() || 1, v = Math.min(l * 1.4, 6.5); q.v.lerp(D.multiplyScalar(v / l), 1 - Math.exp(-2 * dt)); q.pos.addScaledVector(q.v, dt); q.pos.y = Math.max(q.pos.y, W.ground(q.pos.x, q.pos.z) + 1.3); q.m.position.copy(q.pos); const h = Math.hypot(q.v.x, q.v.z); if (h > .3) q.m.rotation.y += wrapAngle(Math.atan2(q.v.x, q.v.z) - q.m.rotation.y) * Math.min(1, dt * 3); q.m.rotation.x = damp(q.m.rotation.x, -clamp(q.v.y * .18, -.7, .7), 4, dt); q.m.rotation.z = Math.sin(t * .35 + q.o) > .75 ? damp(q.m.rotation.z, 3.1, 1.6, dt) : damp(q.m.rotation.z, 0, 1.6, dt); }
  };
}
