// Creatures (and machines) that live in one dive only. Lantern Reef has a cleaner and morays, Deepwater Nine has mines and a watchman.
import * as THREE from 'three';
import { std } from './gfx.js';
import { make, merge, paint, tube, warp, V } from './flora.js';
import './rig.js';
import { damp, wrapAngle } from './path.js';
import { ball } from './heroes.js';
import { Enemy, GEO, STAT, FISH } from './enemies.js';

const C = c => new THREE.Color(c), T = V(), D = V(), REACH = 6.6;
Object.assign(STAT, { cleaner: { hp: 1.6, r: .75, y: 1.9, pearls: 4 }, moray: { hp: 4, r: .9, y: 1, pearls: 5 }, mine: { hp: 1, r: .95, y: 1.7, pearls: 0 }, rov: { hp: 4, r: 1.05, y: 2.5, pearls: 6 } }); FISH.push('cleaner');
Object.assign(GEO, {
  cleaner() { return make.fish(0x1f8cff, 0x081024); },
  /** Only the head. The rest of it is a tube that stretches out of the den. */
  moray() {
    const L = [], h = ball(1, 26, 18); warp(h, v => { const f = Math.max(0, v.z); v.x *= .42 * (1 - f * .35); v.y *= .52 * (1 - f * .4) * (v.y < 0 ? .7 : 1); v.z *= .95; }); L.push(paint(h, (x, y, z) => C(0x3f5a1c).lerp(C(0xe8d24a), Math.sin(x * 19 + z * 5) * Math.sin(y * 17) * Math.sin(z * 15 + x * 7) > .12 ? 1 : 0)));
    const jaw = ball(1, 20, 10); jaw.scale(.3, .13, .62); jaw.rotateX(.42); jaw.translate(0, -.36, .42); L.push(paint(jaw, 0xb8a83a)); const mouth = ball(1, 14, 8); mouth.scale(.24, .14, .5); mouth.rotateX(.22); mouth.translate(0, -.2, .46); L.push(paint(mouth, 0xd84a5a));
    for (const q of [-1, 1]) { const e = ball(.1, 12, 8); e.translate(q * .31, .2, .5); L.push(paint(e, 0xfff6d0)); const u = ball(.055, 8, 6); u.translate(q * .37, .21, .55); L.push(paint(u, 0x101010)); for (let i = 0; i < 5; i++) { const t = new THREE.ConeGeometry(.032, .17, 5); t.rotateX(Math.PI); t.translate(q * (.22 - i * .035), -.13, .5 + i * .09); L.push(paint(t, 0xffffff)); } } return merge(L);
  },
  mine() { const b = ball(.78, 28, 18), L = [paint(b, (x, y, z) => C(0x3a4446).lerp(C(0x8a4a22), Math.max(0, Math.sin(x * 7 + y * 4) * Math.sin(z * 8 - y * 3)) * 1.4))]; for (let i = 0; i < 13; i++) { const y = 1 - (i + .5) / 13 * 2, q = Math.sqrt(1 - y * y), a = i * 2.39996, c = new THREE.CylinderGeometry(.07, .1, .3, 8); c.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), V(Math.cos(a) * q, y, Math.sin(a) * q))); c.translate(Math.cos(a) * q * .9, y * .9, Math.sin(a) * q * .9); L.push(paint(c, 0xc83a2a)); } return merge(L); },
  rov() { return make.rov(); },
});

