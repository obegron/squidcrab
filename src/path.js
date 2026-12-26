// Level geometry maths. No three.js here, so the tests can run it in Node.
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
export const wrapAngle = a => Math.atan2(Math.sin(a), Math.cos(a));

export function rng(seed) {
  let a = seed >>> 0;
  return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const hash = (x, y, z) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
export function noise3(x, y, z) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z);
  let u = x - X, v = y - Y, w = z - Z; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w);
  const L = (a, b, t) => a + (b - a) * t;
  return L(L(L(hash(X, Y, Z), hash(X + 1, Y, Z), u), L(hash(X, Y + 1, Z), hash(X + 1, Y + 1, Z), u), v),
    L(L(hash(X, Y, Z + 1), hash(X + 1, Y, Z + 1), u), L(hash(X, Y + 1, Z + 1), hash(X + 1, Y + 1, Z + 1), u), v), w) * 2 - 1;
}
export const fbm = (x, y, z, o = 4) => { let s = 0, a = .5; for (let i = 0; i < o; i++) { s += a * noise3(x, y, z); x *= 2.03; y *= 2.03; z *= 2.03; a *= .5; } return s; };

export function keyed(keys, s) {
  if (s <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (s <= keys[i][0]) return lerp(keys[i - 1][1], keys[i][1], smooth(keys[i - 1][0], keys[i][0], s));
  return keys[keys.length - 1][1];
}

/** A level is a ribbon: `s` metres along it, `u` metres to the right of centre. */
export class Path {
  constructor(def) {
    this.def = def; this.step = .5; this.pts = [];
    let x = 0, z = 0, a = 0; // heading 0 looks down -z
    this.pts.push({ x, z, a });
    for (const [len, turn] of def.path) {
      const n = Math.round(len / this.step), d = turn * Math.PI / 180 / n;
      for (let i = 0; i < n; i++) { a += d; x += Math.sin(a) * this.step; z -= Math.cos(a) * this.step; this.pts.push({ x, z, a }); }
    }
    this.len = (this.pts.length - 1) * this.step;
    this.R = def.arena;
    this.edge = 1.3; // how far past the walkway you can get: partway up the bank's steep face, never onto the flat top
    this.flat = [...def.gaps.flat(), ...(def.flat || []), this.len - this.R]; // keep hills away from edges you jump from
    // Temple towers, [metres, side, size, how much still stands]: the ground is levelled for each, right beside the path. Then five in a row behind the arena, the middle one the tallest.
    if (def.towers) { const e = this.pts[this.pts.length - 1], yE = this.floor(this.len); this.courts = def.towers.map(([s, q, k, left]) => { let w = 0; for (let d = -4; d <= 4; d++) w = Math.max(w, this.width(s + d)); const c = this.P(s, q * (w + 1.6 + 2.7 * k)); return { x: c.x, z: c.z, a: c.a, y: this.floor(s), k, left, r: 2.7 * k + .5 }; });
      for (const [t, k, left, out] of [[0, 2.7, 1, 11], [-.44, 1.8, 1, 7], [.44, 1.8, .62, 7], [-.86, 1.3, .62, 5], [.86, 1.4, 1, 5.5], [-1.3, 1.1, .5, 4.4], [1.3, 1.1, .62, 4.4]]) { const d = this.R + out; this.courts.push({ x: e.x + Math.sin(e.a + t) * d, z: e.z - Math.cos(e.a + t) * d, a: e.a + t, y: yE, k, left, r: 2.7 * k + .5 }); } }
  }
  at(s) {
    const f = clamp(s, 0, this.len) / this.step, i = Math.min(Math.floor(f), this.pts.length - 2), t = f - i, p = this.pts[i], q = this.pts[i + 1];
    return { x: lerp(p.x, q.x, t), z: lerp(p.z, q.z, t), a: lerp(p.a, q.a, t) };
  }
  P(s, u = 0) { const p = this.at(s); return { x: p.x + Math.cos(p.a) * u, z: p.z + Math.sin(p.a) * u, a: p.a }; }
  floor(s) { return keyed(this.def.floor, s); }
  width(s) {
    const d = this.len - s, open = this.len - this.R - s; // alcoves widen the canyon, never narrow it
    if (this.def.ship && s > this.def.ship - 14) { const w = keyed(this.def.width, s); return d < this.R ? Math.max(w, Math.sqrt(this.R * this.R - d * d)) : w; } // nothing organic about a ship
    const w = keyed(this.def.width, s) + Math.max(0, noise3(s * .085, this.def.seed, 2) + .1) * 6 * smooth(0, 14, open) * (1 - this.gapMask(s)) * (1 - this.tight(s));
    return d < this.R ? Math.max(w, Math.sqrt(this.R * this.R - d * d)) : w;
  }
  /** Where the wall of a hall stands: beyond the free floor there is room for machines. */
  wallX(s) { this.walls ||= this.def.items.filter(i => i[0] === 'cave').map(([, a, b]) => { let w = 0; for (let q = a; q <= b; q += 1) w = Math.max(w, this.width(q)); return [a, b, w + 4.6]; }); const h = this.walls.find(h => s >= h[0] && s <= h[1]); return h ? h[2] : 0; }
  /** 1 inside a tunnel or chamber: no alcoves there, and an even floor. */
  tight(s) { let k = 0; for (const [a, b] of this.def.tight || []) k = Math.max(k, smooth(a - 6, a - 1, s) * (1 - smooth(b + 1, b + 6, s))); return k; }
  gap(s) { for (const [a, b] of this.def.gaps) if (s > a && s < b) return [a, b]; return null; }
  /** Rolling ground: knolls and hollows you can always walk over. */
  hill(x, z, s) { const A = this.def.hills || 0; if (!A) return 0; let k = smooth(4, 16, s) * (1 - smooth(this.len - this.R - 14, this.len - this.R - 3, s)); for (const f of this.flat) { const d = Math.abs(f - s); if (d < 10) k *= smooth(2.5, 10, d); } return k > 0 ? (noise3(x * .075, this.def.seed, z * .075) * 1.5 + noise3(x * .16, this.def.seed + 5, z * .16) * .5) * A * k : 0; }
  /** Lowest edge of the gap at s: brine settles at one level however uneven the banks are. */
  low(s) { const g = this.gap(s); return g ? Math.min(this.floor(g[0]), this.floor(g[1])) : this.floor(s); }
  gapMask(s) { let k = 0; for (const [a, b] of this.def.gaps) k = Math.max(k, smooth(a - .3, a + .9, s) * (1 - smooth(b - .9, b + .3, s))); return k; }
  nearest(x, z, cand) {
    let best = 1e9, bi = 0; const P = this.pts;
    if (cand) for (const i of cand) { const d = (P[i].x - x) ** 2 + (P[i].z - z) ** 2; if (d < best) { best = d; bi = i; } }
    else for (let i = 0; i < P.length; i += 6) { const d = (P[i].x - x) ** 2 + (P[i].z - z) ** 2; if (d < best) { best = d; bi = i; } }
    best = 1e9; const lo = Math.max(0, bi - 6), hi = Math.min(P.length - 1, bi + 6); let k = bi;
    for (let i = lo; i <= hi; i++) { const d = (P[i].x - x) ** 2 + (P[i].z - z) ** 2; if (d < best) { best = d; k = i; } }
    const p = P[k], dx = x - p.x, dz = z - p.z;
    const along = dx * Math.sin(p.a) - dz * Math.cos(p.a), side = dx * Math.cos(p.a) + dz * Math.sin(p.a);
    if (k === 0 || k === P.length - 1) return { s: k * this.step, u: Math.hypot(dx, dz) * (side < 0 ? -1 : 1) };
    return { s: clamp(k * this.step + along, 0, this.len), u: side };
  }
  height(x, z, n = this.nearest(x, z)) {
    let h = this.land(x, z, n); if (this.courts) for (const c of this.courts) { const d = Math.hypot(x - c.x, z - c.z); if (d < c.r * 1.3 + 1.8) h = lerp(c.y, h, smooth(c.r, c.r * 1.3 + 1.8, d)); } return h;
  }
  land(x, z, n) {
    const D = this.def; if (D.ship && n.s >= D.ship) { // decks are flat, walls stand straight, and outside them is the sea
      const a = Math.abs(n.u), X = this.wallX(n.s), y = this.floor(n.s), k = this.gapMask(n.s), h = k > 0 ? lerp(y, this.low(n.s) - 17, k) : y; if (n.s < D.ship + 1.7) return lerp(this.floor(D.ship - 1), this.floor(D.ship + 2), smooth(0, 1.7, n.s - D.ship));
      return X ? (a > X - .9 ? h + 30 * smooth(X - .9, X + .4, a) : h) : a > this.width(n.s) + 2.4 ? lerp(h, D.surface - 14, smooth(0, 1.4, a - this.width(n.s) - 2.4)) : h;
    }
    const base = this.floor(n.s), w = this.width(n.s), a = Math.abs(n.u), e = a - w - 3.4 * this.tight(n.s);
    let h0 = 0; const flat = (this.len - n.s < this.R ? .25 : 1) * (1 - .9 * this.tight(n.s));
    e > 0 && (h0 = noise3(x * .16, 7, z * .16) * 2.6 * smooth(.5, 5, e));
    let h = h0 + base + (a < w + 8 ? this.hill(x, z, n.s) * (1 - smooth(w, w + 8, a)) : 0) + (fbm(x * .11, 1.7, z * .11, 3) * .55 + noise3(x * .5, 4, z * .5) * .07) * flat;
    if (e > 0 && this.def.plain !== undefined) h = lerp(h, Math.max(base + 3.6, this.def.plain) + noise3(x * .05, 9, z * .05) * 1.5 + noise3(x * .16, 7, z * .16) * .4 + smooth(26, 44, e) * 5, smooth(0, 4.2, e)); // one level plain, and the path is cut into it
    else if (e > 0 && this.def.open) h += smooth(0, 4.5, e) * 6.6 + e * .07 + fbm(x * .06, 9, z * .06, 3) * 2.4 * smooth(3, 9, e) + smooth(24, 42, e) * 10; // a bank too high to climb, then open forest floor
    else if (e > 0) h += smooth(0, 5, e) * 8.5 + e * .55 + Math.abs(fbm(x * .07, 9, z * .07, 4)) * 15 * smooth(1, 9, e);
    if (this.def.shore && !this.def.wild && !this.def.ship) { // on land the sea side falls away to the water; the land side keeps a bank of dunes
      const S = this.def.surface, dry = smooth(S - 1.5, S + 1.2, base); if (dry > 0) {
        let sea = n.u < 0 ? 1 : 0; if (n.s > this.len - .1) { const p = this.pts[this.pts.length - 1], q = (x - p.x) * Math.cos(p.a) + (z - p.z) * Math.sin(p.a); sea = smooth(.45, -.25, q / (a || 1)); }
        if (sea > 0) { const e0 = lerp(-5, 1.6, Math.max(smooth(S + 3, S + 5.5, base), smooth(this.len - this.R - 6, this.len - this.R + 2, n.s))), t = lerp(base, S - 1.4, smooth(0, 9.5, e - e0)) - Math.max(0, e - e0 - 6) * .17 + h0 * .5 * smooth(4, 12, e) + (fbm(x * .11, 1.7, z * .11, 3) * .4 + noise3(x * .5, 4, z * .5) * .05) * flat; h = lerp(h, t, dry * sea); }
      }
      if (e > 8) { const S = this.def.surface, dry = smooth(S - 1.5, S + 1.2, base) * (n.u > 0 ? 1 : 0), far = lerp(S - 5, S + 2.5 + noise3(x * .05, 3, z * .05) * 3, dry) - smooth(27, 38, e) * 8; h = lerp(h, Math.min(h, far), smooth(8, 24, e)); } // an island, not a wall
    }
    const k = this.gapMask(n.s) * (1 - smooth(w - .8, w + 2.4, a));
    return k > 0 ? lerp(h, this.low(n.s) - 17, k) : h;
  }
}

/** Height of the roof over a point beside the path, or 1e3 where there is only water above. */
export function roofY(path, x, z, n) {
  if (path.def.ship) { path.tops ||= path.def.items.filter(i => i[0] === 'cave').map(([, a, b, h]) => { let y = -1e9; for (let s = a; s <= b; s += 1) y = Math.max(y, path.floor(s)); return [a, b, y + h]; }); for (const [a, b, y] of path.tops) if (n.s >= a - 1 && n.s <= b + 1) return n.s < a + .5 || n.s > b - .5 ? Math.min(y, path.floor(n.s) + 6.4) : y; return 1e3; }
  for (const [k, s0, s1, h] of path.def.items) {
    if (k !== 'cave' || n.s < s0 - 2.2 || n.s > s1 + 2.2) continue; let top = -1e9; for (let d = -15; d <= 15; d += 3) top = Math.max(top, path.floor(clamp(n.s + d, s0, s1)) - Math.max(0, Math.abs(d) - 7) * .7);
    const a = Math.abs(n.u), w = path.width(n.s), e = Math.min(n.s - s0, s1 - n.s), out = smooth(1.6, -2.2, e), lip = out * 17; // the mouth of a cave: the roof turns up into a rock face
    return top + h - Math.pow(a / (w + 9), 2) * h * .5 * (1 - out) + noise3(x * .13, 3, z * .13) * 1.7 + noise3(x * .42, 8, z * .42) * .5 + lip;
  } return 1e3;
}
/** 0 out in the light, 1 well inside a cave. */
export function caveK(path, s) { let k = 0; for (const it of path.def.items) if (it[0] === 'cave') k = Math.max(k, smooth(it[1] - 3, it[1] + 10, s) * (1 - smooth(it[2] - 10, it[2] + 3, s))); return k; }
