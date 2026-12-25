// Builds a level from its data and runs everything in it that isn't alive.
import * as THREE from 'three';
import { Slide } from './slide.js';
import { Crack, Sign } from './nooks.js';
import { Path, rng, clamp, lerp, damp, smooth, noise3, roofY } from './path.js';
import { aqua, std, U } from './gfx.js';
import { make, merge, paint, tube, rock, V, warp, knot, bridge, bark } from './flora.js';
import { POWERS } from './data.js';
import './wilds.js';
import { Sea } from './sea.js';
import { dressRig, pile, pipe, tunnel, Chamber, jet, metal } from './rig.js';
import { flow, lift } from './drift.js';
import { caves, mekong, spike, cavein } from './caves.js';
import { lake, halocline } from './lake.js';
import { floors } from './floors.js';
import { river, shore, litter, stream, FALLEN } from './places.js';
make.fallen = FALLEN;

const cache = {}, geo = (k, ...a) => cache[k + a] ||= make[k](...a);
const REEF = [0xff6f61, 0xff9a3c, 0xffd35c, 0xf25fa2, 0x9b6bff, 0x43d6c5, 0x6fd64f, 0x4aa8ff, 0xff4f7b, 0xf7f0dc];
const A = { x: 0, z: 0, y0: 0, y1: 0 }, M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = V(), S = V(), COL = new THREE.Color();
const mat4 = (x, y, z, rx, ry, rz, sx, sy = sx, sz = sx) => M4.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz, 'YXZ')), S.set(sx, sy, sz));
const tick = () => new Promise(r => setTimeout(r));

export class World {
  constructor(def, gfx) {
    this.def = def; this.gfx = gfx; this.path = new Path(def); this.g = new THREE.Group(); this.solid = []; this.movers = []; this.anim = [];
    this.pearls = []; this.powers = []; this.moons = []; this.checks = []; this.gates = []; this.hints = []; this.bounces = []; this.vents = []; this.enemies = []; this.chunks = []; this.tick = 0; this.r = rng(def.seed); this.t = 0;
    this.trench = def.id === 'trench'; this.shore = !!def.shore; this.streams = []; this.jets = []; this.shells = []; this.chambers = []; this.later = []; this.spikes = []; this.falls = []; this.slides = []; this.nooks = []; this.salt = def.salt ?? -1e9; this.rig = def.id === 'rig';
  }
  async build(progress) {
    progress(.05); await this.terrain(p => progress(.05 + p * .4)); this.cliffs(); if (this.shore) this.sea = new Sea(this, this.gfx); this.items(); progress(.6); await tick();
    this.dress(); floors(this, geo); caves(this, geo); halocline(this); for (const f of this.later) f(); this.index(); this.unbury(); progress(.85); await tick(); litter(this, geo); this.life(); this.brine(); this.gfx.palette(this.def.pal, this.def.surface); this.gfx.scene.add(this.g); this.gfx.thin(); progress(1);
  }
  dispose() { this.sea?.dispose(); this.gfx.scene.remove(this.g); this.g.traverse(o => { o.geometry?.dispose(); o.isInstancedMesh && o.dispose(); if (o.material) o.material.dispose(); }); }