export class Local extends Enemy {
  constructor(game, o) { super(game, o); this.build?.(); }
  /** What every creature does first. False when there's nothing more to do this frame. */
  begin(dt) {
    if (!this.alive || this.wait) { this.g.visible = false; return false; } const g = this.game, p = g.player; this.t += dt; this.dx = p.pos.x - this.pos.x; this.dz = p.pos.z - this.pos.z; this.dy = p.pos.y + .7 - this.pos.y; this.d = Math.hypot(this.dx, this.dz) || .01; if (Math.hypot(p.pos.x - this.home.x, p.pos.z - this.home.z) > 60) { this.g.visible = false; return false; } this.g.visible = true;
    this.flash.value.w = damp(this.flash.value.w, this.frozen > 0 ? .5 : 0, 10, dt); if (this.frozen > 0) this.flash.value.set(.6, .9, 1, Math.max(.5, this.flash.value.w)); this.squash = damp(this.squash, 0, 9, dt); this.stun -= dt; this.frozen -= dt; if (this.poison > 0) { this.poison -= dt; this.hp -= dt * .7; if (this.hp <= 0) { this.die(); return false; } }
    this.calm = this.stun > 0 || this.frozen > 0; this.sees = g.state === 'play' && p.cloak <= 0; this.voice(dt, this.d); return true;
  }
  /** Swim towards a velocity, over ground of about the same height. */
  glide(mx, mz, dt) { const W = this.game.world; this.vel.x = damp(this.vel.x, mx, this.calm ? 5 : 7, dt); this.vel.z = damp(this.vel.z, mz, this.calm ? 5 : 7, dt); const x = this.pos.x + this.vel.x * dt, z = this.pos.z + this.vel.z * dt, y = W.ground(x, z); if (Math.abs(y - this.fy) < 1.7) { this.pos.x = x; this.pos.z = z; this.fy = y; return true; } this.vel.x *= -.5; this.vel.z *= -.5; return false; }
  /** Dropping on it hurts it. Anything else hurts you, if `bites`. */
  touch(bites) { const g = this.game, p = g.player; if (g.state !== 'play' || this.d > this.r + p.r * .8 || Math.abs(this.dy) > this.r + .75) return; if (p.pos.y > this.pos.y + this.r * .15 && p.vel.y < -1 && !p.slam) { p.vel.y = 10.5; p.jumps = 1; p.adash = 1; p.cut = false; g.hitstop(.05); g.sound.play('hit', 1, this.pos); g.gfx.parts.burst(this.pos, 12, { speed: 5, size: .3, color: 0xffffff, life: .35 }); if (g.gift('mekong')) p.tide = Math.min(100, p.tide + 15); this.hit(g.gift('mekong') ? 4 : 2, null); } else if (bites && !this.calm && p.cloak <= 0) p.hurt(1, this.pos); }
  settle(q = this.squash) { this.g.position.copy(this.pos); this.g.rotation.y = this.yaw; this.m.scale.set(this.sc * (1 + q * .35), this.sc * (1 - q * .4), this.sc * (1 + q * .35)); }
}

/** Never fights. It patches up whoever is hurt nearby, so it wants dealing with first. */
class Cleaner extends Local {
  update(dt) {
    if (!this.begin(dt)) return; const g = this.game; let mx = 0, mz = 0, pal = null, worst = 1;
    for (const e of g.enemies) if (e !== this && e.alive && !e.wait && e.kind !== 'mine' && e.kind !== 'cleaner' && e.hp < e.max - .01 && Math.hypot(e.pos.x - this.home.x, e.pos.z - this.home.z) < 14 && e.hp / e.max < worst) { worst = e.hp / e.max; pal = e; }
    if (!this.calm) {
      const to = pal ? pal.pos : this.home, x = to.x - this.pos.x, z = to.z - this.pos.z, l = Math.hypot(x, z) || 1, near = pal ? 1.7 : .6; if (l > near) { mx = x / l * 6; mz = z / l * 6; } else if (pal) { mx = -z / l * 3; mz = x / l * 3; }
      if (this.sees && this.d < 3.6 && !(pal && l < 2.6)) { mx = -this.dx / this.d * 6.6; mz = -this.dz / this.d * 6.6; }
      if (pal && l < 2.8) { pal.hp = Math.min(pal.max, pal.hp + dt * .9); if (Math.random() < dt * 16) { T.lerpVectors(this.pos, pal.pos, Math.random()); g.gfx.parts.emit(T.x, T.y + .3, T.z, 0, 1.4, 0, .22, 0x7affb0, .6); } }
    }
    this.glide(mx, mz, dt); this.pos.y = damp(this.pos.y, this.fy + this.yo + Math.sin(this.t * 3) * .25, 8, dt); if (this.vel.lengthSq() > .5) this.yaw += wrapAngle(Math.atan2(this.vel.x, this.vel.z) - this.yaw) * Math.min(1, dt * 10); this.settle(); this.touch(false);
  }
}

