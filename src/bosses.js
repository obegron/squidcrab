// The first four bosses; bosses2.js has the rest. Each script is a generator, so an attack reads top to bottom:
// warn, strike, then always an opening. No attack can be chained without one.
import * as THREE from 'three';
import { std, aqua } from './gfx.js';
import { merge, paint, tube, warp, V } from './flora.js';
import { damp, wrapAngle, noise3, clamp, lerp, smooth } from './path.js';
import { ball, cap } from './heroes.js';
import { spikes } from './enemies.js';

const T = V(), D = V(), C = c => new THREE.Color(c);
export class Boss {
  constructor(game, hp) {
    const W = game.world, c = W.path.at(W.path.len); this.game = game; this.max = this.hp = hp; this.c = V(c.x, W.path.floor(W.path.len), c.z); this.R = W.path.R; this.a = c.a; this.pos = this.c.clone(); this.pos.x += Math.sin(c.a) * 7; this.pos.z -= Math.cos(c.a) * 7; this.fy = this.c.y; this.g = new THREE.Group(); W.g.add(this.g); this.flash = { value: new THREE.Vector4(1, 1, 1, 0) }; this.owner = this; this.t = 0; this.yaw = Math.atan2(-Math.sin(c.a), Math.cos(c.a)); this.vul = false; this.on = false; this.dead = false; this.touch = 1; this.spheres = [{ pos: this.pos, r: 2, owner: this }]; this.window = 0;
  }
  mat(o = {}, a = {}) { return std(0xffffff, { vertexColors: true, roughness: .5, ...o }, { rim: .45, flash: this.flash, ...a }); }
  mesh(g, m, p = [0, 0, 0], par = this.g) { const e = new THREE.Mesh(g, m); e.position.set(...p); e.castShadow = e.receiveShadow = true; par.add(e); return e; }
  get rage() { return this.hp < this.max * .5; }
  start() { this.on = true; this.gen = this.script(); this.gen.next(); }
  hit(d, from, o = {}) { if (!this.on || this.dead) return false; const q = this.vul ? d : d * (o.heavy ? .4 : .15); this.hp -= q; this.flash.value.set(1, this.vul ? 1 : .8, this.vul ? 1 : .5, this.vul ? .85 : .35); if (this.vul) this.window += q; this.game.ui.boss(this); if (this.hp <= 0) { this.dead = true; this.vul = false; this.game.bossDown(this); } return this.vul || this.dead ? 'hit' : 'clink'; }
  stunFor() { if (this.vul) this.extra = 1; }
  *wait(t, f) { while (t > 0) { const dt = yield; t -= dt; f?.(dt, t); } }
  /** The opening. Closes early once it has cost a quarter of the bar, so no build can skip the fight. */
  *open(t) { this.vul = true; this.window = 0; this.extra = 0; while (t + this.extra > 0 && this.window < this.max * .26) { const dt = yield; t -= dt; if (Math.random() < dt * 14) { const a = this.t * 5; this.game.gfx.parts.emit(this.pos.x + Math.cos(a) * 1.6, this.pos.y + this.top, this.pos.z + Math.sin(a) * 1.6, 0, .4, 0, .3, 0xffe97a, .5); } } this.vul = false; }
  face(dt, k = 4, a = Math.atan2(this.game.player.pos.x - this.pos.x, this.game.player.pos.z - this.pos.z)) { this.yaw += wrapAngle(a - this.yaw) * (1 - Math.exp(-k * dt)); }
  dir() { return V(Math.sin(this.yaw), 0, Math.cos(this.yaw)); }
  wall(m) { const x = this.pos.x - this.c.x, z = this.pos.z - this.c.z, d = Math.hypot(x, z), L = this.R - m; if (d > L) { this.pos.x = this.c.x + x / d * L; this.pos.z = this.c.z + z / d * L; return true; } return false; }
  crash(k = .6) { const g = this.game; g.sound.play('heavy', 1, this.pos); g.gfx.shake = k; g.input.rumble(.9, .4, 200); T.copy(this.pos).setY(this.fy + .3); g.gfx.parts.burst(T, 30, { speed: 9, size: 1.2, color: g.world.def.pal.sandB, life: 1, kind: 2, up: 3, grow: 1.2, spread: 2 }); }
  update(dt) {
    if (this.gone) return; this.t += dt; this.flash.value.w = damp(this.flash.value.w, 0, 10, dt); if (this.on && !this.dead) { this.gen.next(dt); if (this.touch && !this.vul) this.game.each(p => { for (const s of this.spheres) if (Math.hypot(s.pos.x - p.pos.x, s.pos.y - p.pos.y - .7, s.pos.z - p.pos.z) < s.r + .55) { p.hurt(this.touch, this.pos); break; } }); } this.anim(dt); this.g.position.copy(this.pos);
  }
}

