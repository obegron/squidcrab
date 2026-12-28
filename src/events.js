// The ground doing something: lava that hardens into a way across, a pipe that bursts and falls into a bridge, boulders coming down a slope.
import * as THREE from 'three';
import { std, U } from './gfx.js';
import { merge, paint, rock, warp, V } from './flora.js';
import { cyl, steel, metal, YEL, RUST, GRY } from './rig.js';
import { clamp, lerp, noise3, smooth } from './path.js';
import { CELLS } from './nooks.js';

const T = V(), DOWN = V(0, -1, 0), VS = 'varying vec3 p; varying float far; void main(){ p = position; vec4 m = modelViewMatrix * vec4(position, 1.); far = length(m.xyz); gl_Position = projectionMatrix * m; }';

/** Molten rock wells up in a gap and hardens into stones, one after the other. */
export class Lava {
  constructor(W, a, b) {
    Object.assign(this, { W, a, b, t: -1, stones: [], all: false }); const p = W.path, y = this.y = W.brineY((a + b) / 2) + .45, n = 44, m = 8, P = [], I = [];
    for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const s = lerp(a - 1, b + 1, i / n), q = p.P(s, (j / m * 2 - 1) * (p.width(s) + 7)); P.push(q.x, y, q.z); if (i < n && j < m) { const k = i * (m + 1) + j; I.push(k, k + 1, k + m + 1, k + 1, k + m + 2, k + m + 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); const c = p.P((a + b) / 2); this.u = { uTime: U.uTime, uK: { value: 0 }, uC: { value: V(c.x, y, c.z) } };
    this.pool = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: 2, transparent: true, uniforms: this.u, vertexShader: VS, fragmentShader: `uniform float uTime, uK; uniform vec3 uC; varying vec3 p; varying float far; ${CELLS}
      void main(){ vec3 q = p * .34 + vec3(uTime * .06, uTime * .05, -uTime * .04); q += sin(q.zxy * 2.3 + uTime * .3) * .22; float e = cells(q), k = 1. - smoothstep(.0, .34, e), h = 1. - smoothstep(.0, .1, e), r = length(p.xz - uC.xz) + sin(p.x * .9) * 1.4 + sin(p.z * 1.1) * 1.4, a = 1. - smoothstep(uK - 3., uK, r); if (a < .01) discard;
        vec3 c = mix(vec3(.10, .025, .015), vec3(1.5, .28, .03), k); c = mix(c, vec3(2.6, 1.3, .3), h); gl_FragColor = vec4(c * mix(1., .35, smoothstep(20., 70., far)), a); }` })); this.pool.visible = false; this.pool.frustumCulled = false; W.g.add(this.pool);
  }
  add(x, y, z, R, seed) {
    const W = this.W, deep = y - this.y + 6, g = new THREE.CylinderGeometry(R, R * 1.25, deep, 30, Math.ceil(deep * 1.4)), form = k => { const q = g.clone(); q.translate(0, -deep / 2, 0); return warp(q, v => { const a = Math.atan2(v.z, v.x), d = -v.y, r = Math.hypot(v.x, v.z); if (r < .01) return; const f = k + (noise3(Math.cos(a) * 1.8 + seed, v.y * .6, Math.sin(a) * 1.8) * .5 + noise3(Math.cos(a) * 4 + seed, v.y * 1.4, Math.sin(a) * 4) * .2) * smooth(0, 1.4, d) * .7; v.x *= f; v.z *= f; if (d < .01) v.y -= .12 * Math.pow(r / R, 6); }); };
    const G = new THREE.Group(), me = new THREE.Mesh(paint(form(1), (a, b) => new THREE.Color(0x15131a).lerp(new THREE.Color(0x4a4552), clamp(1 + b * .25, 0, 1))), std(0xffffff, { vertexColors: true, roughness: .75 }, { bump: 1.4, rim: .2 })); me.castShadow = me.receiveShadow = true; const u = { uTime: U.uTime, uH: { value: 1 } };
    const hot = new THREE.Mesh(form(1.012).translate(0, .015, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: u, vertexShader: VS, fragmentShader: `uniform float uTime, uH; varying vec3 p; varying float far; ${CELLS}
      void main(){ float e = cells(p * .85), w = mix(.045, .5, uH), k = 1. - smoothstep(w * .45, w, e), f = mix(.75 + .25 * sin(uTime * 1.7 + p.y), 1.5, uH) * mix(1., .3, smoothstep(20., 70., far)); vec3 c = mix(vec3(1.5, .26, .03), vec3(2.4, 1.2, .3), uH * k); float a = max(k * mix(.8, 1., uH), uH * .85); if (a < .02) discard; gl_FragColor = vec4(c * f, a); }` })); G.add(me, hot); G.position.set(x, y - deep, z); G.visible = false; W.g.add(G);
    const col = { x, z, r: R, y0: y - deep, y1: y, px: x, py: y, pz: z, block: true, still: true, off: true }; W.solid.push(col); this.stones.push({ G, u, col, y, deep, up: 0 });
  }
  /** All of it, at once. */
  finish() { this.t = 60; this.step(null, 0); }
  step(g, dt) {
    if (this.t < 0) { const p = g.player; if (g.state !== 'play' || p.s < this.a - 11 || p.s > this.b + 11) return; this.t = 0; g.sound.play('roar', 1, this.W.path.P((this.a + this.b) / 2)); g.gfx.shake = .7; g.input.rumble(.8, .6, 700); g.ui.toast('Lava! Let it cool before you step on it'); }
    if (this.all) return this.simmer(g, dt); this.t += dt; const t = this.t, N = this.stones.length; this.pool.visible = true; this.u.uK.value = smooth(.2, 3.2, t) * ((this.b - this.a) * .7 + 18); if (g && t < 2 + N * .45) g.gfx.shake = Math.max(g.gfx.shake, .12);
    this.stones.forEach((q, i) => {
      const k = clamp((t - 1.3 - i * .45) / .9, 0, 1), heat = 1 - smooth(.4, 3, t - 2.2 - i * .45); q.G.visible = k > 0; q.G.position.y = q.y - (1 - (1 - (1 - k) ** 3)) * q.deep; q.u.uH.value = heat; if (k >= 1 && q.col.off) { q.col.off = false; if (g) { g.sound.play('heavy', .6, q.G.position); T.set(q.col.x, q.y + .2, q.col.z); g.gfx.parts.burst(T, 22, { speed: 5, size: .4, kind: 1, life: 1.6, up: 4 }); g.gfx.parts.burst(T, 14, { speed: 6, size: .22, color: 0xff8a30, life: .8, up: 3 }); g.sound.play('hiss', .4, q.G.position); } }
      if (g && k > 0 && heat > .05 && Math.random() < dt * 26 * heat) { const a = Math.random() * 6.3; g.gfx.parts.emit(q.col.x + Math.cos(a) * q.col.r * .8, q.G.position.y + .2, q.col.z + Math.sin(a) * q.col.r * .8, 0, 2.5, 0, .3 + Math.random() * .4, 0xffffff, 1.4, 1); }
      if (g && heat > .4 && !q.col.off) g.each(p => { if (p.on === q.col && p.hurt(1, null)) p.vel.y = 8; });
    }); if (t > 6 + N * .45) this.all = true; if (g) this.simmer(g, dt);
  }
  simmer(g, dt) { if (g.player.s < this.a - 30 || g.player.s > this.b + 30 || Math.random() > dt * 9) return; const s = lerp(this.a, this.b, Math.random()), q = this.W.path.P(s, (Math.random() * 2 - 1) * 8); g.gfx.parts.emit(q.x, this.y + .3, q.z, 0, 3 + Math.random() * 3, 0, .18 + Math.random() * .3, 0xff7a28, 1.8, 0); }
}

