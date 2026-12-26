// The Blue Hole: a dive you sink through instead of walking along. The shaft itself, what grows and lives on its walls, and what falls past you.
import * as THREE from 'three';
import { World } from './world.js';
import { std, U } from './gfx.js';
import { make, merge, paint, tube, rock, warp, V } from './flora.js';
import { rng, lerp, damp, smooth, noise3, clamp, wrapAngle } from './path.js';
import { Shaft, LIP, WRECK, wide, milk, gloom, breathing, rate, spot, ledge } from './shaft.js';
import { GEO } from './enemies.js';
import { ball } from './heroes.js';

const C = c => new THREE.Color(c), T = V(), D = V(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = V(), SLAB = 26, SEEN = 92;
const vc = (o = {}, a = {}) => std(0xffffff, { vertexColors: true, roughness: .85, ...o }, { rim: .15, ...a });
const flat = Math.PI / 180, tick = () => new Promise(r => setTimeout(r));

/** A reef shark, two metres from nose to tail fin, looking along +Z. */
make.reefshark = () => {
  const hide = (x, y, z) => C(0xf2f4ee).lerp(C(0x6c7f8c), smooth(-.1, .06, y)).lerp(C(0x3c4c58), smooth(.12, .3, y) * .7), b = ball(1, 34, 24); warp(b, v => { const t = -Math.min(0, v.z), f = Math.max(0, v.z); v.x *= .36 * (1 - t * .82) * (1 - f * f * .35); v.y *= .34 * (1 - t * .78) * (1 - f * f * .4); if (f && v.y < 0) v.y *= 1 - f * .35; v.z *= 1.55; }); const L = [paint(b, hide)];
  const fin = (pts, tip = 0x20282e) => { const s = new THREE.Shape(pts.map(p => new THREE.Vector2(...p))), g = new THREE.ExtrudeGeometry(s, { depth: .03, bevelSize: .015, bevelThickness: .015, bevelSegments: 1 }); g.translate(0, 0, -.015); return { g, tip }; }, put = ({ g, tip }, f) => { const top = Math.max(...Array.from({ length: g.attributes.position.count }, (_, i) => g.attributes.position.getY(i))); paint(g, (x, y) => C(0x5c6e7a).lerp(C(tip), smooth(top * .7, top * .85, y))); f(g); L.push(g); };
  put(fin([[.35, 0], [-.05, .52], [-.2, .5], [-.12, .12], [-.2, 0]]), g => { g.rotateY(-Math.PI / 2); g.translate(0, .27, .15); }); put(fin([[.12, 0], [-.05, .18], [-.14, 0]]), g => { g.rotateY(-Math.PI / 2); g.translate(0, .1, -.98); });
  put(fin([[.14, 0], [-.42, .74], [-.56, .72], [-.28, .1], [-.12, 0]]), g => { g.rotateY(-Math.PI / 2); g.translate(0, .02, -1.42); }); put(fin([[.14, 0], [-.22, .4], [-.32, .38], [-.12, 0]]), g => { g.rotateY(-Math.PI / 2); g.rotateZ(Math.PI); g.translate(0, 0, -1.42); });
  for (const q of [-1, 1]) { put(fin([[.22, 0], [-.22, .82], [-.36, .78], [-.16, 0]]), g => { g.rotateY(-Math.PI / 2); g.rotateZ(-q * 1.95); g.translate(q * .24, -.1, .42); }); const e = ball(.055, 12, 8); e.translate(q * .245, .07, 1.02); L.push(paint(e, 0x0a0c10)); for (let i = 0; i < 4; i++) { const s = new THREE.BoxGeometry(.012, .15, .018); s.translate(q * (.335 - i * .004), 0, .62 - i * .07); L.push(paint(s, 0x2c3840)); } }
  return merge(L);
};
/** A stone tooth, point down, a metre and a half long. */
make.tooth = (seed = 1) => { const g = new THREE.CylinderGeometry(.5, .03, 2.6, 14, 12); warp(g, v => { const a = Math.atan2(v.z, v.x), k = 1 + noise3(Math.cos(a) * 2 + seed, v.y * 1.6, Math.sin(a) * 2) * .35 + Math.sin(v.y * 9 + seed) * .06; v.x *= k; v.z *= k; }); return paint(g, 0x6a5e4e, 0xd8c8a4); };
/** Bigger the closer it is to the wall, so that no gap shows behind it. +X points into the wall. */
const shelf = (r, seed) => { const h = 1.1 + r * .35, g = new THREE.CylinderGeometry(r, r * .3, h, 34, 7); g.translate(0, -h / 2, 0); warp(g, v => { const a = Math.atan2(v.z, v.x), q = Math.hypot(v.x, v.z), low = smooth(0, h * .4, -v.y), k = 1 + (noise3(Math.cos(a) * 1.8 + seed, v.y * 1.3, Math.sin(a) * 1.8) * .28 + .02) * low; v.x *= k; v.z *= k; if (v.x > 0) v.x *= 1.75; if (low < .01) v.y += noise3(v.x * .8, seed, v.z * .8) * .05 - .06 * (q / r) ** 6; }); return paint(g, (x, y, z) => C(0x8c8070).lerp(C(0xe4d4ae), smooth(-.5, -.04, y)).multiplyScalar(.82 + noise3(x * 2, y * 3, z * 2) * .35)); };

/** The things that can hurt you and be hurt on the way down: jellies, urchins and sharks. */
class Fauna {
  constructor(W) { this.W = W; this.balls = []; }
  add(o) { const F = this; Object.assign(o, { live: true, t: Math.random() * 9, cd: 1, k: 1, jolt: 0 }); o.target = { pos: o.pos, r: o.r, owner: { get alive() { return o.live; }, hit: (d, from, k = {}) => F.hit(o, d, from, k), stunFor: t => { o.stun = t; } } }; this.balls.push(o); return o; }
  hit(o, d, from, k) {
    const g = this.game; if (!o.live) return false; o.hp -= d; o.jolt = 1; if (o.flash) o.flash.value.set(1, .9, .8, .8); if (o.hp > 0) return 'hit'; o.live = false; g.gfx.parts.burst(o.pos, 26, { speed: 7, size: .45, color: o.color, life: .6 }); g.gfx.parts.burst(o.pos, 14, { speed: 4, size: .3, kind: 1, life: 1 }); g.gain(this.W.dropPearls(o.pos, o.pay)); return 'hit';
  }
  step(g, dt) {
    this.game = g; this.W.hatches(g, dt); const t = this.W.t; for (const o of this.balls) {
      const p = g.near(o.pos), far = Math.abs(p.pos.y - o.pos.y); if (!o.live) { if (o.k > 0) { o.k = Math.max(0, o.k - dt * 5); o.me.scale.setScalar(o.size * o.k + 1e-4); } else o.me.visible = false; continue; } if (far > 70) continue; o.t += dt; o.cd -= dt; o.stun = Math.max(0, (o.stun || 0) - dt); o.jolt = damp(o.jolt, 0, 6, dt); if (o.flash) o.flash.value.w = damp(o.flash.value.w, 0, 9, dt);
      o.move(o, g, p, dt, t); if (o.stun) continue; g.each(h => { D.copy(h.pos).y += .7; if (D.distanceTo(o.pos) < o.r * .8 + .5 && h.hurt(o.dmg, o.pos)) o.cd = Math.max(o.cd, 1.5); });
    }
  }
  jelly(d, deg, r) {
    const W = this.W, q = spot(d, deg, r), m = std(0xffffff, { color: d > 220 ? 0x6af0ff : 0xffa0d0, transparent: true, opacity: .72, side: 2, roughness: .2, emissive: d > 220 ? 0x20c0ff : 0xff5aa0, emissiveIntensity: d > 220 ? 1.1 : .3 }, { sway: 'jelly', rim: 1 }), me = W.put(new THREE.Mesh(make.jelly(), m), d);
    this.add({ me, pos: V(q.x, q.y, q.z), r: 1.15, hp: 1, pay: 3, dmg: 1, color: 0xff9ad0, size: 1, move: (o, g, p, dt, t) => { const a = q.a + t * .16 * (d % 2 ? 1 : -1); o.pos.set(Math.cos(a) * r, q.y + Math.sin(t * .8 + d) * .8, Math.sin(a) * r); me.position.copy(o.pos); me.rotation.set(Math.sin(t + d) * .14, t * .2, Math.cos(t * .8 + d) * .14); } });
  }
  urchin(d, deg, rad) { const W = this.W, L = W.ledges.find(l => l.d === d && l.deg === deg), q = rad ? spot(d, deg, rad) : { x: L.x - Math.cos(L.a) * L.r * .2, y: L.y, z: L.z - Math.sin(L.a) * L.r * .2 }, me = W.put(new THREE.Mesh(GEO.urchin(), vc({ emissive: 0x6a2090, emissiveIntensity: .25 }, { rim: .4 })), d); me.position.set(q.x, q.y + .5, q.z); this.add({ me, pos: me.position, r: .9, hp: 2.4, pay: 4, dmg: 1, color: 0xd070ff, size: 1, move: (o, g, p, dt, t) => { me.rotation.y = t * .2; me.scale.setScalar(1 + Math.sin(t * 2 + d) * .03 - o.jolt * .2); } }); }
  /** Goes round and round. When you come level with it, it stops, looks at you, and charges once. */
  shark(d, rad, dir, lock) {
    const W = this.W, flash = { value: new THREE.Vector4(1, 1, 1, 0) }, me = W.put(new THREE.Mesh(make.reefshark(), vc({ roughness: .4 }, { sway: 'fish', rim: .35, flash })), d); me.rotation.order = 'YXZ'; let a = d, low = 0, mode = 'round', left = 0, yaw = 0, pitch = 0; const v = V();
    this.add({ lock, me, flash, pos: V(rad, -d, 0), r: 1.15, hp: 4, pay: 12, dmg: 1, color: 0x9ab0c0, size: 1.5, move: (o, g, p, dt, t) => {
      if (o.stun) mode = 'round'; left -= dt; if (mode === 'rest') { o.pos.addScaledVector(v, dt * .07); pitch = damp(pitch, 0, 3, dt); if (left <= 0) { mode = 'round'; o.cd = 2.6; a = Math.atan2(o.pos.z, o.pos.x); } } else if (mode === 'round') {
        a += dir * dt * .62; low = damp(low, lock && p.pos.y < 9 - lock ? d - lock + 2.6 : 0, 1.4, dt); T.set(Math.cos(a) * rad, -d + low + Math.sin(t * .6 + d) * (lock ? .7 : 1.4), Math.sin(a) * rad).sub(o.pos); const l = T.length(); o.pos.addScaledVector(T, Math.min(1, dt * (l > 3 ? 7 / l : 4))); yaw += wrapAngle((l > 2.5 ? Math.atan2(T.x, T.z) : Math.atan2(-Math.sin(a) * dir, Math.cos(a) * dir)) - yaw) * Math.min(1, dt * 5); pitch = damp(pitch, 0, 4, dt);
        if (o.cd <= 0 && !o.stun && p.cloak <= 0 && p.pos.y - o.pos.y < 9 && p.pos.y - o.pos.y > -5) { mode = 'aim'; left = .75; g.sound.play('warn', 1, o.pos); }
      } else if (mode === 'aim') { D.copy(p.pos).addScaledVector(p.vel, .32).setY(p.pos.y + .7 + p.vel.y * .4).sub(o.pos); yaw += wrapAngle(Math.atan2(D.x, D.z) - yaw) * Math.min(1, dt * 9); pitch = damp(pitch, -Math.atan2(D.y, Math.hypot(D.x, D.z)), 9, dt); flash.value.set(1, .25, .15, .3 + Math.sin(t * 22) * .2); if (left <= 0) { mode = 'dash'; left = .85; v.copy(D).normalize().multiplyScalar(17); g.sound.play('dash', 1, o.pos); } }
      else { o.pos.addScaledVector(v, dt); const r = Math.hypot(o.pos.x, o.pos.z), w = wide(-o.pos.y) - 1.2; if (r > w) { o.pos.x *= w / r; o.pos.z *= w / r; left = Math.min(left, .1); } if (lock) o.pos.y = Math.max(o.pos.y, 1 - lock); if (Math.random() < .5) g.gfx.parts.emit(o.pos.x, o.pos.y, o.pos.z, 0, .5, 0, .2, 0xffffff, .7, 1); if (left <= 0) { mode = 'rest'; left = 1.1; } }
      me.position.copy(o.pos); me.rotation.set(pitch, yaw, 0); me.scale.setScalar(o.size * (1 - o.jolt * .08));
    } });
  }
}
const barrel = () => { const g = new THREE.CylinderGeometry(.72, .72, 1.9, 22, 8); warp(g, v => { const k = 1.18 - (v.y / .95) ** 2 * .2; v.x *= k; v.z *= k; }); const L = [paint(g, (x, y, z) => C(0x6a4424).lerp(C(0xa87440), Math.abs(Math.sin(Math.atan2(z, x) * 7))))]; for (const y of [-.75, -.32, .32, .75]) L.push(paint(new THREE.TorusGeometry(.72 * (1.2 - (y / .95) ** 2 * .2), .045, 6, 26).rotateX(Math.PI / 2).translate(0, y, 0), 0x3a4044)); return merge(L); };
/** Loose stone from above. A ring shows, at your own depth, where it is about to go by. */
class Falling {
  constructor(W, d0, d1, kind) {
    this.W = W; this.d0 = d0; this.d1 = d1; this.gap = kind === 'rocks' ? 1.15 : kind === 'barrels' ? 2.1 : 1.5; this.wait = 1; this.n = 0; const m = vc({ roughness: .9 }, { bump: 1.2, clear: 1 }), geo = [1, 2, 3].map(k => kind === 'barrels' ? barrel() : kind === 'rocks' ? paint(rock(.95, k + 7, .3, .85, 3), 0x5c5448, 0xb8a888) : make.tooth(k)); this.pool = Array.from({ length: 7 }, (_, i) => { const me = new THREE.Mesh(geo[i % 3], m); me.visible = false; W.g.add(me); const ring = new THREE.Mesh(new THREE.RingGeometry(1.1, 1.36, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: C(0xff4a28).multiplyScalar(1.7), transparent: true, depthWrite: false, depthTest: false, side: 2 })); ring.renderOrder = 7; ring.visible = false; W.g.add(ring); return { me, ring, on: false, p: V(), spin: 0 }; });
  }
  reset() { this.wait = 1; for (const f of this.pool) { f.on = false; f.me.visible = f.ring.visible = false; } }
  step(g, dt) {
    const p = g.player, d = -p.pos.y; if (d > this.d0 && d < this.d1 && g.state === 'play' && (this.wait -= dt) <= 0) {
      const f = this.pool.find(f => !f.on); if (f) { this.wait = this.gap * (.85 + Math.random() * .3); this.n++; const w = wide(d) - 1.6, q = this.n % 3 === 0 ? [p.pos.x + p.vel.x * .9, p.pos.z + p.vel.z * .9] : [p.pos.x + (Math.random() - .5) * 13, p.pos.z + (Math.random() - .5) * 13], r = Math.hypot(...q), k = r > w ? w / r : 1; f.p.set(q[0] * k, p.pos.y + 32, q[1] * k); f.on = true; f.hit = false; f.t = 0; f.v = 17 - Math.min(0, p.vel.y); f.spin = Math.random() * 2 - 1; f.me.visible = f.ring.visible = true; f.me.rotation.set(0, Math.random() * 6, 0); g.sound.play('gate', .35, f.p); }
    }
    for (const f of this.pool) if (f.on) {
      f.t += dt; f.p.y -= f.v * dt; f.me.position.copy(f.p); f.me.rotation.z = f.spin * f.t * .5; const h = g.near(f.p), up = f.p.y - h.pos.y; f.ring.visible = up > 0; if (up > 0) { f.ring.position.set(f.p.x, h.pos.y + .1, f.p.z); f.ring.material.opacity = Math.min(1, f.t * 3) * .85; f.ring.scale.setScalar(1 + clamp(up / 30, 0, 1) * 1.3); } if (Math.random() < .6) g.gfx.parts.emit(f.p.x + (Math.random() - .5), f.p.y + 1, f.p.z + (Math.random() - .5), 0, 2, 0, .16 + Math.random() * .16, 0xffffff, .8, 1);
      if (!f.hit) g.each(q => { if (Math.hypot(q.pos.x - f.p.x, q.pos.z - f.p.z) < 1.35 && Math.abs(q.pos.y + .7 - f.p.y) < 1.5 && q.hurt(1, T.copy(f.p).clone())) f.hit = true; }); const a = this.W.plates.find(l => !l.off && f.p.y < l.y1 + .4 && f.p.y > l.y0 - .6 && l.shut + Math.hypot(f.p.x - l.hx, f.p.z - l.hz) > l.hr); if (a || up < -34) { if (a) { g.sound.play('heavy', .4, f.p); g.gfx.parts.burst(f.p, 14, { speed: 7, size: .5, color: 0xb8a888, life: .6, up: 2 }); } f.on = false; f.me.visible = f.ring.visible = false; }
    }
  }
}

