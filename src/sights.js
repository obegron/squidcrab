// Things from up there that come down now and then: a fishing lure on its line, or a bird after a fish. Rare on purpose.
import * as THREE from 'three';
import { std } from './gfx.js';
import { make, merge, paint, tube, V } from './flora.js';
import { clamp, lerp } from './path.js';

const T = V(), sm = t => t * t * (3 - 2 * t), WAIT = () => 150 + Math.random() * 210;
/** Seas shallow enough, and with open water above, for anything to come down from the top. */
const SEAS = ['kelp', 'shore', 'mangrove', 'river', 'reef', 'lake', 'tarn', 'delta'];

/** A spoon lure: a dished bit of metal, a red bead and three barbs. Hangs from its ring at the origin. */
function lure() {
  const b = new THREE.SphereGeometry(1, 22, 14); b.scale(.3, .62, .08); b.translate(0, -.72, 0); const L = [paint(b, (x, y) => y > -.62 ? 0xe8433a : 0xf4f0dc)], e = new THREE.SphereGeometry(.07, 10, 8); e.translate(0, -.42, .08); L.push(paint(e, 0x101014));
  const ring = y => { const r = new THREE.TorusGeometry(.08, .02, 6, 14); r.translate(0, y, 0); return paint(r, 0xd0d4d8); }; L.push(ring(-.05), ring(-1.4));
  for (let i = 0; i < 3; i++) { const a = i * 2.094, c = Math.cos(a), s = Math.sin(a), p = (r, y) => V(c * r, y, s * r); L.push(paint(tube([p(0, -1.45), p(.02, -1.8), p(.1, -2.02), p(.24, -2), p(.3, -1.78)], .026, .012, 14, 6), 0x9aa2aa)); } return merge(L);
}
export class Sights {
  constructor(game) {
    const W = this.W = game.world, id = W.def.id; this.game = game; this.on = SEAS.includes(id); this.now = null; this.wait = 70 + Math.random() * 150; if (!this.on) return; this.top = W.def.surface;
    const add = (g, m, s = 1) => { const o = new THREE.Mesh(g, m); o.scale.setScalar(s); o.visible = false; o.frustumCulled = false; W.g.add(o); return o; }, vc = (o = {}, a = {}) => std(0xffffff, { vertexColors: true, ...o }, a);
    this.lure = add(lure(), vc({ metalness: .35, roughness: .25 }, { rim: .5 }), 1.7); this.line = add(new THREE.CylinderGeometry(.022, .022, 1, 5).translate(0, .5, 0), new THREE.MeshBasicMaterial({ color: 0xe8f4f4, transparent: true, opacity: .5 }));
    this.bird = add(make.gull(), vc({ side: 2, roughness: .8 })); if (id !== 'shore') this.bird.material.color.set(0x59636c); // cormorants, away from the beach
    const f = make.fish(...({ river: [0x9ac0b0, 0x2a5a50], reef: [0xffc83a, 0x2a4a9a] }[id] || [0xc4d4dc, 0x5a7a8a])), fm = vc({ metalness: .2, roughness: .35 }, { sway: 'fish', rim: .5 }); this.fish = Array.from({ length: 7 }, (_, i) => { const o = add(f, fm, .95 + (i % 3) * .16); o.off = V(Math.sin(i * 2.4) * (.9 + i * .3), Math.cos(i * 1.7) * .7, Math.cos(i * 2.4) * (.9 + i * .34)); return o; });
    this.target = { pos: V(), r: 1.4, owner: { alive: false, hit: (d, from, o = {}) => this.bite(o) } };
  }
  /** A spot ahead of the player with open water over it, or null when this is no moment for it. */
  spot(deep) {
    const g = this.game, p = g.player, W = this.W, c = g.gfx.cam.getWorldDirection(T); if (p.ride || (g.boss?.on && !g.boss.dead) || g.state !== 'play' || p.dry() || g.enemies.some(e => e.alive && e.g.visible && e.pos.distanceTo(p.pos) < 13)) return null;
    for (const [s, u] of [[11, 4.6], [11, -4.6], [13, 3], [9, -3.4]]) { const q = W.path.P(p.s + s, u), y = W.ground(q.x, q.z), h = this.top - y; if (W.path.gap(p.s + s) || h < 7 || h > deep || W.roof(q.x, q.z) < this.top || (q.x - p.pos.x) * c.x + (q.z - p.pos.z) * c.z < 6 || W.solid.some(b => b.r && !b.off && b.y1 > y + 1 && Math.hypot(b.x - q.x, b.z - q.z) < b.r + 1.6)) continue; return V(q.x, y, q.z); } return null;
  }
  /** Start one, if there is room for it. Returns whether it began. */
  go(kind) {
    const at = this.on && !this.now && this.spot(kind === 'bird' ? 34 : 50); if (!at) return false; const p = this.game.player.pos, n = this.now = { kind, at, t: 0, a: Math.atan2(at.x - p.x, at.z - p.z) + Math.PI / 2, caught: false };
    if (kind === 'lure') { n.low = at.y + 4.6; n.y = Math.min(this.top, at.y + 17); this.lure.visible = this.line.visible = true; this.target.owner.alive = true; this.fish[0].visible = true; } else { n.h = at.y + 4.4; n.from = Math.min(this.top + 5, at.y + 24); for (const f of this.fish) f.visible = true; } return true;
  }
  bite(o) { const n = this.now, g = this.game; if (o.quiet || !n || n.kind !== 'lure' || n.up) return false; n.up = n.t; this.target.owner.alive = false; g.gain(this.W.dropPearls(this.target.pos, 5)); return 'clink'; }
  stop() { this.now = null; this.wait = WAIT(); for (const o of [this.lure, this.line, this.bird, ...this.fish]) o.visible = false; this.target.owner.alive = false; }
  step(dt) {
    if (!this.on) return; const n = this.now, g = this.game; if (!n) { this.wait -= dt; if (this.wait <= 0 && !this.go(Math.random() < .5 ? 'bird' : 'lure') && !this.go('lure')) this.wait = 5; return; } n.t += dt; this[n.kind + 'Step'](n, g, n.t, dt);
  }
  lureStep(n, g, t, dt) {
    if (!n.up && t > 19) { n.up = t; this.target.owner.alive = false; } const jig = Math.max(0, Math.sin(t * 1.5)) ** 6 * 1.1; if (n.up) n.v = Math.min(15, (n.v || 1.5) + dt * 13); n.y = n.up ? n.y + n.v * dt : Math.max(n.low, n.y - dt * 3.2);
    const sink = n.y > n.low + .1, y = n.y + (sink ? 0 : jig), x = n.at.x + Math.sin(t * 1.1) * .35, z = n.at.z + Math.cos(t * .9) * .35; this.lure.position.set(x, y, z); this.lure.rotation.set(Math.sin(t * 5.2) * .25, t * (sink ? 5 : 1.6), Math.cos(t * 4.4) * .25); this.target.pos.set(x, y - 1.3, z);
    this.line.position.set(x, y, z); T.set(n.at.x * .2 - x * .2 + .6, this.top - y, .4).normalize(); this.line.quaternion.setFromUnitVectors(V(0, 1, 0), T); this.line.scale.set(1, Math.max(.1, this.top - y) + 2, 1);
    // Somebody is interested, until it leaves.
    const f = this.fish[0], k = n.up ? Math.min(1, (t - n.up) * .5) : 0, a = t * .8, r = 2.6 + Math.sin(t * .7) * .5 + k * 14; f.position.set(x + Math.cos(a) * r, Math.min(n.low - .4, y), z + Math.sin(a) * r); f.rotation.set(0, -a, 0); if (k >= 1) f.visible = false;
    if (n.up && (y > this.top || y > n.low + 32)) this.stop();
  }
  birdStep(n, g, t) {
    // The shoal drifts in, the bird drops through it, one fish leaves with the bird.
    const D = 4.2, H = D + 1.15, c = Math.cos(n.a), s = Math.sin(n.a), cx = n.at.x + s * (Math.min(t, D) - D) * 1.5, cz = n.at.z + c * (Math.min(t, D) - D) * 1.5, B = this.bird, away = Math.max(0, t - H + .12);
    this.fish.forEach((f, i) => { if (i === 0 && t >= H) { T.set(0, .02, 1.05).applyQuaternion(B.quaternion); f.position.copy(B.position).addScaledVector(T, 2.1); f.rotation.set(Math.sin(t * 34) * .2, B.rotation.y + Math.PI / 2, 0); return; } const w = i ? 1 : .001, a = i * 1.05 + n.a, q = away ? (1 - Math.exp(-away * 2.2)) * 13 * w : 0; f.position.set(cx + f.off.x * w + Math.sin(a) * q, Math.max(n.at.y + .6, n.h + f.off.y * w + Math.sin(t * 1.4 + i) * .15 - q * .1), cz + f.off.z * w + Math.cos(a) * q); f.rotation.set(0, away && i ? a : n.a + Math.sin(t + i) * .12, 0); if (away > 2.4 && i) f.visible = false; });
    if (t < D) { B.visible = false; return; } B.visible = true; if (!n.wet && B.position.y < this.top + .1 && t > D + .02) { n.wet = true; g.sound.play('splash', .8, n.at); }
    if (t < H) { const k = (t - D) / (H - D), b = (1 - k) * 5; B.position.set(n.at.x - s * b, lerp(n.from, n.h, k), n.at.z - c * b); B.rotation.set(1.32, n.a, 0, 'YXZ'); B.scale.set(.75, 2.1, 2.1); }
    else { if (!n.caught) { n.caught = true; g.sound.play('swing', .8, n.at); g.gfx.parts.burst(T.set(n.at.x, n.h, n.at.z), 26, { speed: 5, size: .3, kind: 1, life: 1.4, up: 3 }); } const k = clamp((t - H) / 3.4, 0, 1), e = sm(k) * .6 + k * .4; B.position.set(n.at.x + s * e * 13, lerp(n.h - Math.sin(k * 3.14) * .3, this.top + 4, e), n.at.z + c * e * 13); B.rotation.set(lerp(.5, -.75, Math.min(1, k * 4)), n.a, 0, 'YXZ'); B.scale.set(1.45 + Math.sin(t * 13) * .6, 2.1, 2.1); if (k >= 1 || B.position.y > this.top + 3) return this.stop(); }
    if (B.position.y < this.top) for (let i = 0; i < 2; i++) g.gfx.parts.emit(B.position.x + (Math.random() - .5) * .5, B.position.y + .3, B.position.z + (Math.random() - .5) * .5, 0, 1.6 + Math.random(), 0, .16 + Math.random() * .2, 0xe8fbff, 1.5, 1); // the trail of air it brings down
  }
}
