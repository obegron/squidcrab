// The whirlpool in the Drowned Forest. Once the boss is beaten the sand gives way, and the river pours down into the Mekong Caves.
// `Whirl` is the pit and the ride into it, `Arrive` is coming out at the other end. Both ride like the slides do (see slide.js).
import * as THREE from 'three';
import { U } from './gfx.js';
import { V } from './flora.js';
import { clamp, damp, lerp, smooth, wrapAngle } from './path.js';

const T = V(), D = V(), R = 7.5, DEEP = 12, AHEAD = 10;
/** How far down the pit goes at d metres from its middle. */
const pit = d => d >= R ? 0 : DEEP * Math.pow(1 - d / R, 1.7) * smooth(R, R - 1.6, d);

export class Whirl {
  constructor(W) {
    const P = W.path, a = P.at(P.len).a, q = P.P(P.len); Object.assign(this, { W, a, k: 0, vd: 0, x: q.x + Math.sin(a) * AHEAD, z: q.z - Math.cos(a) * AHEAD }); this.y = W.ground(this.x, this.z); this.wait = 0;
    const c = W.cell, i0 = Math.floor((this.x - R - W.x0) / c) - 1, j0 = Math.floor((this.z - R - W.z0) / c) - 1, n = Math.ceil(2 * R / c) + 3; this.box = [i0, j0, n]; this.was = new Map(); for (let j = j0; j < j0 + n; j++) for (let i = i0; i < i0 + n; i++) { const f = pit(Math.hypot(W.x0 + i * c - this.x, W.z0 + j * c - this.z)); if (f > 0) this.was.set(j * W.nx + i, [W.H[j * W.nx + i], f]); }
    const g = new THREE.CircleGeometry(1, 72, 0, 6.2832), N = 26, K = 90, pos = [], uv = [], ix = []; g.dispose(); for (let i = 0; i <= N; i++) for (let j = 0; j <= K; j++) { const r = i / N * (R + 1.2) + .02, t = j / K * 6.2832; pos.push(Math.cos(t) * r, -pit(r), Math.sin(t) * r); uv.push(r / (R + 1.2), j / K); if (i < N && j < K) { const p = i * (K + 1) + j; ix.push(p, p + 1, p + K + 1, p + 1, p + K + 2, p + K + 1); } }
    const f = new THREE.BufferGeometry(); f.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); f.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); f.setIndex(ix);
    this.m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: 2, uniforms: { uTime: U.uTime, uNoise: U.uNoise, k: { value: 0 } }, vertexShader: 'uniform float k; varying vec2 v; varying float h; void main(){ v = uv; vec3 p = position; p.y = p.y * k + .4 + .5 * k * (1. - v.x); h = -position.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }',
      fragmentShader: 'uniform float uTime, k; uniform sampler2D uNoise; varying vec2 v; varying float h; void main(){ float r = v.x, a = v.y * 6.28318, w = a + 2.6 * log(r + .06) + uTime * (1.1 + .9 / (r + .3)); float n = texture2D(uNoise, vec2(w * .1592 * 2., r * 1.3 - uTime * .1)).r, m = texture2D(uNoise, vec2(w * .1592 * 5., r * 3.)).r; float arms = smoothstep(.25, 1., .5 + .5 * sin(w * 3. + n * 3.)), foam = smoothstep(.55, .85, n * .55 + m * .3 + arms * .35); vec3 c = mix(vec3(.02, .05, .05), vec3(.16, .34, .28), smoothstep(.05, .85, r)); c += vec3(.75, .95, .85) * foam * (.25 + r * .7); float e = smoothstep(1., .72, r); gl_FragColor = vec4(c, e * mix(.96, .5 + foam * .4, smoothstep(.2, .9, r)) * smoothstep(0., .3, k)); }' });
    this.me = new THREE.Mesh(f, this.m); this.me.position.set(this.x, this.y, this.z); this.me.frustumCulled = false; this.me.visible = false; this.me.renderOrder = 4; W.g.add(this.me);
  }
  far(p) { return Math.hypot(p.pos.x - this.x, p.pos.z - this.z); }
  reset() {} finish() {}
  /** Let the ground go, down to k of the full depth. Whatever lies there goes with it. */
  sink(k) {
    const W = this.W, c = W.cell, [i0, j0, n] = this.box; if (!this.things) { this.things = []; const M = new THREE.Matrix4(); W.g.traverse(o => { if (!o.isInstancedMesh || o === W.pearlMesh) return; const L = []; for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, M); const e = M.elements, f = pit(Math.hypot(e[12] - this.x, e[14] - this.z) - .6); if (f > 0 && e[13] < this.y + 4 && e[13] > this.y - 4) L.push([i, e[13], f]); } if (L.length) this.things.push([o, L]); }); }
    for (const [q, [h, f]] of this.was) W.H[q] = h - f * k; const M = new THREE.Matrix4(); for (const [o, L] of this.things) { for (const [i, y, f] of L) { o.getMatrixAt(i, M); M.elements[13] = y - f * k * 1.05 - k * .2; o.setMatrixAt(i, M); } o.instanceMatrix.needsUpdate = true; }
    for (const { me, bi, bj, w, h } of W.land) { if (bi > i0 + n || bi + w < i0 || bj > j0 + n || bj + h < j0) continue; const p = me.geometry.attributes.position, r = me.geometry.attributes.normal; for (let j = Math.max(j0, bj); j <= Math.min(j0 + n, bj + h); j++) for (let i = Math.max(i0, bi); i <= Math.min(i0 + n, bi + w); i++) { const v = (j - bj) * (w + 1) + i - bi, q = j * W.nx + i, H = W.H; p.setY(v, H[q]); T.set(H[q - 1] - H[q + 1], 2 * c, H[q - W.nx] - H[q + W.nx]).normalize(); r.setXYZ(v, T.x, T.y, T.z); } p.needsUpdate = r.needsUpdate = true; }
  }
  step(g, dt) {
    if (!g.bossDone || g.state !== 'play') return; const up = g.up, parts = g.gfx.parts;
    if (!this.on) { // nobody gets dropped into it: whoever stands there is washed aside first
      const near = up.filter(p => !p.ride && this.far(p) < R + 1.5); this.wait += dt; for (const p of near) { const d = this.far(p) || 1, v = 3.4 * smooth(.5, 2, this.wait) * dt; p.pos.x += (p.pos.x - this.x + .01) / d * v; p.pos.z += (p.pos.z - this.z) / d * v; } if (near.length || this.wait < 1.2) return; this.on = true; this.me.visible = true; g.sound.play('surf', 1, this); g.sound.play('roar', 1, this); g.gfx.shake = .5; g.input.rumble(.5, .5, 700); g.ui.hint('whirl', true); return;
    }
    if (this.k < 1) { this.k = Math.min(1, this.k + dt / 3.2); this.sink(this.k * this.k * (3 - 2 * this.k)); g.gfx.shake = Math.max(g.gfx.shake, .12); } this.m.uniforms.k.value = this.k * this.k * (3 - 2 * this.k);
    for (let i = 0; i < 2; i++) if (Math.random() < dt * 60) { const a = Math.random() * 6.28, r = 1.5 + Math.random() * R, v = 5 + 9 / (r + 1); parts.emit(this.x + Math.cos(a) * r, this.y - pit(r) * this.k + .6 + Math.random() * 2.4, this.z + Math.sin(a) * r, -Math.sin(a) * v - Math.cos(a) * 1.6, -.4, Math.cos(a) * v - Math.sin(a) * 1.6, .14 + Math.random() * .3, 0xffffff, .9, 1); }
    for (const p of up) { if (p.ride) continue; const d = this.far(p); if (d < R * .55 && this.k > .5) { g.as(p, () => this.enter(g)); return; } if (d < R + .5) { const x = (p.pos.x - this.x) / d, z = (p.pos.z - this.z) / d, v = (1 - d / (R + .5)) * 9 * this.k * dt; p.pos.x += (-x - z) * v; p.pos.z += (-z + x) * v; } }
  }
  enter(g) { const p = g.player; p.ride = this; Object.assign(this, { t: 0, r0: this.far(p), th: Math.atan2(p.pos.z - this.z, p.pos.x - this.x), h0: p.pos.y - (this.y - pit(this.far(p))) }); p.inv = 99; p.on = null; p.slam = p.dash = p.charge = 0; p.puff = p.hover = false; p.atk = -1; p.vel.set(0, 0, 0); g.sound.play('surf', 1, this); g.sound.play('splash'); g.ui.quiet(); g.input.rumble(.3, .6, 1500); }
  slide(p, dt) {
    const g = p.game; this.t += dt; p.prev.copy(p.pos); const t = this.t, r = this.r0 * (1 - smooth(0, 3.4, t)) + .25, w = 2.2 + 10 / (r + 1.1); this.th += w * dt; const y = this.y - pit(r) + lerp(this.h0, .5, smooth(0, .8, t)) - smooth(3, 4.6, t) * 6; p.pos.set(this.x + Math.cos(this.th) * r, y, this.z + Math.sin(this.th) * r); p.grounded = false; this.vd = 8; g.gfx.shake = Math.max(g.gfx.shake, .1);
    for (let i = 0; i < 2; i++) if (Math.random() < dt * 50) g.gfx.parts.emit(p.pos.x + Math.random() - .5, p.pos.y + Math.random(), p.pos.z + Math.random() - .5, -Math.sin(this.th) * 3, 1, Math.cos(this.th) * 3, .25, 0xffffff, .8, 1); if (t > 3.2 && !this.gone) { this.gone = true; g.gfx.fadeTo = 1; g.sound.play('dash'); }
    if (t >= 4.4) { this.off(p); this.gone = false; p.inv = 1; g.gfx.fadeTo = 0; const x = this.x - Math.sin(this.a) * (R + 4), z = this.z + Math.cos(this.a) * (R + 4); p.pos.set(x, this.W.ground(x, z), z); p.prev.copy(p.pos); p.at.copy(p.pos); p.yaw = p.vyaw = g.cam.yaw = Math.PI - this.a; p.vel.set(0, 0, 0); g.camSnap(); g.washed = 'mekong'; g.win(); }
  }
  off(p) { p.ride = null; for (const k in p.models) p.models[k].g.rotation.set(0, p.yaw, 0); }
  pose(m) { const t = this.t; m.g.rotation.set(Math.sin(t * 5) * .3 + smooth(2.6, 4, t) * 1.2, -this.th, .35 + Math.cos(t * 4) * .2); }
  camera(g, k, dt) {
    const cam = g.gfx.cam, p = g.player, q = smooth(.3, 3.6, this.t), s = 11 - q * 6; T.lerpVectors(p.prev, p.pos, k).lerp(D.set(this.x, this.y - DEEP * q * .5, this.z), .6); D.set(this.x - Math.sin(this.a) * s, this.y + 7.5 - q * 4, this.z + Math.cos(this.a) * s); const e = 1 - Math.exp(-3.2 * dt); cam.position.lerp(D, e); cam.up.set(0, 1, 0); if (g.cam.cut !== this) { g.cam.cut = this; (this.look ||= V()).copy(g.player.pos); } this.look.lerp(T, 1 - Math.exp(-6 * dt)); cam.lookAt(this.look); if (g.gfx.shake > .02) cam.position.y += (Math.random() - .5) * g.gfx.shake * .2;
  }
}