export class Pit extends World {
  constructor(def, gfx) { super({ ...def }, gfx); this.path = new Shaft(def); this.pit = true; this.slabs = []; this.ledges = []; this.plates = []; this.risers = []; this.swaps = []; this.breath = 0; this.lamps = []; this.bossGate = { open: true, s: 0, set() { } }; this.schools = []; this.depth = 0; }
  slab(d) { const k = Math.max(0, Math.floor(d / SLAB)); if (!this.slabs[k]) { this.slabs[k] = new THREE.Group(); this.g.add(this.slabs[k]); } return this.slabs[k]; }
  /** Only what is near your own depth gets drawn. */
  put(me, d) { me.castShadow = me.receiveShadow = !me.material.transparent; this.slab(d).add(me); return me; }
  async build(progress) {
    progress(.05); const P = this.def.pal, stone = clear => std(0xffffff, { roughness: .95 }, { clear, ground: { uSandA: P.sandA, uSandB: P.sandB, uRock: P.rock, uMoss: P.moss } }); this.rock = stone(1); this.sand = stone(); this.floors(); await this.walls(p => progress(.08 + p * .4)); this.things(); progress(.6); await tick(); this.swaps.forEach((s, i) => { if (i % 2) s.me.material = s.ghost; }); /* both kinds, so that both are compiled before you start */ this.growth(); this.line(); this.pearly(); this.index(); progress(.85); await tick(); this.shoals(); this.gfx.palette(this.def.pal, this.def.surface); this.gfx.scene.add(this.g); this.gfx.thin(); progress(1);
  }
  dispose() { this.tags?.dispose(); super.dispose(); }

