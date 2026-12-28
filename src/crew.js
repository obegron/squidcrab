// Who is still on board: sailors whose watch never ended, stokers who never left the boilers, and the captain.
import * as THREE from 'three';
import { std, U } from './gfx.js';
import { make, merge, paint, tube, warp, V } from './flora.js';
import { ball } from './heroes.js';
import { damp, lerp, smooth, clamp, noise3, wrapAngle } from './path.js';
import { GEO, STAT } from './enemies.js';
import { Local, KINDS } from './locals.js';
import { Boss } from './bosses.js';
import { ROOMS, inner, room } from './hull.js';

const C = c => new THREE.Color(c), T = V(), D = V(), TAU = Math.PI * 2, PALE = 0xbffff0, TEAL = 0x2ad0b0, AMBER = 0xffa53a;
const box = (w, h, d, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z), cyl = (a, b, h, n = 18, open = false) => new THREE.CylinderGeometry(a, b, h, n, 1, open), blob = (r, sx, sy, sz, x, y, z, c, d) => paint(ball(r, 20, 14).scale(sx, sy, sz), c, d).translate(x, y, z);
/** Something seen through itself: bright at the edges, gone in the middle. `k` fades it in. */
export const spirit = (k = { value: 1 }, c = 0x5affd8, o = {}) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: 2, blending: THREE.AdditiveBlending, uniforms: { k, c: { value: C(c) }, t: U.uTime, base: { value: o.base ?? .12 } }, vertexShader: 'varying vec3 n, e, w; void main(){ vec4 q = vec4(position, 1.); w = (modelMatrix * q).xyz; n = normalMatrix * normal; q = modelViewMatrix * q; e = q.xyz; gl_Position = projectionMatrix * q; }', fragmentShader: 'uniform vec3 c; uniform float k, t, base; varying vec3 n, e, w; void main(){ float f = 1. - abs(dot(normalize(n), normalize(e))), d = length(e); float m = .75 + .25 * sin(w.y * 2.3 - t * 1.7 + sin(w.x * .9 + t * .6) * 2.); gl_FragColor = vec4(c * (base + f * f * .75) * m * k * exp(-d * .018), 1.); }' });
/** A coat with nobody's feet under it. */
const skirt = (r0, r1, h, y, seed, n = 9) => { const g = new THREE.CylinderGeometry(r0, r1, h, 44, 12, true); warp(g, v => { const a = Math.atan2(v.z, v.x), q = (h / 2 - v.y) / h, f = 1 + Math.sin(a * n + seed) * .1 * q; v.x *= f; v.z *= f; if (q > .98) v.y += Math.abs(Math.sin(a * n * .5 + seed)) * h * .32 + noise3(Math.cos(a) * 3, seed, Math.sin(a) * 3) * h * .16; }); return g.translate(0, y, 0); };
make.shipslantern = (k = 1) => merge([paint(cyl(.2, .24, .1), 0xc89040).translate(0, -.3, 0), paint(cyl(.08, .22, .14), 0xc89040).translate(0, .33, 0), ...[0, 1, 2, 3].map(i => paint(cyl(.018, .018, .56, 5), 0x8a5a20).translate(Math.cos(i * 1.571) * .2, 0, Math.sin(i * 1.571) * .2)), paint(new THREE.TorusGeometry(.13, .02, 6, 18), 0xc89040).translate(0, .46, 0)]).scale(k, k, k);