class Urchin extends Boss {
  constructor(g) {
    super(g, 27); this.top = 2.4; this.fly = 0; this.spheres[0].r = 2.35; this.pos.y = this.fy + 2.2; const b = this.b = new THREE.Group(); this.g.add(b); this.mesh(paint(ball(2, 40, 28), (x, y) => C(0x35124a).lerp(C(0x12041c), y * .3 + .5)), this.mat({}, { bump: 2 }), [0, 0, 0], b);
    this.sp = this.mesh(spikes(330, 2, 1.7, .11, 0xe86aff, 0x2a0a44, .35), this.mat({ emissive: 0xb030ff, emissiveIntensity: .12 }), [0, 0, 0], b); const L = []; for (let i = 0; i < 5; i++) { const a = i * 1.2566, t = new THREE.ConeGeometry(.24, .9, 5); t.rotateX(Math.PI); t.translate(Math.cos(a) * .42, -2.15, Math.sin(a) * .42); L.push(paint(t, 0xfff0c8)); } const mo = ball(1, 24, 12); mo.scale(1, .3, 1); mo.translate(0, -1.86, 0); L.push(paint(mo, 0xff7a2a)); this.mo = this.mesh(merge(L), this.mat({ emissive: 0xff5a10, emissiveIntensity: .3 }), [0, 0, 0], b);
    for (const s of [-1, 1]) { const e = ball(.46, 20, 14); this.mesh(paint(e, 0xffe04a), this.mat({ emissive: 0xffc020, emissiveIntensity: .9, roughness: .1 }), [s * .75, .55, 1.95], b); const p = ball(.2, 14, 10); p.scale(.6, 1.3, .6); this.mesh(paint(p, 0x0c0410), this.mat({ roughness: .1 }), [s * .7, .55, 2.36], b); const br = new THREE.CapsuleGeometry(.13, .75, 4, 8); br.rotateZ(Math.PI / 2 + s * .5); this.mesh(paint(br, 0x1c0628), this.mat(), [s * .8, 1.03, 2.15], b); }
    const cr = []; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28, k = new THREE.ConeGeometry(.24, i % 2 ? .9 : 1.35, 4); k.translate(Math.cos(a) * .95, i % 2 ? .4 : .6, Math.sin(a) * .95); cr.push(k); } cr.push(new THREE.CylinderGeometry(1.08, 1.08, .4, 30, 1, true)); this.cr = this.mesh(paint(merge(cr), 0xffc93a), std(0xffffff, { vertexColors: true, metalness: .85, roughness: .25, side: 2 }, { rim: .5 }), [0, 0, 0]); this.roll = V(); this.q = new THREE.Quaternion(); this.flip = 0; this.jit = 0;
  }
  *script() {
    const g = this.game, p = g.prey; yield* this.wait(.6); let i = 0;
    for (; ;) {
      const k = (this.rage ? ['charge', 'leap', 'volley', 'charge2'] : ['charge', 'volley', 'charge', 'leap'])[i++ % 4];
      if (k === 'charge' || k === 'charge2') for (let n = k === 'charge2' ? 2 : 1; n--;) { yield* this.wait(.35, dt => this.face(dt, 9)); g.sound.play('warn', 1, this.pos); let d = this.dir(); g.mark({ line: 1, x: this.pos.x, z: this.pos.z, yaw: this.yaw, w: 4.4, len: 36, t: .75 }); yield* this.wait(this.rage ? .6 : .8, () => { this.jit = 1; }); this.jit = 0; d = this.dir(); g.sound.play('dash', 1, this.pos); let v = 6, far = 0; while (far < 60) { const dt = yield; v = Math.min(20, v + 45 * dt); this.pos.addScaledVector(d, v * dt); far += v * dt; this.roll.copy(d).multiplyScalar(v); if (Math.random() < .6) g.gfx.parts.emit(this.pos.x, this.fy + .3, this.pos.z, 0, 2, 0, 1.3, g.world.def.pal.sandB, .8, 2, { grow: 1 }); if (this.wall(2.6) && far > 3) break; } this.roll.set(0, 0, 0); this.crash(.7); if (n) yield* this.wait(.35); else { this.flip = 1; yield* this.open(3.4); this.flip = 0; yield* this.wait(.5); } }
      else if (k === 'volley') { g.sound.play('charge', 1, this.pos); yield* this.wait(.8, dt => { this.face(dt); this.sp.material.emissiveIntensity = damp(this.sp.material.emissiveIntensity, 1.8, 5, dt); }); const N = this.rage ? 4 : 3; for (let w = 0; w < N; w++) { g.sound.play('spines', 1, this.pos); for (let j = 0; j < 16; j++) { const a = (j + w * .5) / 16 * 6.283; T.copy(this.pos).setY(this.fy + .75); g.shoot({ pos: T, vel: V(Math.sin(a) * 9.5, 0, Math.cos(a) * 9.5), r: .3, dmg: 1, life: 3, color: 0xff7aff, spine: true, size: 1.5 }); } yield* this.wait(.65); } this.sp.material.emissiveIntensity = .12; this.flip = .55; yield* this.open(2); this.flip = 0; yield* this.wait(.3); }
      else { for (let n = this.rage ? 2 : 1; n--;) { const x = p.pos.x, z = p.pos.z, x0 = this.pos.x, z0 = this.pos.z; g.sound.play('warn', 1, this.pos); g.mark({ x, z, r: 4, t: 1.05 }); let e = 0; yield* this.wait(1.05, dt => { e += dt / 1.05; const q = Math.min(1, e); this.pos.x = lerp(x0, x, smooth(0, 1, q)); this.pos.z = lerp(z0, z, smooth(0, 1, q)); this.fly = Math.sin(q * Math.PI) * 8; this.roll.set(0, 0, 6); }); this.fly = 0; this.roll.set(0, 0, 0); this.wall(2.6); this.crash(.7); g.wave(this.pos.x, this.fy, this.pos.z, 12, 17); yield* this.wait(.4); } this.flip = 1; yield* this.open(2.6); this.flip = 0; yield* this.wait(.4); }
    }
  }
  anim(dt) {
    this.pos.y = this.fy + 2.1 + this.fly + (this.vul ? -.3 : Math.sin(this.t * 2) * .08); const v = this.roll.length(); if (v > .1) { T.set(this.roll.z, 0, -this.roll.x).normalize(); this.q.setFromAxisAngle(T, v * dt / 2.3); this.b.quaternion.premultiply(this.q); } else { const e = new THREE.Euler(-this.flip * 1.9, this.yaw, 0, 'YXZ'); this.q.setFromEuler(e); this.b.quaternion.slerp(this.q, 1 - Math.exp(-9 * dt)); } this.b.position.set((Math.random() - .5) * this.jit * .2, 0, (Math.random() - .5) * this.jit * .2); const k = this.vul ? .72 : 1 + this.jit * .1; this.sp.scale.setScalar(damp(this.sp.scale.x, k, 9, dt)); this.mo.material.emissiveIntensity = damp(this.mo.material.emissiveIntensity, this.vul ? 1.8 + Math.sin(this.t * 9) * .7 : .3, 8, dt); T.set(0, 2.15, 0).applyQuaternion(this.b.quaternion); this.cr.position.copy(T).add(this.b.position); this.cr.quaternion.copy(this.b.quaternion);
  }
}