/** Lives in the wall. Swim past its hole and it comes out as far as it can reach, then needs a moment to get back in. */
class Moray extends Local {
  build() {
    const g = this.game, W = g.world, u = W.path.nearest(this.home.x, this.home.z).u, q = -Math.sign(u || 1); this.dir = V(Math.cos(this.a) * q, 0, Math.sin(this.a) * q); this.yaw = Math.atan2(this.dir.x, this.dir.z); this.k = .12; this.cd = 0;
    const den = ball(1.75, 26, 18); warp(den, v => { const n = 1 + Math.sin(v.x * 3.1 + 1) * Math.sin(v.y * 3.7) * Math.sin(v.z * 2.9 + 2) * .3; v.multiplyScalar(n); if (v.z > .75) v.z = .75 + (v.z - .75) * .2; }); paint(den, (x, y, z) => C(0x5c3a44).lerp(C(0xc8788a), Math.min(1, Math.max(0, .35 + y * .28 + Math.sin(x * 9) * Math.sin(z * 8 + y * 7) * .3)))); const hole = new THREE.CircleGeometry(.78, 26); hole.translate(0, .1, 1.02); paint(hole, 0x0a0508); const rim = new THREE.TorusGeometry(.84, .17, 10, 30); rim.translate(0, .1, .98); paint(rim, 0xa85a70, 0xf0a8a0);
    this.den = new THREE.Mesh(merge([den, hole, rim]), std(0xffffff, { vertexColors: true, roughness: .9 }, { bump: 1.2, rim: .2 })); this.den.castShadow = this.den.receiveShadow = true; this.den.position.set(this.home.x, this.home.y + .9, this.home.z); this.den.rotation.y = this.yaw; W.g.add(this.den);
    const b = tube([V(0, 0, 0), V(.16, .03, .35), V(-.14, 0, .7), V(0, 0, 1)], .4, .36, 26, 14); paint(b, (x, y, z) => C(0x3f5a1c).lerp(C(0xe8d24a), Math.sin(x * 19 + z * 40) * Math.sin(y * 17 + z * 23) > .3 ? 1 : 0)); this.body = new THREE.Mesh(b, this.m.material); this.body.castShadow = true; this.g.add(this.body); this.sc = 1.05;
  }
  guarded() { return this.k < .35; }
  hit(d, from, o = {}) { const r = super.hit(d, from, { ...o, heavy: false }); this.vel.set(0, 0, 0); return r; }
  update(dt) {
    if (!this.begin(dt)) return; const g = this.game, p = g.player, held = this.calm, x = p.pos.x - this.home.x, z = p.pos.z - this.home.z, out = x * this.dir.x + z * this.dir.z, off = Math.abs(x * this.dir.z - z * this.dir.x), low = Math.abs(p.pos.y - this.home.y) < 2.2; if (!held) this.cd -= dt; let to = .12 + Math.sin(this.t * 1.6) * .025, v = 5;
    if (this.st === 'idle') { if (this.sees && this.cd <= 0 && low && out > .5 && out < REACH + .6 && off < 1.9) { this.st = 'aim'; this.cd = .5; g.sound.play('warn', 1, this.pos); } }
    else if (this.st === 'aim') { to = .02; this.flash.value.set(1, .3, .2, .35 + Math.sin(this.t * 45) * .3); if (Math.random() < dt * 50) { const q = 1.5 + Math.random() * REACH; g.gfx.parts.emit(this.home.x + this.dir.x * q, this.fy + .3, this.home.z + this.dir.z * q, this.dir.x * 3, .5, this.dir.z * 3, .2, 0xffb080, .5); } if (this.cd <= 0) { this.st = 'go'; this.cd = .32; g.sound.play('dash', 1, this.pos); } }
    else if (this.st === 'go') { to = 1; v = 16; if (this.sees && low && p.pos.y < this.fy + 1.9 && out > .6 && out < this.k * REACH + .9 && off < .95) p.hurt(1, T.copy(p.pos).addScaledVector(this.dir, -1).clone()); if (this.cd <= 0) { this.st = 'out'; this.cd = 1.5; } }
    else if (this.st === 'out') { to = 1; if (this.cd <= 0) { this.st = 'idle'; this.cd = 1.3; } } if (held && this.st === 'idle') to = this.k;
    this.k = damp(this.k, to, v, dt); const l = .9 + this.k * (REACH - .9), sw = Math.sin(this.t * 5) * .12 * this.k; this.pos.set(this.home.x + this.dir.x * l, this.fy + this.yo, this.home.z + this.dir.z * l); this.g.position.set(this.home.x, this.fy + this.yo, this.home.z); this.g.rotation.y = this.yaw; const q = this.squash; this.m.position.set(sw, 0, l); this.m.scale.set(this.sc * (1 + q * .3), this.sc * (1 - q * .3), this.sc); this.body.scale.set(1 + q * .2, 1, Math.max(.1, l - .2)); this.body.rotation.y = sw / Math.max(1, l);
  }
}

