// Whoever lives in a city without paying rent: mice, rats, pigeons, cockroaches, and a cat.
import * as THREE from 'three';
import { STAT, GEO } from './enemies.js';
import { Local, KINDS } from './locals.js';
import { merge, paint, tube, warp, V } from './flora.js';
import { ball } from './heroes.js';
import { Bird, DOVE } from './street.js';
import { C } from './liner.js';
import { damp, noise3, smooth, wrapAngle, clamp, lerp } from './path.js';

const T = V(), blob = (r, x, y, z, c, d, sx = 1, sy = 1, sz = 1, n = 18) => paint(ball(r, n, Math.round(n * .7)).scale(sx, sy, sz).translate(x, y, z), c, d), hair = (x, y, z) => .82 + noise3(x * 5, y * 5, z * 11) * .4;
/** A small furry thing, looking along +z, middle at 0. `o` says how long, how fat, how pointed and how big its ears are. */
export const fur = o => {
  const [back, belly] = o.coat, L = [], b = ball(1, 40, 28); warp(b, v => { const z = v.z, w = o.fat * (1 - Math.max(0, z) ** 2 * .5) * (1 + Math.max(0, -z - .1) * .3), up = Math.sin((z + 1) * 1.7) * o.hump; v.x *= w; v.y = v.y * w * .95 + up; v.z = z * o.len; }); L.push(paint(b, (x, y, z) => C(belly).lerp(C(back), smooth(-.3, .1, y / o.fat - .1)).multiplyScalar(hair(x, y, z))));
  const hz = o.len * .92, hy = o.hump * .5 + o.high, h = ball(1, 30, 22); warp(h, v => { const t = Math.max(0, v.z); v.x *= o.head * (1 - t * o.point); v.y = v.y * o.head * .95 * (1 - t * o.point * .85) - t * t * o.head * .3; v.z *= o.head * (1.15 + t * o.snout); }); L.push(paint(h.translate(0, hy, hz), (x, y, z) => C(belly).lerp(C(back), smooth(-.2, .12, (y - hy) / o.head)).multiplyScalar(hair(x, y, z)))); const nz = hz + o.head * (1.15 + o.snout) * .99, ny = hy - o.head * .3; L.push(blob(o.head * .13, 0, ny, nz, 0xe88a8a));
  for (const q of [-1, 1]) { const e = ball(1, 18, 12); e.scale(o.ear, o.ear * o.tip, o.ear * .22); if (o.tip > 1.2) warp(e, v => { v.x *= 1 - Math.max(0, v.y / (o.ear * o.tip)) * .75; }); L.push(paint(e, (x, y, z) => z > 0 ? C(0xe8a8a0) : C(back)).rotateY(q * .5).rotateZ(-q * .28).translate(q * o.head * .66, hy + o.head * .82, hz - o.head * .1), blob(o.head * o.eye, q * o.head * .52, hy + o.head * .24, hz + o.head * .72, o.iris ?? 0x0c0808), blob(o.head * o.eye * .32, q * o.head * .55, hy + o.head * .34, hz + o.head * (.72 + o.eye * .8), 0xffffff)); if (o.iris) L.push(blob(o.head * o.eye * .8, q * o.head * .57, hy + o.head * .24, hz + o.head * .79, 0x080808, undefined, .36, 1, .8)); for (const a of [-.25, .05, .35]) L.push(paint(tube([V(q * o.head * .2, ny - .02, nz - o.head * .3), V(q * o.head * .9, ny + a * .5, nz - o.head * .1), V(q * o.head * 1.5, ny + a, nz - o.head * .3)], .012 * o.head / .3, .004, 6, 4), 0xf0ece4)); }
  return merge(L);
};
export const paw = (l, r, c, d = 0xe8a098) => merge([paint(tube([V(0, .05, 0), V(0, -l * .55, -l * .18), V(0, -l, l * .05)], r, r * .6, 9, 8), c), blob(r * .85, 0, -l, l * .16, d, undefined, .9, .5, 1.5, 12)]);
export const cord = (l, r, c, d) => paint(tube([V(0, 0, 0), V(0, .04, -l * .3), V(0, .02, -l * .65), V(0, .1, -l)], r, r * .22, 22, 8), c, d);
Object.assign(GEO, {
  mouse() { return fur({ coat: [0x8a7460, 0xe8dccc], len: .62, fat: .42, hump: .12, high: .04, head: .32, point: .55, snout: .3, ear: .27, tip: 1, eye: .2 }); },
  rat() { return fur({ coat: [0x4a4038, 0x9a8a78], len: 1.12, fat: .56, hump: .22, high: .06, head: .42, point: .62, snout: .75, ear: .22, tip: 1.1, eye: .14 }); },
  cat() { const g = fur({ coat: [0xd88a3a, 0xf8ecd8], len: 1.9, fat: .72, hump: .16, high: .75, head: .74, point: .3, snout: .06, ear: .36, tip: 1.6, eye: .24, iris: 0xa8e04a }), c = g.attributes.color, p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > -.15 && p.getZ(i) < 2 && Math.sin(p.getZ(i) * 7 + Math.abs(p.getX(i)) * 2) > .35) c.setXYZ(i, c.getX(i) * .55, c.getY(i) * .42, c.getZ(i) * .4); return merge([g, paint(tube([V(0, .1, 1.2), V(0, .5, 1.6)], .52, .5, 6, 16), 0xf4e0c0), paint(new THREE.TorusGeometry(.56, .08, 10, 34).rotateX(1.2).translate(0, .42, 1.5), 0xc8283a), blob(.15, 0, .02, 1.96, 0xf0c040)]); },
  roach() { const L = [], b = ball(1, 28, 18); warp(b, v => { v.x *= .46; v.y *= v.y > 0 ? .3 : .2; v.z *= .86; }); L.push(paint(b, (x, y, z) => C(0x7a3a18).lerp(C(0x3a1808), smooth(.03, .0, Math.abs(x))).lerp(C(0xb86a2a), smooth(.3, .46, Math.abs(x)) * .7))); L.push(blob(.4, 0, .12, .62, 0x5a2810, 0xc87a38, .95, .5, .65), blob(.2, 0, .02, .92, 0x2a1008)); for (const q of [-1, 1]) { L.push(paint(tube([V(q * .1, .06, 1.02), V(q * .5, .4, 1.6), V(q * .9, .2, 2.3)], .028, .008, 14, 5), 0x5a2810)); for (let i = 0; i < 3; i++) L.push(paint(tube([V(q * .3, -.05, .5 - i * .42), V(q * .85, .2, .7 - i * .6), V(q * 1.12, -.36, .85 - i * .85)], .06, .02, 10, 6), 0x6a3014)); } return merge(L); },
  pigeon() { return blob(.01, 0, 0, 0, 0x8a94a0); },
});
Object.assign(STAT, { mouse: { hp: 1.2, r: .62, y: .5, pearls: 0 }, rat: { hp: 3.4, r: .85, y: .72, pearls: 0 }, roach: { hp: 1.4, r: .7, y: .4, pearls: 0 }, pigeon: { hp: 2.4, r: 1, y: 1.15, pearls: 0 }, cat: { hp: 9, r: 1.55, y: 2, pearls: 0 } });