class Croc extends Boss {
  constructor(g) {
    super(g, 32); this.top = 2; this.pos.y = this.fy + 1.1; const sk = this.mat({ roughness: .7 }, { bump: 2.5 }), hide = (x, y) => C(0xd8cf98).lerp(C(0x4c5a28), smooth(-.3, .15, y)).lerp(C(0x2c3818), noise3(x * 3, y * 3, 1) * .5 + .2); this.dep = 0; this.jaw = .08; this.lean = 0; this.spin = 0;
    const H = this.head = new THREE.Group(); this.g.add(H); const sn = (len, h, y) => { const s = ball(1, 26, 16); warp(s, v => { const t = (v.z + 1) / 2; v.x *= lerp(1.05, .5, t) + (t > .85 ? .08 : 0); v.y *= h; v.z = v.z * len + len * .8; v.y += y; }); return paint(s, hide); }; this.up = new THREE.Group(); H.add(this.up); this.mesh(sn(1.75, .48, .3), sk, [0, 0, 0], this.up); this.lo = new THREE.Group(); H.add(this.lo); this.mesh(sn(1.65, .3, -.18), sk, [0, 0, 0], this.lo);
    const teeth = (d) => { const L = []; for (let i = 0; i < 11; i++) for (const s of [-1, 1]) { const t = i / 11, c = new THREE.ConeGeometry(.085, .34 + (i % 3 === 0 ? .16 : 0), 6); if (d < 0) c.rotateX(Math.PI); c.translate(s * lerp(.92, .46, t), d * .1, .5 + t * 2.4); L.push(c); } return paint(merge(L), 0xfffbe6); }; this.mesh(teeth(-1), this.mat({ roughness: .2 }), [0, .05, 0], this.up); this.mesh(teeth(1), this.mat({ roughness: .2 }), [0, 0, 0], this.lo); const mt = ball(1, 18, 10); mt.scale(.75, .12, 1.4); this.mesh(paint(mt, 0xff6a6a), this.mat({ emissive: 0xff3a3a, emissiveIntensity: .3 }), [0, -.02, 1.2], this.lo);
    for (const s of [-1, 1]) { this.mesh(paint(ball(.36, 16, 12), 0x55632c), sk, [s * .62, .78, .15], this.up); this.mesh(paint(ball(.25, 16, 12), 0xffc93a), this.mat({ emissive: 0xffa010, emissiveIntensity: 1, roughness: .1 }), [s * .72, .87, .34], this.up); const p = ball(.13, 10, 8); p.scale(.4, 1.5, .5); this.mesh(paint(p, 0x0a0804), this.mat(), [s * .77, .88, .56], this.up); this.mesh(paint(ball(.13, 10, 8), 0x3a4420), sk, [s * .22, .62, 2.95], this.up); }
    this.seg = []; for (let i = 0; i < 9; i++) { const w = [1.25, 1.55, 1.65, 1.5, 1.15, .85, .62, .42, .26][i], s = ball(1, 26, 18); s.scale(w, w * .68, 1.05); const L = [paint(s, hide)]; for (let k = -1; k <= 1; k++) for (let j = 0; j < 3; j++) { if (i > 4 && k) continue; const c = new THREE.ConeGeometry(.17, .5, 4); c.translate(k * w * .42, w * .7 - Math.abs(k) * .13, j * .6 - .6); L.push(paint(c, 0x26301a)); } if (i === 1 || i === 3) for (const q of [-1, 1]) L.push(paint(tube([V(q * w * .8, -.1, 0), V(q * (w + .7), .05, .25), V(q * (w + .85), -1, .5)], .4, .24, 8, 8), 0x4c5a28)); const m = this.mesh(merge(L), sk, [0, 0, 0], g.world.g); this.seg.push({ m, pos: V(this.pos.x - Math.sin(this.yaw) * (i + 1) * 1.3, this.pos.y, this.pos.z - Math.cos(this.yaw) * (i + 1) * 1.3) }); }
    this.hd = { pos: V(), r: 1.25, owner: this }; this.spheres = [{ pos: this.pos, r: 1.35, owner: this }, this.hd, ...[0, 1, 2, 3].map(i => ({ pos: this.seg[i].pos, r: 1.35, owner: this }))];
  }
  *script() {
    const g = this.game, p = g.prey; let i = 0; yield* this.wait(.5);
    for (; ;) {
      const s = i % 2 ? 1 : -1; yield* this.wait(this.rage ? .9 : 1.5, dt => { const a = Math.atan2(this.pos.x - this.c.x, this.pos.z - this.c.z) + s * .5, x = this.c.x + Math.sin(a) * 11, z = this.c.z + Math.cos(a) * 11; this.face(dt, 3, Math.atan2(x - this.pos.x, z - this.pos.z)); this.pos.addScaledVector(this.dir(), 7 * dt); });
      const k = (this.rage ? ['lunge', 'dive', 'lunge', 'sweep'] : ['lunge', 'sweep', 'lunge', 'dive'])[i++ % 4];
      if (k === 'lunge') { yield* this.wait(.45, dt => { this.face(dt, 9); this.jaw = damp(this.jaw, .75, 7, dt); }); g.sound.play('roar', 1, this.pos); g.mark({ line: 1, x: this.pos.x, z: this.pos.z, yaw: this.yaw, w: 3.8, len: 19, t: .6 }); yield* this.wait(.6); const d = this.dir(); this.touch = 1.5; let far = 0; g.sound.play('dash', 1, this.pos); while (far < 16) { const dt = yield; this.pos.addScaledVector(d, 27 * dt); far += 27 * dt; if (this.wall(3.6)) break; } this.jaw = 0; this.touch = 1; this.crash(.6); this.lean = .42; yield* this.open(3); this.lean = 0; this.jaw = .08; }
      else if (k === 'sweep') { g.sound.play('warn', 1, this.pos); g.mark({ x: this.pos.x, z: this.pos.z, r: 9, t: .85 }); yield* this.wait(.85, dt => { this.yaw -= dt * .7; }); g.sound.play('swing', 1, this.pos); g.wave(this.pos.x, this.fy, this.pos.z, 15, 16); if (this.rage) g.after(.45, () => this.dead || g.wave(this.pos.x, this.fy, this.pos.z, 15, 16)); this.crash(.4); yield* this.wait(.75, dt => { this.yaw += dt * 8.4; this.spin = 1; }); this.spin = 0; this.jaw = .3; yield* this.open(2.2); this.jaw = .08; }
      else { g.sound.play('ink', 1, this.pos); this.crash(.3); this.touch = 0; yield* this.wait(.8, dt => { this.dep = damp(this.dep, 6, 5, dt); }); yield* this.wait(this.rage ? 1.6 : 2.2, dt => { T.subVectors(p.pos, this.pos).setY(0); const d = T.length(); this.face(dt, 8); if (d > .4) this.pos.addScaledVector(T.divideScalar(d), Math.min(d / dt, 7.4) * dt); if (Math.random() < .7) g.gfx.parts.emit(this.pos.x + Math.random() - .5, this.fy + .2, this.pos.z + Math.random() - .5, 0, 3, 0, .45, 0xffffff, .8, 1); if (Math.random() < .3) g.gfx.parts.emit(this.pos.x, this.fy + .2, this.pos.z, 0, 1, 0, 1.4, g.world.def.pal.sandB, .8, 2); }); g.sound.play('warn', 1, this.pos); g.mark({ x: this.pos.x, z: this.pos.z, r: 3.6, t: .7 }); yield* this.wait(.7); this.touch = 1.5; this.jaw = .8; this.crash(.8); g.sound.play('roar', 1, this.pos); if (this.rage) g.wave(this.pos.x, this.fy, this.pos.z, 11, 16); yield* this.wait(.5, dt => { this.dep = damp(this.dep, -1.6, 16, dt); }); this.touch = 1; yield* this.wait(.35, dt => { this.dep = damp(this.dep, 0, 12, dt); }); this.dep = 0; this.jaw = .3; yield* this.open(2.7); this.jaw = .08; }
      this.wall(3);
    }
  }
  anim(dt) {
    this.pos.y = this.fy + 1.15 - this.dep + Math.sin(this.t * 1.7) * .05; this.head.rotation.set(damp(this.head.rotation.x, this.lean, 12, dt), this.yaw, this.vul ? Math.sin(this.t * 6) * .06 : 0, 'YXZ'); this.up.rotation.x = damp(this.up.rotation.x, -this.jaw * .75, 22, dt); this.lo.rotation.x = damp(this.lo.rotation.x, this.jaw * .45, 22, dt); D.copy(this.dir()); this.hd.pos.copy(this.pos).addScaledVector(D, 2);
    let q = this.pos, back = V(-D.x, 0, -D.z); this.seg.forEach((s, i) => { const L = i ? 1.2 : 1; if (i === 0) s.pos.copy(q).addScaledVector(back, L); else { T.subVectors(s.pos, q).setY(0); if (T.lengthSq() < .01) T.copy(back); s.pos.copy(q).addScaledVector(T.normalize(), L); s.pos.x += Math.cos(this.yaw) * Math.sin(this.t * 3 - i * .7) * .02 * i; } s.pos.y = this.pos.y - .05 - i * .06; s.m.position.copy(s.pos); s.m.rotation.y = Math.atan2(q.x - s.pos.x, q.z - s.pos.z); q = s.pos; }); this.seg.forEach(s => { s.m.visible = this.dep < 5; });
  }
}

