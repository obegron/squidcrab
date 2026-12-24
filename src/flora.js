// Procedural models for scenery. Each geometry is built once, then instanced.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng, fbm, noise3 } from './path.js';

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const col = c => new THREE.Color(c);

export function paint(g, a, b) { // flat colour, or a function of position
  const p = g.attributes.position, c = new Float32Array(p.count * 3), t = new THREE.Color(), A = typeof a === 'function' ? a : null, ca = A ? null : col(a), cb = b !== undefined ? col(b) : null;
  g.computeBoundingBox(); const y0 = g.boundingBox.min.y, h = g.boundingBox.max.y - y0 || 1;
  for (let i = 0; i < p.count; i++) { if (A) t.set(A(p.getX(i), p.getY(i), p.getZ(i), i)); else { t.copy(ca); if (cb) t.lerp(cb, (p.getY(i) - y0) / h); } t.toArray(c, i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g;
}
export function merge(list) {
  for (const g of list) {
    const n = g.attributes.position.count; if (!g.index) g.setIndex([...Array(n).keys()]);
    if (!g.attributes.color) paint(g, 0xffffff); if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2).fill(.5), 2));
    for (const k in g.attributes) if (!['position', 'normal', 'uv', 'color'].includes(k)) g.deleteAttribute(k);
  }
  return mergeGeometries(list);
}
export function warp(g, f) { const p = g.attributes.position, v = V(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); f(v, i); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return g; }
/** Tube through points, tapering from r0 to r1. */
export function tube(pts, r0, r1, seg = 8, rad = 6) {
  const c = new THREE.CatmullRomCurve3(pts), g = new THREE.TubeGeometry(c, seg, 1, rad), p = g.attributes.position, v = V(), m = V();
  for (let i = 0; i <= seg; i++) { c.getPointAt(i / seg, m); const r = r0 + (r1 - r0) * i / seg; for (let j = 0; j <= rad; j++) { const k = i * (rad + 1) + j; v.fromBufferAttribute(p, k).sub(m).multiplyScalar(r).add(m); p.setXYZ(k, v.x, v.y, v.z); } }
  return g;
}
const blob = (r, d = 2) => new THREE.IcosahedronGeometry(r, d);
/** Icosahedron faces don't share vertices; displacing by position keeps them closed, and radial normals keep them smooth. */
export function rock(r, seed, amt = .35, sq = .8, detail = 4) {
  const g = new THREE.SphereGeometry(r, 8 * detail, 6 * detail); return warp(g, v => { const n = v.clone().divideScalar(r); v.multiplyScalar(1 + fbm(n.x * 1.4 + seed, n.y * 1.4, n.z * 1.4, 4) * amt * 2); v.y *= sq; });
}