/** Washed in from above, round and round, and set down where the dive begins. */
export class Arrive {
  constructor(g, end) { const p = g.player; Object.assign(this, { end, t: 0, vd: 0, x: p.pos.x, y: p.pos.y, z: p.pos.z, yaw: p.yaw, th: 0, cut: true }); p.ride = this; p.inv = 9; this.put(p); p.prev.copy(p.pos); g.sound.play('surf', 1, this); }
  put(p) { const k = clamp(this.t / 3.4, 0, 1), r = 3.4 * (1 - k) ** .7; p.pos.set(this.x + Math.cos(this.th) * r, this.y + 17 * (1 - k) ** 1.4, this.z + Math.sin(this.th) * r); }
  slide(p, dt) {
    const g = p.game; this.t += dt; p.prev.copy(p.pos); this.th += (7.5 - this.t * 1.7) * dt; this.put(p); p.grounded = false; for (let i = 0; i < 3; i++) if (Math.random() < dt * 60) { const a = Math.random() * 6.28, h = Math.random() * 14, r = .8 + h * .22; g.gfx.parts.emit(this.x + Math.cos(a) * r, this.y + h, this.z + Math.sin(a) * r, -Math.sin(a) * 6, -2, Math.cos(a) * 6, .16 + Math.random() * .3, 0xffffff, .8, 1); }
    if (this.t >= 3.4) { this.off(p); p.pos.set(this.x, this.y, this.z); p.prev.copy(p.pos); p.at.copy(p.pos); p.yaw = p.vyaw = g.cam.yaw = this.yaw; p.inv = 1; p.vel.set(0, 0, 0); g.camSnap(); g.sound.play('land'); T.copy(p.pos); g.gfx.parts.burst(T, 24, { speed: 5, size: .5, color: g.world.def.pal.sandA, life: .9, kind: 2, grow: 1 }); this.end(); }
  }
  off(p) { p.ride = null; for (const k in p.models) p.models[k].g.rotation.set(0, p.yaw, 0); }
  pose(m) { const t = this.t, k = 1 - smooth(2.4, 3.4, t); m.g.rotation.set(Math.sin(t * 5) * .4 * k, this.yaw + wrapAngle(-this.th - this.yaw) * k, Math.cos(t * 4) * .35 * k); }
  camera(g, k, dt) { const cam = g.gfx.cam, p = g.player, q = smooth(1.2, 3.4, this.t); T.lerpVectors(p.prev, p.pos, k).y += 1; const x = Math.sin(this.yaw), z = Math.cos(this.yaw); D.set(this.x - x * 8.5, this.y + 2.6, this.z - z * 8.5); if (this.cut) { this.cut = false; cam.position.copy(D); } else cam.position.lerp(D, 1 - Math.exp(-3 * dt)); cam.up.set(0, 1, 0); cam.lookAt(T.lerp(D.set(this.x + x * 2, this.y + 1.6, this.z + z * 2), q * .5)); }
}