class Lionfish extends Boss {
  constructor(g) {
    super(g, 36); this.top = 2.2; this.alt = 5; this.h = 5; this.spheres[0].r = 1.9; const st = (x, y, z) => Math.sin(z * 5.2 + Math.sin(y * 3) * .7) > .1 ? 0xc22a2a : Math.sin(z * 5.2 + Math.sin(y * 3) * .7) > -.25 ? 0x5a1010 : 0xfff0de, sk = this.mat({ roughness: .4 }), fin = this.mat({ side: 2, roughness: .5, emissive: 0xff5a30, emissiveIntensity: .12 }, { leaf: .9 }), b = this.b = new THREE.Group(); this.g.add(b);
    const bd = ball(1, 44, 30); warp(bd, v => { const t = -Math.min(0, v.z), f = Math.max(0, v.z); v.x *= .78 * (1 - t * .75) * (1 - f * .15); v.y *= 1.12 * (1 - t * .68) * (1 - f * f * .25); v.z *= 2.05; }); this.mesh(paint(bd, st), sk, [0, 0, 0], b); const mo = new THREE.TorusGeometry(.34, .13, 10, 24); mo.scale(1, .7, 1); this.mesh(paint(mo, 0x8a1c1c), sk, [0, -.22, 1.92], b);
    for (const s of [-1, 1]) { this.mesh(paint(ball(.3, 18, 14), 0xffd84a), this.mat({ emissive: 0xffb020, emissiveIntensity: .7, roughness: .1 }), [s * .56, .36, 1.2], b); this.mesh(paint(ball(.16, 12, 10), 0x0a0408), this.mat({ roughness: .1 }), [s * .74, .38, 1.33], b); this.mesh(paint(tube([V(s * .5, .6, 1.2), V(s * .65, 1.15, 1.35), V(s * .55, 1.6, 1.15)], .1, .02, 6, 6), 0xc22a2a, 0xfff0de), sk, [0, 0, 0], b); }
    const web = (rays, w0) => { const p = [], c = [], ix = []; rays.forEach(([a, e], i) => { for (let j = 0; j <= 6; j++) { const t = j / 6; p.push(lerp(a.x, e.x, t), lerp(a.y, e.y, t) - Math.sin(t * Math.PI) * .12, lerp(a.z, e.z, t)); c.push(...C(j % 2 ? 0xd8422c : 0xffe6c8).toArray()); if (i < rays.length - 1 && j < Math.round(6 * w0)) { const q = i * 7 + j; ix.push(q, q + 7, q + 1, q + 1, q + 7, q + 8); } } }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix); g.computeVertexNormals(); return merge([g, ...rays.map(([a, e]) => paint(tube([a, a.clone().lerp(e, .5).add(V(0, -.12, 0)), e], .07, .018, 8, 5), (x, y, z) => Math.sin(e.distanceTo(V(x, y, z)) * 5) > 0 ? 0xb82424 : 0xffeedd))]); };
    this.pec = [-1, 1].map(s => { const f = new THREE.Group(); f.position.set(s * .6, -.1, .5); b.add(f); const R = []; for (let i = 0; i < 11; i++) { const a = -1 + i * .235; R.push([V(0, i * .03, -i * .06), V(s * Math.cos(a) * (2.7 + Math.sin(i * .35) * .7), Math.sin(a) * 2.6 + .3, -.7 - i * .14)]); } this.mesh(web(R, .72), fin, [0, 0, 0], f); return { f, s }; }); const dr = []; for (let i = 0; i < 13; i++) { const z = 1.05 - i * .2; dr.push([V(0, .95 - Math.abs(z - .2) * .28, z), V(0, 2.5 + Math.sin(i * .24) * .55 - Math.abs(z) * .3, z - .75)]); } this.mesh(web(dr, .45), fin, [0, 0, 0], b); this.tail = new THREE.Group(); this.tail.position.z = -1.85; b.add(this.tail); const tr = []; for (let i = 0; i < 9; i++) { const a = -1 + i * .25; tr.push([V(0, a * .2, 0), V(0, Math.sin(a) * 1.5, -Math.cos(a) * 1.7)]); } this.mesh(web(tr, 1), fin, [0, 0, 0], this.tail); this.fin = fin; this.tilt = 0;
  }
  *script() {
    const g = this.game, p = g.prey; let i = 0, a = 0; yield* this.wait(.5);
    const orbit = function* (t, f) { a = Math.atan2(this.pos.x - this.c.x, this.pos.z - this.c.z); yield* this.wait(t, (dt, l) => { this.alt = 4.6; a += dt * .62; this.pos.x = damp(this.pos.x, this.c.x + Math.sin(a) * 12, 2.4, dt); this.pos.z = damp(this.pos.z, this.c.z + Math.cos(a) * 12, 2.4, dt); this.face(dt, 6); f?.(dt, l); }); }.bind(this);
    for (; ;) {
      const k = (this.rage ? ['fan', 'dive', 'mines', 'dive2'] : ['fan', 'dive', 'bloom', 'dive'])[i++ % 4];
      if (k === 'fan') for (let w = 0; w < (this.rage ? 4 : 3); w++) { yield* orbit(.45); g.sound.play('warn', 1, this.pos); yield* orbit(.4, () => { this.fin.emissiveIntensity = 1.2; }); this.fin.emissiveIntensity = .12; g.sound.play('spines', 1, this.pos); T.subVectors(p.pos, this.pos); T.y += .7; const L = Math.hypot(T.x, T.z), pit = T.y / L, y = Math.atan2(T.x, T.z); for (let j = -3; j <= 3; j++) g.shoot({ pos: this.pos, vel: V(Math.sin(y + j * .17), pit, Math.cos(y + j * .17)).multiplyScalar(13), r: .3, dmg: 1, life: 2.6, color: 0xffb060, spine: true, size: 1.5 }); }
      else if (k === 'mines') { yield* orbit(.6); for (let j = 0; j < 9; j++) { const q = j * 2.4, r = 3 + (j % 3) * 4; g.sound.play('shot', 1, this.pos); T.copy(this.pos); D.set(this.c.x + Math.sin(q) * r, this.fy + .8, this.c.z + Math.cos(q) * r); g.shoot({ pos: T, vel: V(D.x - T.x, D.y - T.y, D.z - T.z), stop: 1, r: .85, dmg: 1, life: 6, color: 0xb8ff3a, size: 1.9 }); yield* orbit(.09); } }
      else if (k === 'bloom') { yield* orbit(.3); yield* this.wait(.9, dt => { this.pos.x = damp(this.pos.x, this.c.x, 4, dt); this.pos.z = damp(this.pos.z, this.c.z, 4, dt); this.alt = 1.8; this.face(dt, 5); this.fin.emissiveIntensity = 1.4; }); this.fin.emissiveIntensity = .12; for (let w = 0; w < 3; w++) { g.sound.play('spines', 1, this.pos); for (let j = 0; j < 14; j++) { const q = (j + w * .5) / 14 * 6.283; T.copy(this.pos).setY(this.fy + .8); g.shoot({ pos: T, vel: V(Math.sin(q) * 8.5, 0, Math.cos(q) * 8.5), r: .3, dmg: 1, life: 3.2, color: 0xffb060, spine: true, size: 1.5 }); } yield* this.wait(.7, dt => { this.yaw += dt * 3; }); } this.alt = 1.3; yield* this.open(2.2); }
      else { for (let n = k === 'dive2' ? 2 : 1; n--;) { yield* orbit(.7); T.subVectors(p.pos, this.pos).setY(0); this.yaw = Math.atan2(T.x, T.z); g.sound.play('roar', 1, this.pos); g.mark({ line: 1, x: this.pos.x, z: this.pos.z, yaw: this.yaw, w: 3.6, len: T.length() + 9, t: .75 }); yield* this.wait(.75, () => { this.tilt = -.4; }); const d = this.dir(), L = T.subVectors(p.pos, this.pos).setY(0).length() + 7; let far = 0; this.touch = 1.5; g.sound.play('dash', 1, this.pos); while (far < L) { const dt = yield; far += 25 * dt; this.pos.addScaledVector(d, 25 * dt); this.alt = far < L * .55 ? 1.1 : 1.3; this.h = damp(this.h, this.alt, 9, dt); this.tilt = .35; if (this.wall(2.5) && far > 4) break; } this.touch = 1; this.tilt = 0; if (n) yield* this.wait(.3); } this.crash(.4); this.alt = 1.35; yield* this.open(3.3); }
      this.wall(2.4);
    }
  }
  anim(dt) { this.h = damp(this.h, this.alt, 3.2, dt); this.pos.y = this.fy + this.h + Math.sin(this.t * 1.9) * .15; this.b.rotation.set(damp(this.b.rotation.x, this.tilt, 8, dt), this.yaw, damp(this.b.rotation.z, this.vul ? .55 + Math.sin(this.t * 4) * .1 : Math.sin(this.t * 1.3) * .06, 5, dt), 'YXZ'); const sp = this.fin.emissiveIntensity > .5 ? 1.18 : 1; for (const { f, s } of this.pec) { f.rotation.z = s * (Math.sin(this.t * 2.3) * .16 + (this.vul ? -.5 : 0)); f.rotation.y = s * (this.tilt > .2 ? .8 : Math.sin(this.t * 1.7) * .12); f.scale.setScalar(damp(f.scale.x, sp, 8, dt)); } this.tail.rotation.y = Math.sin(this.t * 3.4) * .4; }
}