const B0 = col(0x37200f), B1 = col(0x8f5c34), B2 = col(0xa9b04a), B3 = col(0x54702c);
/** Red-brown bark, algae in the shade, pale moss on whatever faces up. `moss` raises the last one, for roots you can stand on. */
export function bark(g, moss = .6, H = 1) { const n = g.attributes.normal; return paint(g, (x, y, z, i) => { const c = B0.clone().lerp(B1, Math.min(1, Math.max(0, .5 + noise3(x * 2.1, y * .8, z * 2.1) * .7 + (H > 2 ? y / H * .3 : 0)))); c.lerp(B3, Math.max(0, noise3(x * .9 + 7, y * .5, z * .9)) * .55); return c.lerp(B2, Math.max(0, Math.min(1, (n.getY(i) - .35) * 1.7)) * moss); }); }
/** A platform woven out of roots, on legs that reach `deep` metres down. Its top is at 0. */
export function knot(R, deep, r) {
  const L = [], d = new THREE.CylinderGeometry(R * .95, R * .55, .6, 26, 3).translate(0, -.36, 0); warp(d, v => { const a = Math.atan2(v.z, v.x), k = 1 + noise3(Math.cos(a) * 2.4, v.y * 2, Math.sin(a) * 2.4) * .16; if (Math.hypot(v.x, v.z) > .2) { v.x *= k; v.z *= k; } }); L.push(d);
  const loop = (q, w, y) => { const p = []; for (let i = 0; i <= 14; i++) { const a = i / 14 * 6.283 + q * 9, k = q * (1 + Math.sin(a * 3 + q * 20) * .045); p.push(V(Math.cos(a) * k, y + Math.sin(a * 4 + q * 7) * .05, Math.sin(a) * k)); } L.push(tube(p, w, w, 40, 7)); }; loop(R * .98, .17, -.13); loop(R * .9, .13, -.08); loop(R * .66, .1, -.07); loop(R * .36, .1, -.07);
  for (let i = 0; i < 9; i++) { const a = i * .698 + r() * .3, o = (r() - .5) * R * 1.1, c = Math.sqrt(R * R - o * o) * .96, p = [-1, -.35, .3, 1].map(t => V(Math.cos(a) * t * c - Math.sin(a) * (o + r() * .18), -.09 + r() * .04, Math.sin(a) * t * c + Math.cos(a) * (o + r() * .18))); L.push(tube(p, .1, .08, 12, 6)); }
  const n = deep > 4 ? 11 : 8; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + r() * .3, x = Math.cos(a), z = Math.sin(a), o = 1.05 + r() * .3, f = 1.15 + r() * .75 + Math.min(1, deep * .04), b = (r() - .5) * .5, X = Math.cos(a + b), Z = Math.sin(a + b), w = .13 + r() * .12, h = Math.min(deep * .4, 2.6 + r()); L.push(tube([V(x * R * .7, -.12, z * R * .7), V(x * R * o, -.45, z * R * o), V(X * R * f * .98, -h, Z * R * f * .98), V(X * R * f * 1.05, -deep * .72, Z * R * f * 1.05), V(X * R * f, -deep, Z * R * f)], w * 1.15, w * .75, 16 + Math.round(deep * 1.2), 7)); if (r() < (deep > 8 ? .6 : .25)) { const c = a + (r() - .5) * 1.3, k = R * (f + .5); L.push(tube([V(X * R * f * .98, -h, Z * R * f * .98), V(Math.cos(c) * k * .95, -h - .5, Math.sin(c) * k * .95), V(Math.cos(c) * k, -deep, Math.sin(c) * k)], w * .7, w * .5, 9, 6)); } }
  return bark(merge(L), .95);
}
/** A root thick enough to walk along. `pts` run along its top; `floor(x, z)` says how far its props must reach. */
export function bridge(pts, R, floor, r) {
  const mid = pts.map(p => V(p[0], p[1] - R * .92, p[2])), L = [], g = tube(mid, R, R * .92, pts.length * 4, 14); warp(g, v => { const k = noise3(v.x * 1.5, v.y * 1.5, v.z * 1.5) * .09; v.x += k; v.z += k; if (k > 0) v.y -= k * .4; }); L.push(g); const c = new THREE.CatmullRomCurve3(mid), len = c.getLength(), T = V(), P = V();
  for (let q = 0; q < 3; q++) { const p = [], N = Math.max(8, Math.round(len * 1.1)); for (let i = 0; i <= N; i++) { c.getPointAt(i / N, P); c.getTangentAt(i / N, T); const a = i * .55 + q * 2.1, s = V(-T.z, 0, T.x).normalize(), up = Math.sin(a); p.push(P.clone().addScaledVector(s, Math.cos(a) * R * 1.02).add(V(0, (up > 0 ? up * .86 : up) * R, 0))); } L.push(tube(p, .1, .07, N * 4, 6)); }
  for (let d = 1.4; d < len - 1; d += 1.5 + r() * 1.1) { const t = d / len; c.getPointAt(t, P); c.getTangentAt(t, T); const s = r() < .5 ? -1 : 1, nx = -T.z * s, nz = T.x * s, o = 1.1 + r() * 1.3, x = P.x + nx * o, z = P.z + nz * o, y = floor(x, z) - .8, h = P.y - y; if (h < 1.6) continue; const w = .1 + r() * .09; L.push(tube([V(P.x, P.y, P.z), V(P.x + nx * (R + .25), P.y - .15, P.z + nz * (R + .25)), V(P.x + nx * o * .96, P.y - Math.min(2.4, h * .45), P.z + nz * o * .96), V(x, y, z)], w * 1.2, w * .7, 11, 6)); }
  return bark(merge(L), 1);
}