/** An old sea mine. It goes off when you come close, but one good knock sends it at somebody else. */
class Mine extends Local {
  build() { const L = []; for (let i = 0; i < 7; i++) { const t = new THREE.TorusGeometry(.1, .03, 6, 12); t.scale(1, 1.5, 1); if (i % 2) t.rotateY(Math.PI / 2); t.translate(0, -.85 - i * .2, 0); L.push(paint(t, 0x4a4038)); } this.chain = new THREE.Mesh(merge(L), std(0xffffff, { vertexColors: true, roughness: .7 })); this.g.add(this.chain); this.m.material.emissiveIntensity = 0; this.y0 = this.fy + this.yo; }
  hit(d, from, o = {}) { if (!this.alive || o.quiet) return false; if (this.st === 'fly') return false; const g = this.game; this.flash.value.set(1, 1, 1, .95); this.st = 'fly'; this.cd = .95; this.chain.visible = false; if (from) D.subVectors(this.pos, from).setY(0).normalize(); else D.set(0, 0, 0); let best = .55, aim = null; for (const e of g.enemies) if (from && e.alive && !e.wait && e.kind !== 'mine') { T.subVectors(e.pos, this.pos).setY(0); const l = T.length(); if (l < 13 && l > .1) { T.divideScalar(l); const w = T.dot(D); if (w > best) { best = w; aim = T.clone(); } } } if (aim) D.copy(aim); // it leans towards whoever is most in the way
    this.vel.copy(D).multiplyScalar(o.heavy ? 20 : 15); g.sound.play('clink', 1, this.pos); return 'hit'; }
  boom() {
    const g = this.game, at = this.pos.clone(); this.die(true); g.sound.play('heavy', 1, at); g.sound.play('roar', .7, at); g.gfx.shake = Math.max(g.gfx.shake, .6); g.input.rumble(1, .8, 260); g.gfx.parts.burst(at, 36, { speed: 12, size: .9, color: 0xffa040, life: .5 }); g.gfx.parts.burst(at, 40, { speed: 8, size: .4, kind: 1, life: 1.3, up: 2 }); g.gfx.parts.burst(at, 16, { speed: 5, size: 1.1, color: 0x3a3a34, life: 1.1, kind: 2, grow: 1.4 }); g.gfx.rings.spawn(at, .4, 4.4, .45, 0xffd080); if (this.boomed) return; this.boomed = true;
    for (const e of g.enemies) if (e !== this && e.alive && !e.wait && e.pos.distanceTo(at) < 4.2 + e.r * .4) { if (e.kind === 'mine') { if (e.st !== 'aim' || e.cd > .18) { e.st = 'aim'; e.cd = .18; } } else e.hit(5, at, { heavy: true }); }
    if (g.state === 'play') g.each(p => { if (T.copy(p.pos).setY(p.pos.y + .7).distanceTo(at) < 3.3) p.hurt(1, at); });
  }
  update(dt) {
    if (!this.begin(dt)) return; const g = this.game; this.cd -= dt; const m = this.m, lit = this.st === 'idle' ? 0 : Math.sin(this.t * (this.cd < .4 ? 60 : 28)) > 0 ? 1 : 0; m.material.emissiveIntensity = lit * 1.4;
    if (this.st === 'idle') { this.pos.y = this.y0 + Math.sin(this.t * 1.1) * .15; m.rotation.y += dt * .3; if (this.sees && this.d < 3 && Math.abs(this.dy) < 2.4) { this.st = 'aim'; this.cd = 1; g.sound.play('warn', 1, this.pos); } }
    else if (this.st === 'aim') { this.g.position.x += (Math.random() - .5) * .05; if (this.cd <= 0) return this.boom(); }
    else { this.vel.multiplyScalar(Math.exp(-1.1 * dt)); this.pos.addScaledVector(this.vel, dt); m.rotation.x += dt * 7; if (Math.random() < dt * 40) g.gfx.parts.emit(this.pos.x, this.pos.y, this.pos.z, 0, .5, 0, .22, 0xffffff, .6, 1); if (this.cd <= 0 || g.world.ground(this.pos.x, this.pos.z) > this.pos.y - .5 || (this.cd < .88 && g.enemies.some(e => e !== this && e.alive && !e.wait && e.kind !== 'mine' && e.pos.distanceTo(this.pos) < e.r + 1.1))) return this.boom(); }
    this.g.position.copy(this.pos);
  }
}