Object.assign(STAT, { shade: { hp: 3, r: .95, y: 1.05, pearls: 5 }, stoker: { hp: 3.4, r: 1, y: 1.1, pearls: 6 } });
Object.assign(GEO, {
  shade() {
    const L = [paint(skirt(.36, .62, 1.3, -.35, 1), 0x7ad8cc, 0xdffff6), blob(.4, 1, .8, .7, 0, .34, 0, 0xd8fff4), blob(.27, 1, 1.05, 1, 0, .86, .06, 0xeafff8), paint(ball(.3, 18, 10).scale(1, .75, 1).translate(0, 1.02, 0), 0x4a9a98), paint(new THREE.TorusGeometry(.27, .06, 8, 22).rotateX(Math.PI / 2).translate(0, .93, .02), 0x9ae8dc), blob(.07, 1, 1, 1, 0, 1.26, 0, 0xeafff8)];
    for (const q of [-1, 1]) L.push(blob(.065, 1, 1.4, .7, q * .1, .86, .3, 0x06282a), paint(tube(q > 0 ? [V(.36, .4, 0), V(.6, .3, .3), V(.5, .62, .7)] : [V(-.36, .4, 0), V(-.62, .1, .16), V(-.52, -.12, .46)], .12, .07, 10, 7), 0xc0f4e8)); L.push(blob(.06, 1.5, .6, .6, 0, .72, .29, 0x06282a)); return merge(L);
  },
  stoker() {
    const L = [paint(skirt(.52, .68, 1.2, -.4, 4, 7), 0x5a4038, 0xc89878), blob(.56, 1.05, .85, .8, 0, .32, 0, 0xd8a888), blob(.27, 1, 1, 1, 0, .92, .08, 0xf0c8a8), paint(new THREE.TorusGeometry(.26, .07, 8, 20).rotateX(1.4).translate(0, .62, .04), 0xd8402a), blob(.2, 1.1, .8, .7, 0, .78, .26, 0x3a2420)];
    for (const q of [-1, 1]) L.push(blob(.06, 1, 1.2, .7, q * .1, .97, .32, 0xffe07a), paint(tube([V(q * .5, .45, 0), V(q * .75, .1, .3), V(q * .3, .05, .75)], .16, .11, 10, 8), 0xe0b090)); L.push(paint(cyl(.04, .04, 1.9, 7).rotateX(1.2).translate(0, .05, .8), 0x6a4a2a), paint(box(.5, .06, .55, 0, .35, 1.75), 0x4a5054)); return merge(L);
  },
});
const ghostly = (e, o = 1) => std(0xffffff, { vertexColors: true, transparent: true, opacity: o, side: 2, roughness: .5, emissive: TEAL, emissiveIntensity: .32 }, { rim: 1.1, flash: e.flash });
/** Stays in the room it haunts. `z` is as far as the walls let it. */
function haunt(e, mx, mz, dt) { const r = e.zone, k = e.calm ? 5 : 6; e.vel.x = damp(e.vel.x, mx, k, dt); e.vel.z = damp(e.vel.z, mz, k, dt); e.pos.x = clamp(e.pos.x + e.vel.x * dt, r.x0 + 1, r.x1 - 1); const w = inner(e.pos.x) - 1; e.pos.z = clamp(e.pos.z + e.vel.z * dt, -w, w); }

