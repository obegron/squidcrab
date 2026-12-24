// Models for the flooded forest, the shoreline, and the few things people have left behind.
import * as THREE from 'three';
import { rng, noise3, fbm } from './path.js';
import { make, merge, paint, tube, warp, bark, V } from './flora.js';

const col = c => new THREE.Color(c);
/** Indexed geometry from flat arrays. */
function build(p, ix, c, uv) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix);
  if (c) g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); if (uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g;
}
/** Many leaves in one geometry. Each is a folded blade: stalk, two edges, tip. */
class Leaves {
  constructor() { this.p = []; this.ix = []; this.c = []; }
  add(at, dir, up, len, w, color, fold = .18) {
    const side = V().crossVectors(dir, up).normalize(), n = V().crossVectors(side, dir), o = this.p.length / 3, droop = -.22;
    const pt = (t, s, k) => { const q = at.clone().addScaledVector(dir, t * len).addScaledVector(side, s * w).addScaledVector(n, k * w + droop * t * t * len); this.p.push(q.x, q.y, q.z); };
    pt(0, 0, 0); pt(.4, -1, fold); pt(.4, 0, 0); pt(.4, 1, fold); pt(.75, -.6, fold * .7); pt(.75, 0, 0); pt(.75, .6, fold * .7); pt(1, 0, 0);
    this.ix.push(...[0, 2, 1, 0, 3, 2, 1, 2, 4, 2, 5, 4, 2, 3, 5, 3, 6, 5, 4, 5, 7, 5, 6, 7].map(i => i + o));
    const dark = color.clone().multiplyScalar(.72); for (const q of [dark, color, dark, color, color, dark, color, color]) this.c.push(q.r, q.g, q.b);
  }
  geo() { return build(this.p, this.ix, this.c); }
}
const GREENS = [0x3f7d1e, 0x5d9a26, 0x86b83a, 0x2f6420, 0xa8c84a];

