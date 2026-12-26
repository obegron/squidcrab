// Beer bottles. Somebody in a rowing boat throws them in: they float, fill up, sink, and stand in the mud letting go of the last of their air.
import * as THREE from 'three';
import { std, aqua } from './gfx.js';
import { make, merge, paint, V } from './flora.js';
import { clamp, damp, smooth } from './path.js';

const C = c => new THREE.Color(c), T = V(), N = V(), UP = V(0, 1, 0), Q = new THREE.Quaternion(), E = new THREE.Euler();
const TALL = 4.2, FLOAT = .9, SINK = 1.7, STAND = 5, LIFT = 6.5, BROWN = 0x8a4a14, GREEN = 0x2f7a3a;
const lathe = (L, n = 32) => new THREE.LatheGeometry(L.map(p => new THREE.Vector2(...p)), n);
Object.assign(make, {
  /** Glass only, standing on its base. */
  bottle: () => lathe([[0, .1], [.5, .02], [.68, .06], [.72, .2], [.72, 2.2], [.66, 2.5], [.42, 2.9], [.29, 3.2], [.25, 3.95], [.32, 3.98], [.32, 4.16], [.25, 4.2], [.2, 4.16], [.2, 3.2]]),
  bottlelabel: () => { const g = new THREE.CylinderGeometry(.735, .735, 1.1, 32, 6, true).translate(0, 1.25, 0); return paint(g, (x, y, z) => { const a = Math.atan2(x, z), d = Math.hypot(a * .73, y - 1.25); return C(Math.abs(y - 1.25) > .45 ? 0xb8862c : d < .3 ? 0xc23a24 : d < .36 ? 0xf0d890 : 0xf0e4c4); }); },
  /** What is inside it. One metre high; stretch it to fill the bottle. */
  bottlefill: () => new THREE.CylinderGeometry(.66, .64, 1, 24).translate(0, .5, 0),
  /** A stack of plastic crates, n high, two metres across, with the top at nought. Every hole has a bottle in it. */
  back(n = 1) {
    const L = [], red = (x, y) => C(0x8a1c14).lerp(C(0xd8402a), smooth(-1.4, 0, y % 1.42)), box = (w, h, d, x, y, z, c) => L.push(paint(new THREE.BoxGeometry(w, h, d).translate(x, y, z), c));
    for (let i = 0; i < n; i++) { const from = L.length, y = -i * 1.42; for (const q of [-1, 1]) { box(.1, .34, 1.9, q * .95, y - .17, 0, red); box(1.9, .34, .1, 0, y - .17, q * .95, red); box(.1, .78, 1.9, q * .95, y - .99, 0, red); box(1.9, .78, .1, 0, y - .99, q * .95, red); for (const s of [-1, 1]) box(.24, 1.38, .24, q * .88, y - .69, s * .88, 0x9a2418); box(1.3, .4, .02, 0, y - 1, q * 1.005, 0xf0d890); box(.02, .4, 1.3, q * 1.005, y - 1, 0, 0xf0d890); } box(1.84, .06, 1.84, 0, y - 1.35, 0, 0x5a120c);
      for (const q of [-.32, .32]) { box(.05, .2, 1.84, q, y - .1, 0, red); box(1.84, .2, .05, 0, y - .1, q, red); } for (const x of [-.63, 0, .63]) for (const z of [-.63, 0, .63]) { const k = Math.round(x * 3 + z * 7 + i) & 3; L.push(paint(new THREE.CylinderGeometry(.09, .25, .62, 12).translate(x, y - .42, z), k ? BROWN : GREEN), paint(new THREE.CylinderGeometry(.25, .25, .7, 12).translate(x, y - 1.02, z), k ? BROWN : GREEN), paint(new THREE.CylinderGeometry(.12, .13, .07, 14).translate(x, y - .07, z), k === 1 ? 0x180c06 : 0xd8b040)); }
      const a = i ? Math.sin(i * 7.3) * .16 : 0; for (const g of L.slice(from)) g.rotateY(a); }
    return merge(L);
  },
});
const glass = c => aqua(new THREE.MeshPhysicalMaterial({ color: c, transparent: true, opacity: .6, roughness: .08, side: 2, clearcoat: 1, depthWrite: false, emissive: c, emissiveIntensity: .12 }), { rim: .9 });