/** The rig's watchman. Harmless as long as you stay out of its light. */
class Rov extends Local {
  build() {
    this.sc = .85; this.face = this.yaw; this.lock = 0; this.shots = 0; const h = 11, c = new THREE.ConeGeometry(3.7, h, 40, 8, true); c.translate(0, -h / 2, 0); c.rotateX(-Math.PI / 2); paint(c, (x, y, z) => C(0xffffff).multiplyScalar(Math.pow(Math.max(0, 1 - z / h), 1.3)));
    this.beam = new THREE.Mesh(c, new THREE.MeshBasicMaterial({ vertexColors: true, color: 0xffd070, transparent: true, opacity: .3, blending: THREE.AdditiveBlending, depthWrite: false, side: 2, fog: false })); this.beam.position.set(0, -.3, .7); this.beam.rotation.x = .16; this.beam.renderOrder = 5; this.g.add(this.beam);
  }
  update(dt) {
    if (!this.begin(dt)) return; const g = this.game, p = g.player, hx = this.home.x - this.pos.x, hz = this.home.z - this.pos.z, h = Math.hypot(hx, hz), at = Math.atan2(this.dx, this.dz), off = Math.abs(wrapAngle(at - this.yaw)); this.cd -= dt;
    const seen = !this.calm && this.sees && this.d < 11.5 && Math.abs(this.dy) < 3.6 && (off < .34 || this.d < 1.6 && off < 1.2);
    if (this.calm) { this.lock = 0; this.shots = 0; }
    else if (this.shots > 0) { this.yaw += wrapAngle(at - this.yaw) * Math.min(1, dt * 5); if (this.cd <= 0) { this.shots--; this.cd = this.shots ? .2 : 1.7; D.set(this.dx, this.dy, this.dz).normalize(); T.copy(this.pos).addScaledVector(D, 1); D.multiplyScalar(13); g.shoot({ pos: T, vel: D, r: .36, dmg: 1, life: 2.4, color: 0xffb04a, size: .65 }); g.sound.play('shot', 1, this.pos); if (!this.shots) this.lock = 0; } }
    else if (seen && this.cd <= 0) { if (!this.lock) g.sound.play('warn', 1, this.pos); this.lock += dt; this.yaw += wrapAngle(at - this.yaw) * Math.min(1, dt * 1.7); if (this.lock > .75) { this.shots = 3; this.cd = 0; } }
    else { this.lock = Math.max(0, this.lock - dt * 1.5); this.face = this.yaw0 ??= this.yaw; this.yaw += wrapAngle(this.face + Math.sin(this.t * .8) * 1.05 - this.yaw) * Math.min(1, dt * 2.2); }
    this.glide(h > .5 && !this.calm ? hx / h * 2 : 0, h > .5 && !this.calm ? hz / h * 2 : 0, dt); this.pos.y = damp(this.pos.y, this.fy + this.yo + Math.sin(this.t * 1.3) * .2, 6, dt); const hot = this.lock > 0 || this.shots > 0; this.beam.visible = !this.calm; this.beam.material.color.set(hot ? 0xff4a30 : 0xffd070); this.beam.material.opacity = hot ? .42 + Math.sin(this.t * 40) * .1 : .3; this.settle(); this.m.rotation.x = this.calm ? .35 : 0; this.touch(true);
  }
}

export const KINDS = { cleaner: Cleaner, moray: Moray, mine: Mine, rov: Rov };
export const spawn = (game, o) => new (KINDS[o.kind] || Enemy)(game, o);