/** Feet on the ground: keeps to its own floor, goes round things, and never walks into a hole or the road. */
class Critter extends Local {
  legs(list, l, r, c, d) { const g = paw(l, r, c, d); this.feet = list.map(([x, y, z], i) => { const m = new THREE.Mesh(g, this.m.material); m.position.set(x, y, z); m.castShadow = true; m.ph = (i % 3 ? 1 : 0) * Math.PI; this.m.add(m); return m; }); }
  brush(l, r, y, z, c, d) { const m = this.tail = new THREE.Mesh(cord(l, r, c, d), this.m.material); m.position.set(0, y, z); m.castShadow = true; this.m.add(m); }
  blocked(x, z, r = this.r * .8) { const W = this.game.world, y = this.fy; if (Math.hypot(x - this.home.x, z - this.home.z) > (this.leash || 17)) return true; for (const c of W.near(x, z)) if (!c.off && !c.mover && c.y1 > y + .75 && c.y0 < y + 1 && W.within(c, x, z, r)) return true; return W.under(x, y + .7, z) < y - .5; }
  scurry(mx, mz, dt, k = 8) {
    this.vel.x = damp(this.vel.x, mx, this.calm ? 4 : k, dt); this.vel.z = damp(this.vel.z, mz, this.calm ? 4 : k, dt); const x = this.pos.x + this.vel.x * dt, z = this.pos.z + this.vel.z * dt; let ok = true; if (!this.blocked(x, z)) { this.pos.x = x; this.pos.z = z; } else if (!this.blocked(x, this.pos.z)) { this.pos.x = x; this.vel.z *= -.2; ok = false; } else if (!this.blocked(this.pos.x, z)) { this.pos.z = z; this.vel.x *= -.2; ok = false; } else { this.vel.multiplyScalar(-.3); ok = false; }
    this.fy = this.game.world.under(this.pos.x, this.fy + .7, this.pos.z); const v = Math.hypot(this.vel.x, this.vel.z); this.run = (this.run || 0) + v * dt * (this.gait || 3.4); if (v > .6 && !this.calm) this.yaw += wrapAngle(Math.atan2(this.vel.x, this.vel.z) - this.yaw) * Math.min(1, dt * 11); if (this.feet) for (const f of this.feet) f.rotation.x = Math.sin(this.run + f.ph) * Math.min(.9, v * .16); if (this.tail) { this.tail.rotation.y = Math.sin(this.t * 3 + this.run * .3) * .4; this.tail.rotation.x = Math.sin(this.t * 2) * .08; } return ok;
  }
  rest(dt, up = 0) { this.pos.y = damp(this.pos.y, this.fy + this.yo + up, up ? 30 : 16, dt); this.settle(); }
  /** Wandering about at home. */
  idle(v) { if ((this.think = (this.think || 0) - 1 / 60) < 0) { this.think = .6 + Math.random() * 1.6; const a = Math.random() * 6.28, q = Math.random() * 5; this.to = Math.random() < .4 ? null : [this.home.x + Math.cos(a) * q, this.home.z + Math.sin(a) * q]; } if (!this.to) return [0, 0]; const x = this.to[0] - this.pos.x, z = this.to[1] - this.pos.z, l = Math.hypot(x, z); return l < .5 ? [0, 0] : [x / l * v, z / l * v]; }
}
/** Mice come in families. They dash in for a nip and dash off again. */
class Mouse extends Critter {
  build() { this.legs([[-.24, -.2, .38], [.24, -.2, .38], [-.28, -.18, -.32], [.28, -.18, -.32]], .28, .1, 0x8a7460); this.brush(1.25, .055, .05, -.55, 0xd89a90, 0xe8b0a8); this.gait = 5; this.cd = Math.random() * 1.5; }
  update(dt) {
    if (!this.begin(dt)) return; const near = this.sees && this.d < 13 && Math.abs(this.dy) < 3.5, a = this.home.x * 3 + this.home.z; let mx = 0, mz = 0; this.cd -= dt;
    if (!this.calm) { if (this.st === 'nip' && near) { mx = this.dx / this.d * 9.4; mz = this.dz / this.d * 9.4; if (this.cd <= 0) { this.st = 'flee'; this.cd = 1 + Math.random() * .8; } } else if (near) { const q = this.t * .9 + a, x = this.game.player.pos.x + Math.cos(q) * 5 - this.pos.x, z = this.game.player.pos.z + Math.sin(q) * 5 - this.pos.z, l = Math.hypot(x, z) || 1; mx = x / l * 7.4; mz = z / l * 7.4; if (this.cd <= 0 && this.d < 8) { this.st = 'nip'; this.cd = 1.1; this.game.sound.play('squeak', 1, this.pos); } } else [mx, mz] = this.idle(4); }
    if (!this.scurry(mx, mz, dt) && this.st === 'nip') this.st = 'flee'; this.rest(dt, Math.abs(Math.sin(this.run)) * .1); const p = this.game.player, hp = p.hp; this.touch(this.st === 'nip'); if (p.hp < hp) { p.hp = Math.min(hp, p.hp + .5); this.game.ui.hearts(); this.st = 'flee'; this.cd = 1.6; }
  }
}
/** A rat takes its time, sits up, and then comes all at once. */
class Rat extends Critter {
  build() { this.legs([[-.32, -.24, .68], [.32, -.24, .68], [-.4, -.2, -.6], [.4, -.2, -.6]], .46, .15, 0x4a4038); this.brush(2.3, .11, .1, -1, 0xb8847a, 0xd8a89c); this.leash = 20; this.gait = 3; this.up = 0; }
  update(dt) {
    if (!this.begin(dt)) return; const g = this.game, near = this.sees && this.d < 15 && Math.abs(this.dy) < 4; let mx = 0, mz = 0, rear = 0; if (!this.calm) this.cd -= dt; else if (this.st === 'aim') this.st = 'idle';
    if (!this.calm) {
      if (this.st === 'idle') { if (near) { const l = this.d, k = l > 6 ? 1 : l < 4 ? -1 : 0, q = Math.sin(this.home.z) > 0 ? 1 : -1; mx = (this.dx * k - this.dz * q * .8) / l * 5; mz = (this.dz * k + this.dx * q * .8) / l * 5; if (this.cd <= 0 && l < 8.5) { this.st = 'aim'; this.cd = .62; g.sound.play('warn', 1, this.pos); g.sound.play('squeak', 1, this.pos, 60); } } else [mx, mz] = this.idle(3); }
      else if (this.st === 'aim') { rear = 1; this.yaw += wrapAngle(Math.atan2(this.dx, this.dz) - this.yaw) * Math.min(1, dt * 9); if (this.cd <= 0) { this.st = 'leap'; this.cd = .5; const k = 15; this.lx = this.dx / this.d * k; this.lz = this.dz / this.d * k; this.vel.set(this.lx, 0, this.lz); g.sound.play('swing', 1, this.pos); } }
      else if (this.st === 'leap') { mx = this.lx; mz = this.lz; if (this.cd <= 0) { this.st = 'rest'; this.cd = 1.1; } }
      else if (this.cd <= 0) { this.st = 'idle'; this.cd = 1 + Math.random(); }
    }
    const jump = this.st === 'leap' ? Math.sin(clamp(1 - this.cd / .5, 0, 1) * Math.PI) * 1.1 : 0; if (!this.scurry(mx, mz, dt, this.st === 'leap' ? 20 : 7) && this.st === 'leap') { this.st = 'rest'; this.cd = 1.3; } this.up = damp(this.up, rear, 10, dt); this.rest(dt, jump + this.up * .45); this.m.rotation.x = -this.up * .75; this.touch(this.st === 'leap');
  }
}
/** Never goes in a straight line, and never for long. */
class Roach extends Critter {
  build() { this.leash = 14; this.w = Math.random() * 6; this.go = 0; }
  update(dt) { if (!this.begin(dt)) return; let mx = 0, mz = 0; const near = this.sees && this.d < 11 && Math.abs(this.dy) < 3; this.cd -= dt; if (!this.calm) { if (this.cd <= 0) { this.go = !this.go; this.cd = this.go ? .5 + Math.random() * .5 : .25 + Math.random() * .4; this.w = near ? Math.atan2(this.dx, this.dz) + (Math.random() - .5) * 1.5 : Math.random() * 6.28; if (near && this.go && Math.random() < .4) this.game.sound.play('scuttler', .6, this.pos); } if (this.go) { mx = Math.sin(this.w) * 9; mz = Math.cos(this.w) * 9; } } this.scurry(mx, mz, dt, 14); this.m.position.x = Math.sin(this.run * 9) * .03; this.rest(dt); this.touch(true); }
}
/** Harmless until you come between them and a crumb. Then they go up, and come down beak first. */
class Pigeon extends Critter {
  build() { this.bird = new Bird(DOVE, this.m.material); this.m.material.side = 2; this.m.add(this.bird.g); this.bird.g.position.y = -this.yo; this.bird.g.scale.setScalar(1.15); this.leash = 15; this.peck = 0; this.alt = 0; this.cd = 1 + Math.random() * 2; }
  update(dt) {
    if (!this.begin(dt)) return; const g = this.game, near = this.sees && this.d < 10 && Math.abs(this.dy) < 5, b = this.bird; let mx = 0, mz = 0; if (!this.calm) this.cd -= dt;
    if (this.st === 'idle') { [mx, mz] = this.idle(2.2); if (near && this.cd <= 0) { this.st = 'rise'; this.cd = 1.15; g.sound.play('flutter', 1, this.pos); g.sound.play('coo', 1, this.pos); g.gfx.parts.burst(this.pos, 8, { speed: 4, size: .3, color: 0xa8b0ba, life: 1, kind: 2 }); } }
    else if (this.st === 'rise') { const k = 1 - this.cd / 1.15; this.alt = smooth(0, .8, k) * 4.6; mx = this.dx * .9; mz = this.dz * .9; if (this.cd <= .3 && !this.mk) { this.mk = true; g.mark({ x: this.pos.x + this.dx * .3, y: this.fy, z: this.pos.z + this.dz * .3, r: 1.5, t: .7 }); g.sound.play('warn', .8, this.pos); } if (this.cd <= 0) { this.st = 'stoop'; this.cd = .42; this.mk = false; } }
    else if (this.st === 'stoop') { this.alt = 4.6 * smooth(0, .42, this.cd); if (this.cd <= 0) { this.st = 'dazed'; this.cd = 1.3; this.alt = 0; g.sound.play('land', 1, this.pos); g.gfx.parts.burst(T.copy(this.pos).setY(this.fy + .2), 10, { speed: 4, size: .5, color: 0xb8a890, life: .5, kind: 2, grow: 1 }); } }
    else if (this.cd <= 0) { this.st = 'idle'; this.cd = 2 + Math.random() * 2; }
    if (this.calm && this.alt) { this.alt = Math.max(0, this.alt - 9 * dt); if (!this.alt) { this.st = 'dazed'; this.cd = 1; } }
    this.scurry(mx, mz, dt, 6); const fly = this.alt > .3; if (this.st === 'rise') this.yaw += wrapAngle(Math.atan2(this.dx, this.dz) - this.yaw) * Math.min(1, dt * 6); if (fly) b.flap(dt, this.st === 'stoop' ? 6 : 26, .9, this.st === 'stoop' ? .8 : 0); else b.fold(1); const nod = fly ? 0 : Math.max(0, Math.sin(this.t * 2.3)) ** 8, walk = Math.hypot(this.vel.x, this.vel.z); b.body.rotation.x = this.st === 'stoop' ? .7 : this.st === 'rise' ? -.35 : nod * .75 + (walk > .5 ? Math.sin(this.run * 2) * .06 : 0); b.legs.forEach((l, i) => { l.rotation.x = fly ? .9 : Math.sin(this.run * 1.6 + i * Math.PI) * Math.min(.6, walk * .3); });
    this.pos.y = this.fy + this.yo + this.alt; this.settle(); this.touch(this.st === 'stoop');
  }
}
/** Not hungry, only bored. Nine lives, and after three good knocks she has better things to do. */
class Cat extends Critter {
  build() { const m = this.m.material; this.feet = [[-.42, .1, 1.25], [.42, .1, 1.25], [-.46, .05, -1.2], [.46, .05, -1.2]].map(([x, y, z], i) => { const f = new THREE.Mesh(paw(1.95, .27, 0xd88a3a, 0xf8ecd8), m); f.position.set(x, y, z); f.castShadow = true; f.ph = i % 3 ? Math.PI : 0; this.m.add(f); return f; }); const L = [paint(tube([V(0, 0, 0), V(0, .5, -.8), V(0, 1.5, -1.1), V(0, 2.4, -.7), V(0, 2.8, -.9)], .2, .15, 30, 12), (x, y) => Math.sin(y * 6) > .3 ? C(0x8a4a1c) : C(0xd88a3a)), blob(.17, 0, 2.82, -.92, 0x6a3414)]; this.tail = new THREE.Mesh(merge(L), m); this.tail.position.set(0, .25, -1.75); this.tail.castShadow = true; this.m.add(this.tail); this.leash = 19; this.gait = 1.4; this.low = 0; this.cd = 1.5; }
  update(dt) {
    if (!this.begin(dt)) return; const g = this.game, near = this.sees && this.d < 19 && Math.abs(this.dy) < 7; let mx = 0, mz = 0, low = 0, up = 0; if (!this.calm) this.cd -= dt; if (this.st === 'gone') { this.away(dt); return; }
    if (this.st === 'idle') { if (near) { if (!this.met) { this.met = true; g.sound.play('meow', 1, this.pos); g.ui.toast('Here, kitty'); } const k = this.d > 9 ? 1 : this.d < 6 ? -1 : 0; mx = (this.dx * k - this.dz * .7) / this.d * 4.6; mz = (this.dz * k + this.dx * .7) / this.d * 4.6; if (this.cd <= 0 && this.d < 14) { this.st = 'aim'; this.cd = .95; g.sound.play('warn', 1, this.pos); } } else [mx, mz] = this.idle(2.4); }
    else if (this.st === 'aim') { low = 1; this.yaw += wrapAngle(Math.atan2(this.dx, this.dz) - this.yaw) * Math.min(1, dt * 8); this.m.rotation.y = Math.sin(this.t * 22) * .05; if (this.cd <= .55 && !this.tx) { const p = g.player; this.tx = [p.pos.x + p.vel.x * .3, p.pos.z + p.vel.z * .3]; g.mark({ x: this.tx[0], y: this.fy, z: this.tx[1], r: 2.4, t: 1.1 }); } if (this.cd <= 0) { this.st = 'pounce'; this.cd = .55; this.from = [this.pos.x, this.pos.z]; this.m.rotation.y = 0; g.sound.play('jump', 1, this.pos); } }
    else if (this.st === 'pounce') { const k = clamp(1 - this.cd / .55, 0, 1), x = lerp(this.from[0], this.tx[0], k), z = lerp(this.from[1], this.tx[1], k); up = Math.sin(k * Math.PI) * 3.6; if (!this.blocked(x, z)) { this.pos.x = x; this.pos.z = z; } this.vel.set(0, 0, 0); if (this.cd <= 0) { this.st = 'rest'; this.cd = 1.5; this.tx = null; g.sound.play('heavy', 1, this.pos); g.gfx.shake = Math.max(g.gfx.shake, .35); T.copy(this.pos).setY(this.fy + .2); g.gfx.rings.spawn(T, .5, 3.4, .4, 0xffe0b0); g.gfx.parts.burst(T, 18, { speed: 6, size: .6, color: 0xb8a890, life: .6, kind: 2, grow: 1 }); for (const p of g.up) if (!p.ride && Math.hypot(p.pos.x - this.pos.x, p.pos.z - this.pos.z) < 2.6 && p.pos.y < this.fy + 1.6 && p.cloak <= 0) p.hurt(1, this.pos); } }
    else if (this.cd <= 0) { this.st = 'idle'; this.cd = 1.4 + Math.random(); } if (this.calm && this.st === 'aim') { this.st = 'rest'; this.cd = .8; this.tx = null; }
    if (this.st !== 'pounce') this.scurry(mx, mz, dt, 6); else for (const f of this.feet) f.rotation.x = f.position.z > 0 ? -1.1 : 1; this.low = damp(this.low, low, 9, dt); this.pos.y = damp(this.pos.y, this.fy + this.yo + up - this.low * .7, up ? 40 : 14, dt); this.tail.rotation.set(Math.sin(this.t * 1.3) * .1, 0, Math.sin(this.t * (low ? 7 : 1.7)) * .35); for (const f of this.feet) f.scale.y = 1 - this.low * .36; this.settle(); this.touch(false);
  }
  die(quiet) { if (quiet) { this.alive = false; this.g.visible = false; return; } this.hp = 9; this.st = 'gone'; this.stun = 0; this.k = 0; const g = this.game; g.sound.play('yowl', 1, this.pos); g.ui.toast('She has better things to do'); g.gfx.parts.burst(this.pos, 24, { speed: 6, size: .4, color: 0xe8a860, life: .9, kind: 2 }); g.gain(0); }
  hit(d, from, o) { if (this.st === 'gone') return false; const r = super.hit(d, from, o); if (r === 'hit') { this.stun = Math.min(this.stun, .25); this.game.sound.play('hiss', .4, this.pos); } return r; }
  /** Up over the roofs in two bounds. */
  away(dt) { this.k += dt * .7; const k = this.k, x = this.game.world.path.nearest(this.pos.x, this.pos.z).u > 0 ? 1 : -1; this.yaw += wrapAngle(x * Math.PI / 2 - this.yaw) * Math.min(1, dt * 9); this.pos.x += x * 9 * dt; this.pos.y += (k < .5 ? 16 : k < .7 ? 2 : 20) * dt; for (const f of this.feet) f.rotation.x = Math.sin(this.t * 14 + f.ph) * .8; this.settle(0); if (k > 1.5) { this.alive = false; this.g.visible = false; } }
}
Object.assign(KINDS, { mouse: Mouse, rat: Rat, roach: Roach, pigeon: Pigeon, cat: Cat });
