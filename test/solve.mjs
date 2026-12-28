// Finds a chain of jumps across every gap and up every cliff, or reports that there isn't one.
import { JUMP, BUOY } from '../src/data.js';
const G = JUMP.gravity, v1 = JUMP.first, v2 = JUMP.second, rise = v => v * v / (2 * G), top = rise(v1) + rise(v2);
/** Horizontal reach of a full double jump landing dy higher, with 20% kept in reserve. */
export const reach = dy => dy > top - .5 ? -1 : .8 * JUMP.speed * (v1 / G + v2 / G + Math.sqrt(2 * (top - dy) / G));

/** The same, starting at y0 in a lake with salt water below `salt`. Flown step by step, because you can cross the line on the way. */
const flown = new Map();
export function wetReach(dy, y0, salt) {
  const key = dy.toFixed(1) + '|' + (y0 - salt).toFixed(1); if (flown.has(key)) return flown.get(key); const dt = .005; let y = y0, v = v1, t = 0, kick = true, hi = y0; for (; t < 6; t += dt) { if (v <= 0 && kick) { v = v2; kick = false; } v -= G * (y < salt ? BUOY : 1) * (v < 0 ? 1.12 : 1) * dt; y += v * dt; hi = Math.max(hi, y); if (!kick && v < 0 && y <= y0 + dy) break; }
  const r = dy > hi - y0 - .5 ? -1 : .8 * JUMP.speed * t; flown.set(key, r); return r;
}
export function rootPoints(path, it, n = 10) { // the walkable line along the top of a root
  const [, s0, u0, y0, s1, u1, y1, lift] = it, a = path.P(s0, u0), b = path.P(s1, u1), out = []; for (let i = 0; i <= n; i++) { const t = i / n; out.push([a.x + (b.x - a.x) * t, y0 + (y1 - y0) * t + lift * 4 * t * (1 - t), a.z + (b.z - a.z) * t]); } return out;
}
export function platforms(path) {
  const out = [], bounce = path.def.items.filter(i => i[0] === 'bounceon' || i[0] === 'vent');
  for (const it of path.def.items) {
    if (it[5] === 'road' || it[5] === 'ledge') continue; // extra routes, proved on their own
    const [k, s, u, y] = it, w = path.P(s, u), p = { it, k, s, u, r: it[4], pts: [[w.x, y, w.z]], lift: 0 };
    if (k === 'log') p.r = it[5] / 2; else if (k === 'topple') { p.pts = []; const o = path.at(s); for (let q = 0; q <= it[5]; q += 1.5) p.pts.push([w.x + Math.sin(o.a) * q, y + it[4] - .35, w.z - Math.cos(o.a) * q]); p.s1 = s + it[5]; p.r = it[4] * .9; } else if (k === 'move' || k === 'raft') { const e = path.P(s + it[5], u + it[6]); p.pts.push([e.x, y + it[7], e.z]); p.s1 = s + it[5]; }
    else if (k === 'float') { p.enter = p.pts; p.pts = [...p.pts, [w.x, y + it[5], w.z]]; } // you board it low and may leave it anywhere on the way up
    else if (k === 'root' || k === 'pipe') { p.pts = rootPoints(path, it); p.r = it[8]; p.s1 = it[4]; } else if (k === 'bounce') { p.pts = [[w.x, path.floor(s), w.z]]; p.r = 1.6; p.lift = it[3] ** 2 / (2 * G); }
    else if (!['topple', 'rock', 'knot', 'coral', 'leaf', 'lava'].includes(k)) continue;
    const b = bounce.find(b => Math.abs(b[1] - s) < 1 && Math.abs(b[2] - u) < 1); if (b) p.lift = b[0] === 'vent' ? b[4] : b[4] ** 2 / (2 * G); out.push(p);
  }
  return out;
}
/** What currents do to a jump: with you they add to it, against or across you they take some away. Counted a little worse than it is. */
function carried(path, n, m, up, y0) {
  let far = path.def.salt === undefined ? reach(up) : wetReach(up, y0, path.def.salt), slow = 1; if (far < 0) return far; const air = far / (.8 * JUMP.speed), on = Math.sign(m.s - n.s);
  for (const [k, s0, s1, v] of path.def.items) { if (k !== 'stream' && k !== 'drift') continue; const lo = Math.max(s0 + 1, Math.min(n.s, m.s)), hi = Math.min(s1 - 1, Math.max(n.s, m.s)); if (hi <= lo) continue; if (k === 'drift') slow = Math.min(slow, Math.sqrt(1 - (v / JUMP.speed) ** 2)); else { const part = (hi - lo) / Math.abs(m.s - n.s), a = v * on * air; far += a > 0 ? a * .65 * part : a; } }
  return far * slow;
}
export function solve(path) {
  const all = platforms(path), jobs = [...path.def.gaps.map(([a, b]) => ({ kind: 'gap', a, b, from: a - 6, to: b + 3 })), ...path.def.climbs.map(([a, b]) => ({ kind: 'cliff', a, b, from: a - 18, to: b }))].sort((x, y) => x.a - y.a);
  for (const j of jobs) {
    const ground = (s, us) => ({ s, r: 0, lift: 0, pts: us.map(u => { const p = path.P(s, u); return [p.x, path.floor(s), p.z]; }) }), us = [-5, -2.5, 0, 2.5, 5], start = ground(j.a, us), goal = ground(j.b, us); if (j.kind === 'cliff') for (let s = j.from; s < j.a - 1; s += 2) start.pts.push(...ground(s, us).pts);
    const nodes = [...all.filter(p => p.s > j.from && p.s < j.to), goal], prev = new Map([[start, null]]), cost = new Map([[start, 0]]), q = new Set([start]); // easiest route first: many small hops beat one long leap
    const hop = (n, m) => { let best = Infinity; for (const p of n.pts) for (const o of m.enter || m.pts) { const d = Math.max(0, Math.hypot(p[0] - o[0], p[2] - o[2]) - n.r - m.r), up = Math.max(-4, o[1] - p[1] - n.lift); if (d <= carried(path, n, m, up, p[1] + n.lift)) best = Math.min(best, .2 + d * d + 2 * Math.max(0, up) ** 2); } return best; };
    while (q.size) { const n = [...q].reduce((a, b) => cost.get(b) < cost.get(a) ? b : a); q.delete(n); if (n !== goal) for (const m of nodes) { const c = cost.get(n) + hop(n, m); if (c < (cost.get(m) ?? Infinity)) { cost.set(m, c); prev.set(m, n); q.add(m); } } }
    j.ok = prev.has(goal); j.lost = nodes.filter(m => !prev.has(m) && m !== goal); j.chain = []; if (j.ok) for (let n = prev.get(goal); n && n !== start; n = prev.get(n)) j.chain.unshift(n);
  }
  return jobs;
}