/** A pipe standing on end by the far side. It bursts at the foot, falls, and lies there to be walked on. */
export class Pipe {
  constructor(W, it) {
    const [, s0, u0, y0, s1, u1, y1, , R] = it, a = W.path.P(s0, u0), b = W.path.P(s1, u1), h = Math.hypot(a.x - b.x, a.z - b.z), L = this.L = Math.hypot(h, y0 - y1); Object.assign(this, { W, s0, s1, t: -1 }); this.lie = Math.atan2(y1 - y0, h); this.foot = V(b.x, y1, b.z); this.tip = V(a.x, y0, a.z);
    const parts = [steel(cyl(V(0, 0, .4), V(0, 0, L), R, 26), YEL, .02)]; for (let z = 3; z < L; z += 5.2) parts.push(steel(cyl(V(0, 0, z - .18), V(0, 0, z + .18), R * 1.13, 26), RUST, -.2)); for (const q of [-1, 1]) parts.push(steel(cyl(V(q * R * .8, -R * .7, 1), V(q * R * .8, -R * .7, L - 1), .12, 8), GRY, 0));
    this.g = new THREE.Mesh(merge(parts), metal()); this.g.castShadow = this.g.receiveShadow = true; this.g.rotation.order = 'YXZ'; this.g.position.set(b.x, y1 - R, b.z); this.g.rotation.y = Math.atan2(a.x - b.x, a.z - b.z); W.g.add(this.g); this.set(0);
    this.fire = [[0, 0, 0, 0, 5.2], [.12, 2, 2.4, 1, 3.6], [.24, -2.2, 4, -1, 3]].map(([at, x, y, z, R]) => { const me = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 20), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { k: { value: 0 } }, vertexShader: 'varying vec3 n, e, p; void main(){ p = position; n = normalMatrix * normal; vec4 m = modelViewMatrix * vec4(position, 1.); e = -m.xyz; gl_Position = projectionMatrix * m; }', fragmentShader: `uniform float k; varying vec3 n, e, p; ${CELLS}
      void main(){ float f = pow(max(0., dot(normalize(n), normalize(e))), 1.2), c = cells(p * 2.2 + k * 1.5); f *= smoothstep(k * 1.1 - .25, k * 1.1 + .2, c + .25); gl_FragColor = vec4(mix(vec3(5., 3.2, 1.4), vec3(2.6, .5, .06), smoothstep(0., .6, k)) * f * (1. - k), 1.); }` })); me.visible = false; W.g.add(me); return { me, at, o: V(x, y, z), R }; });
    const grp = {}; this.cols = Array.from({ length: 8 }, (_, i) => { const f = k => [lerp(a.x, b.x, k), lerp(y0, y1, k), lerp(a.z, b.z, k)], [ax, ay, az] = f(i / 8), [bx, by, bz] = f((i + 1) / 8), c = { seg: true, grp, ax, ay, az, bx, by, bz, r: R, still: true, off: true }; W.solid.push(c); return c; });
  }
  set(k) { this.g.rotation.x = this.lie - 1.12 * (1 - k); }
  /** Where it gives way: a few metres up from the foot. */
  mid(v) { return v.set(0, 0, 5).applyEuler(this.g.rotation).add(this.g.position); }
  land() { this.down = true; this.set(1); for (const c of this.cols) c.off = false; }
  finish() { this.t = 60; this.land(); }
  step(g, dt) {
    const p = g.player; if (this.t < 0) { if (g.state !== 'play' || p.s < this.s0 - 4.5 || p.s > this.s1 + 14) return; this.t = 0; g.sound.play('hiss', 1, this.foot); g.ui.toast('That pipe is about to burst'); }
    if (this.down && this.t > 14) { if (Math.random() < dt * 10 && Math.abs(p.s - this.s1) < 45) g.gfx.parts.emit(this.foot.x, this.foot.y, this.foot.z, (Math.random() - .5) * 2, 3, (Math.random() - .5) * 2, .2 + Math.random() * .3, 0xffffff, 1.3, 1); return; }
    const was = this.t; this.t += dt; const t = this.t, blow = 1.5, F = 1.25; if (t < blow) { this.g.rotation.z = Math.sin(t * 60) * .006 * (1 + t); if (Math.random() < dt * 60) { this.mid(T); g.gfx.parts.emit(T.x, T.y, T.z, (Math.random() - .5) * 14, 2 + Math.random() * 6, (Math.random() - .5) * 14, .5 + Math.random() * .5, 0xffffff, .9, 1); } return; }
    if (was < blow) { this.g.rotation.z = 0; this.mid(T); g.sound.play('heavy', 1, T); g.sound.play('roar', .7, this.foot); g.gfx.shake = 1; g.input.rumble(1, 1, 400); for (const [n, o] of [[70, { speed: 20, size: 2.6, color: 0xff9020, life: .7 }], [30, { speed: 8, size: 4, color: 0xffe0a0, life: .35 }], [44, { speed: 13, size: 2.6, color: 0x4a4038, life: 1.8, kind: 2, grow: 1.6, up: 3 }], [90, { speed: 17, size: .6, kind: 1, life: 2.2, up: 4 }]]) g.gfx.parts.burst(T, n, o); g.gfx.rings.spawn(T, .8, 18, .7, 0xffd9a0); g.gfx.impactFrame?.(T, .05); }
    if (was < blow) for (const f of this.fire) f.me.position.copy(T).add(f.o); for (const f of this.fire) { const q = (t - blow - f.at) / .75; f.me.visible = q > 0 && q < 1; f.me.scale.setScalar(f.R * (1 - (1 - clamp(q, 0, 1)) ** 3) + .01); f.me.material.uniforms.k.value = clamp(q, 0, 1); }
    const k = (t - blow) / F; if (k < 1) this.set(k * k); else if (!this.down) { this.land(); g.sound.play('gate', 1, this.foot); g.sound.play('tin', 1, this.mid(T)); g.gfx.shake = .8; g.input.rumble(.9, .7, 250); g.gfx.parts.burst(this.tip, 30, { speed: 8, size: .8, color: this.W.def.pal.sandA, life: .9, kind: 2, up: 2, grow: 1 }); } else this.g.rotation.x = this.lie - Math.abs(Math.sin((k - 1) * 9)) * .03 * Math.max(0, 1 - (k - 1) * 1.6);
  }
}