export const make = {
  kelp() {
    const r = rng(1), L = [], H = 19, at = y => V(Math.sin(y * .5) * .16, y, Math.cos(y * .42) * .16); const pts = []; for (let y = 0; y <= H; y += 1) pts.push(at(y));
    L.push(paint(tube(pts, .075, .03, 22, 5), 0x5c4a16, 0x9a8a2a)); L[0].attributes.uv.array.fill(.5);
    for (let y = 1.4, k = 0; y < H; y += .44, k++) {
      const a = k * 2.4 + r() * .5, len = 1.5 + r() * .9 - y * .02, w = .13 + r() * .06, p = [], uv = [], ix = [], S = 6; const b = at(y), dx = Math.cos(a), dz = Math.sin(a);
      for (let i = 0; i <= S; i++) { const t = i / S, o = t * len, ww = w * Math.sin(Math.PI * Math.min(1, t * .92 + .1)) * 1.25, yy = .25 * t - t * t * .75 + Math.sin(t * 9 + k) * .04; for (const [m, uvy] of [[-1, 0], [0, .5], [1, 1]]) { p.push(b.x + dx * o - dz * ww * m, b.y + yy + (m ? 0 : -.03), b.z + dz * o + dx * ww * m); uv.push(t, uvy); } if (i < S) { const q = i * 3; ix.push(q, q + 3, q + 1, q + 1, q + 3, q + 4, q + 1, q + 4, q + 2, q + 2, q + 4, q + 5); } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals();
      const c0 = col(0x4d5a12), c1 = col(0xc0a032), sh = y / H; L.push(paint(g, () => c0.clone().lerp(c1, sh * .7 + r() * .22)));
      if (k % 2) { const f = blob(.075, 1); f.translate(b.x + dx * .1, b.y + .02, b.z + dz * .1); L.push(paint(f, 0xb29a34)); }
    }
    return merge(L);
  },
  /** Giant kelp: a loose rope of stipes, a float at the foot of each blade, and long ribbons that catch the light. `lite` is the same plant for the distance. */
  giant(seed = 1, lite = false) {
    const r = rng(seed * 77), L = [], H = 26, n = lite ? 3 : 6, S = lite ? 3 : 7, amber = col(0xb8641c), gold = col(0xd8a040), st = [];
    for (let k = 0; k < n; k++) { const a0 = k / n * 6.28, tw = .16 + r() * .1, R = .16 + r() * .22, f = y => { const q = R * (1 + Math.sin(y * .33 + k) * .5) * Math.min(1, .4 + y * .2); return V(Math.cos(a0 + y * tw) * q + Math.sin(y * .21 + seed) * .35, y, Math.sin(a0 + y * tw) * q + Math.cos(y * .17 + seed) * .35); }; st.push(f); const pts = []; for (let y = 0; y <= H; y += 2) pts.push(f(y)); const t = tube(pts, lite ? .1 : .062, .03, lite ? 10 : 26, lite ? 3 : 5); t.attributes.uv.array.fill(.5); L.push(paint(t, 0x6a3814, 0xb8842f)); }
    if (!lite) for (let i = 0; i < 16; i++) { const a = i * 2.4, d = .45 + r() * .55, t = tube([V(Math.cos(a) * .1, .75, Math.sin(a) * .1), V(Math.cos(a) * d * .7, .4, Math.sin(a) * d * .7), V(Math.cos(a + .4) * d, -.15, Math.sin(a + .4) * d)], .06, .035, 5, 5); t.attributes.uv.array.fill(.5); L.push(paint(t, 0x4a2412, 0x9a5a26)); }
    const N = lite ? 105 : 150; for (let i = 0; i < N; i++) {
      const y = 1.6 + (i + r() * .8) / N * (H - 1.8), b = st[i % n](y), a = i * 2.39996 + r() * .7, up = y / H, len = (1.5 + r() * 1.5) * (.75 + up * .5) * (up > .95 ? .7 : 1), w = (.13 + r() * .1) * (lite ? 1.5 : 1), dx = Math.cos(a), dz = Math.sin(a), rise = .55 + r() * .75, drop = .5 + r() * 1.1, curl = (r() - .5) * 1.5, tw = (r() - .5) * 2.4, p = [], uv = [], ix = [], s0 = .17;
      for (let j = 0; j <= S; j++) {
        const t = j / S, o = s0 + t * len, bend = curl * t * t, X = Math.cos(a + bend), Z = Math.sin(a + bend), ww = w * Math.pow(Math.sin(Math.PI * Math.min(1, t * .9 + .09)), .7), yy = rise * t * .9 - drop * t * t + Math.sin(t * 8 + i) * .05, th = .5 + tw * t, ch = Math.cos(th), sh = Math.sin(th), e = lite ? [[-1, 0], [1, 1]] : [[-1, 0], [0, .5], [1, 1]];
        for (const [m, uy] of e) { const rf = m ? Math.sin(t * 17 + m + i) * .035 : -.02; p.push(b.x + X * o - Z * ww * m * ch, b.y + yy + ww * m * sh + rf, b.z + Z * o + X * ww * m * ch); uv.push(t, uy); }
        if (j < S) { const c = e.length, q = j * c; for (let k = 0; k < c - 1; k++) ix.push(q + k, q + k + c, q + k + 1, q + k + 1, q + k + c, q + k + c + 1); }
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); const base = col(0x6f5a10).lerp(col(0xc79a1e), up * .55 + r() * .45).lerp(col(0x7c8a1c), r() * .4), c = []; for (let j = 0; j <= S; j++) for (let k = 0; k < (lite ? 2 : 3); k++) { const q = base.clone().multiplyScalar(k === 1 && !lite ? .72 : 1).lerp(col(0xa85a14), (j / S) ** 3 * .45); c.push(q.r, q.g, q.b); } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); L.push(g);
      if (!lite) { const f = new THREE.IcosahedronGeometry(.085 + r() * .035, 0); f.attributes.normal.copy(f.attributes.position); f.normalizeNormals(); f.scale(1, 1, 1.7); f.rotateY(Math.PI / 2 - a); f.rotateZ(0); f.translate(b.x + dx * .13, b.y + .02, b.z + dz * .13); f.attributes.uv.array.fill(.5); L.push(paint(f, () => amber.clone().lerp(gold, .3 + r() * .6))); }
    }
    return merge(L);
  },
  /** Where kelp meets the surface it keeps growing sideways, into a roof with holes in it. */
  canopy(seed = 1) {
    const r = rng(seed * 31), L = []; for (let k = 0; k < 7; k++) { const a = k * .9 + r() * .5, R = 3.5 + r() * 3, f = t => V(Math.cos(a + t * .7) * R * t, -.25 - Math.sin(t * 9 + k) * .14 - (1 - t) * .5, Math.sin(a + t * .7) * R * t), t = tube([f(0), f(.35), f(.7), f(1)], .05, .025, 8, 4); t.attributes.uv.array.fill(.5); L.push(paint(t, 0xc07a2a)); for (let i = 1; i < 13; i++) { const c = f(i / 13), g = new THREE.PlaneGeometry(1.5 + r() * 1.3, .34 + r() * .2, 4, 1); g.translate(.8, 0, 0); warp(g, v => { const q = Math.max(0, v.x) / 2.4; v.y *= Math.sin(Math.min(1, q * .85 + .12) * Math.PI); v.z += Math.sin(v.x * 4 + i) * .07; }); g.rotateX(-Math.PI / 2 + (r() - .5) * .9); g.rotateZ(-r() * .5); g.rotateY(r() * 6.28); g.translate(c.x, c.y, c.z); L.push(paint(g, col(0xa8841a).lerp(col(0xd8b030), r()).getHex())); } } return merge(L);
  },
  /** A mangrove from below: a trunk that never reaches the mud, held up by roots that arch out of it and fork into more arches. Built 12 tall. */
  stilts(seed = 1, lite = false) {
    const r = rng(seed * 53), L = [], n = lite ? 9 : 13, seg = lite ? 7 : 14, rad = lite ? 4 : 7, lean = V((r() - .5) * 1.6, 0, (r() - .5) * 1.6), legs = [];
    const axis = y => V(lean.x * y / 12, y, lean.z * y / 12); L.push(tube([axis(1.7), axis(3.4), axis(7), axis(12.5)], .2, .62, lite ? 5 : 9, lite ? 6 : 10));
    // One arch: leaves `s` heading outwards, humps over, then drops steeply to the mud `d` away.
    const arch = (s, a, d, w, hump) => { const x = Math.cos(a), z = Math.sin(a), b = (r() - .5) * .7, X = Math.cos(a + b * .3), Z = Math.sin(a + b * .3), p = [s.clone(), V(s.x + x * d * .3, s.y + hump, s.z + z * d * .3), V(s.x + X * d * .66, s.y * .74 + hump * .4, s.z + Z * d * .66), V(s.x + X * d * .88, s.y * .36, s.z + Z * d * .88), V(s.x + X * d, -1, s.z + Z * d)]; L.push(tube(p, w, w * .68, seg, rad)); legs.push([p, w]); return p; };
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996 + r() * .6, t = i / n, y = 1.9 + t * 4 + r() * .5, d = 1.5 + t * 2.9 + r() * 1.2, w = .13 + r() * .13, p = arch(axis(y), a, d, w, .12 + r() * .3);
      for (let k = 0; k < (lite ? 1 : 2); k++) if (r() < .8) { const q = arch(p[k + 1], a + (r() < .5 ? -1 : 1) * (.45 + r() * .8), 1.1 + r() * 1.5, w * .72, .1 + r() * .22); if (!lite && r() < .45) arch(q[2], a + (r() - .5) * 2, .7 + r() * .8, w * .5, .1); }
    }
    const g = bark(merge(L), .25, 12); if (lite) return g;
    const M = [g]; for (let i = 0; i < 70; i++) { const [p, w] = legs[Math.floor(r() * legs.length)], t = r(), c = p[3].clone().lerp(p[r() < .4 ? 2 : 4], t * .75), o = new THREE.IcosahedronGeometry(.06 + r() * .1, 1); if (c.y < .1) continue; o.scale(1, .7, 1.2); o.rotateY(r() * 6); const a = r() * 6.28; o.translate(c.x + Math.cos(a) * w, c.y, c.z + Math.sin(a) * w); M.push(paint(o, [0xcfc8b4, 0xa89f8a, 0xe2dccb, 0xd8622e, 0xe0a030, 0xb0406a][Math.floor(r() * r() * 6)])); } return merge(M);
  },
  /** One huge tree standing over the path, with a way through between its roots. */
  cathedral(seed = 1) {
    const r = rng(seed * 19), L = [tube([V(0, 10.5, 0), V(0, 13, 0), V(0, 17, 0)], 1.5, 2, 4, 14)]; for (let i = 0; i < 26; i++) { const a = (i % 2 ? Math.PI : 0) + (r() - .5) * 1.75, d = 8.6 + r() * 2.6, x = Math.cos(a), z = Math.sin(a), h = 10.4 + r() * 1.5, w = .2 + r() * .26, p = [V(x * .6, h, z * .6), V(x * d * .42, h * .97, z * d * .42), V(x * d * .8, h * .68, z * d * .8), V(x * d * .97, h * .3, z * d * .97), V(x * d, -1.5, z * d)]; L.push(tube(p, w, w * .7, 18, 8)); if (r() < .7) { const s = p[2], b = a + (r() - .5) * 1.6; L.push(tube([s.clone(), V(s.x + Math.cos(b) * 1.3, s.y * .88, s.z + Math.sin(b) * 1.3), V(s.x + Math.cos(b) * 2, s.y * .4, s.z + Math.sin(b) * 2), V(s.x + Math.cos(b) * 2.1, -1.5, s.z + Math.sin(b) * 2.1)], w * .6, w * .4, 11, 6)); } if (r() < .5) { const s = p[1], l = 2 + r() * 4; L.push(tube([s.clone(), V(s.x + .2, s.y - l * .5, s.z), V(s.x, s.y - l, s.z + .15)], .07, .025, 6, 5)); } } return bark(merge(L), 0, 12);
  },
  /** Aerial roots that haven't reached the mud yet. Hangs down from 0. */
  curtain(seed = 1) { const r = rng(seed * 7), L = []; for (let i = 0; i < 11; i++) { const x = (r() - .5) * 2.6, z = (r() - .5) * 1.4, l = 2 + r() * 5, w = .03 + r() * .045, e = V(x + (r() - .5) * .5, -l, z + (r() - .5) * .5); L.push(tube([V(x, .6, z), V(x + (r() - .5) * .3, -l * .5, z), e], w, w * .7, 6, 5)); for (let k = 0; k < 3; k++) L.push(tube([e.clone(), V(e.x + (r() - .5) * .3, e.y - .3, e.z + (r() - .5) * .3), V(e.x + (r() - .5) * .5, e.y - .5 - r() * .5, e.z + (r() - .5) * .5)], w * .6, .01, 3, 4)); } return bark(merge(L), 0, 1); },
  /** Pencil roots: mangroves breathing through the mud. */
  pencils(seed = 1) { const r = rng(seed * 3), L = []; for (let i = 0; i < 13; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * .95, h = .14 + r() * r() * .5, c = new THREE.CapsuleGeometry(.036, h, 2, 6); c.scale(1 + r() * .3, 1, 1); c.translate(0, h / 2, 0); c.rotateZ((r() - .5) * .3); c.translate(Math.cos(a) * d, -.03, Math.sin(a) * d); L.push(paint(c, 0x4a3522, 0xb8a078)); } return merge(L); },
  grass(c0 = 0x1f4a1c, c1 = 0x9ec04a, h = 1.1) {
    const r = rng(2), L = []; for (let k = 0; k < 9; k++) { const a = r() * 6.28, x = Math.cos(a) * r() * .3, z = Math.sin(a) * r() * .3, H = h * (.55 + r() * .6), g = new THREE.PlaneGeometry(.075, H, 1, 4); warp(g, v => { v.y += H / 2; const t = v.y / H; v.x *= 1 - t * .8; v.z += t * t * .3 * (r() * .1 + .9); }); g.rotateY(a); g.translate(x, 0, z); L.push(paint(g, c0, c1)); }
    return merge(L);
  },
  staghorn(seed = 1, c0 = 0xffffff) {
    const r = rng(seed), L = []; const grow = (p, d, len, rad, n) => { const e = p.clone().addScaledVector(d, len), m = p.clone().lerp(e, .5).add(V((r() - .5) * .1, .03, (r() - .5) * .1)); L.push(tube([p, m, e], rad, rad * .72, 3, 6)); if (n <= 0) { const t = blob(rad * .8, 1); t.translate(e.x, e.y, e.z); L.push(t); return; } const k = n > 2 ? 3 : 2; for (let i = 0; i < k; i++) grow(e, d.clone().add(V((r() - .5) * 1.5, .35 + r() * .3, (r() - .5) * 1.5)).normalize(), len * .8, rad * .76, n - 1); };
    for (let i = 0; i < 4; i++) { const a = i * 1.57 + r(); grow(V(0, -.1, 0), V(Math.cos(a) * .6, .85, Math.sin(a) * .6).normalize(), .48, .1, 3); }
    const g = merge(L); return paint(g, (x, y) => col(c0).lerp(col(0xffffff), Math.max(0, y - .75) * .5).multiplyScalar(.45 + Math.min(1, y * .5)));
  },
  brain() { const g = new THREE.SphereGeometry(1, 48, 28, 0, 6.29, 0, 1.75); warp(g, v => { const f = Math.sin(noise3(v.x * 2.2, v.y * 2.2, v.z * 2.2) * 16 + noise3(v.x * 5, v.y * 5, v.z * 5) * 3); v.multiplyScalar(1 + f * .035); v.y *= .78; }); return paint(g, (x, y, z) => col(0xffffff).multiplyScalar(Math.hypot(x, y / .78, z) > 1 ? 1 : .42)); },
  table(r = 1) {
    const top = new THREE.CylinderGeometry(1, .82, .16, 40, 3); warp(top, v => { const a = Math.atan2(v.z, v.x), q = Math.hypot(v.x, v.z); if (q > .7) { const k = 1 + noise3(Math.cos(a) * 2.5, 3, Math.sin(a) * 2.5) * .1; v.x *= k; v.z *= k; } if (v.y < 0) v.y -= (1 - q) * .28; });
    top.scale(r, 1.6, r); const st = tube([V(0, -.2, 0), V(.12 * r, -1.6, 0), V(-.05 * r, -4, .1)], .32 * r, .5 * r, 8, 10); const nub = [], q = rng(5); for (let i = 0; i < 70; i++) { const a = q() * 6.28, d = Math.sqrt(q()) * .93 * r, c = new THREE.ConeGeometry(.055, .12, 5); c.translate(Math.cos(a) * d, .16, Math.sin(a) * d); nub.push(c); }
    const g = merge([top, st, ...nub]); g.translate(0, -.13, 0); return paint(g, (x, y, z) => col(0xffffff).multiplyScalar(y < -.25 ? .35 + .1 / (1 + Math.abs(y)) : .72 + .3 * Math.min(1, Math.hypot(x, z) / r) ** 3));
  },
  sponge(seed = 1) { const r = rng(seed), L = []; for (let i = 0; i < 6; i++) { const h = .7 + r() * 1.7, a = r() * 6.28, d = .12 + r() * .35, w = .15 + r() * .1, pr = [[w * .7, 0], [w, h * .4], [w * 1.12, h * .94], [w * 1.05, h], [w * .72, h * .98], [w * .6, h * .5]].map(p => new THREE.Vector2(...p)); const g = new THREE.LatheGeometry(pr, 12); warp(g, v => { v.x += Math.cos(a) * v.y * .22; v.z += Math.sin(a) * v.y * .22; }); g.translate(Math.cos(a) * d, -.05, Math.sin(a) * d); L.push(g); } const g = merge(L); return paint(g, 0x9a9a9a, 0xffffff); },
  fan(seed = 1) {
    const r = rng(seed), L = []; const grow = (x, y, a, len, w, n) => { const X = x + Math.sin(a) * len, Y = y + Math.cos(a) * len; const g = new THREE.CylinderGeometry(w * .7, w, len, 4, 1); g.translate(0, len / 2, 0); g.rotateZ(-a); g.translate(x, y, (r() - .5) * .04); L.push(g); if (n > 0) { grow(X, Y, a - .32 - r() * .25, len * .86, w * .72, n - 1); grow(X, Y, a + .32 + r() * .25, len * .86, w * .72, n - 1); if (n % 2) grow(X, Y, a + (r() - .5) * .3, len * .7, w * .6, n - 2); } };
    grow(0, -.05, 0, .46, .06, 6); return paint(merge(L), 0x777777, 0xffffff);
  },
  anemone(n = 46, len = 1) {
    const r = rng(4), L = [], base = new THREE.CylinderGeometry(.62, .78, .5, 20, 2); base.translate(0, .2, 0); L.push(paint(base, 0x4a3050, 0x8a5a86)); const dome = new THREE.SphereGeometry(.62, 20, 8, 0, 6.29, 0, 1.4); dome.scale(1, .3, 1); dome.translate(0, .43, 0); L.push(paint(dome, 0xb57aa8));
    for (let i = 0; i < n; i++) { const a = i * 2.4, d = .66 * Math.sqrt((i + 1) / n), o = d * 1.15 + .05, x = Math.cos(a), z = Math.sin(a), h = len * (.7 + r() * .4); const t = tube([V(x * d, .42, z * d), V(x * (d + o * .35), .42 + h * .55, z * (d + o * .35)), V(x * (d + o * .55), .42 + h, z * (d + o * .55))], .07, .045, 5, 5); L.push(paint(t, 0x9a9a9a, 0xffffff)); const b = blob(.075, 1); b.translate(x * (d + o * .55), .42 + h, z * (d + o * .55)); L.push(paint(b, 0xffffff)); }
    return merge(L);
  },
  mangrove(seed = 1) {
    const r = rng(seed), L = []; L.push(tube([V(0, 1.5, 0), V(.2, 7, .1), V(-.3, 13, .3), V(.3, 22, 0)], .75, .55, 14, 10));
    for (let i = 0; i < 15; i++) { const a = i * 2.4 + r() * .5, y = 3 + r() * 8.5, d = 2.2 + r() * 3.6, x = Math.cos(a), z = Math.sin(a), w = .13 + r() * .13; const pts = [V(x * .3, y, z * .3), V(x * d * .55, y * .93 + .3, z * d * .55), V(x * d * .92, y * .5, z * d * .92), V(x * d * 1.05, -1.5, z * d * 1.05)]; L.push(tube(pts, w, w * .75, 12, 6)); if (r() > .45) { const a2 = a + .5, m = pts[2]; L.push(tube([m.clone(), V(Math.cos(a2) * (d + .7), y * .35, Math.sin(a2) * (d + .7)), V(Math.cos(a2) * (d + 1.1), -1.5, Math.sin(a2) * (d + 1.1))], w * .7, w * .5, 7, 5)); } }
    return paint(merge(L), (x, y) => col(0x4a3a24).lerp(col(0x8a7448), Math.max(0, Math.min(1, y / 12))).lerp(col(0x66752c), Math.max(0, noise3(x, y * .7, 3)) * .6));
  },
  arch(seed = 1, bone = false) { const r = rng(seed), L = []; for (let i = 0; i < (bone ? 1 : 3); i++) { const o = (i - 1) * .8, h = (bone ? 8.5 : 7) + r() * 1.5, w = 9.5 + r() * 2; L.push(tube([V(-w, -2, o), V(-w * .82, h * .62, o * 1.4), V(-w * .3, h, o * .3), V(w * .25, h * (bone ? 1 : .97), -o), V(w * .8, h * .6, o), V(w, -2, o * 1.5)], bone ? .5 : .4, bone ? .32 : .24, 26, 8)); } return paint(merge(L), bone ? 0xb9c1cc : 0x5d4a2c, bone ? 0xe6e9ee : 0x8f7c46); },
  basalt(seed = 1) { const r = rng(seed), L = []; for (let i = 0; i < 13; i++) { const a = i * 2.4, d = Math.sqrt(i) * .62, h = 1.2 + r() * 5 * (1 - i / 18), g = new THREE.CylinderGeometry(.5, .52, h + 2, 6); g.translate(Math.cos(a) * d, h / 2 - 1, Math.sin(a) * d); L.push(g); } const g = merge(L).toNonIndexed(); g.computeVertexNormals(); return paint(g, 0x2a3048, 0x56607c); },
  chimney(seed = 1) { const g = new THREE.CylinderGeometry(.42, 1.6, 7, 18, 16, true); warp(g, v => { const n = fbm(v.x * 1.2 + seed, v.y * .8, v.z * 1.2, 3); v.x *= 1 + n * .9; v.z *= 1 + n * .9; v.y += 3; v.x += Math.sin(v.y * .5 + seed) * .3; }); return paint(g, 0x20222c, 0x8a5a3c); },
  worms(seed = 1) { const r = rng(seed), L = []; for (let i = 0; i < 14; i++) { const a = r() * 6.28, d = r() * .7, h = .8 + r() * 1.5, x = Math.cos(a) * d, z = Math.sin(a) * d, tx = x + (r() - .5) * .5, tz = z + (r() - .5) * .5; L.push(paint(tube([V(x, -.1, z), V((x + tx) / 2, h * .5, (z + tz) / 2), V(tx, h, tz)], .055, .065, 5, 6), 0xb0a898, 0xf4efe4)); const p = blob(.1, 1); p.scale(1, 1.9, 1); p.translate(tx, h + .13, tz); L.push(paint(p, 0xff2a2a)); } return merge(L); },
  glow(seed = 1) { const r = rng(seed), L = []; for (let i = 0; i < 7; i++) { const a = r() * 6.28, d = r() * .5, h = .3 + r() * .9, x = Math.cos(a) * d, z = Math.sin(a) * d; L.push(paint(tube([V(x * .6, -.1, z * .6), V(x, h * .6, z), V(x * 1.3, h, z * 1.3)], .035, .02, 4, 5), 0x223044)); const p = blob(.07 + r() * .07, 2); p.translate(x * 1.3, h, z * 1.3); L.push(paint(p, 0xffffff)); } return merge(L); },
  star() { const g = new THREE.SphereGeometry(1, 40, 10); warp(g, v => { const a = Math.atan2(v.z, v.x), q = Math.hypot(v.x, v.z), k = .36 + .64 * Math.pow(Math.abs(Math.cos(a * 2.5)), 1.6); v.x *= k; v.z *= k; v.y *= .26 * (1.15 - q * k * .7); }); return g; },
  shell() { const g = new THREE.SphereGeometry(1, 36, 12, 0, 6.29, 0, Math.PI / 2); return warp(g, v => { const a = Math.atan2(v.z + .95, v.x), k = 1 + Math.sin(a * 26) * .05; v.y *= .36 * k; v.x *= k; if (v.z > 0) v.z *= 1 + Math.sin(a * 26) * .03; }); },
  log(L = 6, W = 2.2) { const g = new THREE.CylinderGeometry(W * .56, W * .52, L, 18, 10); g.rotateX(Math.PI / 2); warp(g, v => { const a = Math.atan2(v.y, v.x), e = Math.abs(v.z) > L / 2 - .01; const n = 1 + noise3(Math.cos(a) * 3, Math.sin(a) * 3, v.z * .3) * .13; if (!e || Math.hypot(v.x, v.y) > .3) { v.x *= n; v.y *= n; } v.y = Math.min(v.y, W * .43); }); g.translate(0, -W * .43, 0); return paint(g, 0x57452c, 0x9c8a58); },
  turtle() {
    const sh = new THREE.SphereGeometry(1, 36, 14, 0, 6.29, 0, Math.PI / 2); warp(sh, v => { v.y *= .42; v.y = Math.min(v.y, .3); v.z *= 1.12; const a = Math.atan2(v.z, v.x); v.y += Math.abs(Math.sin(a * 4)) * -.02; }); paint(sh, (x, y, z) => { const h = Math.abs(Math.sin(x * 5)) < .16 || Math.abs(Math.sin(z * 4.2 + Math.floor(x * 1.6) * 1.5)) < .16; return h ? 0xc8a860 : 0x5a5a24; });
    const be = new THREE.SphereGeometry(.97, 24, 8, 0, 6.29, Math.PI / 2, Math.PI / 2); be.scale(1, .2, 1.12); paint(be, 0xe8d8a0); const hd = blob(.3, 3); hd.scale(.9, .8, 1.25); hd.translate(0, .06, 1.42); paint(hd, 0x7a8a4a); const L = [sh, be, hd]; for (const s of [-1, 1]) { const e = blob(.06, 1); e.translate(s * .21, .13, 1.55); L.push(paint(e, 0x101010)); } const g = merge(L); g.translate(0, -.3, 0); return g;
  },
  flipper() { const g = new THREE.SphereGeometry(1, 14, 8); warp(g, v => { const t = (v.x + 1) / 2; v.z = v.z * .27 * (1.2 - t * .75) - t * t * .55; v.y *= .05; v.x = t * 1.25; }); return paint(g, 0x64743c); },
  manta() {
    const N = 26, M = 18, p = [], uv = [], ix = [], c = []; for (let f = 0; f < 2; f++) for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) { const u = i / N * 2 - 1, v = j / M, a = Math.abs(u), front = .85 - a * a * .75, back = -.75 + a * .55 - (a < .15 ? (.15 - a) * 1.4 : 0); const z = front + (back - front) * v, th = .19 * Math.sqrt(Math.max(0, 1 - a)) * Math.sin(Math.PI * Math.min(1, v * .96 + .02)); p.push(u * 1.75, (f ? -1 : .45) * th, z); uv.push(a, v); const spot = noise3(u * 4 + 9, 2, v * 4) > .25; c.push(...col(f ? 0xe4e8e8 : (a < .12 || spot) ? 0x5c7488 : 0x243444).toArray()); }
    for (let f = 0; f < 2; f++) for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const q = f * (N + 1) * (M + 1) + j * (N + 1) + i, r = q + N + 1; if (f) ix.push(q, q + 1, r, q + 1, r + 1, r); else ix.push(q, r, q + 1, q + 1, r, r + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix); g.computeVertexNormals(); const L = [g, paint(tube([V(0, 0, -.8), V(.05, .02, -1.7), V(0, 0, -2.9)], .045, .01, 8, 5), 0x243444)]; for (const s of [-1, 1]) L.push(paint(tube([V(s * .2, 0, .75), V(s * .27, -.02, 1.02), V(s * .16, -.05, 1.18)], .07, .03, 6, 6), 0x243444)); return merge(L);
  },
  fish(c0, c1) {
    const b = new THREE.SphereGeometry(1, 14, 10); warp(b, v => { const t = v.z; v.x *= .16 * (1 - Math.max(0, -t) * .72); v.y *= .33 * (1 - Math.max(0, -t) * .72); v.z *= .62; }); paint(b, (x, y, z) => Math.abs(Math.sin(z * 7 + .6)) < .32 ? c1 : c0);
    const f = (pts, c) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts.flat(), 3)); g.setIndex([0, 1, 2]); g.computeVertexNormals(); return paint(g, c); };
    const L = [b, f([[0, 0, -.52], [0, .34, -.95], [0, .02, -.78]], c1), f([[0, 0, -.52], [0, .02, -.78], [0, -.34, -.95]], c1), f([[0, .3, .16], [0, .52, -.28], [0, .16, -.34]], c0), f([[0, -.28, .05], [0, -.44, -.25], [0, -.14, -.3]], c0)]; for (const s of [-1, 1]) { const e = blob(.045, 1); e.translate(s * .11, .07, .4); L.push(paint(e, 0x080808)); } return merge(L);
  },
  jelly() { const b = new THREE.SphereGeometry(1, 28, 14, 0, 6.29, 0, 1.75); warp(b, v => { v.y *= .8; const a = Math.atan2(v.z, v.x); if (v.y < .1) { const k = 1 + Math.sin(a * 12) * .04; v.x *= k; v.z *= k; } }); const L = [b]; for (let i = 0; i < 12; i++) { const a = i * .5236, q = i % 3 ? .82 : .3; const l = i % 3 ? 2.4 : 1.7; L.push(tube([V(Math.cos(a) * q, 0, Math.sin(a) * q), V(Math.cos(a) * q * .85, -l * .5, Math.sin(a) * q * .85), V(Math.cos(a) * q * .7, -l, Math.sin(a) * q * .7)], i % 3 ? .03 : .11, .012, 7, 4)); } return paint(merge(L), 0xffffff); },
};