/** Drifts about faint and out of reach, straight through the furniture. To strike, it has to light its lantern, and then it is as solid as you are. */
class Shade extends Local {
  build() { this.m.material = ghostly(this); this.zone = ROOMS[this.room] || ROOMS.mess; this.lamp = new THREE.Mesh(new THREE.SphereGeometry(.17, 14, 10), std(AMBER, { emissive: AMBER, emissiveIntensity: 0, roughness: .2 })); this.lamp.position.set(.5, .3, .78); const c = new THREE.Mesh(make.shipslantern(.85), std(0xffffff, { vertexColors: true, metalness: .5, roughness: .4 })); this.lamp.add(c); this.g.add(this.lamp); this.k = .2; this.st = 'drift'; this.cd = 1.2 + Math.random(); this.side = Math.random() < .5 ? 1 : -1; }
  get solid() { return this.k > .55 || this.calm; }
  guarded(from, o) { if (this.solid) return false; if (!o.quiet) this.game.ui.hint('shade'); return true; }
  update(dt) {
    if (!this.begin(dt)) return; const g = this.game, W = g.world, H = g.player.pos, near = this.sees && this.d < 15 && room(H.x, H.z, H.y) === this.room, lit = W.lit?.(this.room); let mx = 0, mz = 0, k = lit ? .62 : .2; this.cd -= this.calm ? 0 : dt;
    if (this.calm) k = 1;
    else if (this.st === 'drift') { const to = near ? null : this.home, x = to ? to.x - this.pos.x : this.dx, z = to ? to.z - this.pos.z : this.dz, l = Math.hypot(x, z) || 1; if (near) { const v = l > 4 ? 3.6 : l < 2.6 ? -2.4 : 0; mx = x / l * v - z / l * 2.4 * this.side; mz = z / l * v + x / l * 2.4 * this.side; if (this.cd <= 0 && l < 6 && !g.enemies.some(e => e !== this && e.alive && e.kind === 'shade' && (e.st === 'lift' || e.st === 'lunge') && e.pos.distanceTo(this.pos) < 12)) { this.st = 'lift'; this.cd = .72; g.sound.play('warn', .8, this.pos); g.gfx.rings.spawn(this.pos, .3, 1.6, .4, AMBER); } } else if (l > .8) { mx = x / l * 1.6; mz = z / l * 1.6; } }
    else if (this.st === 'lift') { k = 1; if (this.cd > .2) this.aim = Math.atan2(this.dx, this.dz); if (this.cd <= 0) { this.st = 'lunge'; this.cd = .42; g.sound.play('swing', 1, this.pos); } }
    else if (this.st === 'lunge') { k = 1; mx = Math.sin(this.aim) * 15; mz = Math.cos(this.aim) * 15; if (this.cd <= 0) { this.st = 'rest'; this.cd = lit ? 2.1 : 1.6; } }
    else { k = 1; if (this.cd <= 0) { this.st = 'drift'; this.cd = 1.5 + Math.random() * 1.3; this.side *= -1; } }
    this.k = damp(this.k, k, 7, dt); haunt(this, mx, mz, dt); this.pos.y = this.fy + this.yo + Math.sin(this.t * 1.9) * .16; const a = this.st === 'lift' || this.st === 'lunge' ? this.aim ?? this.yaw : near ? Math.atan2(this.dx, this.dz) : this.vel.lengthSq() > .3 ? Math.atan2(this.vel.x, this.vel.z) : this.yaw; this.yaw += wrapAngle(a - this.yaw) * Math.min(1, dt * 9); this.settle();
    this.m.material.opacity = this.k * .9 + .06; this.m.castShadow = this.k > .5; const on = ['lift', 'lunge', 'rest'].includes(this.st) ? 1 : 0; this.lamp.material.emissiveIntensity = damp(this.lamp.material.emissiveIntensity, on * (this.st === 'rest' ? 1.1 : 2.6), 10, dt); this.lamp.position.y = damp(this.lamp.position.y, this.st === 'lift' ? 1.15 : .3, 8, dt); this.lamp.visible = this.k > .3; if (this.solid) this.touch(this.st === 'lunge');
  }
}
/** Keeps the fire going. Throws the coal at whoever comes to turn it off. */
class Stoker extends Local {
  build() { this.m.material = std(0xffffff, { vertexColors: true, transparent: true, opacity: .92, side: 2, roughness: .6, emissive: 0xff5a18, emissiveIntensity: .22 }, { rim: .9, flash: this.flash }); this.st = 'idle'; this.cd = 1.4; }
  update(dt) {
    if (!this.begin(dt)) return; const g = this.game, near = this.sees && this.d < 21 && Math.abs(this.dy) < 5; if (!this.calm) this.cd -= dt;
    if (this.st === 'idle' && near && this.cd <= 0) { this.st = 'aim'; this.cd = .75; g.sound.play('charge', .7, this.pos); }
    else if (this.st === 'aim' && !this.calm && this.cd <= 0) { this.st = 'idle'; this.cd = 2.5; g.sound.play('shot', 1, this.pos); const y = Math.atan2(this.dx, this.dz), n = Math.min(1.1, this.d / 13); for (const q of [-.2, 0, .2]) { T.copy(this.pos); T.x += Math.sin(y) * 1.2; T.z += Math.cos(y) * 1.2; T.y += .5; g.shoot({ pos: T, vel: V(Math.sin(y + q) * 12, (this.dy - .5) / Math.max(.5, n), Math.cos(y + q) * 12), r: .32, dmg: 1, life: 2.2, color: 0xff7a20, size: 1.35 }); } }
    this.vel.multiplyScalar(Math.exp(-5 * dt)); D.subVectors(this.home, this.pos).setY(0); this.pos.x += (this.vel.x + D.x * 1.5) * dt; this.pos.z += (this.vel.z + D.z * 1.5) * dt; this.pos.y = this.fy + this.yo + Math.sin(this.t * 2.2) * .08; if (near) this.yaw += wrapAngle(Math.atan2(this.dx, this.dz) - this.yaw) * Math.min(1, dt * 6); this.settle(); this.m.rotation.x = damp(this.m.rotation.x, this.st === 'aim' ? -.5 : .08, 9, dt); this.m.material.emissiveIntensity = damp(this.m.material.emissiveIntensity, this.st === 'aim' ? .9 : .22, 8, dt); if (Math.random() < dt * 5) g.gfx.parts.emit(this.pos.x, this.pos.y + 1, this.pos.z, 0, 1.6, 0, .14, 0xff8a30, .9); this.touch(false);
  }
}
Object.assign(KINDS, { shade: Shade, stoker: Stoker });