  // ---- ground -------------------------------------------------------------
  async terrain(progress) {
    const p = this.path, m = Math.max(...this.def.width.map(w => w[1]), p.R) + (this.def.open ? 40 : 24), c = this.cell = .8; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (const q of p.pts) { x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); z0 = Math.min(z0, q.z); z1 = Math.max(z1, q.z); }
    this.x0 = x0 - m; this.z0 = z0 - m; const nx = this.nx = Math.ceil((x1 - x0 + 2 * m) / c) + 1, nz = this.nz = Math.ceil((z1 - z0 + 2 * m) / c) + 1;
    const H = this.H = new Float32Array(nx * nz), keep = this.keep = new Uint8Array(nx * nz), roof = this.def.items.some(i => i[0] === 'cave') ? this.lid = new Float32Array(nx * nz).fill(1e3) : null;
    const TB = 12, tiles = new Map(), wide = m + 6, near = (i, j) => { const key = (j / TB | 0) * 4096 + (i / TB | 0); let t = tiles.get(key); if (t === undefined) { const x = this.x0 + ((i / TB | 0) + .5) * TB * c, z = this.z0 + ((j / TB | 0) + .5) * TB * c; let D = 1e9; const all = []; for (let q = 0; q < p.pts.length; q += 6) { const d = Math.hypot(p.pts[q].x - x, p.pts[q].z - z); all.push([d, q]); if (d < D) D = d; } t = D > wide + TB * c ? null : all.filter(a => a[0] < D + TB * c * 1.5 + 3).map(a => a[1]); tiles.set(key, t); } return t; }; // only look at the stretch of path that could be nearest
    for (let j = 0; j < nz; j++) { for (let i = 0; i < nx; i++) { const x = this.x0 + i * c, z = this.z0 + j * c, k = j * nx + i, cand = near(i, j); if (!cand) { H[k] = 30; continue; } const n = p.nearest(x, z, cand); keep[k] = Math.abs(n.u) < p.width(n.s) + (this.def.open ? 39 : 23); H[k] = p.height(x, z, n); if (roof && keep[k]) roof[k] = roofY(p, x, z, n); } if (j % 40 === 0) { progress(j / nz); await tick(); } }
    const mat = std(0xffffff, { roughness: .95 }, { ground: { uSandA: this.def.pal.sandA, uSandB: this.def.pal.sandB, uRock: this.def.pal.rock, uMoss: this.def.pal.moss } });
    const B = 64; for (let bj = 0; bj < nz - 1; bj += B) for (let bi = 0; bi < nx - 1; bi += B) {
      const w = Math.min(B, nx - 1 - bi), h = Math.min(B, nz - 1 - bj), pos = new Float32Array((w + 1) * (h + 1) * 3), nor = new Float32Array(pos.length), ix = [];
      for (let j = 0; j <= h; j++) for (let i = 0; i <= w; i++) { const I = bi + i, J = bj + j, k = (j * (w + 1) + i) * 3, g = (a, b) => H[clamp(b, 0, nz - 1) * nx + clamp(a, 0, nx - 1)]; pos[k] = this.x0 + I * c; pos[k + 1] = g(I, J); pos[k + 2] = this.z0 + J * c; P.set(g(I - 1, J) - g(I + 1, J), 2 * c, g(I, J - 1) - g(I, J + 1)).normalize().toArray(nor, k); }
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const K = (bj + j) * nx + bi + i; if (!(keep[K] || keep[K + 1] || keep[K + nx] || keep[K + nx + 1])) continue; const a = j * (w + 1) + i, b = a + w + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); }
      if (!ix.length) continue; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setIndex(ix); const me = new THREE.Mesh(g, mat); me.receiveShadow = true; me.castShadow = true; this.g.add(me);
    }
  }
  /** Real faces for every cliff. The height grid can't follow a drop this steep without a sawtooth edge, so each one gets its own mesh, a little proud of the grid. */
  cliffs() {
    const p = this.path, D = this.def, r = rng(D.seed + 77), m = std(0xffffff, { roughness: .95, side: 2 }, { clear: 1, ground: { uSandA: D.pal.sandA, uSandB: D.pal.sandB, uRock: D.pal.rock, uMoss: D.pal.moss } }), roots = [];
    const faces = [...D.climbs.map(([a, b]) => [b, a]), ...D.downs, ...D.gaps.flatMap(([a, b]) => [[a - .3, a + .9, 9], [b + .3, b - .9, 9]])];
    for (const [top, bot, sink] of faces) {
      const dir = Math.sign(bot - top), L = Math.abs(bot - top), W = p.width(top) + 6, nu = Math.ceil(W * 2 / .55), pos = [], ix = [], q = h => .5 - Math.sin(Math.asin(clamp(2 * h - 1, -1, 1)) / 3), N = 13, rows = N + 5; // q: where the slope passes height h
      const ends = u => { const t = p.P(top - dir * 1.1, u), b = p.P(bot + dir * .9, u), yh = this.ground(t.x, t.z); return [yh, sink ? p.low((top + bot) / 2 + dir * .5) - sink : Math.min(this.ground(b.x, b.z), yh)]; };
      const face = (u, h, yh, yl, out = 0) => { const y = lerp(yl, yh, h), s = top + dir * (q(h) * L + lerp(.1, .42, Math.min(1, (1 - h) * 5)) + out), w = p.P(s, u), k = noise3(w.x * .45, y * .4, w.z * .45) * .5 * Math.min(1, (1 - h) * 6) * Math.min(1, h * 8 + .3), a = p.P(s + dir * k, u); return V(a.x, y, a.z); };
      for (let i = 0; i <= nu; i++) { const u = lerp(-W, W, i / nu), [yh, yl] = ends(u), flat = (d, y) => { const w = p.P(top - dir * d, u); pos.push(w.x, y, w.z); }; flat(1.25, yh - .12); flat(1.05, yh + .02); flat(.45, yh + .03); for (let j = 0; j <= N; j++) { const f = face(u, 1 - j / N, yh, yl); pos.push(f.x, f.y + (j ? 0 : .02), f.z); } const w = p.P(bot + dir * 1.15, u); pos.push(w.x, yl - .15, w.z); }
      for (let i = 0; i < nu; i++) for (let j = 0; j < rows - 1; j++) { const a = i * rows + j, b = a + rows; dir < 0 ? ix.push(a, a + 1, b, b, a + 1, b + 1) : ix.push(a, b, a + 1, b, b + 1, a + 1); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); const me = new THREE.Mesh(g, m); me.castShadow = me.receiveShadow = true; this.g.add(me);
      if (D.id === 'mangrove') for (let u = -W + 2; u < W - 2; u += .7 + r() * 1.5) { // roots pour over the edge
        const [yh, yl] = ends(u), w = .06 + r() * r() * .2, b = p.P(top - dir * (1.6 + r() * 2), u + (r() - .5) * 2.4), c = p.P(top - dir * .5, u); let v = u; const pts = [V(b.x, this.ground(b.x, b.z) - w, b.z), V(c.x, yh + w * .5, c.z), face(v, .985, yh, yl, .1 + w * .6)]; for (const h of [.78, .5, .24, 0]) { v += (r() - .5) * 1.1; pts.push(face(v, h, yh, yl, .1 + w * .5)); } roots.push(tube(pts, w, w * .6, 20, 6));
      }
    }
    if (roots.length) this.mesh(bark(merge(roots), .7), std(0xffffff, { vertexColors: true, roughness: .8 }, { bump: 2.2, rim: .12, clear: 1 }), 0, 0, 0);
  }
  ground(x, z) {
    const fx = (x - this.x0) / this.cell, fz = (z - this.z0) / this.cell, i = Math.floor(fx), j = Math.floor(fz); if (i < 0 || j < 0 || i >= this.nx - 1 || j >= this.nz - 1) return 60;
    const u = fx - i, v = fz - j, k = j * this.nx + i, H = this.H, a = H[k], b = H[k + this.nx], c = H[k + this.nx + 1], d = H[k + 1]; return u + v <= 1 ? a + u * (d - a) + v * (b - a) : c + (1 - u) * (b - c) + (1 - v) * (d - c);
  }
  /** The rock overhead, if there is any. */
  roof(x, z) { return this.lid ? this.lid[clamp(Math.round((z - this.z0) / this.cell), 0, this.nz - 1) * this.nx + clamp(Math.round((x - this.x0) / this.cell), 0, this.nx - 1)] : 1e3; }
  normal(x, z, out = V()) { const e = .35; return out.set(this.ground(x - e, z) - this.ground(x + e, z), 2 * e, this.ground(x, z - e) - this.ground(x, z + e)).normalize(); }
  /** Where a fall ends. A gap on dry land is a tidal channel, and there the rip takes you at the waterline. */
  brineY(s) { const y = this.path.low(s); return this.shore && y > this.def.surface + .8 ? this.def.surface - 1 : y - 7.5; }
  /** Brine pools: heavier, saltier water that settles in hollows and doesn't mix. Real, and lethal. */
  brine() {
    const riv = this.def.id === 'river', m = aqua(new THREE.MeshStandardMaterial({ color: this.trench ? 0x0a3550 : riv ? 0x2a1406 : 0x18504a, roughness: .4, metalness: .1, transparent: true, opacity: .9, emissive: this.trench ? 0x0a4a70 : riv ? 0x301404 : 0x0c3a30, emissiveIntensity: .7 }), { rim: .8, bump: .5, flow: true });
    for (const [a, b] of this.def.gaps) { if (this.shore && this.path.low((a + b) / 2) > this.def.surface + .8) continue; const c = this.path.P((a + b) / 2), w = this.path.width((a + b) / 2) + 6, me = new THREE.Mesh(new THREE.PlaneGeometry(w * 2 + 10, b - a + 10, 1, 1).rotateX(-Math.PI / 2), m); me.position.set(c.x, this.brineY((a + b) / 2), c.z); me.rotation.y = -c.a; this.g.add(me); }
  }

  // ---- collision ----------------------------------------------------------
  /** Sort solids into 8 m squares so a 600 m level costs no more to walk through than a short one. */
  index() { this.dyn = this.solid.filter(c => c.mover); this.cells = new Map(); for (const c of this.solid) { if (c.mover) continue; const s = c.seg, R = (s ? c.r : c.r || Math.hypot(c.hx, c.hz)) + 1.6, x0 = (s ? Math.min(c.ax, c.bx) : c.x) - R, x1 = (s ? Math.max(c.ax, c.bx) : c.x) + R, z0 = (s ? Math.min(c.az, c.bz) : c.z) - R, z1 = (s ? Math.max(c.az, c.bz) : c.z) + R; for (let i = Math.floor(x0 / 8); i <= Math.floor(x1 / 8); i++) for (let j = Math.floor(z0 / 8); j <= Math.floor(z1 / 8); j++) { const k = i * 8192 + j; let a = this.cells.get(k); if (!a) this.cells.set(k, a = this.dyn.slice()); a.push(c); } } }
  near(x, z) { return this.cells.get(Math.floor(x / 8) * 8192 + Math.floor(z / 8)) || this.dyn; }
  /** Closest point of a solid to (x, z). For a root that is a point along its length, with the height it has there. */
  at(c, x, z) { if (!c.seg) { A.x = c.x; A.z = c.z; A.y1 = c.y1; A.y0 = c.y0; } else { const dx = c.bx - c.ax, dz = c.bz - c.az, t = clamp(((x - c.ax) * dx + (z - c.az) * dz) / (dx * dx + dz * dz), 0, 1); A.x = c.ax + dx * t; A.z = c.az + dz * t; A.y1 = lerp(c.ay, c.by, t); A.y0 = A.y1 - c.r * 1.7; } return A; }
  /** Push a body out of solids. Returns the solid it is standing on, if any. */
  resolve(b) {
    let on = null; b.side = null; const list = this.near(b.pos.x, b.pos.z);
    for (const c of list) {
      if (c.off) continue; const y = b.pos.y, q0 = this.at(c, b.pos.x, b.pos.z), y1 = q0.y1, y0 = q0.y0, held = b.on && (b.on === c || (c.grp && b.on.grp === c.grp)); if (y > y1 + (held ? .3 : .15) || y + b.h < y0) continue; let dx = b.pos.x - q0.x, dz = b.pos.z - q0.z, d, nx, nz;
      if (c.r) { const q = Math.hypot(dx, dz) || .001; d = q - c.r; nx = dx / q; nz = dz / q; }
      else { const ca = Math.cos(c.a), sa = Math.sin(c.a), lx = dx * ca + dz * sa, lz = -dx * sa + dz * ca, ex = Math.abs(lx) - c.hx, ez = Math.abs(lz) - c.hz; let ox, oz; if (ex > ez) { d = ex; ox = Math.sign(lx) || 1; oz = 0; } else { d = ez; ox = 0; oz = Math.sign(lz) || 1; } nx = ox * ca - oz * sa; nz = ox * sa + oz * ca; }
      if (d >= b.r) continue;
      if (y >= y1 - (c.seg ? .6 : c.still && b.on?.seg ? 1.1 : .4)) { /* roots run into nests a little below their rim */ if (b.vel.y <= .01 + Math.max(0, c.vy || 0) && d < b.r * .5 && (y <= y1 + .02 || held)) { if (!on || y1 > b.pos.y) b.pos.y = y1; on = c; } continue; }
      if (c.seg && b.on && b.on.still) continue; // where a root meets a nest, walk through the join
      if (b.vel.y > 0 && y + b.h < y0 + .5 && d < 0) { b.pos.y = y0 - b.h; b.vel.y = 0; continue; }
      if (c.seg && y + b.h * .5 < y0) continue;
      const k = b.r - d; b.pos.x += nx * k; b.pos.z += nz * k; const vn = b.vel.x * nx + b.vel.z * nz; if (vn < 0) { b.vel.x -= nx * vn; b.vel.z -= nz * vn; } b.side = { c, nx, nz, y1 };
    }
    return on;
  }
  /** Highest thing under a point: used for blob shadows, landing markers and where the crab puts its feet. */
  under(x, y, z) { let h = this.ground(x, z); if (h > y + .5) h = y; for (const c of this.near(x, z)) { if (c.off) continue; const q = this.at(c, x, z); if (q.y1 <= y + .3 && q.y1 > h && Math.hypot(x - q.x, z - q.z) < (c.r || Math.max(c.hx, c.hz))) h = q.y1; } return h; }
  /** How far the camera can pull back before rock gets in the way. */
  sight(from, dir, max) { for (let d = .6; d < max; d += .3) { const x = from.x + dir.x * d, y = from.y + dir.y * d, z = from.z + dir.z * d; if (y < this.ground(x, z) + .3 || (this.lid && y > this.roof(x, z) - .8)) return Math.max(1.6, d - .4); for (const c of this.near(x, z)) if (!c.off && c.block && y < c.y1 + .1 && y > c.y0 && Math.hypot(x - c.x, z - c.z) < c.r + .15) return Math.max(1.6, d - .4); } return max; }

  // ---- authored items -----------------------------------------------------
  mesh(g, m, x, y, z, ry = 0, s = 1) { const me = new THREE.Mesh(g, m); me.position.set(x, y, z); me.rotation.y = ry; me.scale.setScalar(s); me.castShadow = me.receiveShadow = true; this.g.add(me); return me; }
  items() {
    const p = this.path, D = this.def, r = this.r, id = D.id;
    const rootM = std(0xffffff, { vertexColors: true, roughness: .8 }, { bump: 2.2, rim: .12, clear: 1 }); const rockM = std(0xffffff, { vertexColors: true, roughness: .92 }, { bump: 1 }), leafM = std(0xffffff, { vertexColors: true, side: THREE.DoubleSide, roughness: .6 }, { leaf: .5 }), vc = std(0xffffff, { vertexColors: true, roughness: .65 }, { rim: .15 });
    const col = (x, y1, z, rr, y0, extra) => { const c = { x, z, r: rr, y0, y1, px: x, py: y1, pz: z, ...extra }; this.solid.push(c); return c; };
    const trail = (x, y, z) => this.pearls.push({ x, y, z, x0: x, y0: y, z0: z, on: true });
    for (const it of D.items) {
      const [k, s, u] = it; if (k === 'hint') { this.hints.push({ s, key: u }); continue; } if (k === 'check') { this.addCheck(s); continue; } if (k === 'crack') { this.nooks.push(new Crack(this, s, u)); continue; } if (k === 'sign') { this.nooks.push(new Sign(this, s, u, it[3])); continue; } if (k === 'slide') { this.slides.push(new Slide(this, it, this.slides.length)); continue; } if (k === 'gate') { this.gates.push(this.makeGate(s, { a: it[2], b: it[3] })); continue; } if (k === 'stream') { if (id === 'river') stream(this, geo, s, it[2], it[3]); else flow(this, s, it[2], it[3], false); continue; } if (k === 'drift') { flow(this, s, it[2], it[3], true); continue; } if (k === 'cave' || k === 'npc' || k === 'home' || k === 'want') continue; /* src/friends.js */ if (k === 'cavein') { cavein(this, geo, s, it[2]); continue; } if (k === 'spike') { this.later.push(() => spike(this, geo, s, u)); continue; } if (k === 'surf') { this.sea.addSet(s, it[2], it[3]); continue; } if (k === 'tunnel') { this.lamps ||= []; tunnel(this, geo, s, it[2]); continue; } if (k === 'chamber') { this.lamps ||= []; this.chambers.push(new Chamber(this, geo, s)); continue; } if (k === 'jet') { jet(this, geo, s, u, it[3], it[4], it[5], it[6]); continue; }
      const w = p.P(s, u), gap = p.gap(s), gy = this.ground(w.x, w.z), y = k === 'moon' || k === 'power' ? Math.max(it[3], gy + 1.1) : it[3];
      if (k === 'rock' && this.rig) { const R = it[4], deep = gap ? y - p.low(s) + 19 : y - gy + 2.5; this.mesh(pile(R, deep, r), metal(), w.x, y, w.z); col(w.x, y, w.z, R, y - deep, { block: deep > 8, still: true }); }
      else if (k === 'rock') {
        const R = it[4], deep = gap ? y - p.low(s) + 19 : y - gy + 2.5, top = COL.set(D.pal.sandA).lerp(new THREE.Color(D.pal.moss), .45).getHex(), base = new THREE.Color(D.pal.rock), g = new THREE.CylinderGeometry(R, R * (deep > 8 ? .8 : 1.2), deep, 28, Math.ceil(deep * 1.6)), sd = r() * 50;
        g.translate(0, -deep / 2, 0); warp(g, v => { const a = Math.atan2(v.z, v.x), q = Math.hypot(v.x, v.z), dep = -v.y; if (q < .01) return; const n = noise3(Math.cos(a) * 1.7 + sd, v.y * .55, Math.sin(a) * 1.7) * .5 + noise3(Math.cos(a) * 4 + sd, v.y * 1.6, Math.sin(a) * 4) * .2, kk = 1 + n * smooth(0, 1.6, dep) * .75 + .03; v.x *= kk; v.z *= kk; if (dep < .01) v.y -= .1 * Math.pow(q / R, 6); });
        paint(g, (x, yy) => base.clone().lerp(COL.set(top), smooth(-1.3, -.05, yy)).multiplyScalar(yy < -.9 ? .8 + noise3(x, yy, 1) * .4 : 1.15)); const me = this.mesh(g, rockM, w.x, y, w.z); if (this.trench) this.fringe(me, R, r, 0x39d7ff); else this.fringe(me, R, r); col(w.x, y, w.z, R, y - deep, { block: true, still: true });
      } else if (k === 'knot') { const deep = gap ? y - p.low(s) + 9 : y - gy + 1.4; this.mesh(knot(it[4], deep, r), rootM, w.x, y, w.z); col(w.x, y, w.z, it[4], y - .75, { still: true }); }
      else if (k === 'root') {
        const [, s0, u0, y0, s1, u1, y1, lift, R] = it, a = p.P(s0, u0), b = p.P(s1, u1), n = 14, pts = []; for (let i = 0; i <= n; i++) { const t = i / n; pts.push([lerp(a.x, b.x, t), lerp(y0, y1, t) + lift * 4 * t * (1 - t), lerp(a.z, b.z, t)]); }
        const fl = (x, z) => { const s = p.nearest(x, z).s; return Math.max(this.ground(x, z), p.gap(s) ? p.low(s) - 9 : -1e9); }; const c = V((a.x + b.x) / 2, 0, (a.z + b.z) / 2), g = this.rig ? pipe(pts.map(q => [q[0] - c.x, q[1], q[2] - c.z]), R, (x, z) => fl(x + c.x, z + c.z), r) : bridge(pts.map(q => [q[0] - c.x, q[1], q[2] - c.z]), R, (x, z) => { const s = p.nearest(x + c.x, z + c.z).s; return Math.max(this.ground(x + c.x, z + c.z), p.gap(s) ? p.low(s) - 9 : -1e9); }, r); this.mesh(g, this.rig ? metal() : rootM, c.x, 0, c.z); const grp = {}; for (let i = 0; i < n; i++) { const [ax, ay, az] = pts[i], [bx, by, bz] = pts[i + 1]; this.solid.push({ seg: true, grp, ax, ay, az, bx, by, bz, r: R, still: true }); }
      } else if (k === 'coral') { const c = REEF[Math.floor(r() * 9)]; this.mesh(geo('table', it[4]), std(COL.set(c).lerp(new THREE.Color(0xfff0d8), .25).getHex(), { vertexColors: true, roughness: .8 }, { bump: 2, rim: .15 }), w.x, y - .13, w.z, r() * 6); col(w.x, y, w.z, it[4], y - .55, { still: true }); }
      else if (k === 'leaf') {
        const R = it[4], g = new THREE.CircleGeometry(R * 1.08, 40, 0, 6.2); const gg = new THREE.RingGeometry(.02, R * 1.1, 44, 6).rotateX(-Math.PI / 2); warp(gg, v => { const a = Math.atan2(v.z, v.x), q = Math.hypot(v.x, v.z) / R; v.y = q * q * q * .28 + Math.sin(a * 9) * .07 * q * q - .06; }); g.dispose();
        const c0 = { kelp: 0x5d6e16, shore: 0x5d6e16, mangrove: 0x7a4a18, river: 0x6a2a30, mekong: 0x3a5a1a, lake: 0x2a7a5a, rig: 0x808080, reef: 0x1f8f86, trench: 0x18507a }[id], c1 = { kelp: 0xc7b438, shore: 0xc7b438, mangrove: 0xe0a03a, river: 0x9ad04a, mekong: 0xd0c850, lake: 0xc0f0a0, rig: 0xb0b0b0, reef: 0x9ff5d8, trench: 0x58e0ff }[id]; paint(gg, (x, yy, z) => { const q = Math.hypot(x, z) / R, v = Math.pow(Math.abs(Math.sin(Math.atan2(z, x) * 7)), 8); return new THREE.Color(c0).lerp(new THREE.Color(c1), q * .6 + v * .35); });
        const st = paint(tube([V(0, -.05, 0), V(.4, -4, .2), V(-.2, -9, 0), V(0, -19, 0)], .16, .1, 14, 7), c0); const pad = (id === 'river' || id === 'mekong') && make.lily().scale(R * 1.06, R * .8, R * 1.06).translate(0, -.03, 0); const me = this.rig ? this.mesh(geo('grate').clone().scale(R, 1, R), metal(), w.x, y, w.z, r() * 6) : this.mesh(merge([pad || gg, st]), this.trench ? std(0xffffff, { vertexColors: true, side: 2, emissive: 0x1c7fb0, emissiveIntensity: .5 }, { leaf: .4, rim: .5 }) : leafM, w.x, y, w.z, r() * 6);
        const c = col(w.x, y, w.z, R, y - .3, {}); this.movers.push({ c, me, base: y, sink: 0, wait: 0, hold: 0, step(m, dt) { const st = m.c.rider; m.c.rider = false; if (st) m.hold += dt; if (m.hold > .45 && (st || m.sink > .15)) { m.sink = Math.min(3.2, m.sink + dt * (st ? 1.25 : .3)); m.wait = st ? 1.2 : m.wait; } if (!st) { m.wait -= dt; if (m.wait <= 0) { m.sink = Math.max(0, m.sink - dt * 2.4); if (!m.sink) m.hold = 0; } } m.c.y1 = m.base - m.sink + Math.sin(U.uTime.value * 1.1 + m.base) * .05; m.me.position.y = m.c.y1; m.me.rotation.x = Math.sin(U.uTime.value * 1.3 + m.c.x) * .03; } });
      } else if (k === 'move') {
        const [, , , , R, ds, du, dy, T] = it, e = p.P(s + ds, u + du), y2 = it[3] + dy, raft = this.shore && y > D.surface - 1, ray = id === 'kelp' || id === 'trench', gp = new THREE.Group(), parts = []; const body = new THREE.Mesh(geo(raft ? 'raft' : this.rig ? 'rov' : ray ? 'manta' : 'turtle'), this.rig ? metal() : vc); body.scale.set(R, R, R); body.castShadow = body.receiveShadow = true; gp.add(body);
        if (!ray && !raft && !this.rig) for (const [sx, sz, sc] of [[1, .75, 1], [-1, .75, 1], [1, -.8, .6], [-1, -.8, .6]]) { const f = new THREE.Mesh(geo('flipper'), vc); f.scale.set(sx * R * sc, R * sc, R * sc); f.position.set(sx * R * .75, -R * .3, sz * R); f.castShadow = true; gp.add(f); parts.push([f, sx, sz]); }
        this.g.add(gp); const c = col(w.x, y, w.z, R * (ray ? .95 : 1), y - .6, { mover: true }), A = V(w.x, y, w.z), B = V(e.x, y2, e.z); let yaw = 0, last = V().copy(A);
        this.movers.push({ c, step: (m, dt) => { const q = .5 - .5 * Math.cos(this.t / T * Math.PI * 2 + s); P.lerpVectors(A, B, q); if (raft) P.y += this.sea.level(P.x, P.z, U.uTime.value) - D.surface; c.x = P.x; c.y1 = P.y; c.y0 = P.y - .6; c.z = P.z; const vx = P.x - last.x, vz = P.z - last.z; if (raft) { gp.rotation.x = Math.sin(this.t * 1.3 + s) * .05; gp.rotation.z = Math.sin(this.t * 1.1) * .06; } if (!raft && Math.hypot(vx, vz) > dt * .3) { const ty = Math.atan2(vx, vz); yaw += Math.atan2(Math.sin(ty - yaw), Math.cos(ty - yaw)) * Math.min(1, dt * 2.5); } last.copy(P); gp.position.set(P.x, P.y - (ray ? .1 * R * .5 : 0), P.z); gp.rotation.y = yaw; if (ray) body.scale.y = R * (1 + Math.sin(this.t * 2) * .25); for (const [f, sx, sz] of parts) { f.rotation.z = Math.sin(this.t * 2.2 + (sz < 0 ? 1 : 0)) * .4 * sx; f.rotation.y = Math.cos(this.t * 2.2) * .25 * sx; } } });
      } else if (k === 'log') { const [, , , , L, W, yaw] = it, a = w.a + yaw * Math.PI / 180, bone = this.trench; this.mesh(geo(this.rig ? 'bigpipe' : 'log', L, W), this.rig ? metal() : bone ? std(0xc8ccd8, { roughness: .8 }, { bump: 1 }) : rockM, w.x, y, w.z, -a); this.solid.push({ x: w.x, z: w.z, a, hx: W * .46, hz: L / 2, y0: y - W * .85, y1: y, still: true }); }
      else if (k === 'bounce' || k === 'bounceon') { const v = k === 'bounce' ? it[3] : it[4], by = k === 'bounce' ? gy : y, c = id === 'trench' ? 0x5ae0ff : 0xff7fb8, me = this.mesh(geo('anemone'), std(0xffffff, { vertexColors: true, color: c, emissive: c, emissiveIntensity: .12 }, { sway: 'soft', rim: .4 }), w.x, by - .1, w.z, 0, 1.45); const b = { x: w.x, y: by + 1, z: w.z, r: 1.7, v, me, sq: 0 }; this.bounces.push(b); this.anim.push(dt => { b.sq = damp(b.sq, 0, 5, dt); me.scale.set(1.45 * (1 + b.sq * .3), 1.45 * (1 - b.sq * .5), 1.45 * (1 + b.sq * .3)); }); }
      else if (k === 'float') lift(this, w.x, y, w.z, it[4], it[5]);
      else if (k === 'razor') this.enemies.push({ kind: k, s, x: w.x, z: w.z, y: gy, a: w.a, c: col(w.x, gy, w.z, .5, gy - 1, { off: true }) });
      else if (k === 'vent') { this.vents.push({ x: w.x, z: w.z, y: gap ? y : gy, h: it[4], r: 1.7 }); }
      else if (k === 'pearls') { const [, s0, u0, s1, u1, n, y0, y1] = it; for (let i = 0; i < n; i++) { const t = n > 1 ? i / (n - 1) : 0, q = p.P(lerp(s0, s1, t), lerp(u0, u1, t)); trail(q.x, Math.max(lerp(y0, y1, t), this.ground(q.x, q.z) + .8), q.z); } }
      else if (k === 'power') this.powers.push(this.makePower(it[4], w.x, y, w.z)); else if (k === 'moon') { const m = this.makeMoon(w.x, y, w.z), c = this.nooks.find(n => n.col && Math.hypot(n.at.x - w.x, n.at.z - w.z) < 1); if (c) { c.moon = m; m.shut = true; } this.moons.push(m); } else this.enemies.push({ kind: k, s, x: w.x, z: w.z, y: gy, a: w.a, wait: it[3] === 'late' });
    }
    this.bossGate = this.makeGate(p.len - p.R - 1.5, null); this.bossGate.k = 0;
    const pm = this.pearlMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(.17, 18, 14), aqua(new THREE.MeshPhysicalMaterial({ color: 0xfff4ea, roughness: .12, clearcoat: 1, iridescence: 1, iridescenceIOR: 1.6, emissive: 0xffb8a0, emissiveIntensity: .28 }), { rim: .6 }), this.pearls.length + 160); pm.frustumCulled = false; this.g.add(pm); this.pearlBase = this.pearls.length;
  }
  /** Weed around the lip of a rock, so the edge you aim for is easy to see. */
  fringe(me, R, r, glow) { const n = Math.round(R * 7), im = new THREE.InstancedMesh(glow ? geo('glow') : geo('grass'), glow ? std(0xffffff, { vertexColors: true, emissive: glow, emissiveIntensity: .5 }) : std(0xffffff, { vertexColors: true, side: 2 }, { sway: 'soft', leaf: .5 }), n); for (let i = 0; i < n; i++) { const a = i / n * 6.283 + r() * .3, q = R * (.88 + r() * .1); im.setMatrixAt(i, mat4(Math.cos(a) * q, -.07, Math.sin(a) * q, 0, r() * 6, 0, .28 + r() * .3)); } me.add(im); }
  addCheck(s) { if (this.rig && this.chambers.some(c => Math.abs(c.s - s) < 6)) return;
    const u = this.path.width(s) * .55, w = this.path.P(s, u), y = this.ground(w.x, w.z), m = aqua(new THREE.MeshPhysicalMaterial({ color: 0xf1c7b2, roughness: .4, clearcoat: .5, side: 2 }), { bump: 2, rim: .3 }), g = new THREE.Group(), b = new THREE.Mesh(geo('shell'), m), t = new THREE.Mesh(geo('shell'), m), hinge = new THREE.Group();
    b.scale.set(1.3, -1.3, 1.3); b.position.y = .4; t.scale.setScalar(1.3); t.position.z = 1.2; hinge.position.set(0, .42, -1.2); hinge.add(t); const pe = new THREE.Mesh(new THREE.SphereGeometry(.42, 24, 18), aqua(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .15, emissive: 0x9ff0ff, emissiveIntensity: 0 }), { rim: .8 })); pe.position.y = .62; g.add(b, hinge, pe); g.position.set(w.x, y, w.z); g.rotation.y = -w.a + Math.PI * .75 + Math.PI; for (const o of [b, t, pe]) o.castShadow = o.receiveShadow = true; this.g.add(g);
    const c = { s, on: false, k: 0, at: V(w.x, y, w.z) }; this.checks.push(c); this.anim.push(dt => { c.k = damp(c.k, c.on ? 1 : 0, 4, dt); hinge.rotation.x = -c.k * 1.05 - (c.on ? Math.sin(this.t) * .05 : 0); pe.material.emissiveIntensity = c.k * 2.4; });
  }
  makeGate(s, o) {
    const p = this.path, w = p.width(s), c = p.P(s), y = p.floor(s), g = new THREE.Group(), L = [], r = this.r; for (let u = -w - 1.5; u <= w + 1.5; u += .62) { const h = 3 + r() * 1.8, t = tube([V(u, -1, 0), V(u + (r() - .5) * .5, h * .5, (r() - .5) * .8), V(u + (r() - .5) * 1.4, h, (r() - .5) * 1.4)], .24, .03, 7, 7); L.push(paint(t, 0x200c1e, 0xff4a5a)); }
    const m = std(0xffffff, { vertexColors: true, emissive: 0xff2a48, emissiveIntensity: .22, roughness: .5 }, { rim: .5, glowN: .5 }), me = new THREE.Mesh(merge(L), m); me.castShadow = true; g.add(me); g.position.set(c.x, y, c.z); g.rotation.y = -c.a; this.g.add(g);
    const box = { x: c.x, z: c.z, a: c.a, hx: w + 4, hz: .5, y0: y - 3, y1: y + 9 }; this.solid.push(box); const gt = { s, ...o, me, box, k: 1, open: false, set(v) { gt.open = !v; } }; if (!o) { gt.open = true; box.off = true; me.position.y = -6; }
    this.anim.push(dt => { gt.k = damp(gt.k, gt.open ? 0 : 1, 5, dt); box.off = gt.open; me.position.y = (gt.k - 1) * 6; me.visible = gt.k > .01; }); return gt;
  }
  makePower(kind, x, y, z) { const c = POWERS[kind].color, g = new THREE.Group(), core = { heart: () => { const h = new THREE.Shape(); h.moveTo(0, -.3); h.bezierCurveTo(-.55, .05, -.3, .42, 0, .18); h.bezierCurveTo(.3, .42, .55, .05, 0, -.3); return new THREE.ExtrudeGeometry(h, { depth: .12, bevelSize: .05, bevelThickness: .05, bevelSegments: 3 }).translate(0, 0, -.06); }, shield: () => new THREE.TorusGeometry(.22, .08, 12, 24), fury: () => new THREE.ConeGeometry(.2, .55, 5), rush: () => new THREE.TorusKnotGeometry(.16, .055, 60, 8), magnet: () => new THREE.TorusGeometry(.2, .08, 10, 20, Math.PI * 1.1) }[kind](); const a = new THREE.Mesh(core, std(c, { emissive: c, emissiveIntensity: 1.1, roughness: .3 }, { rim: .4 })), b = new THREE.Mesh(new THREE.SphereGeometry(.56, 24, 18), aqua(new THREE.MeshPhysicalMaterial({ color: c, transparent: true, opacity: .16, roughness: .05, clearcoat: 1, depthWrite: false }), { rim: 1.4 })); g.add(a, b); g.position.set(x, y, z); this.g.add(g); return { kind, g, a, y, on: true, back: 0 }; }
  makeMoon(x, y, z) { const pts = []; for (let i = 0; i <= 40; i++) { const t = i / 40, a = t * 11, q = .05 + t * t * .42; pts.push(V(Math.cos(a) * q, Math.sin(a) * q, (1 - t) * .06)); } const g = tube(pts, .02, .26, 60, 12), m = aqua(new THREE.MeshPhysicalMaterial({ color: 0xe9e4ff, roughness: .15, iridescence: 1, clearcoat: 1, emissive: 0x9fb4ff, emissiveIntensity: .6 }), { rim: 1 }); const me = this.mesh(g, m, x, y, z, 0, 1.15); return { me, y, on: true, at: V(x, y, z) }; }
  /** Is a pearl here inside a rock, a log or a root? Gives back what it is stuck in. */
  stuck(x, y, z, pad = .35) { return this.near(x, z).find(c => { if (c.off || c.mover || (!c.r && !c.still)) return false; const q = this.at(c, x, z), dx = x - q.x, dz = z - q.z; if (y > q.y1 + .1 || y < q.y0) return false; if (c.r) return Math.hypot(dx, dz) < c.r + pad; const u = dx * Math.cos(c.a) + dz * Math.sin(c.a), v = dx * Math.sin(c.a) - dz * Math.cos(c.a); return Math.abs(u) < c.hx + pad && Math.abs(v) < c.hz + pad; }); }
  /** Trails are laid in straight lines, and some run through a platform. Those pearls go on top of it, or beside it if it is tall. */
  unbury() {
    const P = this.path; for (const q of this.pearls) {
      const c = this.stuck(q.x, q.y, q.z, 0); if (!c) continue; const top = this.at(c, q.x, q.z).y1 + .8, low = q.y - this.ground(q.x, q.z) < 1.2; let to = top - q.y < 2.4 && !this.stuck(q.x, top, q.z, 0) ? [q.x, top, q.z] : null;
      for (let r = .5; r < 6 && !to; r += .5) for (let i = 0; i < 16 && !to; i++) { const x = q.x + Math.cos(i * .3927) * r, z = q.z + Math.sin(i * .3927) * r, n = P.nearest(x, z), y = low ? this.ground(x, z) + .8 : q.y; if (Math.abs(n.u) > P.width(n.s) - .6 || (low && P.gapMask(n.s) > 0) || y < this.ground(x, z) + .5 || this.stuck(x, y, z)) continue; to = [x, y, z]; }
      if (to) [q.x, q.y, q.z] = [q.x0, q.y0, q.z0] = to;
    }
  }
  /** Loose pearls bounce, but only to places you can walk to: not up the banks, not down a gap, not into a rock. */
  settle(p, dt) {
    const P = this.path; p.vy -= 14 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; const n = P.nearest(p.x, p.z), w = P.width(n.s) - .4, k = Math.min(1, 9 * dt), gap = P.def.gaps.find(([a, b]) => n.s > a - 1.6 && n.s < b + 1.6); /* the lips slope */ let g = this.ground(p.x, p.z) + .3, busy = false;
    if (Math.abs(n.u) > w) { const c = P.at(n.s), f = w / Math.abs(n.u); p.x += (c.x + (p.x - c.x) * f - p.x) * k; p.z += (c.z + (p.z - c.z) * f - p.z) * k; p.vx = p.vz = 0; busy = Math.abs(n.u) > w + .1; }
    if (gap) { const back = n.s - gap[0] < gap[1] - n.s, s = back ? gap[0] - 2.4 : gap[1] + 2.4, c = [clamp(n.u, -w, w), 0, 2.5, -2.5, 4, -4].map(u => P.P(s, u)).find(q => !this.stuck(q.x, this.ground(q.x, q.z) + .3, q.z, .5)) || P.P(s, 0), d = Math.hypot(c.x - p.x, c.z - p.z) || 1, m = Math.min(d, 9 * dt); p.x += (c.x - p.x) / d * m; p.z += (c.z - p.z) / d * m; p.vx = p.vz = 0; g = Math.max(g, P.floor(back ? gap[0] : gap[1]) + .6); busy = true; }
    const c = !gap && this.stuck(p.x, p.y - .3, p.z, .2); if (c) { const q = this.at(c, p.x, p.z), top = q.y1; if (top - p.y < .7) g = Math.max(g, top + .3); else { const dx = p.x - q.x, dz = p.z - q.z, d = Math.hypot(dx, dz) || 1; p.x += dx / d * 5 * dt; p.z += dz / d * 5 * dt; p.vx = p.vz = 0; busy = true; } }
    if (p.y < g) { p.y = g; p.vy = Math.abs(p.vy) * .45; p.vx *= .6; p.vz *= .6; } p.rest = !busy && p.y < g + .05 && Math.abs(p.vy) < .5 && Math.hypot(p.vx, p.vz) < .1;
  }
  /** Scatter n pearls. Gives back how many there was no room for. */
  dropPearls(p, n) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28; let q = this.pearls.slice(this.pearlBase).find(q => !q.on); if (!q) { if (this.pearls.length >= this.pearlBase + 160) return n - i; q = {}; this.pearls.push(q); } Object.assign(q, { x: p.x, y: p.y + .5, z: p.z, vx: Math.cos(a) * 3.5, vy: 6 + Math.random() * 2, vz: Math.sin(a) * 3.5, on: true, loose: true, rest: false, pull: 0, wait: .45 }); } return 0; }

  // ---- scenery ------------------------------------------------------------
  scatter(g, m, n, o) {
    const p = this.path, r = this.r, B = {}; n = Math.round(n * p.len / 300); let tries = n * (o.clump ? 9 : 4), made = 0;
    while (made < n && tries--) {
      const s = lerp(o.s?.[0] ?? -4, o.s?.[1] ?? p.len, r()), w = p.width(s), side = o.side || (r() < .5 ? -1 : 1), a = o.in ? r() * w * (o.in === true ? 1 : o.in) : w + lerp(o.u[0], o.u[1], r() ** (o.bias || 1)), wp = p.P(Math.max(0, s), side * a), cap = o.in || o.s || o.side ? 1 : r(); if (cap < .13) { const end = cap < .09, q = p.at(end ? p.len : 0), t = (r() - .5) * 3.1 + (end ? 0 : Math.PI), d = (end ? p.R : p.width(0)) + a - w; wp.x = q.x + Math.sin(q.a + t) * d; wp.z = q.z - Math.cos(q.a + t) * d; } else if (p.gapMask(s) > 0 && a < w + 2.6) continue; if (o.calm && this.def.climbs.some(([c, e]) => s > c - 22 && s < e + 7)) continue; if (cap >= .13 && p.len - s < p.R && a < p.R - 2 && !o.arena) continue; if (o.in && o.min && a < o.min) continue;
      if (o.clump && noise3(wp.x * .13 + o.clump * 9, o.clump, wp.z * .13) < (o.thin ?? .1)) continue; /* patches and clearings */ const near = p.nearest(wp.x, wp.z); if (!o.in && Math.abs(near.u) < p.width(near.s) + o.u[0]) continue; const y = this.ground(wp.x, wp.z), nn = this.normal(wp.x, wp.z); if (o.alt && (y < this.def.surface + o.alt[0] || y > this.def.surface + o.alt[1])) continue; if (nn.y < (o.steep ?? .55)) continue; if (o.in && this.solid.some(c => c.r && Math.hypot(c.x - wp.x, c.z - wp.z) < c.r + .3)) continue;
      const sc = o.fit ? (this.def.surface - y) / o.fit * lerp(.94, 1.03, r()) : lerp(o.size[0], o.size[1], r() ** 1.5), wide = o.fitWide ? sc * lerp(...o.fitWide, r()) : sc, k = Math.floor(s / 48), tl = o.tilt || 0; (B[k] ||= []).push([mat4(wp.x, o.hang ? this.def.surface - .2 : y + (o.y || 0) * sc, wp.z, tl * (nn.z) + (r() - .5) * (o.lean || .1), r() * 6.28, -tl * nn.x + (r() - .5) * (o.lean || .1), wide, sc * (o.fit ? 1 : lerp(.85, 1.2, r())), wide).clone(), o.cols ? o.cols[Math.floor(r() * o.cols.length)] : null]); made++; o.each?.(wp.x, y, wp.z, sc);
    }
    for (const k in B) { const im = new THREE.InstancedMesh(g, m, B[k].length); B[k].forEach(([M, c], i) => { im.setMatrixAt(i, M); if (c !== null) im.setColorAt(i, COL.set(c).offsetHSL((r() - .5) * .04, 0, (r() - .5) * .1)); }); im.castShadow = o.shadow !== false; im.receiveShadow = true; if (B[k].length > 14) im.userData.full = B[k].length; im.computeBoundingSphere(); this.chunks.push(im); this.g.add(im); }
  }
  dress() {
    const id = this.def.id, vc = (o = {}, a = {}) => std(0xffffff, { vertexColors: true, ...o }, a), pal = this.def.pal, blockTree = R => (x, y, z, s) => this.solid.push({ x, z, r: R * s, y0: y - 3, y1: y + 20, block: false });
    const boulder = cache.boulder ||= rock(1, 3, .38, .78, 4), bm = std(pal.rock, { roughness: .95 }, { bump: .8 }), star = geo('star');
    this.scatter(boulder, bm, 130, { u: [1.5, 15], size: [.7, 3.6], y: -.15, lean: 1 }); this.scatter(boulder, bm, 60, { in: true, min: 4.5, size: [.12, .4], lean: 1, arena: true });
    this.scatter(star, std(0xffffff, { roughness: .8 }, { bump: 5, rim: .2 }), 50, { in: true, min: 2.5, size: [.2, .42], cols: [0xff7a3c, 0xe0445a, 0xf2c14e, 0x8a5cff], tilt: 1, lean: .01, arena: true }); this.scatter(geo('shell'), std(0xffffff, { roughness: .5 }, { rim: .2 }), 60, { in: true, min: 2, size: [.12, .26], cols: [0xf4d6c0, 0xe8b8a8, 0xfff0e0], lean: .5, arena: true });
    if (id === 'kelp') {
      const km = vc({ side: 2, roughness: .5 }, { sway: 'kelp', leaf: 1, clear: 1 }), tops = [], top = (x, y, z) => { if (this.r() < .62) tops.push([x, z]); };
      for (const k of [1, 2, 3]) { this.scatter(geo('giant', k), km, 82, { u: [-1.2, 7], fit: 25, bias: 1.5, steep: .05, y: -.01, lean: .05, each: top }); this.scatter(geo('giant', k), km, 15, { in: true, min: 4.9, fit: 25, lean: .05, each: top }); }
      for (const k of [4, 5]) this.scatter(geo('giant', k, true), km, 260, { u: [6, 32], fit: 25, steep: .05, lean: .06, shadow: false, each: top });
      const roof = new THREE.InstancedMesh(geo('canopy', 1), vc({ side: 2, roughness: .5 }, { leaf: 1.1, clear: 1 }), tops.length); tops.forEach(([x, z], i) => roof.setMatrixAt(i, mat4(x + 1.6, this.def.surface - .25, z + .8, 0, this.r() * 6.28, 0, .8 + this.r() * .7))); roof.userData.full = tops.length; this.g.add(roof);
      for (const k of [1, 3]) this.scatter(geo('staghorn', k), vc({}, { rim: .25 }), 150, { u: [-1.6, 5], size: [.3, .75], cols: [0xc2568c, 0xd98ab0, 0x9a4a90, 0xe07a9a], steep: .25 });
      const gr = geo('grass', 0x2a2c10, 0x8c8a34); this.scatter(gr, vc({ side: 2 }, { sway: 'soft', leaf: .5 }), 900, { in: true, min: 2.2, size: [.5, 1.15], shadow: false }); this.scatter(gr, vc({ side: 2 }, { sway: 'soft', leaf: .5 }), 600, { u: [-.5, 6], size: [.8, 1.7], steep: .3, shadow: false });
      this.scatter(geo('sponge', 1), vc({}, { rim: .2 }), 70, { u: [-1.2, 5], size: [.5, 1.1], cols: [0xe8803a, 0xd8a83c, 0xb85a7a], steep: .4 }); this.scatter(geo('fan', 1), vc({ side: 2 }, { sway: 'soft', rim: .2 }), 60, { u: [-1, 5], size: [.5, 1.1], cols: [0x9a3f6a, 0xc9663a], steep: .35 });
    } else if (id === 'mangrove') {
      const bm2 = vc({ roughness: .8 }, { bump: 1.8, rim: .1, clear: 1 });
      for (const k of [1, 2, 3]) { this.scatter(geo('stilts', k), bm2, 30, { u: [-.6, 10], fit: 12, fitWide: [.8, 1.15], bias: 1.4, steep: .03 }); this.scatter(geo('stilts', k), bm2, 7, { in: true, min: 6.4, fit: 12, fitWide: [.35, .5], calm: true }); }
      for (const k of [4, 5]) this.scatter(geo('stilts', k, true), bm2, 75, { u: [8, 34], fit: 12, fitWide: [.9, 1.4], steep: .03, shadow: false });
      for (let s = 22, i = 0; s < this.path.len - this.path.R - 8; s += 30 + this.r() * 12, i++) { if (this.def.climbs.some(([c, e]) => s > c - 24 && s < e + 9)) { s -= 22; continue; } const w = this.path.P(s), f = this.path.floor(s), me = this.mesh(geo('cathedral', i % 3 + 1), bm2, w.x, f - .2, w.z, -w.a + (this.r() - .5) * .3), q = (this.path.width(s) + 2.2) / 9.6; me.scale.set(q, (this.def.surface - f) / 12, 1); }
      for (const k of [1, 2, 3]) this.scatter(geo('curtain', k), vc({ roughness: .8 }, { sway: 'hang', clear: 1 }), 60, { u: [-9, 16], size: [.8, 1.7], steep: 0, hang: true });
      for (const k of [1, 2, 3]) this.scatter(geo('pencils', k), vc({ roughness: .85 }), 150, { in: true, min: 3.4, size: [.7, 1.4], arena: false }); for (const k of [1, 2]) this.scatter(geo('pencils', k), vc({ roughness: .85 }), 260, { u: [-1, 9], size: [.9, 1.7], steep: .3 });
      this.scatter(geo('grass', 0x3c3a14, 0xa8a040, .8), vc({ side: 2 }, { sway: 'soft', leaf: .9 }), 260, { in: true, min: 3, size: [.4, .9], shadow: false }); this.scatter(geo('grass', 0x3c3a14, 0xa8a040, .8), vc({ side: 2 }, { sway: 'soft', leaf: .9 }), 260, { u: [-.5, 6], size: [.7, 1.6], steep: .3, shadow: false });
      const leaf = cache.litter ||= warp(new THREE.CircleGeometry(1, 10).rotateX(-Math.PI / 2), v => { v.x *= .42; v.y = v.z * v.z * .12 + .03; }); this.scatter(leaf, std(0xffffff, { side: 2 }), 800, { in: true, size: [.1, .24], cols: [0xc98a2c, 0xa85a20, 0xd8b040, 0x7a6a28], tilt: 1, lean: .3, shadow: false, arena: true });
      this.scatter(geo('sponge', 2), vc({}, { rim: .2 }), 60, { u: [-1, 4], size: [.4, .9], cols: [0xff9a4a, 0xe06a8a, 0xf0d060], steep: .4 });
    } else if (id === 'river') river(this, geo); else if (id === 'mekong') mekong(this, geo); else if (id === 'lake') lake(this, geo); else if (id === 'shore') shore(this, geo); else if (id === 'rig') dressRig(this, geo);
    else if (id === 'reef') {
      const cm = (a = {}) => vc({ roughness: .7 }, { rim: .22, ...a }); this.scatter(geo('brain'), cm({ bump: 1.5 }), 190, { u: [-1, 24], size: [.5, 2.8], cols: [0xd8b04a, 0x8fae4a, 0xe08a6a, 0x9a7ac8], steep: .4, y: -.1 });
      for (const s of [1, 2, 3]) this.scatter(geo('staghorn', s), cm(), 120, { u: [-1.4, 18], size: [.6, 2.2], cols: REEF, steep: .35 }); this.scatter(geo('table', 1), cm({ bump: 2 }), 120, { u: [.4, 24], size: [.8, 3.4], cols: REEF, steep: .3, y: .95 });
      this.scatter(geo('sponge', 1), cm(), 90, { u: [-1.2, 8], size: [.6, 1.5], cols: REEF, steep: .4 }); this.scatter(geo('sponge', 3), cm(), 60, { u: [-1.2, 8], size: [.6, 1.5], cols: REEF, steep: .4 }); for (const s of [1, 2]) this.scatter(geo('fan', s), vc({ side: 2 }, { sway: 'soft', rim: .3 }), 80, { u: [-1.2, 7], size: [.7, 1.8], cols: [0xc03a8a, 0xff7a3a, 0x8a4aff, 0xffc03a], steep: .35 });
      this.scatter(geo('anemone', 46, 1), vc({ side: 2 }, { sway: 'soft', rim: .4 }), 70, { u: [-1.6, 5], size: [.4, .8], cols: [0x9affc0, 0xffb0d8, 0xc8a0ff, 0xffe08a], steep: .5 }); this.scatter(geo('staghorn', 2), cm(), 60, { in: true, min: 5.2, size: [.3, .6], cols: REEF }); this.scatter(geo('grass'), vc({ side: 2 }, { sway: 'soft', leaf: .8 }), 500, { in: true, min: 3.5, size: [.3, .7], shadow: false });
    } else {
      for (const s of [1, 2, 3]) this.scatter(geo('basalt', s), std(0xffffff, { vertexColors: true, roughness: .9 }, { bump: 1.4 }), 45, { u: [.6, 14], size: [.6, 1.8], steep: .1, y: -.3 }); this.smoke = [];
      for (const s of [1, 2]) this.scatter(geo('chimney', s), std(0xffffff, { vertexColors: true, roughness: 1 }, { bump: 1.6 }), 16, { u: [1, 8], size: [.7, 1.4], steep: .2, each: (x, y, z, k) => this.smoke.push([x, y + 6.6 * k, z]) });
      this.scatter(geo('worms', 1), vc({ roughness: .5 }, { sway: 'soft', rim: .3 }), 130, { u: [-1.5, 5], size: [.6, 1.4], steep: .4 }); for (const [s, c] of [[1, 0x2fe0ff], [2, 0x8a6bff], [3, 0x3dffb0]]) this.scatter(geo('glow', s), vc({ emissive: c, emissiveIntensity: 1.1 }, { sway: 'soft', glowN: 1 }), 130, { u: [-2.5, 9], size: [.5, 1.8], steep: .2, shadow: false }); this.scatter(geo('glow', 2), vc({ emissive: 0x2fe0ff, emissiveIntensity: .9 }, { sway: 'soft', glowN: 1 }), 170, { in: true, min: 3.2, size: [.3, .6], shadow: false });
      const m = vc({ roughness: .7 }, { bump: 1.2, rim: .15 }); for (let i = 0; i < 9; i++) { const s = this.def.items.find(q => q[4] === 'magnet')[1] - 25 + i * 2.7, w = this.path.P(s), k = Math.sin((i + 1.5) / 11 * Math.PI) * .35 + .7, me = this.mesh(geo('arch', 4, true), m, w.x, this.path.floor(s), w.z, -w.a); me.scale.set((this.path.width(s) + 1.6) / 10.5, k, 1); }
    }
  }
  life() {
    const id = this.def.id, r = this.r, p = this.path, kinds = { kelp: [[0xf07a28, 0xffd9a0], [0x7d7698, 0xded6ea]], mangrove: [[0xb8a050, 0x3a3420], [0xd0c8a0, 0x707a50]], shore: [[0xd8e4ea, 0x4a7a98], [0xffd24a, 0xf4f4e8]], rig: [[0x8a9aa0, 0xd8dcd4], [0x6a7050, 0xc8c090]], mekong: [[0xd8dce0, 0xb03a30], [0xe8b050, 0x3a4a3a]], lake: [[0xe8f4f4, 0x4a8a9a], [0xffd860, 0x3a6a8a]], river: [[0x20d0ff, 0xff2a3a], [0xe8a030, 0x5a2a1a], [0x2ad8c8, 0xe03040]], reef: [[0xffc21a, 0x1a3aa8], [0x2a8aff, 0xffe04a], [0xff5a3c, 0xffffff]], trench: [[0x31486a, 0x7af0ff]] }[id]; this.schools = [];
    const n = id === 'reef' || id === 'rig' ? 24 : 16; for (let i = 0; i < n; i++) { const s = (i + .5) / n * p.len; if (this.shore && p.floor(s) > this.def.surface - 5) continue; const w = p.P(s, (r() - .5) * 14), k = kinds[i % kinds.length], N = 22, im = new THREE.InstancedMesh(geo('fish', ...k), std(0xffffff, { vertexColors: true, roughness: .35, metalness: .15, side: 2, emissive: id === 'trench' ? 0x2090c0 : id === 'river' && i % 3 !== 1 ? 0x1a90c0 : 0, emissiveIntensity: .35 }, { sway: 'fish', rim: .3 }), N); im.frustumCulled = false; im.castShadow = true; this.g.add(im); this.schools.push({ im, c: V(w.x, Math.min(this.def.surface - 2.4, p.floor(s) + (this.shore ? 2.5 : 4) + r() * (this.shore ? 1.5 : 4)), w.z), R: 6 + r() * 6, sp: (.18 + r() * .18) * (r() < .5 ? -1 : 1), ph: r() * 6, f: Array.from({ length: N }, () => ({ o: V((r() - .5) * 3.4, (r() - .5) * 2, (r() - .5) * 3.4), k: .32 + r() * .22, j: r() * 6, push: V() })) }); }
    if (!['mangrove', 'river', 'mekong', 'lake'].includes(id) && !this.shore) { const c = id === 'trench' ? 0x6ab8ff : id === 'reef' ? 0xffc0e8 : 0xffd0a0, m = aqua(new THREE.MeshStandardMaterial({ color: c, transparent: true, opacity: .42, side: 2, roughness: .2, emissive: c, emissiveIntensity: id === 'trench' ? .8 : .16, depthWrite: false }), { sway: 'jelly', rim: 1 }); for (let i = 0; i < 28; i++) { const s = (i + r()) / 28 * p.len, w = p.P(s, (r() < .5 ? -1 : 1) * (p.width(s) + 1 + r() * 7)), me = this.mesh(geo('jelly'), m, w.x, p.floor(s) + 7 + r() * 8, w.z, r() * 6, .7 + r()); me.castShadow = false; const y = me.position.y; this.anim.push(() => { me.position.y = y + Math.sin(this.t * .4 + i) * 1.4; }); } }
    if (this.shore || id === 'lake') return; if (id === 'river' || id === 'mekong') { const cat = id === 'mekong'; // two botos, or two giant catfish, passing through
      for (const k of [0, 1]) { const me = this.mesh(geo(cat ? 'catfish' : 'dolphin'), std(0xffffff, { vertexColors: true, roughness: .4, side: cat ? 2 : 0 }, { rim: .25, sway: cat ? 'fish' : undefined }), 0, 0, 0, 0, 1.75 - k * .35); this.anim.push(() => { const L = p.len + 60, s = (this.t * 4.6 + k * 6) % L - 30, q = clamp(s, 0, p.len), w = p.P(q, Math.sin(this.t * .16 + k * .5) * 5 + k * 2.4); me.position.set(w.x, Math.min(p.floor(q) + 7 + Math.sin(this.t * .5 + k) * 1.8, this.def.surface - 2), w.z); me.rotation.set(Math.cos(this.t * .5 + k) * -.2 + Math.sin(this.t * 3.2 + k) * .06, Math.PI - w.a - Math.cos(this.t * .16) * .16, Math.sin(this.t * .4 + k) * .3, 'YXZ'); }); } return; }
    const big = this.mesh(geo('manta'), std(0xffffff, { vertexColors: true }, {}), 0, 0, 0, 0, 3.4); this.anim.push(() => { const s = (this.t * 3.2) % (p.len + 60) - 30, w = p.P(clamp(s, 0, p.len), Math.sin(this.t * .1) * 8); big.position.set(w.x, p.floor(clamp(s, 0, p.len)) + Math.min(17, this.def.surface - 9), w.z); big.rotation.set(0, Math.PI - w.a, Math.sin(this.t * .3) * .2); big.scale.y = 3.4 * (1 + Math.sin(this.t * 1.1) * .5); });
  }

  // ---- per frame ----------------------------------------------------------
  step(dt) { this.t += dt; for (const m of this.movers) { const c = m.c; c.px = c.x; c.py = c.y1; c.pz = c.z; m.step(m, dt); c.dx = c.x - c.px; c.dy = c.y1 - c.py; c.dz = c.z - c.pz; c.vy = c.dy / dt; } }
  update(dt, hero, magnet) {
    if (this.tick++ % 10 === 0) { const far = this.shore ? 170 : Math.min(2.2 / this.def.pal.fog, 150); for (const c of this.chunks) { const b = c.boundingSphere; c.visible = Math.hypot(b.center.x - hero.x, b.center.z - hero.z) < far + b.radius; } }
    for (const e of this.shells) { const v = !(this.heroS > e.s0 && this.heroS < e.s1); for (const m of e.parts) m.visible = v; }
    for (const a of this.anim) a(dt); const parts = this.gfx.parts, t = this.t;
    let i = 0; for (const p of this.pearls) {
      if (!p.on) { this.pearlMesh.setMatrixAt(i++, mat4(0, -99, 0, 0, 0, 0, 0)); continue; }
      if (p.loose) { p.wait -= dt; if (!p.rest) this.settle(p, dt); }
      const dx = hero.x - p.x, dy = hero.y + .6 - p.y, dz = hero.z - p.z, d = Math.hypot(dx, dy, dz); if (d < magnet && !(p.wait > 0)) { p.pull = Math.min(22, (p.pull || 4) + 40 * dt); const k = Math.min(1, p.pull * dt / d); p.x += dx * k; p.y += dy * k; p.z += dz * k; p.rest = false; } else if (p.pull) { /* got away: back to where it belongs */ if (p.loose) { p.pull = 0; p.vx = p.vy = p.vz = 0; } else { const k = Math.min(1, 4 * dt); p.x += (p.x0 - p.x) * k; p.y += (p.y0 - p.y) * k; p.z += (p.z0 - p.z) * k; if (Math.hypot(p.x0 - p.x, p.y0 - p.y, p.z0 - p.z) < .03) { p.x = p.x0; p.y = p.y0; p.z = p.z0; p.pull = 0; } } } p.d = d; this.pearlMesh.setMatrixAt(i++, mat4(p.x, p.y + (p.loose ? 0 : Math.sin(t * 2 + p.x + p.z) * .08), p.z, 0, t, 0, 1));
    }
    this.pearlMesh.count = i; this.pearlMesh.instanceMatrix.needsUpdate = true;
    for (const p of this.powers) { if (!p.on && p.back > 0) { p.back -= dt; if (p.back <= 0) p.on = true; } p.g.visible = p.on; p.g.position.y = p.y + Math.sin(t * 1.6 + p.y) * .14; p.a.rotation.y = t * 1.6; } for (const m of this.moons) { m.me.visible = m.on; m.me.rotation.y = t * 1.2; m.me.position.y = m.y + Math.sin(t * 1.4) * .12; }
    for (const v of this.vents) if (Math.hypot(v.x - hero.x, v.z - hero.z) < 45) for (let k = 0; k < 2; k++) { const a = Math.random() * 6.28, q = Math.sqrt(Math.random()) * v.r; if (this.shore && v.y > this.def.surface) { const j = 13 + Math.random() * 9; parts.emit(v.x + Math.cos(a) * q * .4, v.y + .1, v.z + Math.sin(a) * q * .4, Math.cos(a) * 1.4, j, Math.sin(a) * 1.4, .2 + Math.random() * .4, 0xffffff, 1.1, 1); } else this.def.id === 'mekong' && k ? Math.random() < dt * 9 && parts.emit(v.x + Math.cos(a) * q * .6, v.y + .2, v.z + Math.sin(a) * q * .6, 0, 7, 0, .9 + Math.random() * .5, 0xff5a28, 1.7, 0, { g: 7 }) /* the Naga fireballs people watch for at the end of the rains */ : parts.emit(v.x + Math.cos(a) * q, v.y + .1, v.z + Math.sin(a) * q, 0, 5 + Math.random() * 3, 0, .1 + Math.random() * .22, 0xffffff, 1.3, 1, { g: 9 }); }
    if (this.smoke) for (const s of this.smoke) if (Math.random() < dt * 9 && Math.hypot(s[0] - hero.x, s[2] - hero.z) < 42) parts.emit(...s, (Math.random() - .5) * .6, 3 + Math.random(), (Math.random() - .5) * .6, .9, 0x0b0d14, 3, 2, { g: 1.6, grow: 2.6 });
    for (const s of this.schools) { const cx = s.c.x, cz = s.c.z; if (Math.hypot(cx - hero.x, cz - hero.z) > 75) { s.im.visible = false; continue; } s.im.visible = true; const a = t * s.sp + s.ph; s.f.forEach((f, k) => { const b = a + f.o.x * .06, x = cx + Math.cos(b) * (s.R + f.o.x) + f.o.z * .5, y = s.c.y + f.o.y + Math.sin(t * .6 + f.j) * .5, z = cz + Math.sin(b) * (s.R + f.o.x) + f.o.z * .5, dx = x - hero.x, dy = y - hero.y, dz = z - hero.z, d = Math.hypot(dx, dy, dz); const w = d < 4 ? (4 - d) * 1.1 : 0; f.push.x = damp(f.push.x, dx / d * w, 4, dt); f.push.y = damp(f.push.y, dy / d * w, 4, dt); f.push.z = damp(f.push.z, dz / d * w, 4, dt); const dir = Math.sign(s.sp); s.im.setMatrixAt(k, mat4(x + f.push.x, y + f.push.y, z + f.push.z, 0, Math.atan2(-Math.sin(b) * dir, Math.cos(b) * dir), 0, f.k)); }); s.im.instanceMatrix.needsUpdate = true; }
  }
}
