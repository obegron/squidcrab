// A raft of drift logs that the river carries down a long gap. Things hang and stand in the way; you do the dodging, it does the steering.
import * as THREE from 'three';
import { std, U } from './gfx.js';
import { bark, tube, V } from './flora.js';
import { clamp, lerp, rng, smooth } from './path.js';

const T = V(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = V(), S = V(), TOP = 9.2;
export class Raft {
  /** it = ['raft', s, u, y, radius, metres, sideways, up, things in the way]. Each thing is [kind, metres from the start, side]. */
  constructor(W, it, geo, leaf) {
    const [, s, , y, R, len, , dy, things] = it; Object.assign(this, { W, s0: s, len, y0: y, dy, R, d: 0, v: 0, dir: 0, away: 0, was: null }); const at = this.where(0);
    this.g = new THREE.Group(); const m = new THREE.Mesh(geo, std(0xffffff, { vertexColors: true, roughness: .85 }, { bump: 1.4, rim: .15 })); m.scale.set(R, R * .9, R); m.castShadow = m.receiveShadow = true; this.g.add(m); this.g.rotation.order = 'YXZ'; W.g.add(this.g);
    const c = this.c = { x: at.x, z: at.z, r: R, y0: at.y - .7, y1: at.y, px: at.x, py: at.y, pz: at.z, mover: true }; W.solid.push(c); W.movers.push({ c, step: (_, dt) => this.move(dt) });
    // Trunks to hop, boughs to stay under, snags to step away from.
    const wood = std(0xffffff, { vertexColors: true, roughness: .85, side: 2 }, { bump: 2, rim: .12 }), r = rng(77); this.things = things.map(([kind, d, side = 0]) => {
      const q = this.where(d), a = W.path.at(s + d).a, X = Math.cos(a), Z = Math.sin(a), w = 12.5, pt = (u, h, f = 0) => V(q.x + X * u + Z * f, q.y + h, q.z + Z * u - X * f); let A, B, r0;
      if (kind === 'snag') { const u = side * 1.75; A = pt(u, -9); B = pt(u + side * .7, 6.5, .8); r0 = .8; } else { const h = kind === 'hop' ? .62 : 3.35; A = pt(-w, h + r() * .8); B = pt(w, h + r() * .8); const mid = (A.y + B.y) / 2 - q.y - h; A.y -= mid; B.y -= mid; r0 = kind === 'hop' ? .42 : .5; }
      const bend = [0, .25, .5, .75, 1].map(k => A.clone().lerp(B, k)); if (kind !== 'snag') { bend[0].y += 1.2; bend[4].y += .9; } const me = new THREE.Mesh(bark(tube(bend, r0, r0 * (kind === 'snag' ? .5 : .85), 24, 14), .5), wood); me.castShadow = me.receiveShadow = true; W.g.add(me); return { kind, d, side, A, B, r: r0, hit: 0 };
    });
    // Leaves running with the water, so that you can see it carries.
    const n = this.n = 150; this.leaves = new THREE.InstancedMesh(leaf, std(0xffffff, { side: 2 }, { leaf: .6 }), n); this.leaves.frustumCulled = false; W.g.add(this.leaves); const col = new THREE.Color(); this.bits = Array.from({ length: n }, (_, i) => { this.leaves.setColorAt(i, col.set([0xd8a03a, 0xa8c84a, 0xc86a28, 0x7aa030][i % 4])); return { o: r() * len, u: (r() * 2 - 1) * 8, h: r() * 5 - 2.4, k: .8 + r() * .5, a: r() * 6 }; }); this.place();
  }
  where(d) { const f = clamp(d / this.len, 0, 1), s = this.s0 + d, q = this.W.path.P(s, Math.sin(d * .11) * 2.6 * smooth(0, 14, d) * smooth(0, 14, this.len - d)); return V(q.x, this.y0 + this.dy * f, q.z); }
  move(dt) {
    const c = this.c; if (this.dir) { const rest = this.dir > 0 ? this.len - this.d : this.d; this.v = Math.min(this.v + dt * 3.4, TOP, 1 + rest * 1.1); this.d = clamp(this.d + this.v * this.dir * dt, 0, this.len); if (rest < .05) { this.d = this.dir > 0 ? this.len : 0; this.dir = 0; this.v = 0; this.arrived = true; } }
    const q = this.where(this.d); c.x = q.x; c.z = q.z; c.y1 = q.y + Math.sin(this.W.t * 1.6) * .05; c.y0 = c.y1 - .7;
  }
  place() { const c = this.c, a = this.W.path.at(this.s0 + this.d).a, t = this.W.t || 0; this.g.position.set(c.x, c.y1, c.z); this.g.rotation.set(Math.sin(t * 1.9) * .025, -a, Math.sin(t * 1.3) * .03 + Math.cos(this.d * .11) * -.05 * (this.v / TOP)); this.a = a; }
  reset() { this.dir = 0; this.v = 0; this.d = 0; this.away = 0; this.arrived = false; }
  finish() {}
  step(g, dt) {
    const p = g.player, W = this.W, c = this.c, a0 = this.a, on = g.up.some(p => p.on === c), mine = p => Math.hypot(p.pos.x - c.x, p.pos.z - c.z) < this.R + 2.5 && p.pos.y > c.y1 - 1; this.place(); const near = p.s > this.s0 - 45 && p.s < this.s0 + this.len + 45; this.leaves.visible = near; if (!near) return;
    if (on && g.state === 'play') { this.away = 0; if (!this.dir && !this.arrived) { this.dir = this.d < this.len / 2 ? 1 : -1; this.v = .4; g.sound.play('surf', .7, this.g.position); g.ui.hint('raft'); } } else { this.away += dt; if (p.grounded && !p.on) this.arrived = false; } // it only turns back for somebody who has been ashore
    // In the air above it the water carries you along just the same, and the view turns with the river.
    if (this.dir && g.up.some(mine)) { for (const p of g.up) if (mine(p) && !p.grounded) { p.pos.x += c.dx; p.pos.z += c.dz; p.prev.x += c.dx; p.prev.z += c.dz; } g.cam.yaw -= Math.atan2(Math.sin(this.a - a0), Math.cos(this.a - a0)); }
    // Nobody aboard: it waits at whichever bank you are on.
    if (!on && this.away > 1.2 && p.grounded) { const end = p.s > this.s0 + this.len - 1 ? this.len : p.s < this.s0 + 1 ? 0 : -1; if (end >= 0 && this.d !== end) { this.d = end; this.dir = 0; this.v = 0; const q = this.where(end); for (const k of ['x', 'z']) c['p' + k] = c[k] = q[k]; c.py = c.y1 = q.y; g.gfx.parts.burst(q, 24, { speed: 5, size: .35, kind: 1, life: 1.4, up: 3 }); } }
    if (this.dir) { if (Math.random() < dt * 40) { const w = (Math.random() - .5) * this.R * 2, X = Math.cos(this.a), Z = Math.sin(this.a), b = this.R * this.dir; g.gfx.parts.emit(c.x + X * w - Z * b, c.y1 - .3, c.z + Z * w + X * b, 0, .8, 0, .2 + Math.random() * .3, 0xf4fff0, 1.1, 1); }
      for (const o of this.things) { o.hit -= dt; if (o.hit > 0 || Math.abs(o.d - this.d) > 5) continue; for (const p of g.up) { const f = clamp((p.pos.y + .8 - o.A.y) / (o.B.y - o.A.y || 1), 0, 1), h = .55; let far; if (o.kind === 'snag') { T.copy(o.A).lerp(o.B, f); far = Math.hypot(T.x - p.pos.x, T.z - p.pos.z); } else { const X = o.B.x - o.A.x, Z = o.B.z - o.A.z, k = clamp(((p.pos.x - o.A.x) * X + (p.pos.z - o.A.z) * Z) / (X * X + Z * Z), 0, 1); T.copy(o.A).lerp(o.B, k); const y = clamp(T.y, p.pos.y + .35, p.pos.y + 1.35); far = Math.hypot(T.x - p.pos.x, T.z - p.pos.z, T.y - y); }
        if (far < o.r + h * .8 && p.hurt(1, null)) { o.hit = 1; g.gfx.parts.burst(T, 16, { speed: 6, size: .4, color: 0x7a5a34, life: .7 }); } } } }
    const t = W.t, L = this.len + 10; this.bits.forEach((e, i) => { const d = (e.o + t * 9.8 * e.k) % L - 5, q = W.path.P(this.s0 + d, e.u + Math.sin(t * .8 + e.a) * .6), end = clamp(Math.min(d + 5, L - 5 - d) / 4, 0, 1); this.leaves.setMatrixAt(i, M.compose(P.set(q.x, this.y0 + this.dy * clamp(d / this.len, 0, 1) + e.h + Math.sin(t * 1.3 + e.a) * .3, q.z), Q.setFromEuler(E.set(t * 1.4 + e.a, t * .9 + e.a, 0)), S.setScalar(.26 * end + .001))); }); this.leaves.instanceMatrix.needsUpdate = true;
  }
}
