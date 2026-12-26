// Empty shells you slide down. The outside is a big shell on the sand; the inside is a tube of its own, well away from the
// level, so it can coil as it likes. On the ride a hero is `d` metres along the tube, `a` radians round it (0 is the bottom) and `h` off the wall.
import * as THREE from 'three';
import { aqua, U } from './gfx.js';
import { make, merge, paint, V } from './flora.js';
import { ball } from './heroes.js';
import { clamp, damp, lerp, smooth, noise3, wrapAngle } from './path.js';

const R = 3.3, G = 24, IN = 9, T = V(), D = V(), M = new THREE.Matrix4(), C = c => new THREE.Color(c);
/** bends: [metres, degrees to the right, how steep]. Then what is in the way: u urchin, r ridge to hop (with how far round it reaches), b a fast strip, p a string of pearls, s a paddle that turns (how fast, and where it starts). */
export const RIDES = {
  conch: {
    wall: [0xffe3d2, 0xff9f8c, 0xb06ac0], glow: 0xffc4a8, foe: 0x5a2a86, shell: [0xfff0dc, 0xf08a70, 0xa8486a],
    bends: [[16, 0, .1], [70, 370, .17], [16, -50, .1], [20, 100, .3], [18, -80, .12], [60, -330, .18], [20, 20, .06]],
    set: [['p', 12, 0, 22, 0, 4], ['b', 25, -.5], ['p', 30, -.8, 48, -1.5, 7], ['u', 40, -.3], ['u', 52, -.9], ['p', 52, .1, 62, -.2, 4], ['r', 68, -.7, .8], ['p', 66, -.7, 71, -.7, 3, 1.5], ['u', 80, -1.5], ['u', 81, -.2], ['p', 78, -.85, 86, -.85, 4], ['b', 93, .2],
      ['r', 104, 0, .75], ['p', 101, 0, 107, 0, 3, 1.5], ['u', 114, -.8], ['p', 111, .3, 120, -1, 5], ['u', 126, .6], ['b', 134, .5], ['p', 138, .8, 150, 2.2, 6], ['u', 146, .5], ['p', 151, 2.4, 162, .9, 5], ['r', 170, .8, .9], ['p', 167, .8, 173, .8, 3, 1.5], ['u', 181, .3], ['u', 182, 1.5], ['p', 179, .9, 190, .8, 5], ['b', 194, .3], ['p', 198, 0, 210, 0, 6]],
  },
  chute: {
    steel: true, wall: [0x9fb0b6, 0x6f858e, 0x7a4a30], glow: 0xbfe8ff, foe: 0xd8602a, shell: [0x9aa6aa, 0xf0b820, 0x23282c],
    bends: [[16, 0, .22], [34, -200, .26], [16, 60, .14], [44, 300, .24], [24, -110, .2], [18, 0, .1]],
    set: [['p', 12, 0, 22, .2, 4], ['s', 28, 1.5, 0], ['p', 31, .3, 40, .9, 5], ['u', 43, .5], ['u', 44, 1.5], ['p', 42, 1, 48, 1, 3], ['s', 54, -1.7, 1], ['b', 60, .2], ['p', 62, 0, 70, -.4, 5], ['r', 74, -.5, .9], ['p', 72, -.5, 77, -.5, 3, 1.5], ['s', 84, 1.9, 2], ['p', 87, -.8, 95, -1.2, 5], ['u', 98, -.3], ['u', 99, -1.8], ['p', 96, -1, 102, -1, 3], ['s', 109, -2, .5], ['b', 115, .2], ['r', 123, .4, .9], ['p', 121, .4, 126, .4, 3, 1.5], ['s', 134, 2.2, 0], ['p', 137, 0, 146, 0, 5]],
  },
  ice: {
    ice: true, wall: [0xd8f2ff, 0x7ac4ea, 0x3a86c0], glow: 0xbfeaff, foe: 0x2a4a86, shell: [0xf4fbff, 0x9ad4f0, 0x3a86b8],
    bends: [[14, 0, .14], [40, 190, .26], [20, -60, .12], [44, -260, .24], [20, 70, .32], [36, 200, .2], [16, -40, .06]],
    set: [['p', 12, 0, 20, 0, 4], ['b', 23, .3], ['p', 26, -.4, 38, -1.1, 6], ['r', 43, -1, .8], ['p', 41, -1, 46, -1, 3, 1.5], ['u', 54, -.4], ['p', 58, .3, 66, 0, 4], ['b', 70, .2], ['u', 78, .6], ['u', 79, 1.7], ['p', 76, 1.1, 82, 1.1, 4], ['r', 92, 1.3, .9], ['p', 90, 1.3, 95, 1.3, 3, 1.5], ['p', 98, 1.6, 108, .9, 5], ['b', 116, 0], ['u', 124, 0], ['p', 122, .8, 130, .3, 4], ['b', 134, -.4], ['r', 142, -.7, 1], ['p', 140, -.7, 145, -.7, 3, 1.5], ['u', 154, -1.2], ['u', 155, -.1], ['p', 152, -.6, 158, -.6, 4], ['b', 164, -.4], ['p', 168, 0, 178, 0, 5]],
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
/** A hole in a hill of ice, instead of a shell: the mouth at the origin and facing +z, like the others. */
function den(cols) {
  const [c0, c1, c2] = cols.map(C), L = [], hill = ball(1, 46, 30); hill.scale(3.1, 3.3, 3.1); const p = hill.attributes.position; for (let i = 0; i < p.count; i++) { T.fromBufferAttribute(p, i); const k = 1 + noise3(T.x * .6, T.y * .6, T.z * .6) * .35 + Math.abs(noise3(T.x * 1.7, T.y * 1.7, T.z * 1.7)) * .14; T.multiplyScalar(k); T.z -= 3.3; T.y += .5; if (T.z > -.85) T.z = -.85 + (T.z + .85) * .12; p.setXYZ(i, T.x, T.y, T.z); } hill.computeVertexNormals(); const tint = (x, y, z) => c2.clone().lerp(c1, smooth(-.5, 1.8, y + noise3(x, y, z))).lerp(c0, smooth(1.6, 3.4, y + noise3(x * 2, y, z * 2) * .8)); L.push(paint(hill, tint));
  for (let i = 0; i < 15; i++) { const a = i / 15 * 6.283, g = new THREE.CylinderGeometry(.3, .5, 1.5 + (i % 3) * .3, 6, 1); g.rotateX(Math.PI / 2 - .25); g.rotateZ(i); g.translate(0, 2.02, -.45); g.rotateZ(a); g.translate(0, 1.55, 0); L.push(paint(g, tint)); } return merge(L);
}
/** The hatch the fish go through: a flanged ring in the wall, at the origin and facing +z. */
function hatch(r = 1.9) {
  const L = [paint(new THREE.TorusGeometry(r, .2, 12, 40), 0xf0b820), paint(new THREE.CylinderGeometry(r, r, 1.2, 36, 1, true).rotateX(Math.PI / 2).translate(0, 0, -.5), 0x7c8a90)]; for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; L.push(paint(new THREE.CylinderGeometry(.08, .08, .14, 6).rotateX(Math.PI / 2).translate(Math.cos(a) * (r + .02), Math.sin(a) * (r + .02), .2), 0x23282c)); } return merge(L);
}
export class Slide {
  constructor(W, [, s0, s1, u0, u1, kind, must], n) {
    const P = W.path, K = this.def = RIDES[kind]; Object.assign(this, { W, s0, s1, kind }); this.g = new THREE.Group(); W.g.add(this.g);
    const end = (s, u, back) => { const q = P.P(s, u), y = W.ground(q.x, q.z), to = Math.PI - q.a + (back ? Math.PI : 0) + Math.sign(u) * (back ? -.55 : .55), /* turned a little towards the path */ m = new THREE.Mesh(this.geo ||= K.ice ? den(K.shell) : shell(K.shell), this.mat ||= aqua(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .62, side: 2, emissive: K.shell[1], emissiveIntensity: .1 }), { rim: .1 })), e = new THREE.Mesh(new THREE.CircleGeometry(1.8, 30), swirl(K.glow));
      m.castShadow = m.receiveShadow = true; m.position.set(q.x, y - .12, q.z); m.rotation.y = to; m.scale.x = Math.sign(u) * (back ? 1 : -1); /* the spire points away from the path */ e.position.set(0, 1.55, -.75); m.add(e); this.g.add(m); const dir = V(Math.sin(to), 0, Math.cos(to)); for (const [k, o] of [[2.2, 0], [3.4, 1.4], [2.4, 3]]) W.solid.push({ x: q.x - dir.x * k + dir.z * o * m.scale.x, z: q.z - dir.z * k - dir.x * o * m.scale.x, r: 1.75, y0: y - 2, y1: y + 6 }); return { x: q.x, y, z: q.z, yaw: to, dir, m }; };
    this.must = must; if (K.steel) this.pipes(must); else { this.from = end(s0, u0, true); this.to = end(s1, u1, false); } this.lay(n); this.dress(K);
  }
  /** A steel chute instead of a shell. The way in is a hatch in a wall right across the ship, so nobody walks round it, and the pipe comes out down below. */
  pipes(must) {
    const { W, s0, s1 } = this, P = W.path, K = this.def, m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5, metalness: .15, side: 2 }), H = 1.95, a = P.at(s0).a, y0 = P.floor(s0), y1 = P.floor(s1), Z = V(Math.sin(a), 0, -Math.cos(a)), X = (P.wallX(s0) || P.width(s0) + 5), L = [], box = (w, h, d, x, y, z, c, c2) => L.push(paint(new THREE.BoxGeometry(w, h, d).translate(x, y, z), c, c2));
    const end = (s, y, back) => { const q = P.P(s, 0), to = Math.PI - a + (back ? Math.PI : 0), me = new THREE.Mesh(hatch(), aqua(m.clone(), { rim: .1 })), e = new THREE.Mesh(new THREE.CircleGeometry(1.85, 34), swirl(K.glow)); me.castShadow = true; me.position.set(q.x, y + H, q.z); me.rotation.y = to; e.position.z = -.3; me.add(e); this.g.add(me); return { x: q.x, y, z: q.z, yaw: to, dir: V(Math.sin(to), 0, Math.cos(to)), m: me }; }; this.from = end(s0, y0, true); this.to = end(s1, y1, false);
    // The wall: panels round the hatch, stripes, and arrows for whoever loads it. Local z runs back towards the player.
    const top = Math.min(16, (P.def.ship ? W.top(W.path.def.items.filter(i => i[0] === 'cave').findIndex(i => s0 > i[1] && s0 < i[2])) - y0 : 9)), R = 1.95, wall = new THREE.Shape([[-X, 0], [X, 0], [X, top], [-X, top]].map(p => new THREE.Vector2(...p))), hole = new THREE.Path(); hole.absarc(0, H, R, 0, 6.2832); wall.holes.push(hole); L.push(paint(new THREE.ExtrudeGeometry(wall, { depth: .3, bevelEnabled: false, curveSegments: 30 }).translate(0, 0, -.75), (x, y) => C(0xa8b6b8).multiplyScalar(.82 + (Math.floor(x / 2.4) + Math.floor(y / 2.4) & 1) * .1)));
    for (let i = -7; i <= 7; i++) box(.5, .5, .1, i * .95, 4.6, -.42, i % 2 ? 0x23282c : 0xf0b820); for (const q of [-1, 1]) { box(.3, 4.4, .3, q * 2.5, 2.2, -.4, 0xf0b820); box(1.9, 1.5, 1.6, q * 4.4, .75, .2, 0x2c5c46, 0x4a8468); box(.7, .5, .1, q * 4.4, 1.1, 1.05, 0x23282c); for (let i = 0; i < 3; i++) { const g = new THREE.ConeGeometry(.34, .5, 3); g.rotateZ(q * Math.PI / 2); g.scale(1, 1, .15); L.push(paint(g.translate(q * (3.9 + i * .8), 3.2, -.4), 0xf0b820)); } }
    box(4.4, .1, 2.2, 0, .06, .9, 0x59646a); const me = new THREE.Mesh(merge(L), m); me.castShadow = me.receiveShadow = true; me.position.copy(this.from.m.position).setY(y0); me.rotation.y = this.from.yaw; this.g.add(me);
    // The pipe down the drop behind it.
    const at = (d, y) => { const q = P.P(s0 + d, 0); return V(q.x, y, q.z); }, D1 = s1 - s0, pts = [at(.9, y0 + H), at(3.6, y0 + H), at(6.4, y0 + H - .7), at(8.6, lerp(y0, y1, .55) + H), at(D1 - 2.6, y1 + H + .15), at(D1 - .4, y1 + H)], c = new THREE.CatmullRomCurve3(pts), pg = new THREE.TubeGeometry(c, 50, 1.95, 30); paint(pg, (x, y, z) => C(0x8a9aa0).multiplyScalar(.9 + noise3(x * .5, y * .5, z * .5) * .15)); const pm = new THREE.Mesh(pg, aqua(m.clone(), { rim: .1 })); pm.castShadow = pm.receiveShadow = true; const pipe = this.pipe = new THREE.Group(); this.g.add(pipe); pipe.add(pm);
    for (const t of [.2, .4, .6, .8]) { const f = new THREE.Mesh(new THREE.TorusGeometry(2, .16, 8, 36), aqua(new THREE.MeshStandardMaterial({ color: 0xf0b820, roughness: .5 }))); c.getPointAt(t, f.position); f.lookAt(T.copy(f.position).add(c.getTangentAt(t, D))); pipe.add(f); }
    if (must) { const q = P.P(s0 + .95, 0); W.solid.push({ x: q.x, z: q.z, a, hx: X, hz: .4, y0: y0 - 1, y1: y0 + 30 }); } const e = P.P(s1 - 2.1, 0); W.solid.push({ x: e.x, z: e.z, a, hx: 2.1, hz: 1.9, y0: y1 - 1, y1: y1 + 6 });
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
    for (let i = 0; i < n; i++) for (let j = 0; j <= J; j++) { const a = j / J * 6.2832, d = i / 2, rib = K.steel ? (i % 8 ? 0 : 1) : Math.pow(.5 + .5 * Math.sin(d * 1.7 + Math.sin(a * 2) * .4), 6); this.P(d, a, -.05 + rib * .1 + (K.steel ? 0 : noise3(Math.cos(a) * 2, d * .3, Math.sin(a) * 2) * .07), T); pos.push(T.x, T.y, T.z); uv.push(d, a); q.copy(c0).lerp(c1, smooth(-.35, .6, Math.sin(d * .42 + a) + noise3(d * .2, Math.sin(a), Math.cos(a)) * .7)).lerp(c2, smooth(.5, 1, Math.sin(a * 3 + d * .22)) * .7).multiplyScalar(1 - rib * .3); col.push(q.r, q.g, q.b); }
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < J; j++) { const p = i * (J + 1) + j; ix.push(p, p + J + 1, p + 1, p + 1, p + J + 1, p + J + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); const nr = g.attributes.normal; // whichever way they came out, face the middle
    { const o = this.at(0); this.P(0, 0, 0, T).sub(o.p); if (T.x * nr.getX(0) + T.y * nr.getY(0) + T.z * nr.getZ(0) > 0) for (let i = 0; i < nr.array.length; i++) nr.array[i] *= -1; }
    const tube = this.tube = new THREE.Group(), add = (geo, mat) => { const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; tube.add(m); return m; }; tube.visible = false; this.W.g.add(tube);
    // Lit from outside: daylight through a thin shell, less of it through the thick dark one.
    add(g, new THREE.ShaderMaterial({ side: 2, vertexColors: true, uniforms: { uHero: U.uHero, uTime: U.uTime, uUpK: { value: dark ? .72 : .95 }, uG: { value: C(K.glow) } }, vertexShader: 'varying vec3 w, c, n; varying vec2 v; void main(){ v = uv; w = position; c = color; n = normal; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }',
      fragmentShader: 'uniform vec3 uHero, uG; uniform float uTime, uUpK; varying vec3 w, c, n; varying vec2 v; void main(){ vec3 N = normalize(n), e = normalize(cameraPosition - w); float top = smoothstep(.5, -1., N.y), f = pow(1. - abs(dot(N, e)), 3.), d = distance(w, uHero), z = distance(w, cameraPosition); vec3 sheen = .5 + .5 * cos(6.283 * (dot(N, e) * 1.2 + vec3(0., .33, .67))); vec3 o = c * (.34 + top * .75) * uUpK; float near = exp(-z * .09); o *= 1. - near * .16 * smoothstep(.2, 1., sin(v.x * 11. + sin(v.y * 3.) * .8 + sin(v.x * .7) * 3.)); o += c * near * .1 * smoothstep(.93, 1., sin(v.x * 3.1 + sin(v.y * 9.) * .5)); o += sheen * c * f * .45 * uUpK; o += c * uG * .55 / (1. + d * d * .07); o *= mix(.42, 1., smoothstep(.35, 1.5, d)); o += pow(max(0., dot(reflect(-e, N), normalize(vec3(.2, 1., .1)))), 24.) * .35 * uUpK; o = mix(uG * .55 * uUpK, o, exp(-z * .022)); gl_FragColor = vec4(o, 1.); }' }));
    const cap = new THREE.Mesh(new THREE.CircleGeometry(R + .3, 30), new THREE.MeshBasicMaterial({ color: C(K.glow).multiplyScalar(1.7), side: 2 })); for (const d of [0, this.len - .2]) { const c = cap.clone(), o = this.at(d); c.position.copy(o.p); c.lookAt(T.copy(o.p).add(o.t)); tube.add(c); }
    this.foes = []; this.arms = []; this.fast = []; this.pearls = []; const U1 = [], RB = [], ST = [], place = (geo, d, a, h) => { const o = this.at(d), up = this.up(d, a), f = o.t.clone(), s = V().crossVectors(up, f).normalize(); f.crossVectors(s, up); geo.applyMatrix4(M.makeBasis(s, up, f).setPosition(this.P(d, a, h))); return geo; };
    for (const it of K.set) {
      const [k, d, a] = it;
      if (k === 's') { // two blades on a shaft. The gap between them comes round
        const o = this.at(d), L = [paint(new THREE.CylinderGeometry(.34, .34, .9, 18).rotateX(Math.PI / 2), 0x59646a)]; for (const q of [0, Math.PI]) { L.push(paint(new THREE.BoxGeometry(.62, R - .35, .16).translate(0, -(R + .35) / 2 + .1, 0).rotateZ(q), 0xd8602a), paint(new THREE.BoxGeometry(.7, .4, .22).translate(0, -R + .42, 0).rotateZ(q), 0xf0b820)); } const m = new THREE.Mesh(merge(L), aqua(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .45, emissive: 0xd8602a, emissiveIntensity: .25 }), { rim: .5 })), t = new THREE.Vector3().copy(o.t).normalize(), n = new THREE.Vector3().copy(o.n).normalize(), r = V().crossVectors(n, t); m.position.copy(o.p); m.frustumCulled = false; tube.add(m); this.arms.push({ d, v: a, o: it[3], m, t, n, r }); for (const q of [0, Math.PI]) this.foes.push({ d, a: 0, w: .32 / R + .12, l: .5, h: 9, arm: this.arms.length - 1, q });
      } else if (k === 'u' && K.steel) { const g = make.crate(this.foes.length % 3); U1.push(place(g.index ? g.toNonIndexed() : g, d, a, 1)); this.foes.push({ d, a, w: 1.1 / R, l: 1.1, h: 1.2 }); }
      else if (k === 'u') { const L = [ball(.5, 14, 10)]; for (let i = 0; i < 46; i++) { const c = new THREE.ConeGeometry(.055, .75, 5); c.translate(0, .75, 0); const y = 1 - (i + .5) / 46 * 2, w = i * 2.4, s = Math.sqrt(1 - y * y); c.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), V(Math.cos(w) * s, y, Math.sin(w) * s))); L.push(c); } U1.push(place(paint(merge(L.map(l => l.index ? l.toNonIndexed() : l)), K.foe), d, a, .4)); this.foes.push({ d, a, w: .95 / R, l: .8, h: 1.15 }); }
      else if (k === 'r') { const half = it[3]; for (let i = -9; i <= 9; i++) { const c = ball(.36, 9, 7), t = i / 9; c.scale(1, 1.5 - t * t * .7, .8); RB.push(place(paint(c.index ? c.toNonIndexed() : c, K.steel ? (i % 2 ? 0x23282c : 0xf0b820) : dark ? 0xcdb88a : 0xfff6ea), d, a + t * half, .16)); } this.foes.push({ d, a, w: half + .12, l: .5, h: .72, ridge: true }); }
      else if (k === 'b') { for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const b = new THREE.BoxGeometry(.95, .05, .28).toNonIndexed(); b.translate(s * .36, 0, 0); b.applyMatrix4(M.makeRotationY(s * .6)); ST.push(place(b, d + i * 1.1, a, .12)); } this.fast.push({ d, a }); }
      else { const [, d0, a0, d1, a1, m, h = .75] = it; for (let i = 0; i < m; i++) { const t = m > 1 ? i / (m - 1) : 0, q = this.P(lerp(d0, d1, t), lerp(a0, a1, t), h === 1.5 ? 1.1 + .8 * (1 - (t * 2 - 1) ** 2) : h); const e = { x: q.x, y: q.y, z: q.z, x0: q.x, y0: q.y, z0: q.z, on: true, s: this.s0, tube: true }; this.pearls.push(e); this.W.pearls.push(e); } }
    }
    const lit = o => aqua(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .4, ...o }), { rim: .6 }); if (U1.length) add(merge(U1), lit({ emissive: K.steel ? 0x20303a : K.foe, emissiveIntensity: .35 })); if (RB.length) add(merge(RB), lit({ emissive: dark ? 0xcdb88a : 0xffd8c8, emissiveIntensity: .3 })); if (ST.length) add(merge(ST), new THREE.MeshBasicMaterial({ color: C(0xffe07a).multiplyScalar(1.9) }));
  }
  /** Everything in the chute that moves: the paddles, and the fish that are going the same way as you. */
  turn(dt) {
    this.now = (this.now || 0) + dt; for (const e of this.arms) { const a = e.o + e.v * this.now, up = T.copy(e.n).multiplyScalar(Math.cos(a)).addScaledVector(e.r, Math.sin(a)); e.a = a; e.m.matrixAutoUpdate = false; e.m.matrix.makeBasis(D.crossVectors(up, e.t), up, e.t).setPosition(e.m.position); }
    if (!this.def.steel) return; const N = 40; if (!this.fish) { const g = make.fish(0xc8d8e0, 0x3f5f70).clone(); g.scale(1.9, 1.9, 1.9); this.fish = new THREE.InstancedMesh(g, aqua(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .35, side: 2 }), { rim: .4 }), N); this.fish.frustumCulled = false; this.tube.add(this.fish); }
    for (let i = 0; i < N; i++) { const d = (i / N * this.len + this.now * (10 + i % 3)) % this.len, o = this.at(d), a = Math.sin(i * 7.3 + this.now * 1.4) * 1.1 - o.k * 9, up = this.up(d, a), f = o.t.clone(), s = V().crossVectors(up, f).normalize(); f.crossVectors(s, up); this.fish.setMatrixAt(i, M.makeBasis(up.clone().multiplyScalar(-1), s, f).multiply(new THREE.Matrix4().makeRotationY(Math.sin(i + this.now * 9) * .25)).setPosition(this.P(d, a, .16))); } this.fish.instanceMatrix.needsUpdate = true;
  }
  /** Walk in, and you are off. */
  step(g) {
    const p = g.player, F = this.from, c = g.gfx.cam.position, E = this.to; E.m.visible = (c.x - E.x) * E.dir.x + (c.z - E.z) * E.dir.z > -.6 || Math.hypot(c.x - E.x, c.z - E.z) > 13; if (this.pipe) this.pipe.visible = E.m.visible; /* never film the landing through the shell */ if (p.ride || g.state !== 'play' || g.cut > 0) return; const x = p.pos.x - F.x, z = p.pos.z - F.z, f = x * F.dir.x + z * F.dir.z, u = Math.abs(x * F.dir.z - z * F.dir.x); if (f < .75 && f > -1.3 && u < 1.5 && Math.abs(p.pos.y - F.y) < 2) this.enter(g);
  }
  enter(g) {
    const p = g.player; p.ride = this; Object.assign(this, { d: IN, a: 0, h: 0, vd: 10, va: 0, vh: 0, pd: IN, pa: 0, ph: 0, roll: 0, hot: 0 }); p.slam = p.dash = p.charge = 0; p.puff = p.hover = false; p.on = null; p.atk = -1; p.buf = p.abuf = p.dbuf = 0; this.tube.visible = true; this.turn(0); g.gfx.fade = 1; g.sound.play('splash'); g.sound.play('dash'); if (this.def.steel) g.sound.play('clink'); g.ui.quiet(); g.ui.hint('ride'); this.put(p); p.prev.copy(p.pos);
  }
  put(p) { this.P(this.d, this.a, this.h, p.pos); p.s = lerp(this.s0, this.s1, clamp(this.d / this.len, 0, 1)); p.u = 0; p.grounded = false; const o = this.at(this.d); p.yaw = Math.atan2(o.t.x, o.t.z); p.vel.copy(o.t).multiplyScalar(this.vd); }
  /** One fixed step of the ride. */
  slide(p, dt) {
    const g = p.game, o = this.at(this.d), snd = g.sound; p.prev.copy(p.pos); this.pd = this.d; this.pa = this.a; this.ph = this.h; for (const k of ['buf', 'dbuf', 'dcd', 'inv', 'dash']) p[k] = Math.max(0, p[k] - dt); p.abuf = 0; p.tide = Math.min(100, p.tide + dt * 10); this.hot = Math.max(0, this.hot - dt); for (const k in p.power) { p.power[k] -= dt; if (p.power[k] <= 0) delete p.power[k]; }
    const push = clamp(-(p.iy || 0), -1, 1), cruise = 13.5 + (o.m - .1) * 14 + (push > 0 ? 2 : push * 3.5) + (p.power.rush ? 3 : 0); this.vd = damp(this.vd, cruise, this.vd > cruise ? .7 : 1.6, dt);
    if (p.dbuf > 0 && p.dcd <= 0) { p.dbuf = 0; p.dcd = .9; p.dash = .19; p.inv = Math.max(p.inv, .25); this.vd = Math.min(25, this.vd + 8); snd.play('dash'); g.input.rumble(.1, .4, 70); }
    // Your weight pulls you to the bottom, the bend throws you outward, and steering decides the rest.
    const air = this.h > 0; this.va += ((-G * Math.sin(this.a) - o.k * this.vd * this.vd * Math.cos(this.a)) * (air ? .25 : 1) + (p.ix || 0) * (air ? 20 : 44)) / R * dt; this.va = clamp(this.va * Math.exp(-(air ? .6 : 2.6) * dt), -3.6, 3.6); this.a += this.va * dt; this.d += this.vd * dt; this.turn(dt);
    if (p.buf > 0 && !air) { p.buf = 0; this.vh = 8.2; snd.play('jump'); } this.vh -= 21 * dt; this.h += this.vh * dt; if (this.h <= 0) { if (air && this.vh < -4) snd.play('land', .5); this.h = 0; this.vh = 0; }
    for (const f of this.fast) if (Math.abs(this.d - f.d - 1.6) < 2.2 && Math.abs(wrapAngle(this.a - f.a)) < .36 && !air && this.hot <= 0) { this.hot = 1; this.vd = 24; snd.play('kick'); g.input.rumble(.2, .5, 120); }
    for (const f of this.foes) if (Math.abs(this.d - f.d) < f.l && this.h < f.h && Math.abs(wrapAngle(this.a - (f.arm === undefined ? f.a : this.arms[f.arm].a + f.q))) < f.w && p.inv <= 0) { this.vd = Math.min(this.vd, 7.5); this.va *= -.4; if (p.hp > 1) p.hurt(.5, null, { sure: true }); else { p.inv = 1; g.gfx.shake = .3; snd.play('clink'); } this.vh = 4; if (p.ride !== this) return; }
    if (!air) { const q = this.P(this.d, this.a, .1, T); if (Math.random() < dt * 40) g.gfx.parts.emit(q.x, q.y, q.z, o.t.x * 4, o.t.y * 4 + 1, o.t.z * 4, .16, 0xffffff, .5, 1); }
    this.put(p); if (this.d > this.len - 7) this.leave(p);
  }
  /** Out of the far shell with a leap. Whatever you missed on the way comes out after you. */
  leave(p) {
    const g = p.game, E = this.to, W = this.W; this.off(p); p.pos.set(E.x + E.dir.x * 1.4, E.y + .9, E.z + E.dir.z * 1.4); p.prev.copy(p.pos); p.yaw = p.vyaw = E.yaw; p.vel.set(E.dir.x * 12, 8.5, E.dir.z * 12); p.jumps = p.adash = 1; p.s = this.s1; p.safe.set(E.x + E.dir.x * 2.5, E.y + .1, E.z + E.dir.z * 2.5); g.cam.yaw = E.yaw; g.camSnap(); g.gfx.fade = 1; g.gfx.shake = .3; g.sound.play('splash'); g.sound.play('kick'); T.copy(p.pos); g.gfx.parts.burst(T, 40, { speed: 9, size: .35, kind: 1, life: 1 }); g.gfx.rings.spawn(T, .5, 4, .6, 0xfff0e0, { y: 0, tilt: Math.PI / 2, yaw: E.yaw });
    let i = 0; for (const q of this.pearls) if (q.on && !q.loose) { const a = E.yaw + (Math.random() - .5) * 1.3, v = 3 + Math.random() * 5; Object.assign(q, { x: E.x + E.dir.x * 1.6, y: E.y + 1.4, z: E.z + E.dir.z * 1.6, vx: Math.sin(a) * v, vy: 4 + Math.random() * 3, vz: Math.cos(a) * v, loose: true, rest: false, pull: 0, wait: .5 + i++ * .02, s: this.s1 }); } g.friends.along?.(p.pos); W.tick = 0; if (this.must) for (const q of g.heroes) if (q !== p && q.s < this.s1 - 2) g.scoop(q); // nobody is left behind the wall
  }
  off(p) { p.ride = null; this.tube.visible = false; for (const k in p.models) p.models[k].g.rotation.set(0, p.yaw, 0); p.game.gfx.cam.up.set(0, 1, 0); }
  /** Lay the hero against the wall. */
  pose(m, k) { const d = lerp(this.pd, this.d, k), a = lerp(this.pa, this.a, k), o = this.at(d), up = this.up(d, a, T), f = D.copy(o.t).addScaledVector(o.r, this.va * R / this.vd * .5 * Math.cos(a)).normalize(), s = V().crossVectors(up, f).normalize(); m.g.quaternion.setFromRotationMatrix(M.makeBasis(s, up, V().crossVectors(s, up))); }
  camera(g, k, dt) {
    const d = lerp(this.pd, this.d, k), a = lerp(this.pa, this.a, k), cam = g.gfx.cam; this.roll = damp(this.roll, clamp(wrapAngle(a), -1.6, 1.6) * .42, 5, dt); const o = this.at(d - 6), up = this.up(d - 6, this.roll), eye = cam.position.copy(o.p).addScaledVector(up, .7); cam.up.copy(up); this.P(d, a, .9, D); const l = this.at(d + 6); T.copy(l.p).lerp(D, .62); cam.lookAt(T); if (g.gfx.shake > .02) eye.addScaledVector(up, (Math.random() - .5) * g.gfx.shake * .2);
    const fov = (cam.aspect < 1 ? 88 : 70) + g.save.s.set.fov - 62 + (this.vd - 13) * 1.3; cam.fov = damp(cam.fov, fov, 5, dt); cam.updateProjectionMatrix();
  }
}