  // ---- the shape of it --------------------------------------------------------
  ground(x, z) { return this.path.height(x, z); }
  normal(x, z, out = V()) { if (Math.hypot(x, z) < LIP + .5) return out.set(0, 1, 0); return super.normal(x, z, out); }
  roof() { return 1e3; }
  sight(from, dir, max) { for (let d = .6; d < max; d += .3) { const x = from.x + dir.x * d, y = from.y + dir.y * d, z = from.z + dir.z * d, r = Math.hypot(x, z); if (y < -.6 ? r > wide(-y) - .3 || y < .3 - this.def.deep : r > LIP && y < this.ground(x, z) + .3) return Math.max(1.6, d - .4); } return max; }
  resolve(b) {
    const on = super.resolve(b); if (on) return on; for (const l of this.plates) { if (l.off) continue; const y = b.pos.y; if (y > l.y1 + .15 || y + b.h < l.y0) continue; const dx = b.pos.x - l.hx, dz = b.pos.z - l.hz, q = l.shut ? 99 : Math.hypot(dx, dz) || .01; if (y > l.y1 - .5) { if (q > l.hr - .05 && b.vel.y <= .01) { b.pos.y = l.y1; return l; } continue; } if (q > l.hr - b.r) { if (b.vel.y > 0 && y + b.h < l.y0 + .5 && q > l.hr) { b.pos.y = l.y0 - b.h; b.vel.y = 0; } else { const k = (l.hr - b.r) / q; b.pos.x = l.hx + dx * k; b.pos.z = l.hz + dz * k; } } } return null;
  }
  under(x, y, z) { let h = super.under(x, y, z); for (const l of this.plates) if (!l.off && l.y1 <= y + .3 && l.y1 > h && (l.shut || Math.hypot(x - l.hx, z - l.hz) > l.hr)) h = l.y1; return h; }
  /** Pearls knocked out of something in mid water come after you. On the bottom they bounce as usual. */
  settle(p, dt) {
    const h = this.hero, low = -this.def.deep + .35; if (p.y > low + 14 && h) { p.wait2 = (p.wait2 ?? .5) - dt; const k = p.wait2 > 0 ? 0 : Math.min(1, 5 * dt); p.x += p.vx * dt + (h.x - p.x) * k; p.y += p.vy * dt + (h.y + .6 - p.y) * k; p.z += p.vz * dt + (h.z - p.z) * k; p.vx = damp(p.vx, 0, 3, dt); p.vz = damp(p.vz, 0, 3, dt); p.vy = damp(p.vy, -3, 3, dt); return; }
    p.vy -= 14 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; const r = Math.hypot(p.x, p.z), w = this.def.arena - .8; if (r > w) { p.x *= w / r; p.z *= w / r; p.vx = p.vz = 0; } if (p.y < low) { p.y = low; p.vy = Math.abs(p.vy) * .45; p.vx *= .6; p.vz *= .6; } p.rest = p.y < low + .05 && Math.abs(p.vy) < .5 && Math.hypot(p.vx, p.vz) < .1;
  }
  dropPearls(p, n) { const left = super.dropPearls(p, n); for (const q of this.pearls) if (q.on && q.loose && q.wait === .45) q.wait2 = .5; return left; }
  /** How fast this hero sinks right now, or null where falling works as it does everywhere else. */
  term(p) { const d = -p.pos.y; if (d < 1.2 || d > this.def.deep - 9 || this.game?.boss?.on) return null; return rate(d, this.breath); }
  /** Where you come back to life: on the ledge with the clam, or on the rim. */
  perch(s, u = 0) { const l = this.ledges.find(l => l.check && Math.abs(l.d - s) < 1); if (!l) { const q = this.path.P(Math.min(s, 13), u); return { ...q, y: this.ground(q.x, q.z) }; } return { x: l.x - Math.cos(l.a) * 1.4 - Math.sin(l.a) * u, y: l.y, z: l.z - Math.sin(l.a) * 1.4 + Math.cos(l.a) * u, a: Math.PI - Math.atan2(-Math.cos(l.a), -Math.sin(l.a)) }; }
  /** Where a friend, or something a friend has lost, belongs. */
  stand([k, d, u, rad]) {
    if (k === 'npc') { const q = this.path.P(d, 4.8); return { s: d, pos: V(q.x, this.ground(q.x, q.z), q.z), yaw: 0 }; } const l = this.ledges.find(l => l.d === d && l.deg === u), q = l || spot(d, u, rad), side = k === 'home' ? 2.3 : 0; return { s: d, pos: V(q.x - Math.sin(q.a) * side, q.y, q.z + Math.cos(q.a) * side), yaw: Math.atan2(-Math.cos(q.a), -Math.sin(q.a)) };
  }
  /** The opening shot of a scene: over the rim, and then a look straight down. */
  fly(t, cam, L) { const k = smooth(0, 6, t), a = 1.57 - t * .09; cam.position.set(Math.cos(a) * lerp(LIP + 11, 9, k), lerp(6, 9, k), Math.sin(a) * lerp(LIP + 11, 9, k)); L.set(0, lerp(-2, -34, k), 0); }

