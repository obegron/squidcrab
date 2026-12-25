// Empty shells you slide down. The outside is a big shell on the sand; the inside is a tube of its own, well away from the
// level, so it can coil as it likes. On the ride a hero is `d` metres along the tube, `a` radians round it (0 is the bottom) and `h` off the wall.
import * as THREE from 'three';
import { aqua, U } from './gfx.js';
import { merge, paint, V } from './flora.js';
import { ball } from './heroes.js';
import { clamp, damp, lerp, smooth, noise3, wrapAngle } from './path.js';

const R = 3.3, G = 24, IN = 9, T = V(), D = V(), M = new THREE.Matrix4(), C = c => new THREE.Color(c);
/** bends: [metres, degrees to the right, how steep]. Then what is in the way: u urchin, r ridge to hop (with how far round it reaches), b a fast strip, p a string of pearls. */
export const RIDES = {
  conch: {
    wall: [0xffe3d2, 0xff9f8c, 0xb06ac0], glow: 0xffc4a8, foe: 0x5a2a86, shell: [0xfff0dc, 0xf08a70, 0xa8486a],
    bends: [[16, 0, .1], [70, 370, .17], [16, -50, .1], [20, 100, .3], [18, -80, .12], [60, -330, .18], [20, 20, .06]],
    set: [['p', 12, 0, 22, 0, 4], ['b', 25, -.5], ['p', 30, -.8, 48, -1.5, 7], ['u', 40, -.3], ['u', 52, -.9], ['p', 52, .1, 62, -.2, 4], ['r', 68, -.7, .8], ['p', 66, -.7, 71, -.7, 3, 1.5], ['u', 80, -1.5], ['u', 81, -.2], ['p', 78, -.85, 86, -.85, 4], ['b', 93, .2],
      ['r', 104, 0, .75], ['p', 101, 0, 107, 0, 3, 1.5], ['u', 114, -.8], ['p', 111, .3, 120, -1, 5], ['u', 126, .6], ['b', 134, .5], ['p', 138, .8, 150, 2.2, 6], ['u', 146, .5], ['p', 151, 2.4, 162, .9, 5], ['r', 170, .8, .9], ['p', 167, .8, 173, .8, 3, 1.5], ['u', 181, .3], ['u', 182, 1.5], ['p', 179, .9, 190, .8, 5], ['b', 194, .3], ['p', 198, 0, 210, 0, 6]],
  },
  snail: {
    wall: [0x8a7454, 0x4c3a2a, 0x2c4a3c], glow: 0x9affc8, foe: 0xd8c8a0, shell: [0xb89a6c, 0x6a4a30, 0x3a4a34],
    bends: [[14, 0, .16], [30, -120, .3], [14, 60, .12], [52, 270, .2], [16, -100, .3], [16, 100, .12], [16, -40, .06]],
    set: [['p', 12, 0, 20, .3, 4], ['r', 27, .6, .8], ['p', 24, .6, 30, .6, 3, 1.5], ['r', 38, 1, .8], ['p', 36, 1, 41, 1, 3, 1.5], ['u', 48, -.6], ['p', 46, .4, 56, -.6, 5], ['b', 60, -.7], ['r', 66, -.6, 1], ['p', 64, -.7, 69, -.7, 3, 1.5], ['r', 76, -1.7, .8], ['p', 73, -.3, 80, -.2, 4], ['r', 85, -.1, .8], ['p', 82, -1.5, 90, -1.6, 4], ['r', 96, -.8, 1], ['p', 94, -.8, 99, -.8, 3, 1.5], ['u', 106, -1.1], ['b', 112, .4], ['r', 118, .7, .8], ['p', 122, .3, 130, -.5, 4], ['u', 128, .4], ['r', 137, 0, .9], ['p', 135, 0, 140, 0, 3, 1.5], ['p', 143, 0, 150, 0, 4]],
  },
};
const swirl = c => new THREE.ShaderMaterial({ side: 2, uniforms: { uTime: U.uTime, c: { value: C(c) } }, vertexShader: 'varying vec2 v; void main(){ v = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform float uTime; uniform vec3 c; varying vec2 v; void main(){ float r = length(v), a = atan(v.y, v.x), s = .5 + .5 * sin(a * 2. - log(r + .04) * 5. + uTime * 2.4); gl_FragColor = vec4(c * (.12 + (.25 + s * .75) * smoothstep(1., .1, r) * 1.1), 1.); }' });
/** A coiled shell taller than any hero, its mouth at the origin and facing +z. */
function shell(cols) {
  const N = 150, K = 26, pos = [], col = [], ix = [], b = .125, [c0, c1, c2] = cols.map(C), q = new THREE.Color();
  for (let i = 0; i <= N; i++) {
    const th = Math.pow(i / N, 1.15) * 20, f = Math.exp(-b * th), rad = 2.75 * f, r = 1.8 * f * (1 + .28 * (1 - smooth(0, .3, th))) * (1 + .022 * Math.sin(th * 14)), x = 3.1 * (1 - f), y = 1.55 + 2.75 - rad * Math.cos(th), z = -rad * Math.sin(th), ty = Math.sin(th), tz = -Math.cos(th);
    for (let j = 0; j <= K; j++) { const a = j / K * 6.2832, s = Math.sin(a) * r, n = Math.cos(a) * r, k = 0; pos.push(x + s, y - tz * n * (1 + k) * (ty * 0 + 1), z + ty * n * (1 + k)); q.copy(c0).lerp(c1, smooth(-.1, .35, Math.sin(th * 5.5 + Math.sin(a * 2) * .9)) * .9).lerp(c2, smooth(.55, .95, 1 - f) * .75 + smooth(.75, .95, Math.sin(a * 5 + .6)) * .55); col.push(q.r, q.g, q.b); }
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < K; j++) { const p = i * (K + 1) + j; ix.push(p, p + K + 1, p + 1, p + 1, p + K + 1, p + K + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
export class Slide {
  constructor(W, [, s0, s1, u0, u1, kind], n) {
    const P = W.path, K = this.def = RIDES[kind]; Object.assign(this, { W, s0, s1, kind }); this.g = new THREE.Group(); W.g.add(this.g);
    const end = (s, u, back) => { const q = P.P(s, u), y = W.ground(q.x, q.z), to = Math.PI - q.a + (back ? Math.PI : 0) + Math.sign(u) * (back ? -.55 : .55), /* turned a little towards the path */ m = new THREE.Mesh(this.geo ||= shell(K.shell), this.mat ||= aqua(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .62, side: 2, emissive: K.shell[1], emissiveIntensity: .1 }), { rim: .1 })), e = new THREE.Mesh(new THREE.CircleGeometry(1.8, 30), swirl(K.glow));
      m.castShadow = m.receiveShadow = true; m.position.set(q.x, y - .12, q.z); m.rotation.y = to; m.scale.x = Math.sign(u) * (back ? 1 : -1); /* the spire points away from the path */ e.position.set(0, 1.55, -.75); m.add(e); this.g.add(m); const dir = V(Math.sin(to), 0, Math.cos(to)); for (const [k, o] of [[2.2, 0], [3.4, 1.4], [2.4, 3]]) W.solid.push({ x: q.x - dir.x * k + dir.z * o * m.scale.x, z: q.z - dir.z * k - dir.x * o * m.scale.x, r: 1.75, y0: y - 2, y1: y + 6 }); return { x: q.x, y, z: q.z, yaw: to, dir, m }; };
    this.from = end(s0, u0, true); this.to = end(s1, u1, false); this.lay(n); this.dress(K);
  }
  /** The centre line, half a metre at a time, with a frame that never rolls. */
  lay(n) {
    const P = this.W.path; let x = Math.max(...P.pts.map(p => p.x)) + 170 + n * 90, z = P.pts[P.pts.length >> 1].z, y = Math.min(this.from.y, this.W.def.surface - 14), a = 0, m = .1; const B = this.def.bends, L = this.len = B.reduce((t, b) => t + b[0], 0), at = d => { for (const b of B) { if (d < b[0]) return b; d -= b[0]; } return B[B.length - 1]; }; this.C = []; let k = 0;
    for (let i = 0; i <= L * 2; i++) { const b = at(i / 2), want = b[1] * Math.PI / 180 / b[0]; k = damp(k, want, .28, .5); m = damp(m, b[2], .25, .5); a += k * .5; const t = V(Math.sin(a), -m, -Math.cos(a)).normalize(), r = V(Math.cos(a), 0, Math.sin(a)); this.C.push({ p: V(x, y, z), t, r, n: V().crossVectors(r, t), k, m }); x += t.x * .5; y += t.y * .5; z += t.z * .5; }
  }
  at(d) { const f = clamp(d * 2, 0, this.C.length - 1.001), i = f | 0, w = f - i, A = this.C[i], B = this.C[i + 1], o = this.o ||= { p: V(), t: V(), r: V(), n: V() }; for (const k of ['p', 't', 'r', 'n']) o[k].lerpVectors(A[k], B[k], w); o.k = lerp(A.k, B.k, w); o.m = lerp(A.m, B.m, w); return o; }
  /** A point h off the wall. */
  P(d, a, h, out = V()) { const o = this.at(d), q = R - h; return out.copy(o.p).addScaledVector(o.n, -Math.cos(a) * q).addScaledVector(o.r, Math.sin(a) * q); }
  up(d, a, out = V()) { const o = this.at(d); return out.set(0, 0, 0).addScaledVector(o.n, Math.cos(a)).addScaledVector(o.r, -Math.sin(a)).normalize(); }
  dress(K) {
    const J = 36, pos = [], col = [], uv = [], ix = [], [c0, c1, c2] = K.wall.map(C), q = new THREE.Color(), n = this.C.length, dark = this.kind === 'snail';
    for (let i = 0; i < n; i++) for (let j = 0; j <= J; j++) { const a = j / J * 6.2832, d = i / 2, rib = Math.pow(.5 + .5 * Math.sin(d * 1.7 + Math.sin(a * 2) * .4), 6); this.P(d, a, -.05 + rib * .1 + noise3(Math.cos(a) * 2, d * .3, Math.sin(a) * 2) * .07, T); pos.push(T.x, T.y, T.z); uv.push(d, a); q.copy(c0).lerp(c1, smooth(-.35, .6, Math.sin(d * .42 + a) + noise3(d * .2, Math.sin(a), Math.cos(a)) * .7)).lerp(c2, smooth(.5, 1, Math.sin(a * 3 + d * .22)) * .7).multiplyScalar(1 - rib * .3); col.push(q.r, q.g, q.b); }
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < J; j++) { const p = i * (J + 1) + j; ix.push(p, p + J + 1, p + 1, p + 1, p + J + 1, p + J + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); const nr = g.attributes.normal; // whichever way they came out, face the middle
    { const o = this.at(0); this.P(0, 0, 0, T).sub(o.p); if (T.x * nr.getX(0) + T.y * nr.getY(0) + T.z * nr.getZ(0) > 0) for (let i = 0; i < nr.array.length; i++) nr.array[i] *= -1; }
    const tube = this.tube = new THREE.Group(), add = (geo, mat) => { const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; tube.add(m); return m; }; tube.visible = false; this.W.g.add(tube);
    // Lit from outside: daylight through a thin shell, less of it through the thick dark one.
    add(g, new THREE.ShaderMaterial({ side: 2, vertexColors: true, uniforms: { uHero: U.uHero, uTime: U.uTime, uUpK: { value: dark ? .72 : .95 }, uG: { value: C(K.glow) } }, vertexShader: 'varying vec3 w, c, n; varying vec2 v; void main(){ v = uv; w = position; c = color; n = normal; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }',
      fragmentShader: 'uniform vec3 uHero, uG; uniform float uTime, uUpK; varying vec3 w, c, n; varying vec2 v; void main(){ vec3 N = normalize(n), e = normalize(cameraPosition - w); float top = smoothstep(.5, -1., N.y), f = pow(1. - abs(dot(N, e)), 3.), d = distance(w, uHero), z = distance(w, cameraPosition); vec3 sheen = .5 + .5 * cos(6.283 * (dot(N, e) * 1.2 + vec3(0., .33, .67))); vec3 o = c * (.34 + top * .75) * uUpK; float near = exp(-z * .09); o *= 1. - near * .16 * smoothstep(.2, 1., sin(v.x * 11. + sin(v.y * 3.) * .8 + sin(v.x * .7) * 3.)); o += c * near * .1 * smoothstep(.93, 1., sin(v.x * 3.1 + sin(v.y * 9.) * .5)); o += sheen * c * f * .45 * uUpK; o += c * uG * .55 / (1. + d * d * .07); o *= mix(.42, 1., smoothstep(.35, 1.5, d)); o += pow(max(0., dot(reflect(-e, N), normalize(vec3(.2, 1., .1)))), 24.) * .35 * uUpK; o = mix(uG * .55 * uUpK, o, exp(-z * .022)); gl_FragColor = vec4(o, 1.); }' }));
    const cap = new THREE.Mesh(new THREE.CircleGeometry(R + .3, 30), new THREE.MeshBasicMaterial({ color: C(K.glow).multiplyScalar(1.7), side: 2 })); for (const d of [0, this.len - .2]) { const c = cap.clone(), o = this.at(d); c.position.copy(o.p); c.lookAt(T.copy(o.p).add(o.t)); tube.add(c); }
    this.foes = []; this.fast = []; this.pearls = []; const U1 = [], RB = [], ST = [], place = (geo, d, a, h) => { const o = this.at(d), up = this.up(d, a), f = o.t.clone(), s = V().crossVectors(up, f).normalize(); f.crossVectors(s, up); geo.applyMatrix4(M.makeBasis(s, up, f).setPosition(this.P(d, a, h))); return geo; };
    for (const it of K.set) {
      const [k, d, a] = it;
      if (k === 'u') { const L = [ball(.5, 14, 10)]; for (let i = 0; i < 46; i++) { const c = new THREE.ConeGeometry(.055, .75, 5); c.translate(0, .75, 0); const y = 1 - (i + .5) / 46 * 2, w = i * 2.4, s = Math.sqrt(1 - y * y); c.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), V(Math.cos(w) * s, y, Math.sin(w) * s))); L.push(c); } U1.push(place(paint(merge(L.map(l => l.index ? l.toNonIndexed() : l)), K.foe), d, a, .4)); this.foes.push({ d, a, w: .95 / R, l: .8, h: 1.15 }); }
      else if (k === 'r') { const half = it[3]; for (let i = -9; i <= 9; i++) { const c = ball(.36, 9, 7), t = i / 9; c.scale(1, 1.5 - t * t * .7, .8); RB.push(place(paint(c.index ? c.toNonIndexed() : c, dark ? 0xcdb88a : 0xfff6ea), d, a + t * half, .16)); } this.foes.push({ d, a, w: half + .12, l: .5, h: .72, ridge: true }); }
      else if (k === 'b') { for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const b = new THREE.BoxGeometry(.95, .05, .28).toNonIndexed(); b.translate(s * .36, 0, 0); b.applyMatrix4(M.makeRotationY(s * .6)); ST.push(place(b, d + i * 1.1, a, .12)); } this.fast.push({ d, a }); }
      else { const [, d0, a0, d1, a1, m, h = .75] = it; for (let i = 0; i < m; i++) { const t = m > 1 ? i / (m - 1) : 0, q = this.P(lerp(d0, d1, t), lerp(a0, a1, t), h === 1.5 ? 1.1 + .8 * (1 - (t * 2 - 1) ** 2) : h); const e = { x: q.x, y: q.y, z: q.z, x0: q.x, y0: q.y, z0: q.z, on: true, s: this.s0, tube: true }; this.pearls.push(e); this.W.pearls.push(e); } }
    }
    const lit = o => aqua(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .4, ...o }), { rim: .6 }); if (U1.length) add(merge(U1), lit({ emissive: K.foe, emissiveIntensity: .35 })); if (RB.length) add(merge(RB), lit({ emissive: dark ? 0xcdb88a : 0xffd8c8, emissiveIntensity: .3 })); if (ST.length) add(merge(ST), new THREE.MeshBasicMaterial({ color: C(0xffe07a).multiplyScalar(1.9) }));
  }
  /** Walk in, and you are off. */
  step(g) {
    const p = g.player, F = this.from, c = g.gfx.cam.position, E = this.to; E.m.visible = (c.x - E.x) * E.dir.x + (c.z - E.z) * E.dir.z > -.6 || Math.hypot(c.x - E.x, c.z - E.z) > 13; /* never film the landing through the shell */ if (p.ride || g.state !== 'play' || g.cut > 0) return; const x = p.pos.x - F.x, z = p.pos.z - F.z, f = x * F.dir.x + z * F.dir.z, u = Math.abs(x * F.dir.z - z * F.dir.x); if (f < .75 && f > -1.3 && u < 1.5 && Math.abs(p.pos.y - F.y) < 2) this.enter(g);
  }
  enter(g) {
    const p = g.player; p.ride = this; Object.assign(this, { d: IN, a: 0, h: 0, vd: 10, va: 0, vh: 0, pd: IN, pa: 0, ph: 0, roll: 0, hot: 0 }); p.slam = p.dash = p.charge = 0; p.puff = p.hover = false; p.on = null; p.atk = -1; p.buf = p.abuf = p.dbuf = 0; this.tube.visible = true; g.gfx.fade = 1; g.sound.play('splash'); g.sound.play('dash'); g.ui.quiet(); g.ui.hint('ride'); this.put(p); p.prev.copy(p.pos);
  }
  put(p) { this.P(this.d, this.a, this.h, p.pos); p.s = lerp(this.s0, this.s1, clamp(this.d / this.len, 0, 1)); p.u = 0; p.grounded = false; const o = this.at(this.d); p.yaw = Math.atan2(o.t.x, o.t.z); p.vel.copy(o.t).multiplyScalar(this.vd); }
  /** One fixed step of the ride. */
  slide(p, dt) {
    const g = p.game, o = this.at(this.d), snd = g.sound; p.prev.copy(p.pos); this.pd = this.d; this.pa = this.a; this.ph = this.h; for (const k of ['buf', 'dbuf', 'dcd', 'inv', 'dash']) p[k] = Math.max(0, p[k] - dt); p.abuf = 0; p.tide = Math.min(100, p.tide + dt * 10); this.hot = Math.max(0, this.hot - dt); for (const k in p.power) { p.power[k] -= dt; if (p.power[k] <= 0) delete p.power[k]; }
    const push = clamp(-(p.iy || 0), -1, 1), cruise = 13.5 + (o.m - .1) * 14 + (push > 0 ? 2 : push * 3.5) + (p.power.rush ? 3 : 0); this.vd = damp(this.vd, cruise, this.vd > cruise ? .7 : 1.6, dt);
    if (p.dbuf > 0 && p.dcd <= 0) { p.dbuf = 0; p.dcd = .9; p.dash = .19; p.inv = Math.max(p.inv, .25); this.vd = Math.min(25, this.vd + 8); snd.play('dash'); g.input.rumble(.1, .4, 70); }
    // Your weight pulls you to the bottom, the bend throws you outward, and steering decides the rest.
    const air = this.h > 0; this.va += ((-G * Math.sin(this.a) - o.k * this.vd * this.vd * Math.cos(this.a)) * (air ? .25 : 1) + (p.ix || 0) * (air ? 20 : 44)) / R * dt; this.va = clamp(this.va * Math.exp(-(air ? .6 : 2.6) * dt), -3.6, 3.6); this.a += this.va * dt; this.d += this.vd * dt;
    if (p.buf > 0 && !air) { p.buf = 0; this.vh = 8.2; snd.play('jump'); } this.vh -= 21 * dt; this.h += this.vh * dt; if (this.h <= 0) { if (air && this.vh < -4) snd.play('land', .5); this.h = 0; this.vh = 0; }
    for (const f of this.fast) if (Math.abs(this.d - f.d - 1.6) < 2.2 && Math.abs(wrapAngle(this.a - f.a)) < .36 && !air && this.hot <= 0) { this.hot = 1; this.vd = 24; snd.play('kick'); g.input.rumble(.2, .5, 120); }
    for (const f of this.foes) if (Math.abs(this.d - f.d) < f.l && this.h < f.h && Math.abs(wrapAngle(this.a - f.a)) < f.w && p.inv <= 0) { this.vd = Math.min(this.vd, 7.5); this.va *= -.4; if (p.hp > 1) p.hurt(.5, null, { sure: true }); else { p.inv = 1; g.gfx.shake = .3; snd.play('clink'); } this.vh = 4; if (p.ride !== this) return; }
    if (!air) { const q = this.P(this.d, this.a, .1, T); if (Math.random() < dt * 40) g.gfx.parts.emit(q.x, q.y, q.z, o.t.x * 4, o.t.y * 4 + 1, o.t.z * 4, .16, 0xffffff, .5, 1); }
    this.put(p); if (this.d > this.len - 7) this.leave(p);
  }
  /** Out of the far shell with a leap. Whatever you missed on the way comes out after you. */
  leave(p) {
    const g = p.game, E = this.to, W = this.W; this.off(p); p.pos.set(E.x + E.dir.x * 1.4, E.y + .9, E.z + E.dir.z * 1.4); p.prev.copy(p.pos); p.yaw = p.vyaw = E.yaw; p.vel.set(E.dir.x * 12, 8.5, E.dir.z * 12); p.jumps = p.adash = 1; p.s = this.s1; p.safe.set(E.x + E.dir.x * 2.5, E.y + .1, E.z + E.dir.z * 2.5); g.cam.yaw = E.yaw; g.camSnap(); g.gfx.fade = 1; g.gfx.shake = .3; g.sound.play('splash'); g.sound.play('kick'); T.copy(p.pos); g.gfx.parts.burst(T, 40, { speed: 9, size: .35, kind: 1, life: 1 }); g.gfx.rings.spawn(T, .5, 4, .6, 0xfff0e0, { y: 0, tilt: Math.PI / 2, yaw: E.yaw });
    let i = 0; for (const q of this.pearls) if (q.on && !q.loose) { const a = E.yaw + (Math.random() - .5) * 1.3, v = 3 + Math.random() * 5; Object.assign(q, { x: E.x + E.dir.x * 1.6, y: E.y + 1.4, z: E.z + E.dir.z * 1.6, vx: Math.sin(a) * v, vy: 4 + Math.random() * 3, vz: Math.cos(a) * v, loose: true, rest: false, pull: 0, wait: .5 + i++ * .02, s: this.s1 }); } g.friends.along?.(p.pos); W.tick = 0;
  }
  off(p) { p.ride = null; this.tube.visible = false; for (const k in p.models) p.models[k].g.rotation.set(0, p.yaw, 0); p.game.gfx.cam.up.set(0, 1, 0); }
  /** Lay the hero against the wall. */
  pose(m, k) { const d = lerp(this.pd, this.d, k), a = lerp(this.pa, this.a, k), o = this.at(d), up = this.up(d, a, T), f = D.copy(o.t).addScaledVector(o.r, this.va * R / this.vd * .5 * Math.cos(a)).normalize(), s = V().crossVectors(up, f).normalize(); m.g.quaternion.setFromRotationMatrix(M.makeBasis(s, up, V().crossVectors(s, up))); }
  camera(g, k, dt) {
    const d = lerp(this.pd, this.d, k), a = lerp(this.pa, this.a, k), cam = g.gfx.cam; this.roll = damp(this.roll, clamp(wrapAngle(a), -1.6, 1.6) * .42, 5, dt); const o = this.at(d - 6), up = this.up(d - 6, this.roll), eye = cam.position.copy(o.p).addScaledVector(up, .7); cam.up.copy(up); this.P(d, a, .9, D); const l = this.at(d + 6); T.copy(l.p).lerp(D, .62); cam.lookAt(T); if (g.gfx.shake > .02) eye.addScaledVector(up, (Math.random() - .5) * g.gfx.shake * .2);
    const fov = (cam.aspect < 1 ? 88 : 70) + g.save.s.set.fov - 62 + (this.vd - 13) * 1.3; cam.fov = damp(cam.fov, fov, 5, dt); cam.updateProjectionMatrix();
  }
}