class Angler extends Boss {
  constructor(g) {
    super(g, 46); this.top = 3; this.alt = 2.9; this.h = 2.9; this.jaw = .2; this.jawTo = .2; this.dark = 0; this.spheres[0].r = 2.9; const b = this.b = new THREE.Group(); this.g.add(b); const sk = this.mat({ roughness: .65 }, { bump: 1.2, rim: .8 }), tone = (x, y, z) => C(0x2c2436).lerp(C(0x7a4a4c), smooth(.1, -1.8, y) * .7).multiplyScalar(.75 + noise3(x, y, z) * .5);
    const bd = ball(1, 48, 34); warp(bd, v => { const t = -Math.min(0, v.z); v.x *= 2.35 * (1 - t * .55); v.y *= 2.2 * (1 - t * .5); v.z *= 3.1; if (v.z > 1.1 && v.y < .55) v.z -= (v.z - 1.1) * .72; const n = noise3(v.x * 2.2, v.y * 2.2, v.z * 2.2); v.multiplyScalar(1 + Math.max(0, n - .25) * .14); }); this.mesh(paint(bd, tone), sk, [0, .3, 0], b); const th = ball(1, 26, 18); th.scale(1.75, 1.1, .5); this.th = this.mesh(paint(th, 0xc23038), this.mat({ emissive: 0xff2a18, emissiveIntensity: .5 }), [0, -.2, 1.35], b);
    this.lo = new THREE.Group(); this.lo.position.set(0, -.75, .4); b.add(this.lo); const jw = ball(1, 40, 20, 0, 6.29, Math.PI / 2, Math.PI / 2); warp(jw, v => { v.y = Math.min(v.y, .12); v.x *= 2.3; v.z = v.z * 2.55 + .35; v.y *= .95; }); this.mesh(paint(jw, tone), this.mat({ roughness: .65, side: 2 }, { bump: 1.2, rim: .8 }), [0, 0, 0], this.lo); const fang = (n, up, R, Z, o) => { const L = []; for (let i = 0; i < n; i++) { const a = -1.25 + i / (n - 1) * 2.5, l = .7 + Math.abs(noise3(i * 2.3, up, 4)) * 1.5; const t = tube([V(0, 0, 0), V(0, l * .55 * up, -.06), V(0, l * up, -.3)], .13, .015, 6, 6); t.rotateY(a); t.translate(Math.sin(a) * R, o, Math.cos(a) * Z); L.push(t); } return paint(merge(L), 0xe8f6ff); }; const tm = this.mat({ roughness: .1, emissive: 0x6a9ac0, emissiveIntensity: .25 }); this.mesh(fang(17, 1, 2.1, 2.6, .05), tm, [0, 0, 0], this.lo); this.mesh(fang(15, -1, 2.05, 2.35, .75), tm, [0, 0, .25], b);
    for (const s of [-1, 1]) { this.mesh(paint(ball(.36, 18, 14), 0xdff4ff), this.mat({ emissive: 0x9fd8ff, emissiveIntensity: .8, roughness: .1 }), [s * 1.25, 1.45, 1.75], b); this.mesh(paint(ball(.13, 10, 8), 0x050510), this.mat(), [s * 1.3, 1.48, 2.08], b); const f = new THREE.CircleGeometry(1.4, 16, -.7, 1.6); warp(f, v => { v.z = Math.sin(v.y * 6) * .06; }); const m = this.mesh(paint(f, 0x4a3448, 0x9a5a5a), this.mat({ side: 2 }, { leaf: .5 }), [s * 2, -.2, -.4], b); m.rotation.y = s > 0 ? .5 : Math.PI - .5; m.scale.x = 1; (this.fins ||= []).push([m, s]); } this.tail = new THREE.Group(); this.tail.position.set(0, .3, -2.8); b.add(this.tail); const tf = new THREE.CircleGeometry(1.8, 20, 2.2, 1.9); this.mesh(paint(tf, 0x4a3448, 0x9a5a5a), this.mat({ side: 2 }, { leaf: .5 }), [0, 0, .3], this.tail).rotation.y = -Math.PI / 2;
    this.stalk = Array.from({ length: 11 }, () => this.mesh(paint(ball(.11, 8, 6), 0x5a4456), sk, [0, 0, 0], b)); this.lure = this.mesh(paint(ball(.42, 22, 16), 0xffffff), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 4.4, 4.2) }), [0, 0, 0], b); this.lure.castShadow = false; this.lp = V();
  }
  *script() {
    const g = this.game, p = g.prey; let i = 0; yield* this.wait(.5);
    for (; ;) {
      yield* this.wait(this.rage ? .5 : 1, dt => { this.alt = 2.9; this.face(dt, 3); T.subVectors(p.pos, this.pos).setY(0); if (T.length() > 9) this.pos.addScaledVector(T.normalize(), 4 * dt); });
      const k = (this.rage ? ['dark', 'inhale', 'orbs', 'flop'] : ['inhale', 'orbs', 'flop', 'dark'])[i++ % 4];
      if (k === 'inhale') {
        g.sound.play('roar', 1, this.pos); this.jawTo = 1; yield* this.wait(.75, dt => this.face(dt, 6)); g.ui.toast('Swim away from its mouth'); let bit = false; const pull = this.rage ? 7.4 : 6.2; yield* this.wait(2.9, dt => { this.face(dt, 1.1); g.each(p => { D.subVectors(this.pos, p.pos).setY(0); const d = D.length(); D.normalize(); const fr = wrapAngle(Math.atan2(-D.x, -D.z) - this.yaw); if (Math.abs(fr) < .75 && d < 24 && p.dash <= 0) { p.pos.x += D.x * pull * dt; p.pos.z += D.z * pull * dt; } if (d < 4 && Math.abs(fr) < .9 && !bit) { bit = p.hurt(1.5, this.pos); if (bit) this.jawTo = 0; } }); for (let q = 0; q < 3; q++) { const r = 5 + Math.random() * 12, a = this.yaw + (Math.random() - .5) * 1.3; T.set(this.pos.x + Math.sin(a) * r, this.fy + Math.random() * 3.4, this.pos.z + Math.cos(a) * r); D.subVectors(this.pos, T).normalize().multiplyScalar(22); g.gfx.parts.emit(T.x, T.y, T.z, D.x, D.y, D.z, .2, 0x9fe8ff, .5, q % 2); } }); this.jawTo = .5; g.sound.play('clink', 1, this.pos); g.gfx.parts.burst(this.pos, 24, { speed: 8, size: .4, kind: 1, life: 1 }); this.alt = 1.9; yield* this.open(3.2); this.jawTo = .2;
      } else if (k === 'orbs') { g.sound.play('charge', 1, this.pos); yield* this.wait(.8, dt => { this.face(dt); this.glow = 2.2; }); const N = this.rage ? 11 : 7; for (let j = 0; j < N; j++) { const a = this.yaw + (j / (N - 1) - .5) * 3.6; g.sound.play('shot', 1, this.pos); g.shoot({ pos: this.lp, vel: V(Math.sin(a) * 7, 1, Math.cos(a) * 7), r: .42, dmg: 1, life: 5, color: 0x6affea, size: 1.15, home: this.rage ? 2.6 : 2 }); yield* this.wait(.12, dt => this.face(dt)); } this.glow = 0; this.alt = 1.9; yield* this.open(2.7); }
      else if (k === 'flop') { for (let n = this.rage ? 3 : 2; n--;) { const x = p.pos.x, z = p.pos.z, x0 = this.pos.x, z0 = this.pos.z; g.sound.play('warn', 1, this.pos); g.mark({ x, z, r: 4.6, t: 1 }); let e = 0; yield* this.wait(1, dt => { e += dt; const q = Math.min(1, e); this.pos.x = lerp(x0, x, smooth(0, .8, q)); this.pos.z = lerp(z0, z, smooth(0, .8, q)); this.h = this.alt = 2.5 + Math.sin(q * Math.PI) * 6; this.face(dt); }); this.wall(3.2); this.crash(.8); g.wave(this.pos.x, this.fy, this.pos.z, 13, 19); yield* this.wait(.45); } this.alt = 1.9; yield* this.open(2.9); }
      else { this.dark = 1; g.sound.play('ink', 1, this.pos); yield* this.wait(.9); for (let n = this.rage ? 3 : 2; n--;) { const a = Math.random() * 6.28; this.pos.x = this.c.x + Math.sin(a) * 16; this.pos.z = this.c.z + Math.cos(a) * 16; this.yaw = Math.atan2(p.pos.x - this.pos.x, p.pos.z - this.pos.z); this.alt = this.h = 2.7; g.sound.play('warn', 1, this.pos); yield* this.wait(.95, dt => { this.face(dt, 5); this.glow = 1.6; }); const d = this.dir(); this.jawTo = 1; this.touch = 1.5; g.sound.play('roar', 1, this.pos); let far = 0; while (far < 34) { const dt = yield; this.pos.addScaledVector(d, 23 * dt); far += 23 * dt; if (this.wall(3.4) && far > 6) break; } this.touch = 1; this.jawTo = .2; this.crash(.7); yield* this.wait(.25); } this.glow = 0; this.dark = 0; this.alt = 1.8; yield* this.open(3.4); }
      this.wall(3.2);
    }
  }
  anim(dt) {
    this.h = damp(this.h, this.alt, 5, dt); this.pos.y = this.fy + this.h + Math.sin(this.t * 1.4) * .14; this.b.rotation.set(this.vul ? .2 : 0, this.yaw, this.vul ? Math.sin(this.t * 3) * .12 : Math.sin(this.t * .9) * .04, 'YXZ'); this.jaw = damp(this.jaw, this.jawTo, 10, dt); this.lo.rotation.x = this.jaw * .62; this.th.material.emissiveIntensity = .3 + this.jaw * 1.5; this.tail.rotation.y = Math.sin(this.t * 3) * .4; for (const [m, s] of this.fins) m.rotation.z = Math.sin(this.t * 3) * .25 * s;
    const sw = Math.sin(this.t * 1.3) * .35, dr = this.vul ? -1.6 : 0; this.stalk.forEach((m, i) => { const t = i / 11; m.position.set(sw * t * t, 2.3 + Math.sin(t * 2.4) * 2.1 + dr * t * t, .6 + t * 3.7); }); this.lure.position.set(sw, 3.72 + dr, 4.3); const gl = 1 + (this.glow || 0) + Math.sin(this.t * 4) * .12; this.lure.scale.setScalar(damp(this.lure.scale.x, .8 + gl * .25, 8, dt)); this.lure.getWorldPosition(this.lp); const L = this.game.bossLight; L.position.copy(this.lp); L.intensity = 70 * gl; L.color.set(0x6affea); this.game.darkTo = this.dark && !this.dead ? 1 : 0;
  }
}
// A living bell. Its orbiting hammers ring in sequence and droop during the opening.
class Carillon extends Boss {
  constructor(game) {
    super(game, 38);
    this.top = 2.9;
    this.pos.copy(this.c);
    this.pos.y += 2;
    this.shell = this.mesh(paint(new THREE.LatheGeometry([[.05, 2.2], [.9, 2], [1.4, 1.3], [1.6, .2], [2.4, -.7], [2.4, -.95], [1.9, -.95], [.05, 0]].map(([x,y]) => new THREE.Vector2(x,y)), 16), 0x784cbd), this.mat({ flatShading: true, metalness: .36, roughness: .22, side: 2 }));
    this.core = this.mat({ emissive: 0xff8124, emissiveIntensity: .65 });
    this.mesh(paint(ball(.91), 0xffcd6b), this.core, [0, -.99, 0]);
    for (const q of [-1, 1]) {
      this.mesh(paint(ball(.4), 0xffeed7), this.mat(), [q * .62, .5, 1.4]);
      this.mesh(paint(ball(.21), 0x191128), this.mat(), [q * .58, .48, 1.7]);
    }
    this.hammers = Array.from({ length: 8 }, (_, i) => {
      const gem = paint(new THREE.OctahedronGeometry(.54).scale(1, 2.2, 1), i % 2 ? 0xffc054 : 0x4effe2);
      return this.mesh(gem, this.mat({ emissive: 0x75ffe2 }));
    });
    this.strike = -1;
  }
  *script() {
    const g = this.game;
    while (true) {
      for (let i = 0; i < (this.rage ? 3 : 2); i++) {
        for (let beat = 0; beat < 3; beat++) {
          this.strike = beat;
          g.sound.play('crystal', 1, this.pos, [75, 78, 82][beat] + (this.hp < this.max * .35 ? 2 : 0));
          yield* this.wait(this.rage ? .34 : .44, dt => this.face(dt));
        }
        this.strike = -1;
        this.crash(.3);
        g.wave(this.pos.x, this.fy, this.pos.z, this.R, 19);
        yield* this.wait(.5);
      }
      yield* this.open(3.6);
      g.sound.play('charge', 1, this.pos);
      yield* this.wait(.95, dt => this.face(dt));
      for (let n = 0; n < (this.rage ? 4 : 3); n++) {
        for (let i = 0; i < 12; i++) {
          const a = i * Math.PI / 6 + n * .22;
          g.shoot({ pos: V(this.pos.x, this.fy + .92, this.pos.z), vel: V(Math.sin(a) * 9, 0, Math.cos(a) * 9), r: .38, dmg: 1, life: 2.5, color: 0xffab5d, spine: true, size: 1.5 });
        }
        g.sound.play('spines', 1, this.pos);
        yield* this.wait(.82);
      }
      yield* this.open(3);
    }
  }
  anim() {
    this.g.rotation.y = this.yaw;
    this.pos.y = this.fy + (this.vul ? 1.3 : 2.1 + .18 * Math.sin(this.t * 3));
    this.shell.rotation.z = this.vul ? .22 : .07 * Math.sin(this.t * 5);
    this.core.emissiveIntensity = this.vul ? 1.7 : .4;
    this.hammers.forEach((m, i) => {
      const a = i * Math.PI / 4 + this.t * .5, lit = i % 3 === this.strike;
      m.position.set(Math.sin(a) * 2.5, this.vul ? -.35 : 1 + .32 * Math.sin(3 * a), Math.cos(a) * 2.5);
      m.material.emissiveIntensity = lit ? 2 : .1;
      m.scale.y = lit ? 1.4 : .8;
    });
  }
}

export const BOSSES = { carillon: Carillon, urchin: Urchin, croc: Croc, lionfish: Lionfish, angler: Angler };