  // ---- stone ------------------------------------------------------------------
  floors() {
    const polar = (r0, r1, nr, na, y) => { const P = [], N = [], I = []; for (let j = 0; j <= nr; j++) for (let i = 0; i < na; i++) { const a = i / na * Math.PI * 2, r = lerp(r0, r1, j / nr), x = Math.cos(a) * r, z = Math.sin(a) * r, h = y(x, z), e = .3; P.push(x, h, z); T.set(h - y(x + e, z), e, h - y(x, z + e)).normalize().toArray(N, N.length); if (j < nr) { const p = j * na + i, q = j * na + (i + 1) % na; I.push(p, q, p + na, q, q + na, p + na); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return g; }, H = (x, z) => this.path.height(x, z), lip = (x, z) => { const r = Math.hypot(x, z), k = r < LIP + .02 ? (LIP + .02) / r : 1; return H(x * k, z * k) - Math.max(0, LIP + .3 - r) * .5; };
    this.put(new THREE.Mesh(polar(LIP - .5, LIP + 46, 64, 200, lip), this.sand), 0); this.put(new THREE.Mesh(polar(.01, 24, 30, 120, (x, z) => { const r = Math.hypot(x, z); return H(x * Math.min(1, 20 / (r || 1)), z * Math.min(1, 20 / (r || 1))) + smooth(18.6, 24, r) * 2.6; }), this.sand), this.def.deep - 1);
  }
  /** How far the wall stands back from the round hole you can move in. Never less than nothing, so nobody swims into stone. */
  face(c, s, d) { const w = wide(d) * .13, band = noise3(4, d * .42, 7), k = smooth(0, 5, d) * (1 - smooth(this.def.deep - 6, this.def.deep, d) * .8); return .1 + k * (Math.max(0, noise3(c * w + 9, d * .1, s * w) + .35) * 2.1 + Math.max(0, band + .1) * .9 + Math.abs(noise3(c * w * 3.4, d * .5, s * w * 3.4)) * .8); }
  async walls(progress) {
    const na = 168, step = .8, L = this.def.deep + 2, at = (i, d) => { const a = i / na * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), r = wide(Math.min(d, this.def.deep)) + this.face(c, s, d); return [c * r, -d, s * r]; }, A = V(), B = V();
    for (let d0 = 0; d0 < L; d0 += SLAB) {
      const d1 = Math.min(L, d0 + SLAB), n = Math.ceil((d1 - d0) / step), P = [], N = [], I = []; for (let j = 0; j <= n; j++) { const d = lerp(d0, d1, j / n); for (let i = 0; i < na; i++) { const p = at(i, d), q = at(i + .5, d), u = at(i, d + .4); P.push(...p); A.set(q[0] - p[0], q[1] - p[1], q[2] - p[2]); B.set(u[0] - p[0], u[1] - p[1], u[2] - p[2]); B.cross(A).normalize().toArray(N, N.length); if (j < n) { const a = j * na + i, b = j * na + (i + 1) % na; I.push(a, a + na, b, b, a + na, b + na); } } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); const me = this.put(new THREE.Mesh(g, this.rock), d0 + 1); me.castShadow = false; progress(d1 / L); await tick();
    }
  }
  things() {
    const r = this.r, wet = vc({ roughness: .9, side: 2 }, { bump: 1.1, clear: 1 }), dry = this.dry = vc({ roughness: .9, side: 2 }, { bump: 1.1 }), oak = this.oak = vc({ roughness: .8, side: 2 }, { bump: 3.2 }), coral = [0xff7f6a, 0xffb04a, 0xf27ab8, 0x9a7ae8, 0x50d0c0, 0xf0d060], F = this.fauna = new Fauna(this), pearl = (x, y, z) => this.pearls.push({ x, y, z, x0: x, y0: y, z0: z, on: true });
    const shelve = (d, deg, R, check) => { const l = { ...ledge(d, deg, R), d, deg, check }; this.ledges.push(l); const me = this.put(new THREE.Mesh(shelf(R, d), dry), d); this.fades(me, l.y); me.position.set(l.x, l.y, l.z); me.rotation.y = -l.a; this.solid.push({ x: l.x, z: l.z, r: R, y0: l.y - .9, y1: l.y, still: true }); return l; };
    for (const it of this.def.items) {
      const [k, d, u, v] = it; if (k === 'hint') this.hints.push({ s: d, key: u });
      else if (k === 'ledge') { const l = shelve(d, u, v); if (d < 110) { const me = this.put(new THREE.Mesh(make.table(1), std(0xffffff)), d), hue = C(coral[this.ledges.length % 6]).getHex(); me.material = std(hue, { vertexColors: true, roughness: .8 }, { bump: 2, rim: .15 }); this.fades(me, l.y); me.position.set(l.x, l.y - .11, l.z); me.scale.set(v * 1.04, 1.4, v * 1.04); me.rotation.y = r() * 6; } }
      else if (k === 'check') { const l = shelve(d, u, v, true), c = this.addCheck(d, { x: l.x + Math.cos(l.a) * 1.5, y: l.y, z: l.z + Math.sin(l.a) * 1.5, a: l.a - 1.2 }); this.slab(d).add(c.g); this.lamps.push(V(l.x, l.y + 3.4, l.z)); }
      else if (k === 'plate') this.plate(d, u, v, it[4]);
      else if (k === 'deck') this.deck(d, u, v, it[4], it[5]);
      else if (k === 'beam' || k === 'mast') { const [, , , off, W] = it, a = u * flat, L = wide(d) * 2 + 6, me = this.put(new THREE.Mesh(k === 'mast' ? this.mast(L, W) : this.column(L, W, d), wet), d), x = Math.cos(a) * off, z = Math.sin(a) * off; me.position.set(x, -d, z); me.rotation.y = -a; this.solid.push({ x, z, a, hx: W * .46, hz: L / 2, y0: -d - W * .85, y1: -d, still: true }); }
      else if (k === 'helix') { const [, a, b, n, R, a0, a1] = it; for (let i = 0; i < n; i++) { const t = i / (n - 1), y = lerp(a, b, t), q = lerp(a0, a1, t) * flat, w = Math.min(R, wide(y) - 2.5); pearl(Math.cos(q) * w, -y, Math.sin(q) * w); } }
      else if (k === 'strand') { const [, a, x0, z0, b, x1, z1, n] = it; for (let i = 0; i < n; i++) { const t = i / (n - 1), e = smooth(0, 1, t); pearl(lerp(x0, x1, e), -lerp(a, b, t), lerp(z0, z1, e)); } }
      else if (k === 'jelly' || k === 'urchin' || k === 'shark') F[k](d, u, v, it[4]);
      else if (k === 'teeth' || k === 'rocks' || k === 'barrels') this.events.push(new Falling(this, d, u, k));
      else if (k === 'riser') { const q = spot(d, u, wide(d - v / 2) - 2.6), y = -d; this.risers.push({ ...q, h: v }); this.vents.push({ x: q.x, y, z: q.z, h: v, r: 2.1, own: true }); }
      else if (k === 'power') { const l = this.ledges.find(l => Math.abs(l.d - d) < .5 && Math.abs(l.deg - u) < 40), q = it[4] && v < 2 && l ? { x: l.x - Math.sin(l.a) * Math.sign(u - l.deg) * 2.6, y: l.y, z: l.z + Math.cos(l.a) * Math.sign(u - l.deg) * 2.6 } : spot(d, u, v); this.powers.push(this.makePower(it[4], q.x, q.y + 1.2, q.z)); }
      else if (k === 'jacks') this.jacks = { d, R: u };
    }
    for (const it of this.def.items) if (it[0] === 'moon') { const l = this.ledges.find(l => l.d === it[1] && l.deg === it[2]), q = l || spot(it[1], it[2], it[3]); this.moons.push(this.makeMoon(q.x, q.y + 1.3, q.z)); } this.events.push(F);
  }
  /** Stalagmite, fallen across the hole. Lies along Z with its top at nought. */
  column(L, W, seed) { const g = new THREE.CylinderGeometry(W * .52, W * .6, L, 20, Math.ceil(L / .7)); g.rotateX(Math.PI / 2); warp(g, v => { const a = Math.atan2(v.y, v.x), n = 1 + noise3(Math.cos(a) * 1.6 + seed, Math.sin(a) * 1.6, v.z * .45) * .3 + Math.sin(v.z * 2.1 + seed) * .05; v.x *= n; v.y = Math.min(v.y * n, W * .46); }); g.translate(0, -W * .46, 0); return paint(g, (x, y, z) => C(0x7c7060).lerp(C(0xdccca8), smooth(-W * .5, -.05, y)).multiplyScalar(.8 + noise3(x * 1.5, y * 2, z * 1.5) * .4)); }
  /** A thin crust right across, with one hole in it. A slam goes straight through. */
  plate(d, hx, hz, hr) {
    const R = wide(d) + 3.4, na = 96, rows = [[0, -.1], [.05, 0], [.2, 0], [.5, 0], [1, 0], [1, -.8], [.5, -.75], [.12, -.6], [0, -.35], [0, -.1]], P = [], I = [], K = [], c = C(0); for (let j = 0; j < rows.length; j++) for (let i = 0; i <= na; i++) { const a = i / na * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a), n = Math.abs(noise3(ca * 2.6 + d, 1, sa * 2.6)) * .7 + Math.abs(noise3(ca * 9, d, sa * 9)) * .25, h = hr + n * (hr > 2 ? .8 : .3), t = rows[j][0], x = lerp(hx + ca * h, ca * R, t), z = lerp(hz + sa * h, sa * R, t), y = rows[j][1] + noise3(x * .5, d, z * .5) * .1 * (rows[j][1] === 0 ? 1 : 3); P.push(x, y, z); const cr = Math.abs(noise3(x * .55, d, z * .55)); c.set(rows[j][1] < -.2 ? 0x5e5648 : 0xd8c8a2).multiplyScalar(.8 + noise3(x, y, z) * .3); if (rows[j][1] === 0 && cr < .05) c.multiplyScalar(.45); K.push(c.r, c.g, c.b); if (i < na && j < rows.length - 1) { const p = j * (na + 1) + i, q = p + na + 1; I.push(p, p + 1, q, p + 1, q + 1, q); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.setIndex(I); g.computeVertexNormals(); const me = this.put(new THREE.Mesh(g, this.dry), d); this.fades(me, -d); me.position.y = -d;
    const l = { d, hx, hz, hr, y0: -d - .75, y1: -d, x: hx, z: hz + hr + 1, seg: true, me, off: false, shut: 0 }; this.weed(l, .75); this.plates.push(l); if (d > 220) this.lamps.push(V(hx, -d + 2.4, hz));
  }
  /** Weed that shines round the hole, so you can see the way through from far off. */
  weed(l, out) {
    const { d, hx, hz, hr } = l, n = Math.round(hr * 13), im = l.weed = new THREE.InstancedMesh(make.glow(1 + d % 3), vc({ emissive: 0x2fd8ff, emissiveIntensity: d > 220 ? .85 : .35 }, { sway: 'soft', glowN: 1 }), n); for (let i = 0; i < n; i++) { const a = i / n * 6.283 + this.r() * .1, q = hr + out + this.r() * .6; im.setMatrixAt(i, M.compose(T.set(hx + Math.cos(a) * q, 0, hz + Math.sin(a) * q), Q.setFromEuler(E.set(0, this.r() * 6, 0)), S.setScalar(.4 + this.r() * .5))); } im.position.y = -d; im.castShadow = false; this.slab(d).add(im);
  }
  /** Most of the hole is out of sight when you start. Draw all of it once while the loading screen is up, or it would stutter on the way down. */
  warm(gfx) {
    const was = []; gfx.scene.traverse(o => { if (!o.isLight) was.push([o, o.visible, o.frustumCulled]); }); const all = k => { for (const [o] of was) { o.visible = true; o.frustumCulled = false; } for (const q of this.swaps) { q.me.material = q[k]; } gfx.render(0, 0); };
    all('ghost'); all('solid'); for (const [o, v, f] of was) { o.visible = v; o.frustumCulled = f; }
  }
  /** What you have sunk past would hide you from the lens above, so it melts away, and comes back if you do. */
  fades(me, y) { const solid = me.material, ghost = solid.clone(); ghost.alphaHash = true; ghost.onBeforeCompile = solid.onBeforeCompile; ghost.customProgramCacheKey = solid.customProgramCacheKey; this.swaps.push({ me, y, solid, ghost }); }
  mast(L, W) { const L0 = [paint(new THREE.CylinderGeometry(W * .46, W * .5, L, 18, 1).rotateX(Math.PI / 2), 0x5a3a20, 0x94683c)]; for (let z = -L / 2 + 2; z < L / 2; z += 2.6) L0.push(paint(new THREE.TorusGeometry(W * .5, .09, 6, 20).translate(0, 0, z), 0x2e3438)); for (const q of [-1, 1]) L0.push(paint(tube([V(q * W * .3, -.2, -L * .3), V(q * W * 1.1, -2.6, -L * .1), V(q * W * .5, -1.4, L * .12), V(q * W * .3, -.2, L * .3)], .06, .06, 30, 5), 0xb09a6a)); return merge(L0).translate(0, -W * .46, 0); }
  /** A ship's deck with a hatch in it, made of real planks. */
  deck(d, hx, hz, hr, shut) {
    const R = wide(d) + 2.4, r = this.r, L = [], put = (x, z0, z1) => { if (z1 - z0 < .3) return; const b = new THREE.BoxGeometry(.84, .3, z1 - z0); const c = lerp(.7, 1.12, r()); L.push(paint(b.translate(x, -.15 + (r() - .5) * .07, (z0 + z1) / 2), C(0x8a6238).multiplyScalar(c))); };
    for (let x = -R; x <= R; x += .88) { const h = Math.sqrt(Math.max(0, R * R - x * x)), q = hr * hr - (x - hx) ** 2; if (q > 0) { const e = Math.sqrt(q) + r() * .35; put(x, -h, hz - e); put(x, hz + e, h); } else put(x, -h, h); } for (let z = -R + 2; z < R; z += 4.4) { const h = Math.sqrt(R * R - z * z), q = (hr + .3) ** 2 - (z - hz) ** 2, seg = q > 0 ? [[-h, hx - Math.sqrt(q)], [hx + Math.sqrt(q), h]] : [[-h, h]]; for (const [a, b] of seg) if (b - a > .4) L.push(paint(new THREE.BoxGeometry(b - a, .5, .5).translate((a + b) / 2, -.55, z), 0x4a321c)); }
    const me = this.put(new THREE.Mesh(merge(L), this.oak), d); me.position.y = -d; this.fades(me, -d); const l = { d, hx, hz, hr, y0: -d - .75, y1: -d, x: hx, z: hz + hr + 1, seg: true, me, off: false, shut: 0, wood: true }; this.weed(l, 1); this.plates.push(l); this.lamps.push(V(hx, -d + 2.6, hz));
    if (shut) { const B = [], n = Math.ceil(hr / .62); for (let i = -n; i <= n; i++) { const h = Math.sqrt(Math.max(0, (hr + .5) ** 2 - (i * .62) ** 2)); if (h > .3) for (const t of [0, 1]) { const b = new THREE.BoxGeometry(t ? h * 2 : .15, .15, t ? .15 : h * 2); B.push(paint(t ? b.translate(0, -.1, i * .62) : b.translate(i * .62, -.02, 0), 0x3a1a1c, 0xe04a3a)); } } const g = l.grate = this.put(new THREE.Mesh(merge(B), vc({ metalness: .4, roughness: .5, emissive: 0xff3020, emissiveIntensity: .35 })), d); g.position.set(hx, -d - .05, hz); l.shut = 1; }
  }
  /** A hatch opens when nobody is guarding it any more. */
  hatches(g, dt) {
    for (const l of this.plates) if (l.grate) { if (l.shut) { const left = this.fauna.balls.filter(b => b.live && b.lock === l.d).length, h = g.player, dy = h.pos.y - l.y1; if (!left) { l.shut = 0; g.sound.play('gate'); g.gfx.shake = .3; g.ui.toast('The hatch falls open'); g.gfx.parts.burst(T.set(l.hx, l.y1, l.hz), 30, { speed: 6, size: .35, kind: 1, life: 1 }); } else if (dy > -.5 && dy < 14) g.ui.toast(left === 1 ? 'The hatch is shut. One shark left' : `The hatch is shut. ${left} sharks left`, 'gate'); } else if (l.grate.visible) { l.grate.position.y -= dt * 7; l.grate.rotation.x += dt * 1.6; if (l.grate.position.y < l.y1 - 14) l.grate.visible = false; } }
  }
  /** Crab, falling like an anchor: whatever crust is in the way isn't any more. */
  plow(g, p) { for (const l of this.plates) if (!l.off && !l.shut && p.pos.y < l.y1 + 1.6 && p.pos.y > l.y0 - .5) { if (Math.hypot(p.pos.x - l.hx, p.pos.z - l.hz) < l.hr) continue; l.off = true; this.swaps.find(q => q.me === l.me).gone = true; g.sound.play('heavy'); g.gfx.shake = .6; for (let i = 0; i < 9; i++) { const a = i * .7, q = 1 + (i % 4) * 2.4; T.set(p.pos.x + Math.cos(a) * q, l.y1, p.pos.z + Math.sin(a) * q); g.gfx.parts.burst(T, 9, { speed: 7, size: .8, color: l.wood ? [0xa87440, 0x5a3a20][i % 2] : [0xd8c8a2, 0x8a7c66][i % 2], life: .9, up: 1 }); } g.gain(this.dropPearls(T.copy(p.pos).setY(l.y1 + .5), 6)); } }

  // ---- what grows and lives there -------------------------------------------------
  growth() {
    const r = this.r, sow = (g, m, n, d0, d1, lo, hi, cols, o = {}) => { const B = {}; for (let i = 0; i < n; i++) { const d = lerp(d0, d1, r()), a = r() * 6.283, c = Math.cos(a), s = Math.sin(a), R = wide(d) + this.face(c, s, d) - (o.in || .05); (B[Math.floor(d / SLAB)] ||= []).push([a, d, R, lerp(lo, hi, r() ** 1.5)]); }
      for (const k in B) { const im = new THREE.InstancedMesh(g, m, B[k].length); B[k].forEach(([a, d, R, z], i) => { if (o.hang) Q.setFromEuler(E.set(0, r() * 6, 0)); else { D.set(-Math.cos(a), o.lift ?? .55, -Math.sin(a)).normalize(); Q.setFromUnitVectors(T.set(0, 1, 0), D).multiply(new THREE.Quaternion().setFromAxisAngle(T, r() * 6.28)); } im.setMatrixAt(i, M.compose(T.set(Math.cos(a) * R, -d, Math.sin(a) * R), Q, S.setScalar(z))); if (cols) im.setColorAt(i, C(cols[Math.floor(r() * cols.length)])); }); im.userData.full = B[k].length; im.frustumCulled = false; this.slab(+k * SLAB + 1).add(im); im.receiveShadow = true; } }, soft = vc({ side: 2 }, { sway: 'soft', rim: .3 }), hard = vc({}, { bump: 1.6, rim: .2 }), RE = [0xff6f61, 0xff9a3c, 0xffd35c, 0xf25fa2, 0x9b6bff, 0x43d6c5];
    for (const k of [1, 2, 3]) { sow(make.fan(k), soft, 60, 3, 125, .7, 2.1, [0xc03a8a, 0xe8803a, 0x8a4ad0, 0xf0c040]); sow(make.staghorn(k), hard, 60, 2, 85, .6, 1.5, RE); } sow(make.brain(), hard, 90, 2, 95, .4, 1.3, RE, { lift: .3, in: -.2 }); for (const k of [1, 2]) sow(make.sponge(k), vc({}, { rim: .2 }), 80, 10, 215, .5, 1.4, [0xe8803a, 0xd8a83c, 0xb85a7a, 0x7a6ad0]);
    for (const k of [1, 2, 3]) sow(make.tooth(k), vc({ roughness: .9 }, { bump: 1 }), 120, 108, 222, .6, 2, null, { hang: true, in: .3 }); sow(make.worms(1), hard, 130, 300, 655, .6, 1.3, null); for (const [k, c] of [[1, 0x2fe0ff], [2, 0x8a6bff], [3, 0x3dffb0]]) sow(make.glow(k), vc({ emissive: c, emissiveIntensity: 1.2 }, { sway: 'soft', glowN: 1 }), 400, 205, 658, .9, 2.4, null);
    // The ship: ribs all round and what is left of her planking.
    const [w0, w1] = WRECK, wood = vc({ roughness: .9 }, { bump: .8, clear: 1 }), by = {}; for (let i = 0; i < 620; i++) { const d = lerp(w0, w1, r()), a = Math.round(r() * 40) / 40 * 6.283; if (noise3(Math.cos(a) * 2, d * .09, Math.sin(a) * 2) < -.12) continue; (by[Math.floor(d / SLAB)] ||= []).push([Math.floor(d / .62) * .62, a]); } const pl = paint(new THREE.BoxGeometry(3.2, .56, .14), 0x5e4024, 0x9a7044), rib = [];
    for (const k in by) { const im = new THREE.InstancedMesh(pl, wood, by[k].length); by[k].forEach(([d, a], i) => { const R = wide(d) + .12; im.setMatrixAt(i, M.compose(T.set(Math.cos(a) * R, -d, Math.sin(a) * R), Q.setFromEuler(E.set(0, Math.PI / 2 - a, (r() - .5) * .07)), S.setScalar(.8 + r() * .3))); }); im.receiveShadow = true; im.frustumCulled = false; this.slab(+k * SLAB + 1).add(im); }
    for (let k = 0; k < 5; k++) { const L = []; const a0 = w0 + k * 25.2, a1 = a0 + 25.4; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, P = []; for (let q = 0; q <= 8; q++) { const d = lerp(a0, a1, q / 8), R = wide(d) - .1; P.push(V(Math.cos(a) * R, -d, Math.sin(a) * R)); } L.push(paint(tube(P, .34, .34, 20, 7), 0x4a321c, 0x7a5430)); } rib.push(this.put(new THREE.Mesh(merge(L), wood), a0 + 12)); }
    // Up on the rim: an ordinary reef, with room to walk to the edge.
    const top = (g, m, n, lo, hi, cols) => { const im = new THREE.InstancedMesh(g, m, n); for (let i = 0; i < n; i++) { let a, q, x, z; do { a = r() * 6.283; q = LIP + .6 + r() ** 1.4 * 30; x = Math.cos(a) * q; z = Math.sin(a) * q; } while (z > 0 && Math.abs(x) < 7.5 && q < LIP + 20); im.setMatrixAt(i, M.compose(T.set(x, this.ground(x, z) - .05, z), Q.setFromEuler(E.set(0, r() * 6.28, 0)), S.setScalar(lerp(lo, hi, r() ** 1.6)))); if (cols) im.setColorAt(i, C(cols[Math.floor(r() * cols.length)])); } im.castShadow = im.receiveShadow = true; im.userData.full = n; im.frustumCulled = false; this.slab(0).add(im); };
    for (const k of [1, 2]) { top(make.staghorn(k), hard, 60, .7, 2, RE); top(make.fan(k), soft, 40, .7, 1.8, [0xc03a8a, 0xe8803a, 0x8a4ad0]); } top(make.brain(), hard, 50, .5, 1.9, RE); top(make.grass(), vc({ side: 2 }, { sway: 'soft', leaf: .8 }), 500, .4, 1); top(rock(1, 3, .38, .78, 3), vc({ color: 0xa89c88, vertexColors: false }, { bump: 1 }), 40, .5, 2.2);
    for (let d = 620; d < 660; d += 12) for (const a of [20, 140, 260]) { const q = spot(d, a + d, wide(d) - 2); this.lamps.push(V(q.x, q.y, q.z)); } for (const a of [0, 72, 144, 216, 288]) { const q = spot(653, a, 17); this.lamps.push(V(q.x, q.y, q.z)); }
  }
  /** The line divers left, with a tag every twenty metres. */
  line() {
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 1024; const x = cv.getContext('2d'); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 74px system-ui, sans-serif'; const g = []; let i = 0; for (let d = 20; d < 660; d += 20, i++) { const c = i % 5, r = Math.floor(i / 5), X = c * 204, Y = r * 102; x.fillStyle = d % 100 ? '#ffd23c' : '#ff6a3c'; x.fillRect(X, Y, 200, 98); x.fillStyle = '#14202a'; x.fillText(d + ' m', X + 100, Y + 52); for (const s of [0, Math.PI]) { const p = new THREE.PlaneGeometry(1.7, .85), uv = p.attributes.uv; for (let k = 0; k < 4; k++) uv.setXY(k, (X + 4 + uv.getX(k) * 192) / 1024, 1 - (Y + 4 + (1 - uv.getY(k)) * 90) / 1024); p.rotateX(-.75); p.rotateY(s + .02); p.translate(1.5, -d, 1.5); g.push(p); } } this.tags = new THREE.CanvasTexture(cv); this.tags.colorSpace = THREE.SRGBColorSpace; this.tags.anisotropy = 8;
    const m = std(0xffffff, { map: this.tags, roughness: .5, emissiveMap: this.tags, emissive: 0xffffff, emissiveIntensity: .35 }); for (const p of g) this.put(new THREE.Mesh(p, m), 0).position.y = 0; const all = this.slabs[0]; for (const me of all.children.filter(c => c.material === m)) { me.geometry.computeBoundingBox(); this.slab(-me.geometry.boundingBox.max.y).add(me); }
    const top = this.def.surface + this.def.deep - 14, rope = new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, top, 6).translate(1.5, this.def.surface - top / 2, 1.5), std(0xf4f0e0, { roughness: .8 })); this.g.add(rope); const b = new THREE.Mesh(paint(ball(1.1, 24, 16), (x, y) => C(y > 0 ? 0xffffff : 0xff5a2a)), vc({ roughness: .4 })); b.position.set(1.5, this.def.surface, 1.5); this.g.add(b);
  }
  shoals() {
    const r = this.r, school = (a, b, d, R, N, k) => { const im = new THREE.InstancedMesh(make.fish(a, b), std(0xffffff, { vertexColors: true, roughness: .35, side: 2 }, { sway: 'fish', rim: .3 }), N); im.frustumCulled = false; this.g.add(im); this.schools.push({ im, c: V(0, -d, 0), R, sp: .25 * (r() < .5 ? -1 : 1), ph: r() * 6, f: Array.from({ length: N }, () => ({ o: V((r() - .5) * 4, (r() - .5) * 3, (r() - .5) * 3.4), k: k * (.8 + r() * .5), j: r() * 6, push: V() })) }); };
    school(0xffc21a, 0x1a3aa8, -4, 17, 26, .5); school(0x2a8aff, 0xffe04a, 20, 14, 26, .45); school(0xff5a3c, 0xffffff, 66, 11, 24, .42); school(0x9a6ad0, 0xffd86a, 98, 9, 20, .42); school(0xb8c4cc, 0x48586a, 158, 12, 24, .5); school(0xc84a3a, 0xf0b0a0, 200, 12, 20, .5); school(0x31486a, 0x7af0ff, 326, 12, 20, .5); school(0xc8d0d4, 0x5a4a3a, 476, 9, 22, .5); school(0x31486a, 0x7af0ff, 614, 9, 20, .5);
    // Jacks do this: hundreds of them, going round and round like a storm.
    const J = this.jacks, N = 340, im = new THREE.InstancedMesh(make.fish(0xe4eef4, 0x7a94a8), std(0xffffff, { vertexColors: true, metalness: .55, roughness: .22, side: 2 }, { sway: 'fish', rim: .5 }), N), F = Array.from({ length: N }, () => [r() * 6.283, (r() - .5) * 17, (r() - .5) * 4.4, .8 + r() * .35, .7 + r() * .35]); im.frustumCulled = false; this.slab(J.d).add(im);
    this.anim.push(() => { if (Math.abs(this.depth - J.d) > 60) return; const t = this.t; F.forEach(([a, y, q, v, k], i) => { const b = a + t * v * .5, R = J.R + q + Math.sin(y * .35 + t * .4) * 1.4; im.setMatrixAt(i, M.compose(T.set(Math.cos(b) * R, -J.d + y + Math.sin(t * .7 + a * 3) * .5, Math.sin(b) * R), Q.setFromEuler(E.set(0, Math.atan2(-Math.sin(b), Math.cos(b)), .25)), S.setScalar(k))); }); im.instanceMatrix.needsUpdate = true; });
  }

  // ---- per frame ------------------------------------------------------------------
  update(dt, hero, magnet, up) {
    this.hero = hero; const d = this.depth = -hero.y; this.breath += dt; for (let k = 0; k < this.slabs.length; k++) if (this.slabs[k]) this.slabs[k].visible = Math.abs((k + .5) * SLAB - d) < SEEN + (d < 40 ? 20 : 0);
    const top = Math.max(hero.y, ...(up || []).map(h => h.pos.y)); for (const q of this.swaps) { const k = 1 - smooth(1, 5.5, q.y - top); q.me.material = k < .99 ? q.ghost : q.solid; q.ghost.opacity = k; q.me.visible = k > .02 && !q.gone; } for (const l of this.plates) { l.weed.visible = !l.off && l.y1 < top + 1.5; }
    super.update(dt, hero, magnet, up); this.def.pitch = d < 1.2 ? .34 : d < this.def.deep - 10 && !this.game?.boss?.on ? 1.02 : .36; const P = this.gfx.parts;
    for (const v of this.risers) if (hero.y > v.y - 30 && hero.y < v.y + v.h + 14) for (let k = 0; k < 3; k++) { const a = Math.random() * 6.28, q = Math.sqrt(Math.random()) * 1.9, y = Math.random() * v.h * .9; P.emit(v.x + Math.cos(a) * q, v.y + y, v.z + Math.sin(a) * q, 0, 6, 0, .1 + Math.random() * .24, 0xffffff, .9, 1, { g: 6 }); }
    // Specks going by, so that you can see and feel which way the water is moving, and how fast.
    if (d > 2 && d < this.def.deep - 6 && !this.game?.boss?.on) { const b = breathing(d), v = rate(d, this.breath), n = b > .2 ? 3 : v > 8 ? 3 : 1; for (let i = 0; i < n; i++) if (Math.random() < dt * 40) { const a = Math.random() * 6.28, q = Math.sqrt(Math.random()) * (wide(d) - 1); P.emit(Math.cos(a) * q, hero.y + (Math.random() - .62) * 20, Math.sin(a) * q, 0, b > .2 ? -v * 1.7 : v > 8 ? -v * 1.5 : .5, 0, .08 + Math.random() * .12, b > .2 && v < 0 ? 0xc8fbff : 0xffffff, 1, v < 0 || b < .2 ? 1 : 0); } }
  }
  /** The colour of the water where the lens is. Called after the ordinary palette has been set for the frame. */
  tone(gfx) {
    const d = -gfx.cam.position.y, k = milk(d); U.uCaustic.value *= 1 - smooth(60, 200, d); gfx.sun.intensity *= 1 - smooth(130, 420, d) * .62; U.uFogD.value = lerp(this.def.pal.fog, .062, k) * (1 + smooth(330, 420, d) * .35); if (k > 0) { U.uMid.value.lerp(MILK, k * .9); U.uDeep.value.lerp(MURK, k * .9); U.uGlow.value.lerp(MILK, k * .8); }
  }
}
const MILK = C(0xa8b48c), MURK = C(0x5e6a4c);