/** Captain Vane. He turned the wheel himself, and has been on watch ever since. */
class Vane extends Boss {
  constructor(g) {
    super(g, 40); this.top = 4.2; this.touch = 0; this.k = 1; this.arm = .4; this.lift = .5; this.at = V(); this.spheres = [{ pos: this.at, r: 1.7, owner: this }]; this.trick = 0;
    const M = this.skin = this.mat({ transparent: true, opacity: .95, side: 2, emissive: TEAL, emissiveIntensity: .3 }, { rim: 1 }), B = this.b = new THREE.Group(); this.g.add(B); const navy = 0x1c3a5c, gold = 0xffcf6a, face = 0xc8fff0, L = [];
    L.push(paint(skirt(.72, 1.35, 2.3, 1.25, 2, 11), 0x2a5a6a, navy), blob(.95, 1.05, 1.05, .72, 0, 2.75, 0, navy, 0x2c5478), blob(.5, .95, 1.1, 1, 0, 3.85, .1, face), paint(skirt(.76, 1.0, .5, 2.2, 5, 5), gold));
    for (const q of [-1, 1]) { L.push(blob(.4, 1.15, .4, .9, q * .88, 3.28, 0, gold)); for (let i = 0; i < 6; i++) L.push(paint(cyl(.035, .02, .3, 5), gold).translate(q * (.62 + i * .1), 3.08, .24 - Math.abs(i - 2.5) * .06)); for (let i = 0; i < 4; i++) L.push(blob(.07, 1, 1, .5, q * .3, 3.1 - i * .32, .68 - i * .015, gold)); L.push(blob(.12, 1, .8, .6, q * .2, 3.95, .52, 0xfff0a0)); L.push(paint(tube([V(q * .08, 4.12, .58), V(q * .34, 4.18, .5)], .06, .03, 5, 6), 0xf4fffa)); }
    // The beard is eelgrass. It was not always.
    for (let i = 0; i < 17; i++) { const a = (i - 8) * .16, l = 1.35 - Math.abs(i - 8) * .06; L.push(paint(tube([V(Math.sin(a) * .42, 3.62, .1 + Math.cos(a) * .4), V(Math.sin(a) * .56, 3.62 - l * .45, .36 + Math.cos(a) * .46), V(Math.sin(a) * .5 + Math.sin(i * 2.3) * .12, 3.6 - l, .3 + Math.cos(a) * .4)], .085, .02, 10, 5), 0x9affd0, 0x2a9a7a)); }
    // The hat, worn across.
    const hat = ball(.98, 34, 14); warp(hat, v => { v.y = Math.max(v.y, -.05) * (.95 + Math.abs(v.x) * -.25); v.z *= .42; v.x *= 1.25; v.y += v.x * v.x * .2; }); L.push(paint(hat, 0x14283e, 0x24486a).translate(0, 4.2, .02), paint(tube([V(-1.15, 4.46, .1), V(-.6, 4.3, .44), V(0, 4.24, .5), V(.6, 4.3, .44), V(1.15, 4.46, .1)], .05, .05, 24, 6), gold), blob(.15, 1, 1, .5, 0, 4.7, .46, gold)); this.mesh(merge(L), M, [0, 0, 0], B);
    const sleeve = q => paint(tube([V(0, 0, 0), V(q * .3, -.45, .25), V(q * .18, -.75, .8)], .27, .2, 12, 9), navy), hand = q => blob(.2, 1, 1, 1, q * .18, -.78, .92, face);
    this.right = new THREE.Group(); this.right.position.set(.95, 3.15, 0); B.add(this.right); this.mesh(merge([sleeve(1), hand(1), paint(new THREE.TorusGeometry(.2, .05, 6, 16, 3.4), gold).translate(.18, -.6, 1.02)]), M, [0, 0, 0], this.right); this.steel = this.mat({ emissive: 0x9affec, emissiveIntensity: .7, metalness: .3, roughness: .2 }, {}); const sw = new THREE.Shape(); sw.moveTo(-.1, 0); sw.quadraticCurveTo(-.22, 1.5, .3, 2.9); sw.quadraticCurveTo(.2, 1.5, .14, 0); this.mesh(paint(new THREE.ExtrudeGeometry(sw, { depth: .05, bevelSize: .02, bevelThickness: .02, bevelSegments: 1 }), 0xeafffa).rotateY(-Math.PI / 2).rotateX(1.1).translate(.18, -.72, 1), this.steel, [0, 0, 0], this.right);
    this.left = new THREE.Group(); this.left.position.set(-.95, 3.15, 0); B.add(this.left); this.mesh(merge([sleeve(-1), hand(-1)]), M, [0, 0, 0], this.left); this.lamp = new THREE.Mesh(ball(.3, 18, 12), std(AMBER, { emissive: AMBER, emissiveIntensity: 1.6 })); this.lamp.position.set(-.2, -1.5, .95); this.left.add(this.lamp); this.mesh(make.shipslantern(1.6), std(0xffffff, { vertexColors: true, metalness: .5, roughness: .4 }), [0, 0, 0], this.lamp);
    this.fakes = [0, 1].map(i => { const f = { g: B.clone(true), pos: V(), at: V(), on: false }; f.g.traverse(m => { if (m.material === this.lamp.material) m.material = std(0x4affe0, { emissive: 0x1ad8c0, emissiveIntensity: .5 }); }); f.g.visible = false; g.world.g.add(f.g); f.owner = { alive: true, hit: (d, from, o = {}) => { if (!f.on || o.quiet) return false; this.poof(f); return 'clink'; } }; f.s = { pos: f.at, r: 1.7, owner: f.owner }; return f; });
    this.hook = new THREE.Mesh(make.kedge(), std(0xffffff, { vertexColors: true, metalness: .3, roughness: .5, emissive: 0x1a9a88, emissiveIntensity: .35 }, { rim: .7 })); this.hook.castShadow = true; this.hook.visible = false; g.world.g.add(this.hook); this.seg = [...this.fakes.map(f => ({ m: f.g })), { m: this.hook }]; this.anim(.016);
  }
  poof(f) { const g = this.game; f.on = false; f.g.visible = false; this.spheres = this.spheres.filter(s => s !== f.s); g.sound.play('puff', .7, f.pos); T.copy(f.at); g.gfx.parts.burst(T, 30, { speed: 5, size: .7, color: 0x6affe0, life: .8 }); }
  hit(d, from, o = {}) { if (this.trick === 1 && !o.quiet) this.trick = 2; return super.hit(d, from, o); }
  *slash(n) {
    const g = this.game, p = g.prey; while (n--) {
      yield* this.wait(this.rage ? .3 : .45, dt => { this.face(dt, 8); this.arm = damp(this.arm, 2.4, 9, dt); const d = Math.hypot(p.pos.x - this.pos.x, p.pos.z - this.pos.z); if (d > 8) this.pos.addScaledVector(this.dir(), 7 * dt); }); const yaw = this.yaw = Math.atan2(p.pos.x - this.pos.x, p.pos.z - this.pos.z), d = this.dir(); g.sound.play('warn', 1, this.pos); g.mark({ line: 1, x: this.pos.x, z: this.pos.z, yaw, w: 3.4, len: 16, t: .6 }); yield* this.wait(.6); g.sound.play('dash', 1, this.pos); this.touch = 1; let far = 0; while (far < 14) { const dt = yield, v = 28 * dt; far += v; this.arm = damp(this.arm, -.7, 16, dt); this.pos.addScaledVector(d, v); g.gfx.parts.emit(this.pos.x, this.fy + 1 + Math.random() * 2, this.pos.z, 0, .3, 0, .8, 0x5affd8, .5); if (this.wall(1.8) && far > 2) break; } this.touch = 0; g.sound.play('swing', 1.2, this.pos); yield* this.wait(.14);
    }
    g.sound.play('clink', 1, this.pos); this.stuck = true; yield* this.open(this.rage ? 2.9 : 3.4); this.stuck = false; g.sound.play('swing', .8, this.pos); yield* this.wait(.45, dt => { this.face(dt, 3); this.arm = damp(this.arm, .4, 6, dt); });
  }
  /** All guns on one side. The deck is marked where the shot will cross it. */
  *broadside() {
    const g = this.game, W = g.world; g.ui.toast(this.rage ? 'Broadside! And she’s rolling' : 'Broadside! Stand between the lines', 'vane'); g.sound.play('goblin', .8, this.pos); const roll = this.rage ? (Math.random() < .5 ? 1 : -1) : 0, n = this.rage ? 4 : 3; let gap = 3;
    for (let i = 0; i < n; i++) {
      let q; do q = 1 + Math.floor(Math.random() * 5); while (q === gap); gap = q; const side = i % 2 ? 1 : -1, at = [0, 1, 2, 3, 4, 5, 6].filter(k => k !== q && k !== q + (q < 3 ? 1 : -1)).map(k => (k - 3) * 4); W.roll = roll * (i % 2 ? -1 : 1);
      for (const x of at) g.mark({ line: 1, x: x + this.c.x, z: -13.6 * side, yaw: side > 0 ? 0 : Math.PI, w: 3.5, len: 27, t: i ? 1 : 1.25 }); yield* this.wait(i ? 1 : 1.25, dt => { this.lift = damp(this.lift, 1.5, 5, dt); this.arm = damp(this.arm, 2.2, 6, dt); this.face(dt, 3); T.set(this.c.x - 11 * side, 0, 0); this.pos.x = damp(this.pos.x, T.x, 2, dt); this.pos.z = damp(this.pos.z, 0, 2, dt); }); this.arm = -.4; g.sound.play('heavy', 1.2, this.pos); g.gfx.shake = .5;
      for (const x of at) { T.set(x + this.c.x, this.fy + .9, -14 * side); g.gfx.parts.burst(T, 10, { speed: 7, size: .9, color: 0xaafff0, life: .5 }); g.shoot({ pos: T, vel: V(0, 0, 46 * side), r: .9, dmg: 1, life: .6, color: 0x7affe4, size: 3.6 }); } g.each(p => { if (p.pos.y < this.fy + 2.4 && at.some(x => Math.abs(p.pos.x - this.c.x - x) < 1.75 + p.r * .3)) p.hurt(1, p.pos); }); yield* this.wait(.4);
    }
    W.roll = 0; yield* this.wait(.3, dt => { this.lift = damp(this.lift, .5, 5, dt); });
  }
  /** Puts out his light, and then there are three of him. Only one has a lantern that burns. */
  *three() {
    const g = this.game, p = g.prey; g.ui.toast('Which of them has a light?', 'three'); g.sound.play('ink', 1, this.pos); yield* this.wait(.5, dt => { this.k = damp(this.k, 0, 9, dt); }); const a = Math.random() * TAU, who = [this, ...this.fakes]; who.forEach((f, i) => { const q = a + i * TAU / 3; f.pos.set(this.c.x + Math.sin(q) * 9.4, f === this ? this.pos.y : this.fy + .5, this.c.z + Math.cos(q) * 9.4); if (f !== this) { f.on = true; f.g.visible = true; f.at.copy(f.pos).y = this.fy + 2.6; this.spheres.push(f.s); } }); this.trick = 1; this.lift = .5;
    let t = this.rage ? 3 : 3.8; while (t > 0 && this.trick === 1) { const dt = yield; t -= dt; this.k = damp(this.k, 1, 7, dt); this.arm = damp(this.arm, .9, 5, dt); this.face(dt, 6); }
    const won = this.trick === 2; this.trick = 0; if (won) { for (const f of this.fakes) if (f.on) this.poof(f); g.sound.play('goblin', 1, this.pos); g.hitstop(.1); this.stuck = true; yield* this.open(4.2); this.stuck = false; return; }
    const L = who.filter(f => f === this || f.on).map(f => { const y = Math.atan2(p.pos.x - f.pos.x, p.pos.z - f.pos.z); g.mark({ line: 1, x: f.pos.x, z: f.pos.z, yaw: y, w: 3.2, len: 19, t: .65 }); return { f, y }; }); g.sound.play('warn', 1, p.pos); this.arm = 2.4; yield* this.wait(.65); g.sound.play('dash', 1, this.pos); this.arm = -.6; let e = 0; while (e < 17) { const dt = yield, v = 27 * dt; e += v; for (const { f, y } of L) { f.pos.x += Math.sin(y) * v; f.pos.z += Math.cos(y) * v; g.each(p => { if (Math.hypot(p.pos.x - f.pos.x, p.pos.z - f.pos.z) < 1.9 && p.pos.y < this.fy + 3) p.hurt(1, f.pos); }); } } for (const f of this.fakes) if (f.on) this.poof(f); this.wall(1.8); yield* this.wait(.3);
  }
  /** The ship's own anchor, three times. */
  *anchor() {
    const g = this.game, p = g.prey, H = this.hook; for (let i = this.rage ? 4 : 3; i--;) { const x = p.pos.x + p.vel.x * .25, z = p.pos.z + p.vel.z * .25; g.mark({ x, z, r: 3.1, t: .95, y: this.fy }); g.sound.play('swing', 1, this.pos); H.visible = true; let e = 0; yield* this.wait(.95, dt => { e = Math.min(1, e + dt / .95); this.arm = lerp(2.6, -.4, e); this.face(dt, 4); H.position.set(lerp(this.pos.x, x, e), this.fy + 3 + Math.sin(e * Math.PI) * 6 - e * e * 3, lerp(this.pos.z, z, e)); H.rotation.set(e * 5, e * 7, 0); }); H.rotation.set(0, i, .3); H.position.set(x, this.fy, z); g.sound.play('heavy', 1, H.position); g.gfx.shake = .5; T.copy(H.position).y += .3; g.gfx.parts.burst(T, 24, { speed: 8, size: .8, color: 0xa87440, life: .8, up: 2 }); g.wave(x, this.fy, z, 11, 11); g.each(p => { if (Math.hypot(p.pos.x - x, p.pos.z - z) < 3 && p.pos.y < this.fy + 2.4) p.hurt(1, H.position); }); yield* this.wait(.3); } yield* this.wait(.3); H.visible = false;
  }
  *script() { yield* this.wait(.7, dt => this.face(dt, 5)); for (let i = 0; ; i++) { yield* this.slash(this.rage ? 3 : 2); yield* this.broadside(); yield* this.three(); yield* this.anchor(); if (this.rage && !this.told) { this.told = true; this.game.ui.toast('“Nobody leaves this ship!”'); this.game.sound.play('roar', 1, this.pos); } } }
  anim(dt) {
    const g = this.game, W = g.world, t = this.t; if (this.dead) { this.k = damp(this.k, .25, 1.5, dt); W.roll = 0; for (const f of this.fakes) if (f.on) this.poof(f); this.hook.visible = false; } this.g.visible = !!W.path.awake || this.on; if (this.stuck) { this.lift = damp(this.lift, .05, 6, dt); this.arm = damp(this.arm, -1, 14, dt); } else if (!this.trick && !this.dead && this.vul === false) this.lift = damp(this.lift, .5, 1.5, dt);
    this.pos.y = this.fy + this.lift + Math.sin(t * 1.8) * .12; this.at.set(this.pos.x, this.pos.y + 2.2, this.pos.z); this.b.rotation.set(this.stuck ? .42 : .04, this.yaw, Math.sin(t * 1.4) * .03, 'YXZ'); this.right.rotation.x = -this.arm; this.left.rotation.x = -.35 + Math.sin(t * 1.3) * .06 - (this.trick ? .7 : 0); this.lamp.material.emissiveIntensity = this.k * (this.vul ? .5 + Math.random() * .4 : 1.7 + Math.sin(t * 9) * .15); this.skin.opacity = .06 + this.k * .89; this.skin.emissiveIntensity = this.rage ? .5 : .3; this.lamp.visible = this.k > .15;
    for (const f of this.fakes) if (f.on) { const y = Math.atan2(g.player.pos.x - f.pos.x, g.player.pos.z - f.pos.z); f.g.position.set(f.pos.x, this.fy + .5 + Math.sin(t * 1.8 + f.pos.x) * .12, f.pos.z); f.g.rotation.set(.04, y, 0, 'YXZ'); f.at.set(f.pos.x, this.fy + 2.6, f.pos.z); f.g.children[1].rotation.x = -this.arm; f.g.children[2].rotation.x = -1.05; }
  }
}
/** An anchor, standing on its crown. Four metres tall. */
make.kedge = () => { const c = (x, y, z) => C(0x5a6468).lerp(C(0x8a4a26), smooth(-.1, .4, noise3(x * 2, y * 2, z * 2))), L = [paint(cyl(.16, .24, 3.4, 12).translate(0, 2, 0), c), paint(tube([V(-1.5, 1.35, 0), V(-1.05, .5, 0), V(0, .14, 0), V(1.05, .5, 0), V(1.5, 1.35, 0)], .2, .2, 28, 9), c), paint(new THREE.TorusGeometry(.36, .09, 8, 22).translate(0, 4, 0), c), paint(cyl(.12, .12, 2.4, 9).rotateX(Math.PI / 2).translate(0, 3.35, 0), c)]; for (const q of [-1, 1]) L.push(paint(new THREE.ConeGeometry(.42, .85, 4).scale(1, 1, .45).rotateZ(q * .45).translate(q * 1.5, 1.45, 0), c)); return merge(L); };
export const LOSTWATCH = { vane: Vane };