/** Boulders dropping in at the top of a slope and rolling down it, one lane at a time, until somebody gets to the top. */
const BALL = 1.55;
export class Rolls {
  constructor(W, s0, s1, lanes) {
    Object.assign(this, { W, s0, s1, lanes, n: 0, next: 0, on: false, done: false }); const m = std(0xffffff, { vertexColors: true, roughness: .9 }, { bump: 1.3, rim: .15 }), C = new THREE.Color(W.def.pal.rock), g = paint(rock(BALL, s0, .16, 1, 5), (x, y, z) => C.clone().multiplyScalar(.85 + noise3(x * 1.4, y * 1.4, z * 1.4) * .7));
    this.balls = Array.from({ length: 4 }, () => { const me = new THREE.Mesh(g, m); me.rotation.order = 'YXZ'; me.castShadow = true; me.visible = false; W.g.add(me); const b = { me, live: false, pos: me.position }; b.target = { pos: me.position, r: BALL, owner: { get alive() { return b.live; }, hit: (d, from, o = {}) => { if (!b.live || o.quiet) return false; if (!o.smash) return 'clink'; this.burst(b); this.game.gain(W.dropPearls(b.pos, 3)); return 'hit'; } } }; return b; });
  }
  reset() { this.on = this.done = false; this.n = 0; for (const b of this.balls) { b.live = false; b.me.visible = false; } }
  finish() { this.done = true; }
  burst(b) { const g = this.game; b.live = false; b.me.visible = false; g.sound.play('heavy', .7, b.pos); g.gfx.parts.burst(b.pos, 26, { speed: 8, size: .7, color: this.W.def.pal.rock, life: .8, kind: 2, up: 3, grow: 1 }); }
  step(g, dt) {
    this.game = g; const p = g.player, W = this.W; if (g.state !== 'play') return; if (!this.on) { if (this.done || p.ride || p.s < this.s0 + 1 || p.s > this.s1 - 8) return; this.on = true; this.next = .3; g.sound.play('roar', .7, W.path.P(this.s1)); g.gfx.shake = .4; g.ui.toast('Boulders! Get out of the way'); }
    if (!this.done) { if (p.s > this.s1 - 3 || this.n >= 14) this.done = true; else if ((this.next -= dt) <= 0 && p.s > this.s0 - 8) { const b = this.balls.find(b => !b.live); if (b) { const u = this.lanes[this.n++ % this.lanes.length], q = W.path.P(this.s1, u); Object.assign(b, { live: true, s: this.s1, u, v: 3, vy: 0, a: 0, air: true }); b.pos.set(q.x, W.ground(q.x, q.z) + 13, q.z); b.me.visible = true; this.next = 1.5; } } }
    for (const b of this.balls) if (b.live) {
      if (!b.air) { b.v = Math.min(9.5, b.v + dt * 7); b.s -= b.v * dt; } const q = W.path.P(b.s, b.u), y = W.ground(q.x, q.z) + BALL * .92; b.vy -= 30 * dt; b.pos.x = q.x; b.pos.z = q.z; b.pos.y += b.vy * dt; if (b.pos.y <= y) { if (b.air) { b.air = false; g.sound.play('heavy', .9, b.pos); g.gfx.shake = Math.max(g.gfx.shake, .3); g.gfx.parts.burst(T.copy(b.pos).addScaledVector(DOWN, 1), 16, { speed: 6, size: .8, color: W.def.pal.sandA, life: .8, kind: 2, up: 2, grow: 1 }); } b.pos.y = y; b.vy = Math.max(b.vy, -2); }
      b.a += b.v / BALL * dt; b.me.rotation.set(b.a, -q.a, 0); if (Math.random() < dt * 24) g.gfx.parts.emit(b.pos.x + (Math.random() - .5) * 2, y - 1, b.pos.z + (Math.random() - .5) * 2, 0, 1, 0, .7, W.def.pal.sandA, .9, 2, { grow: 1.3 });
      if (g.up.some(p => { const dx = p.pos.x - b.pos.x, dz = p.pos.z - b.pos.z, dy = p.pos.y - b.pos.y; return Math.hypot(dx, dz) < BALL + .35 && dy < BALL * .75 && dy > -BALL - 1.4 && p.hurt(1, b.pos); })) { this.burst(b); continue; }
      for (const e of g.enemies) if (e.alive && e.g.visible && e.pos.distanceTo(b.pos) < BALL + .8) e.hit(5, b.pos, { heavy: true }); if (b.s < this.s0) this.burst(b);
    }
  }
}
export function* struck(W) { for (const e of W.events) if (e.balls) for (const b of e.balls) if (b.live) yield b.target; }