export class Bottles {
  constructor(W, s0, s1, lanes, geo) {
    Object.assign(this, { W, s0, s1, lanes, n: 0, next: 0, on: false, done: false }); const paper = std(0xffffff, { vertexColors: true, roughness: .8 }), wet = aqua(new THREE.MeshStandardMaterial({ color: 0xe8b860, transparent: true, opacity: .5, roughness: .3, depthWrite: false }), {}), glasses = [glass(BROWN), glass(GREEN)];
    this.balls = Array.from({ length: 10 }, (_, i) => {
      const g = new THREE.Group(), add = (k, m) => { const me = new THREE.Mesh(geo(k), m); g.add(me); return me; }; add('bottle', glasses[i % 3 === 2 ? 1 : 0]).castShadow = true; add('bottlelabel', paper); const fill = add('bottlefill', wet); fill.position.y = .1; fill.renderOrder = -1; g.visible = false; W.g.add(g);
      const mark = new THREE.Mesh(new THREE.CircleGeometry(1.5, 36).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { k: { value: 0 } }, vertexShader: 'varying vec2 v; void main(){ v = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform float k; varying vec2 v; void main(){ float r = length(v), e = smoothstep(.1, 0., abs(r - .9)), d = smoothstep(k, k - .12, r) * .5; gl_FragColor = vec4(mix(vec3(.05, .02, .0), vec3(1., .5, .16), e), max(e * .9, d) * smoothstep(0., .1, k)); }' })); mark.visible = false; W.g.add(mark);
      const col = { x: 0, z: 0, r: .72, y0: 0, y1: 0, mover: true, still: true, off: true }; W.solid.push(col);
      const b = { g, fill, mark, col, live: false, st: 'gone', t: 0, pos: V(), at: V(), mid: V(), vent: { x: 0, y: 0, z: 0, h: LIFT, r: 1.5, own: true } };
      b.target = { pos: b.mid, r: 1.2, owner: { get alive() { return b.live && b.st !== 'float'; }, hit: (d, from, o = {}) => { if (!b.live || o.quiet) return false; if (!o.smash) return 'clink'; this.smash(b); this.game.gain(W.dropPearls(b.mid, 3)); return 'hit'; } } }; return b;
    });
    const q = W.path.P(s0 + 4); this.boat = W.mesh(geo('eka'), std(0xffffff, { vertexColors: true, roughness: .9, side: 2 }, { bump: 1.2, rim: .1 }), q.x, W.def.surface - .75, q.z, 0, 2.3); this.bs = s0 + 6;
    this.from = Math.max(s0 - 14, ...[...W.def.climbs, ...W.def.downs].map(c => c[1] + .5).filter(s => s < s0)); // not while you are still under the cliff
  }
  gone(b) { b.live = false; b.st = 'gone'; b.g.visible = b.mark.visible = false; b.col.off = true; this.still(b); }
  still(b) { const i = this.W.vents.indexOf(b.vent); if (i >= 0) this.W.vents.splice(i, 1); }
  reset() { this.on = this.done = false; this.n = 0; for (const b of this.balls) this.gone(b); }
  finish() { this.done = true; }
  smash(b) { const g = this.game; this.gone(b); g.sound.play('shatter', 1, b.mid); g.gfx.parts.burst(b.mid, 26, { speed: 8, size: .4, color: 0xd89040, life: .9, kind: 2, up: 3 }); g.gfx.parts.burst(b.mid, 24, { speed: 4, size: .35, color: 0xffffff, life: 1.2, kind: 1, up: 5 }); }
  /** One comes over the side, to where you will be if you just keep walking. */
  toss(p) {
    const b = this.balls.find(b => !b.live); if (!b) return; const W = this.W, n = this.n++, s = clamp(p.s + this.pace * (FLOAT + SINK)  + [3, 0, -2, 4][n % 4], this.s0 + 2, this.s1 - 1), w = W.path.width(s) - 1.5, u = clamp(n % 2 ? p.u : this.lanes[n % this.lanes.length], -w, w), q = W.path.P(s, u);
    b.at.set(q.x, W.ground(q.x, q.z), q.z); b.pos.set(q.x, W.def.surface - .5, q.z); b.live = true; b.st = 'float'; b.t = 0; b.turn = n * 2.4; b.lean = .12 + (n % 3) * .07; b.g.visible = b.mark.visible = true; b.mark.position.copy(b.at).y += .12; b.mark.quaternion.setFromUnitVectors(UP, W.normal(q.x, q.z, N)); b.mark.material.uniforms.k.value = 0; this.game.sound.play('splash', .8, b.pos); this.game.gfx.parts.burst(b.pos, 18, { speed: 4, size: .5, color: 0xffffff, life: 1, kind: 1, up: -3 });
  }
  /** Air coming out of the neck, a gulp at a time. */
  glug(b, dt, k) { const g = this.game, beat = Math.sin(b.t * 13 + b.turn) > -.2; T.set(0, TALL, 0).applyQuaternion(b.g.quaternion).add(b.g.position); if (beat && Math.random() < dt * 60 * k) g.gfx.parts.emit(T.x + (Math.random() - .5) * .5, T.y, T.z + (Math.random() - .5) * .5, (Math.random() - .5) * .8, 3 + Math.random() * 3, (Math.random() - .5) * .8, .2 + Math.random() * .4, 0xffffff, 1.5, 1); if ((b.gl = (b.gl || 0) - dt) < 0) { b.gl = .24 + Math.random() * .1; g.sound.play('glug', .55 * k, b.g.position); } }
  step(g, dt) {
    this.game = g; const p = g.player, W = this.W; if (g.state !== 'play') return; if (!this.on && !this.done && !p.ride && p.s > this.from && p.s < this.s1 - 8) { this.on = true; this.next = .3; this.pace = 4; this.was = p.s; g.ui.toast('Bottles! Watch the rings on the bottom'); }
    if (Math.abs(p.s - this.s0) < 90) { this.bs = damp(this.bs, clamp(p.s + 5, this.s0 + 4, this.s1 - 3), .7, dt); const q = W.path.P(this.bs, Math.sin(W.t * .3) * 1.5); this.boat.position.set(q.x, W.def.surface - .75 + Math.sin(W.t * 1.2) * .08, q.z); this.boat.rotation.set(Math.sin(W.t * .9) * .05, Math.PI / 2 - q.a, 0); }
    if (this.on && !this.done) { this.pace = damp(this.pace, clamp((p.s - this.was) / Math.max(dt, .001), 0, 11), 3, dt); this.was = p.s; if (p.s > this.s1 - 3 || this.n >= 34) this.done = true; else if ((this.next -= dt) <= 0 && p.s > this.from - 2) { this.toss(p); this.next = .75; } }
    for (const b of this.balls) if (b.live) {
      b.t += dt; const u = b.mark.material.uniforms.k; let y = b.pos.y, tilt = b.lean, full = 1;
      if (b.st === 'float') { const k = b.t / FLOAT; u.value = k * .35; tilt = 1.45 - k * k * 1.1; full = .1 + k * .4; y += Math.sin(b.t * 7) * .12 - TALL * .5 * k * k; this.glug(b, dt, .8); if (k >= 1) { b.st = 'sink'; b.t = 0; b.y0 = y; } }
      else if (b.st === 'sink') { const k = Math.min(1, b.t / SINK), e = k * k * .35 + k * .65; u.value = .35 + k * .65; tilt = b.lean + Math.sin(b.t * 5) * .3 * (1 - k); full = .5 + k * .2; y = b.y0 + (b.at.y - .35 - b.y0) * e; this.glug(b, dt, 1);
        if (g.up.some(p => Math.hypot(p.pos.x - b.at.x, p.pos.z - b.at.z) < 1.25 && p.pos.y < y + TALL * .8 && p.pos.y + 1.4 > y && p.hurt(1, b.mid))) { this.smash(b); continue; } for (const f of g.enemies) if (f.alive && f.g.visible && Math.hypot(f.pos.x - b.at.x, f.pos.z - b.at.z) < 1.5 && Math.abs(f.pos.y - y) < 1.6) f.hit(5, b.mid, { heavy: true });
        if (k >= 1) { b.st = 'stand'; b.t = 0; b.mark.visible = false; Object.assign(b.col, { x: b.at.x, z: b.at.z, y0: b.at.y - 1, y1: b.at.y + 2.3, off: false }); Object.assign(b.vent, { x: b.at.x, y: b.at.y, z: b.at.z }); W.vents.push(b.vent); g.sound.play('clink', .8, b.at); g.sound.play('land', 1, b.at); g.gfx.shake = Math.max(g.gfx.shake, .12); g.gfx.parts.burst(b.at, 16, { speed: 5, size: .8, color: W.def.pal.sandA, life: .9, kind: 2, up: 2, grow: 1 }); } }
      else if (b.st === 'stand') { y = b.at.y - .35; full = .7 + .3 * b.t / STAND; this.glug(b, dt, 1.6 - b.t / STAND); if (b.t > STAND) { b.st = 'down'; b.t = 0; b.col.off = true; this.still(b); } }
      else { y = b.at.y - .35 - b.t * b.t * 2; if (b.t > 1.6) { this.gone(b); continue; } } // the mud has it
      b.g.position.set(b.at.x, y, b.at.z); b.pos.y = b.st === 'float' ? b.pos.y : y; b.g.quaternion.setFromEuler(E.set(tilt, b.turn, 0, 'YXZ')); b.fill.scale.y = 2.35 * full; b.mid.set(0, 1.5, 0).applyQuaternion(b.g.quaternion).add(b.g.position);
    }
  }
}