Object.assign(make, {
  // ---- flooded forest -------------------------------------------------------
  /** A rainforest giant: a straight trunk standing on plank buttresses. Built 24 tall. */
  buttress(seed = 1, lite = false) {
    const r = rng(seed * 91), L = [], R = 1 + r() * .35, n = lite ? 5 : 6 + Math.floor(r() * 2), lean = (r() - .5) * 1.4;
    const t = tube([V(0, -3, 0), V(0, 3, 0), V(lean * .3, 12, 0), V(lean, 25, lean * .4)], R * 1.15, R * .72, lite ? 5 : 14, lite ? 7 : 18);
    L.push(warp(t, v => { const a = Math.atan2(v.z, v.x), k = 1 + Math.abs(noise3(Math.cos(a) * 2.4 + seed, v.y * .12, Math.sin(a) * 2.4)) * .22; v.x *= k; v.z *= k; }));
    for (let i = 0; i < n; i++) {
      const a = i / n * 6.283 + (r() - .5) * .5, out = 2.6 + r() * 2.4, top = 4.5 + r() * 4, sw = (r() - .5) * 1.6, I = lite ? 5 : 11, J = lite ? 2 : 6, p = [], ix = [];
      for (const s of [-1, 1]) { const o = p.length / 3; for (let k = 0; k <= I; k++) { const f = k / I, d = R * .6 + f * out, h = Math.pow(1 - f, 1.9) * top + .25, wob = Math.sin(f * 4 + seed + i) * .28 * f + sw * f * f; for (let j = 0; j <= J; j++) { const y = -8 + (h + 8) * j / J, th = (.24 - f * .1) * (1 - j / J * .5) * s, b = a + wob / Math.max(1, d); p.push(Math.cos(b) * d - Math.sin(b) * th, y, Math.sin(b) * d + Math.cos(b) * th); } } for (let k = 0; k < I; k++) for (let j = 0; j < J; j++) { const q = o + k * (J + 1) + j, u = q + J + 1; s > 0 ? ix.push(q, q + 1, u, u, q + 1, u + 1) : ix.push(q, u, q + 1, u, u + 1, q + 1); } }
      L.push(build(p, ix));
    }
    if (!lite) for (let i = 0; i < 5; i++) { const a = r() * 6.28, p = []; for (let y = 24; y >= 0; y -= 3) { const b = a + (24 - y) * (.05 + i * .02), q = R * 1.12 + .1; p.push(V(Math.cos(b) * q, y, Math.sin(b) * q)); } L.push(tube(p, .07 + r() * .06, .05, 22, 5)); } // strangling vines
    return bark(merge(L), .45, 24);
  },
  /** A whole small tree under water, still in leaf: the forest floods faster than it can shed. Built 9 tall. */
  sapling(seed = 1, lite = false) {
    const r = rng(seed * 41), W = [], F = new Leaves(), lean = (r() - .5) * 2, axis = y => V(lean * (Math.max(0, y) / 9) ** 1.6 + Math.sin(y * .7 + seed) * .14, y, Math.cos(y * .6 + seed) * .16), pts = []; for (let y = -1; y <= 9; y += 1.25) pts.push(axis(y));
    W.push(tube(pts, .16, .05, lite ? 6 : 14, lite ? 4 : 7)); const nb = lite ? 9 : 15;
    for (let i = 0; i < nb; i++) {
      const y = 2.2 + i / nb * 6.6, a = i * 2.39996 + r(), l = (1.1 + r() * 1.5) * (1.25 - y / 13), s = axis(y), d = V(Math.cos(a), .42 + r() * .3, Math.sin(a)).normalize(), e = s.clone().addScaledVector(d, l), m = s.clone().lerp(e, .5).add(V(0, .1, 0)); W.push(tube([s, m, e], .045, .015, lite ? 2 : 4, lite ? 3 : 4));
      const N = lite ? 5 : 11; for (let k = 0; k < N; k++) { const f = .25 + k / N * .8, q = s.clone().lerp(e, Math.min(1, f)), b = a + (k % 2 ? 1 : -1) * (.6 + r() * .7), dir = V(Math.cos(b), .25 - r() * .5, Math.sin(b)).normalize(); F.add(q, dir, V(0, 1, 0), (.42 + r() * .34) * (lite ? 1.5 : 1), (.11 + r() * .06) * (lite ? 1.6 : 1), col(GREENS[Math.floor(r() * 5)]).lerp(col(0xc8c050), r() * .25)); }
    }
    const w = paint(merge(W), 0x4a2f18, 0x7a5a30); const g = merge([w, F.geo()]); g.attributes.uv.array.fill(.5); return g;
  },
  /** Amazon sword: a fountain of broad blades. */
  sword(seed = 1) { const r = rng(seed * 13), F = new Leaves(); for (let i = 0; i < 15; i++) { const a = i * 2.39996, up = .7 + r() * 1.2, d = V(Math.cos(a), up, Math.sin(a)).normalize(); F.add(V(Math.cos(a) * .06, 0, Math.sin(a) * .06), d, V(-Math.cos(a) * .6, 1, -Math.sin(a) * .6).normalize(), .8 + r() * .7, .11 + r() * .05, col(GREENS[i % 4]).lerp(col(0xb8d860), r() * .35)); } return F.geo(); },
  /** Victoria lily pad, radius 1: smooth on top, crimson and ribbed below, with a turned-up rim. */
  lily(rimmed = true) {
    const N = 56, rings = [.03, .3, .55, .78, .94, 1, 1.03], p = [], c = [], ix = [], top = col(0x5f9a2c), edge = col(0xa8cc52), red = col(0x9a2a4a), rib = col(0xd8c878);
    for (const under of [0, 1]) for (const [j, q] of rings.entries()) for (let i = 0; i <= N; i++) { const a = i / N * 6.283 + .06, k = q * (1 + Math.sin(a * 3) * .012), cut = Math.min(1, Math.abs(a - 3.2) / .1) < 1 && q > .3 ? .93 : 1, y = (j === 5 ? .06 : j === 6 ? (rimmed ? .14 : .05) : 0) - under * .035, ribs = Math.pow(Math.abs(Math.cos(a * 7)), 26); p.push(Math.cos(a) * k * cut, y - under * ribs * .05 * (1 - q * .7), Math.sin(a) * k * cut); const v = under ? red.clone().lerp(rib, ribs * .85 + (j % 2 ? .16 : 0)) : j > 4 ? col(0xb0485a) : top.clone().lerp(edge, q * .55 + ribs * .3); c.push(v.r, v.g, v.b); }
    const M = N + 1; for (const u of [0, 1]) for (let j = 0; j < rings.length - 1; j++) for (let i = 0; i < N; i++) { const q = (u * rings.length + j) * M + i, s = q + M; u ? ix.push(q, s, q + 1, q + 1, s, s + 1) : ix.push(q, q + 1, s, q + 1, s + 1, s); } return build(p, ix, c);
  },
  /** Vine with leaves, hanging from 0. */
  liana(seed = 1) { const r = rng(seed * 17), W = [], F = new Leaves(); for (let i = 0; i < 3; i++) { const x = (r() - .5) * 1.6, z = (r() - .5) * 1.6, l = 4 + r() * 6, f = t => V(x + Math.sin(t * 5 + i) * .25, .5 - t * l, z + Math.cos(t * 4 + i) * .25); W.push(tube([0, .25, .5, .75, 1].map(f), .05, .02, 12, 5)); for (let k = 0; k < 18; k++) { const a = r() * 6.28; F.add(f(k / 18), V(Math.cos(a), -.5, Math.sin(a)).normalize(), V(0, 1, 0), .3 + r() * .25, .1 + r() * .04, col(GREENS[Math.floor(r() * 5)])); } } return merge([paint(merge(W), 0x5a4020, 0x8a6a38), F.geo()]); },
  /** Boto, the pink river dolphin: long beak, bulging brow, a ridge where others have a fin. */
  dolphin() {
    const b = new THREE.SphereGeometry(1, 30, 22); warp(b, v => { const t = v.z, back = Math.max(0, -t); v.x *= .3 * (1 - back * .86); v.y *= .34 * (1 - back * .8); v.z *= 1.5; if (t > .55) { const k = 1 - (t - .55) * 1.5; v.x *= Math.max(.2, k); v.y *= Math.max(.2, k); v.y += (t > .8 ? -.04 : .05); } v.y += back * back * .12; });
    const L = [paint(b, (x, y) => col(0xf2a8b0).lerp(col(0xb87a8c), Math.max(0, y * 2.2)).lerp(col(0xffd8d8), Math.max(0, -y * 2)))]; const beak = new THREE.CapsuleGeometry(.055, .5, 4, 10); beak.rotateX(Math.PI / 2); beak.translate(0, -.06, 1.72); L.push(paint(beak, 0xeab0b4)); const brow = new THREE.SphereGeometry(.2, 16, 12); brow.translate(0, .13, 1.18); L.push(paint(brow, 0xd99aa6));
    const fin = (pts, c) => paint(build(pts.flat(), [0, 1, 2, 0, 2, 3, 2, 1, 0, 3, 2, 0]), c); for (const s of [-1, 1]) { L.push(fin([[s * .2, -.12, .7], [s * .85, -.42, .35], [s * .8, -.44, .1], [s * .22, -.14, .3]], 0xd08a98)); L.push(fin([[0, .1, -1.35], [s * .62, .14, -1.9], [s * .4, .13, -1.85], [0, .11, -1.6]], 0xc88292)); const e = new THREE.SphereGeometry(.03, 8, 6); e.translate(s * .2, .04, 1.2); L.push(paint(e, 0x1a1014)); } L.push(fin([[0, .3, .2], [0, .46, -.4], [0, .34, -.75], [0, .24, -.4]], 0xc88292)); return merge(L);
  },
  piranha() {
    const b = new THREE.SphereGeometry(1, 24, 18); warp(b, v => { const back = Math.max(0, -v.z); v.x *= .3 * (1 - back * .75); v.y *= .72 * (1 - back * .72); v.z *= .85; if (v.z > .45) v.y *= 1 - (v.z - .45) * .9; }); const L = [paint(b, (x, y, z) => col(0x5c7480).lerp(col(0xff4a20), Math.max(0, Math.min(1, (-y + .06) * 3.4))).lerp(col(0xe8f4f0), noise3(x * 14, y * 14, z * 14) > .45 ? .5 : 0))];
    const f = (pts, c) => paint(build(pts.flat(), [0, 1, 2, 2, 1, 0]), c); L.push(f([[0, .1, -.7], [0, .62, -1.25], [0, .02, -.98]], 0x2c3a42), f([[0, .02, -.98], [0, -.55, -1.25], [0, -.1, -.7]], 0x2c3a42), f([[0, .62, .1], [0, .95, -.4], [0, .4, -.5]], 0x3c4c54), f([[0, -.5, -.1], [0, -.82, -.5], [0, -.3, -.6]], 0xff4a20));
    const jaw = new THREE.SphereGeometry(.34, 14, 10); jaw.scale(.8, .6, 1); jaw.translate(0, -.24, .56); L.push(paint(jaw, 0xe03a18)); for (let i = 0; i < 9; i++) { const c = new THREE.ConeGeometry(.035, .14, 4), a = (i / 8 - .5) * 2.2; c.translate(Math.sin(a) * .22, -.05, .56 + Math.cos(a) * .3); L.push(paint(c, 0xffffff)); } for (const s of [-1, 1]) { const e = new THREE.SphereGeometry(.11, 12, 8); e.translate(s * .2, .16, .5); L.push(paint(e, 0xffc030)); const p = new THREE.SphereGeometry(.055, 8, 6); p.translate(s * .285, .17, .54); L.push(paint(p, 0x100808)); } return merge(L);
  },
  // ---- shoreline ------------------------------------------------------------
  palm(seed = 1) {
    const r = rng(seed * 23), H = 8 + r() * 4, bx = 1 + r() * 2.6, f = t => V(bx * t * t, H * t, Math.sin(t * 2) * .3), W = tube([-.1, 0, .25, .5, .75, 1].map(f), .3, .17, 26, 9); warp(W, v => { const k = 1 + (Math.abs((v.y * 2.4) % 1) < .22 ? .12 : 0), t = Math.max(0, v.y / H), c = f(t); v.x = c.x + (v.x - c.x) * k; v.z = c.z + (v.z - c.z) * k; }); const L = [paint(W, 0x6a5236, 0xa08a64)], top = f(1), p = [], ix = [], c = [];
    for (let i = 0; i < 15; i++) { const a = i * 2.39996, rise = .2 + (i % 5) * .22, len = 3.4 + r() * 1.2, dx = Math.cos(a), dz = Math.sin(a), at = t => V(top.x + dx * len * t, top.y + rise * len * t * .9 - len * .85 * t * t, top.z + dz * len * t); L.push(paint(tube([at(0), at(.35), at(.7), at(1)], .05, .012, 7, 4), 0x9aa040)); const g0 = col(GREENS[i % 4]).lerp(col(0xc0b840), r() * .35); for (let k = 1; k < 24; k++) { const t = k / 24, q = at(t), l = .95 * Math.sin(Math.PI * Math.min(1, t * .85 + .12)), hang = -.42 * l; for (const s of [-1, 1]) { const o = p.length / 3; p.push(q.x, q.y, q.z, q.x + dx * .13, q.y - .02, q.z + dz * .13, q.x - dz * s * l + dx * .45 * l, q.y + hang, q.z + dx * s * l + dz * .45 * l); ix.push(o, o + 1, o + 2); const e = g0.clone().multiplyScalar(.75 + r() * .4); for (let m = 0; m < 3; m++) c.push(e.r, e.g, e.b); } } }
    L.push(build(p, ix, c)); for (let i = 0; i < 4; i++) { const n = new THREE.SphereGeometry(.17, 10, 8), a = i * 1.7; n.translate(top.x + Math.cos(a) * .27, top.y - .22, top.z + Math.sin(a) * .27); L.push(paint(n, i % 2 ? 0x6a4a24 : 0x7f8a34)); } return merge(L);
  },
  /** Weed the last tide left behind. */
  wrack(seed = 1) { const r = rng(seed * 5), L = []; for (let i = 0; i < 9; i++) { const a = r() * 6.28, x = (r() - .5) * 1.6, z = (r() - .5) * .5, l = .5 + r() * .8; const t = tube([V(x, .03, z), V(x + Math.cos(a) * l * .5, .07 + r() * .06, z + Math.sin(a) * l * .5), V(x + Math.cos(a + .6) * l, .02, z + Math.sin(a + .6) * l)], .05, .015, 6, 4); t.scale(1, .55, 1); L.push(paint(t, [0x3a2c10, 0x5a4a18, 0x4a5a1c][i % 3])); } return merge(L); },
  mussels(seed = 1) { const r = rng(seed * 3), L = []; for (let i = 0; i < 22; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * .8, g = new THREE.SphereGeometry(.13, 8, 6); g.scale(.55, 1.2, .8); g.rotateZ((r() - .5) * 1); g.rotateY(r() * 6); g.translate(Math.cos(a) * d, .08, Math.sin(a) * d); L.push(paint(g, 0x14182c, 0x4a5a80)); } return merge(L); },
  driftwood(seed = 1) { const r = rng(seed * 29), L = [tube([V(-1.8, .12, 0), V(-.6, .22, .2), V(.6, .16, -.1), V(1.9, .3, .25)], .2, .09, 14, 8)]; for (let i = 0; i < 4; i++) { const x = -1 + i * .7, s = i % 2 ? 1 : -1; L.push(tube([V(x, .2, 0), V(x + .3, .42 + r() * .3, s * .4), V(x + .5, .5 + r() * .6, s * (.6 + r() * .5))], .08, .02, 6, 5)); } return warp(paint(merge(L), 0x8f8577, 0xd6ccb8), v => { const k = noise3(v.x * 3, v.y * 3, v.z * 3) * .05; v.y += k; v.z += k; }); },
  /** A tall rock standing in the sea, 1 high before scaling. */
  stack(seed = 1) { const g = new THREE.CylinderGeometry(.2, .36, 1.1, 26, 22); warp(g, v => { v.y += .45; const a = Math.atan2(v.z, v.x), n = fbm(Math.cos(a) * 1.3 + seed * 3, v.y * 3.2, Math.sin(a) * 1.3, 4), band = Math.sin(v.y * 26 + n * 3) * .035, k = 1 + n * 1.1 + band; v.x *= k; v.z *= k * .85; if (v.y > .95) v.y += n * .12; }); return paint(g, (x, y) => col(0x6a6058).lerp(col(0xb8a68c), Math.max(0, y)).lerp(col(0x7a8a4a), y > .93 ? .75 : 0)); },
  /** Lashed driftwood: somebody built this once. Radius 1. */
  raft() { const L = []; for (let i = -3; i <= 3; i++) { const l = Math.sqrt(Math.max(.2, 1.12 - (i / 3.6) ** 2)) * 1.05, g = new THREE.CylinderGeometry(.15, .145, l * 2, 9); g.rotateX(Math.PI / 2); g.translate(i * .29, -.15, (i % 2) * .05); L.push(paint(g, i % 2 ? 0xa8987c : 0x8c7a5e)); } for (const z of [-.55, .5]) { const g = new THREE.CylinderGeometry(.035, .035, 2, 6); g.rotateZ(Math.PI / 2); g.translate(0, .01, z); L.push(paint(g, 0x3f8a8a)); } return merge(L); },
  gull() {
    const b = new THREE.SphereGeometry(1, 18, 12); warp(b, v => { v.x *= .22 * (1 - Math.max(0, -v.z) * .6); v.y *= .22 * (1 - Math.max(0, -v.z) * .7); v.z *= .7; }); const L = [paint(b, (x, y) => y > .06 ? 0xb9c2cc : 0xffffff)], h = new THREE.SphereGeometry(.17, 12, 10); h.translate(0, .1, .66); L.push(paint(h, 0xffffff)); const k = new THREE.ConeGeometry(.055, .3, 6); k.rotateX(Math.PI / 2); k.translate(0, .06, .93); L.push(paint(k, 0xffa320));
    for (const s of [-1, 1]) { const e = new THREE.SphereGeometry(.03, 6, 5); e.translate(s * .13, .15, .74); L.push(paint(e, 0x100c0c)); const p = [], c = [], ix = [], N = 9; for (let i = 0; i <= N; i++) { const t = i / N, w = .3 * (1 - t * .75), x = s * (.12 + t * 1.6), y = .08 + Math.sin(t * 2.2) * .24, z = .12 - t * t * .5; p.push(x, y, z + w, x, y, z - w); const q = col(t > .82 ? 0x1a1c22 : 0xa9b4c0); c.push(q.r, q.g, q.b, q.r, q.g, q.b); if (i < N) { const o = i * 2; ix.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); } } L.push(build(p, ix, c)); }
    const t = build([0, .02, -.5, .2, .03, -.95, -.2, .03, -.95], [0, 1, 2, 2, 1, 0]); L.push(paint(t, 0xffffff)); return merge(L);
  },
  // ---- what people leave ------------------------------------------------------
  /** One thin plastic bag, half full of water. */
  bag() { const g = new THREE.SphereGeometry(1, 36, 24, 0, 6.29, .35, 2.5); return warp(g, v => { const a = Math.atan2(v.z, v.x), t = (v.y + 1) / 2, cr = noise3(Math.cos(a) * 3, v.y * 4, Math.sin(a) * 3) * .22 + Math.sin(a * 9 + v.y * 6) * .05; const k = (.5 + .42 * Math.sin(t * 2.7)) * (1 + cr); v.x *= k; v.z *= k * .6; v.y *= .95; if (t > .8) { v.y += Math.max(0, Math.cos(a * 2)) * .55 * (t - .8) * 5; } }); },
  can(crush = 1) { const g = new THREE.CylinderGeometry(.33, .33, 1.2, 28, 14); warp(g, v => { const e = Math.abs(v.y) / .6; if (e > .9) { v.x *= .86; v.z *= .86; } const a = Math.atan2(v.z, v.x), d = Math.max(0, 1 - e * 1.5) * crush; v.x -= Math.max(0, Math.cos(a)) * .22 * d + Math.sin(a * 5 + v.y * 9) * .02 * d; }); paint(g, (x, y) => { const e = Math.abs(y); return e > .52 ? 0xc8ccd0 : col(0xc23a30).lerp(col(0xe8e0d0), Math.abs(y - x * .5) < .09 ? 1 : 0).lerp(col(0x7a4a28), Math.max(0, noise3(x * 5, y * 5, 3)) * .9); }); const h = new THREE.CircleGeometry(.09, 12); h.rotateX(-Math.PI / 2); h.translate(.12, .605, 0); const L = merge([g, paint(h, 0x101010)]); L.rotateZ(Math.PI / 2 - .06); L.translate(0, .22, 0); return L; },
  cap() { const L = [paint(new THREE.CylinderGeometry(.13, .15, .06, 21), 0xffffff)]; const t = new THREE.CylinderGeometry(.155, .165, .03, 21, 1); warp(t, v => { const a = Math.atan2(v.z, v.x), k = 1 + Math.sin(a * 21) * .05; v.x *= k; v.z *= k; v.y -= .03; }); L.push(paint(t, 0xc8c8c8)); return merge(L); },
  /** The neck half of a bottle, snapped off, lying in the sand. */
  shard() { const pr = [[.13, 1.5], [.15, 1.44], [.12, 1.38], [.12, .95], [.2, .75], [.34, .52], [.36, .3], [.36, 0]].map(p => new THREE.Vector2(...p)), g = new THREE.LatheGeometry(pr, 30); warp(g, v => { if (v.y < .32) { const a = Math.atan2(v.z, v.x); v.y += (Math.sin(a * 3) * .16 + Math.abs(Math.sin(a * 5 + 1)) * .24) * (1 - v.y / .32); } }); g.rotateZ(Math.PI / 2 - .12); g.translate(.6, .3, 0); const L = [g]; for (const [x, z, s, a] of [[.95, .5, .22, 0], [1.15, -.35, .16, 2]]) { const q = build([0, 0, 0, s, .02, s * .4, s * .3, .12, s], [0, 1, 2, 2, 1, 0]); q.rotateY(a); q.translate(x, .03, z); L.push(q); } return paint(merge(L), 0xffffff); },
  /** A flip-flop with its strap torn out on one side. */
  slipper() { const s = new THREE.Shape(); s.moveTo(-.42, -1.05); s.bezierCurveTo(-.45, -1.45, .4, -1.45, .4, -1.02); s.bezierCurveTo(.42, -.5, .3, -.2, .46, .35); s.bezierCurveTo(.62, 1, .3, 1.32, -.05, 1.3); s.bezierCurveTo(-.5, 1.25, -.6, .75, -.48, .2); s.bezierCurveTo(-.4, -.3, -.4, -.6, -.42, -1.05); const g = new THREE.ExtrudeGeometry(s, { depth: .13, bevelSize: .03, bevelThickness: .03, bevelSegments: 2, curveSegments: 14 }); g.rotateX(-Math.PI / 2); warp(g, v => { v.y += Math.max(0, -v.z - .5) ** 2 * .3 + .03; }); paint(g, (x, y) => y > .13 ? 0x3fa0b4 : 0xe8e4d8); const y = z => .2 + Math.max(0, -z - .5) ** 2 * .3, L = [g, paint(tube([V(0, y(-.75), -.78), V(-.16, .52, -.45), V(-.4, .36, .12), V(-.46, .16, .3)], .05, .06, 14, 6), 0xf0e6c0), paint(tube([V(0, y(-.75), -.78), V(.2, .55, -.5), V(.62, .5, -.2), V(.95, .28, .1), V(1.05, .07, .3)], .05, .045, 14, 6), 0xf0e6c0)]; return merge(L); },
});
