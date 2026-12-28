// Proves each level can be finished: every gap and cliff has a chain of jumps, every gate has a guard,
// nothing stands over a hole, the ground is never too steep, and the path never runs into itself.
import { SPOTS, TREASURES, REACH, bed, from, upNext } from '../src/spots.js';
import { LEVELS, isOpen } from '../src/levels.js';
import { Path, roofY } from '../src/path.js';
import { solve, platforms, reach } from './solve.mjs';
import { Shaft, LIP, BREATH, wide, rate, spot, ledge } from '../src/shaft.js';
import { ROOMS, HOLES, DOORS, WAYS, DEEDS, PAGES, VALVES, YARD, LOWER as LOW, MAIN as TOP, Hull, room, beam, inner, cut } from '../src/hull.js';
import { FRIENDS, SCENES } from '../src/story.js';

let bad = 0; const fail = m => { bad++; console.error('  ✗ ' + m); }, FOES = ['heike', 'kappa', 'hoplite', 'bull', 'bellhop', 'skater', 'chimer', 'scuttler', 'jelly', 'urchin', 'spitter', 'cuda', 'piranha', 'gull', 'hermit', 'glass', 'cleaner', 'rov', 'gulper', 'tripod', 'goblin', 'crayfish', 'perch', 'pike', 'narwhal', 'walrus', 'tiger', 'barbel', 'tin'], SWIM = ['jelly', 'spitter', 'cuda', 'piranha', 'glass', 'gulper', 'tripod', 'goblin', 'perch', 'pike', 'narwhal'];
/** A dive that goes straight down: a way through every crust that you have time to reach, and nothing you want inside the stone. */
function pit(def) {
  const I = def.items, of = k => I.filter(i => i[0] === k), path = new Shaft(def), L = [...of('ledge'), ...of('check').map(i => [...i.slice(0, 3), i[3]])].map(([, d, a, r]) => ({ d, deg: a, ...ledge(d, a, r) })), P = [...of('plate'), ...of('deck')].map(([, d, x, z, r]) => ({ d, x, z, r })).sort((a, b) => a.d - b.d), on = (d, a) => L.find(l => l.d === d && l.deg === a);
  console.log(`${def.name}: ${def.deep} m straight down, ${L.length} ledges, ${P.length} crusts`);
  for (const p of P) { if (Math.hypot(p.x, p.z) + p.r > wide(p.d) - 1) fail(`the hole at ${p.d} is in the wall`); if (p.r < 2.5) fail(`the hole at ${p.d} is too small`); for (const l of L) if (Math.abs(l.d - p.d) < 3) fail(`ledge at ${l.d} is too close to the crust at ${p.d}`); }
  // Sinking without slowing down, there is time to steer from one hole to the next.
  P.forEach((p, i) => { const q = P[i - 1]; if (!q || p.d - q.d > 40) return; let t = 0; for (let d = q.d; d < p.d; d += .5) t += .5 / Math.max(2, rate(d, def.items && d > BREATH.from && d < BREATH.to ? 2 : 0)); const need = Math.hypot(p.x - q.x, p.z - q.z) - p.r - q.r + 1.2; if (need > t * 7.5) fail(`no time to get from the hole at ${q.d} to the one at ${p.d}`); });
  // However it breathes, a breath in takes you further than a breath out brings you back.
  for (let d = 15; d < def.deep; d += 5) { let y = 0; for (let t = 0; t < BREATH.beat; t += .02) y += rate(d, t) * .02; if (y < 12) fail(`you hardly sink at ${d}`); }
  const depth = of('check').map(i => i[1]); depth.forEach((d, i) => { const was = i ? depth[i - 1] : 0; if (d - was > 115 || d - was < 40) fail(`${d - was} m between clams at ${was} and ${d}`); if (path.width(d) > 14) fail(`you could miss the clam at ${d}`); });
  for (const [k, d, a, r, kind] of I) { if ((k === 'beam' || k === 'mast') && wide(d) - Math.abs(r) - kind < 4) fail(`beam at ${d} leaves no room`); if (['jelly', 'shark'].includes(k) && (k === 'shark' ? a : r) > wide(d) - 1.5) fail(`${k} at ${d} is in the wall`); if (k === 'moon' && !on(d, a) && !(r < wide(d) - 1.5)) fail(`moon at ${d} is out of reach`); if (k === 'want' && !on(d, a)) { const p = P.find(p => p.d === d), q = spot(d, a, r); if (!p || Math.hypot(q.x - p.x, q.z - p.z) < p.r + 1.5 || r > wide(d) - 2) fail(`want at ${d} has nothing to stand on`); } if (k === 'home' && !of('check').some(c => c[1] === d && c[2] === a)) fail('nobody can get home'); if (k === 'urchin' && !on(d, a) && !P.some(p => p.d === d)) fail(`urchin at ${d} hangs in the water`); }
  for (const [, d, , , , shut] of of('deck')) if (shut && !of('shark').some(s => s[4] === d && s[1] < d && s[1] > d - 9)) fail(`the hatch at ${d} is shut and nobody guards it`); for (const s of of('shark')) if (s[4] && !of('deck').some(k => k[1] === s[4] && k[5])) fail(`the shark at ${s[1]} guards nothing`);
  for (const [, d, , h] of of('riser')) if (P.some(p => p.d < d && p.d > d - h - 2)) fail(`the bubbles at ${d} hit a crust`); if (of('moon').length !== 3 || of('want').length !== 3 || !of('npc').length) fail('something is missing'); const S = SCENES[def.id]; if (!FRIENDS[def.id] || !S?.intro.length || !S.outro.length || !S.taunt || !S.lore) fail('no story');
}
/** A ship you find your own way through: whatever order you do things in, you can always finish, and never get stuck on the way. */
function hull(def) {
  const I = def.items, of = k => I.filter(i => i[0] === k), all = Object.keys(DEEDS), path = new Hull(def), where = has => { const seen = new Set(has.at); for (let n = -1; n !== seen.size;) { n = seen.size; for (const [a, b, need] of WAYS) if (seen.has(a) && (!need || has.done.has(need))) seen.add(b); } return seen; };
  console.log(`${def.name}: ${Object.keys(ROOMS).length} rooms, ${all.length} things to do, ${I.length} things in them`);
  // Every state that can be reached: a set of deeds done, and the room you are standing in.
  const start = { room: 'yard', done: new Set() }, key = s => s.room + '|' + [...s.done].sort(), seen = new Map([[key(start), start]]), next = s => [...WAYS.filter(([a, , need]) => a === s.room && (!need || s.done.has(need))).map(w => ({ room: w[1], done: s.done })), ...all.filter(d => !s.done.has(d) && DEEDS[d][0] === s.room && DEEDS[d].slice(1).every(n => s.done.has(n))).map(d => ({ room: s.room, done: new Set([...s.done, d]) }))], list = [start], back = new Map(); for (const s of list) for (const n of next(s)) { const k = key(n); (back.get(k) || back.set(k, new Set()).get(k)).add(key(s)); if (!seen.has(k)) { seen.set(k, n); list.push(n); } }
  const won = list.filter(s => s.done.has('bell')).map(key), ok = new Set(won), q = [...won]; for (const k of q) for (const p of back.get(k) || []) if (!ok.has(p)) { ok.add(p); q.push(p); } if (!won.length) fail('the bell can never be rung'); for (const s of list) if (!ok.has(key(s))) fail(`stuck in ${s.room} having done ${[...s.done].join(', ') || 'nothing'}`); for (const k of ['deck', ...Object.keys(ROOMS)]) if (!list.some(s => s.room === k)) fail(`nobody can get to the ${k}`);
  // Things are in the rooms they say, and holes and doors are between the rooms they join.
  const num = { 20: 'deck' }, at = s => s < 14 ? 'yard' : s < 30 ? 'deck' : Object.keys(ROOMS).find(k => s >= ROOMS[k].s && s < ROOMS[k].s + 14); for (const it of I) { const [k, s, x, y, z] = it; if (['hint', 'check'].includes(k)) continue; const ends = k === 'pearls' ? [[x, y, z], [it[5], it[6], it[7]]] : [[x, y, z]]; for (const [a, b, c] of ends) { const r = room(a, c, b); if (r !== at(s) && !(at(s) === 'yard' && r === 'deck')) fail(`${k} at ${a}, ${b}, ${c} is in the ${r}, not the ${at(s)}`); if (r !== 'yard' && r !== 'deck' && (a < ROOMS[r].x0 + .8 || a > ROOMS[r].x1 - .8 || Math.abs(c) > inner(a) - .7)) fail(`${k} at ${a}, ${c} is in a wall`); if (r === 'yard' && Math.hypot(a - YARD.x, c - YARD.z) > YARD.r - 2) fail(`${k} at ${a}, ${c} is out of reach`); } if (it[5] && k === 'shade' && room(x, z, y) !== it[5]) fail('a sailor haunts the wrong room'); }
  for (const k in HOLES) { const { y, at: [a, b, c, d] } = HOLES[k], m = [(a + b) / 2, (c + d) / 2]; if (b - a < 3.4 || d - c < 3.4) fail(`the ${k} is too small`); if (room(...m, y - 1.2) === room(...m, y + 1)) fail(`the ${k} leads nowhere`); const r = ROOMS[room(...m, y - 1.2)]; if (a < r.x0 + .5 || b > r.x1 - .5 || Math.max(-c, d) > inner(a) - .5) fail(`the ${k} is over a wall`); for (const p of cut([-44, 42, -13, 13], [HOLES[k].at])) if (p[0] < b && p[1] > a && p[2] < d && p[3] > c) fail('a hole is filled in'); }
  for (const k in DOORS) { const { x, y } = DOORS[k]; if (room(x - 1.5, 0, y + 1) === room(x + 1.5, 0, y + 1)) fail(`the ${k} door is in the middle of a room`); if (y === TOP ? beam(x) < 12 : inner(x) < 6) fail(`the ${k} door is too near her bow`); } for (const k in PAGES) if (!ROOMS[k]) fail(`page in ${k}`);
  if (of('moon').length !== 3 || of('want').length !== 3 || !of('npc').length || !of('home').length || of('check').length < 4) fail('something is missing'); if (new Set(VALVES).size !== 3 || path.nearest(0, 0, 0, TOP + 1).s > path.len / 2) fail('the captain is awake too early'); path.awake = true; if (path.nearest(0, 0, 0, TOP + 1).s < path.len) fail('the captain never comes'); const S = SCENES[def.id]; if (!FRIENDS[def.id] || !S?.intro.length || !S.outro.length || !S.taunt || !S.lore) fail('no story');
}
for (const def of LEVELS) {
  if (def.pit) { pit(def); continue; } if (def.hull) { hull(def); continue; }
  const path = new Path(def), ys = def.floor.map(f => f[1]), jobs = solve(path), foes = def.items.filter(i => FOES.includes(i[0]));
  console.log(`${def.name}: ${path.len} m long, ${(Math.max(...ys) - Math.min(...ys)).toFixed(0)} m between lowest and highest ground, ${jobs.length} crossings`);
  for (const j of jobs) { if (!j.ok) fail(`${j.kind} at ${j.a.toFixed(0)} cannot be crossed`); for (const p of j.lost) fail(`${p.k} at ${p.s.toFixed(1)} is unreachable`); }
  for (const it of def.items) {
    const [k, s] = it; if (k === 'gate' && !foes.some(e => e[1] >= it[2] && e[1] <= it[3])) fail(`gate at ${s} guards nobody`);
    if ((FOES.includes(k) || k === 'check' || k === 'razor' || k === 'mimic' || k === 'mine' || k === 'moray') && path.gap(s)) fail(`${k} at ${s} hangs over a gap`);
    if (!def.shore && ['rock', 'knot', 'coral', 'leaf', 'move', 'lava', 'raft'].includes(k) && it[3] > def.surface - 3.5) fail(`${k} at ${s} is too close to the surface`);
  }
  for (const [k, s, , y, , h] of def.items) if (k === 'float' && y + h > def.surface - 3.5) fail(`lift at ${s} swims out of the water`);
  const caves = def.items.filter(i => i[0] === 'cave'); for (const [, s0, s1] of caves) for (let s = s0 + 2; s < s1 - 2; s += 1) for (const u of [-6, 0, 6]) { const q = path.P(s, u), y = roofY(path, q.x, q.z, { s, u }) - path.floor(s); if (y < 6) { fail(`cave roof at ${s.toFixed(0)} is only ${y.toFixed(1)} m up`); s = 1e9; break; } }
  for (const p of platforms(path)) for (const [x, y, z] of p.pts) { const n = path.nearest(x, z), up = roofY(path, x, z, n) - y - (p.lift || 0); if (up < 3.4) fail(`${p.k} at ${p.s.toFixed(1)} has only ${up.toFixed(1)} m of headroom`); }
  for (const [k, s] of def.items) if (k === 'spike' && (path.gap(s) || !caves.some(c => s > c[1] + 3 && s < c[2] - 3))) fail(`stalactite at ${s} has nothing to hang from, or nothing to land on`);
  if (def.shore && !def.wild) { // some of it stands out of the water, so what lives where has to add up
    for (const it of def.items) { const [k, s] = it, y = path.floor(s) - def.surface; if (SWIM.includes(k) && y > -3.2) fail(`${k} at ${s} is stranded`); if (k === 'gull' && y < 0) fail(`gull at ${s} is under water`); if (k === 'surf' && (y < 0 || path.floor(it[2]) < def.surface || path.floor(it[2]) > def.surface + 3)) fail(`waves at ${s} have no beach to run up`); if (['leaf', 'coral', 'bounce', 'bounceon'].includes(k) && it[3] > def.surface - .5) fail(`${k} at ${s} grows out of the water`); }
    for (const [a, b] of def.gaps) { const l = Math.min(path.floor(a), path.floor(b)) - def.surface, h = Math.max(path.floor(a), path.floor(b)) - def.surface; if (l < .8 && h > -1) fail(`gap at ${a} is half in the water`); }
    if (!ys.some(y => y > def.surface + 1) || !ys.some(y => y < def.surface - 4)) fail('a shoreline needs both land and water');
  } else if (!def.wild && (Math.max(...ys) > def.surface - 7)) fail('ground comes too close to the surface');
  for (let s = 2; s < path.len - path.R; s += .5) { if (path.gapMask(s - 1) || path.gapMask(s + 1)) continue; const cliff = def.climbs.some(([a, b]) => s > a - 2 && s < b + 2) || Math.abs(path.floor(s + 3) - path.floor(s - 2)) > 4; if (cliff) continue; const a = path.P(s), b = path.P(s + 1), d = Math.abs(path.height(b.x, b.z) - path.height(a.x, a.z)); if (d > 1.05) { fail(`ground at ${s} is too steep (${d.toFixed(2)})`); break; } }
  for (let i = 0; i < path.pts.length; i += 8) for (let k = i + 160; k < path.pts.length; k += 8) if (Math.hypot(path.pts[i].x - path.pts[k].x, path.pts[i].z - path.pts[k].z) < 45) { fail(`path meets itself near ${i / 2} and ${k / 2}`); i = 1e9; break; }
  for (const p of platforms(path)) for (const [x, , z] of p.pts) { const n = path.nearest(x, z), over = Math.abs(n.u) - path.width(n.s) - path.edge; if (over > 0) fail(`${p.k} at ${p.s.toFixed(1)} is ${over.toFixed(1)} m out of reach at the side`); }
  // Leaf roads: every leaf can be reached from the cliff they start at, and a road never starts from the valley floor.
  const leaves = def.items.filter(i => i[5] === 'road').map(i => ({ s: i[1], r: i[4], y: i[3], p: path.P(i[1], i[2]) })), can = (a, b) => Math.hypot(a.p.x - b.p.x, a.p.z - b.p.z) - (a.r || 0) - (b.r || 0) <= reach(Math.max(-4, b.y - a.y)); if (leaves.length) {
    const top = def.downs.map(d => d[0]).filter(s => s < Math.min(...leaves.map(l => l.s))).pop(), seen = [-3, 0, 3].map(u => ({ s: top, y: path.floor(top), p: path.P(top, u) })); for (let i = 0; i < seen.length; i++) for (const l of leaves) if (!seen.includes(l) && can(seen[i], l)) seen.push(l);
    for (const l of leaves) if (!seen.includes(l)) fail(`leaf at ${l.s.toFixed(1)} can't be reached from the road`);
  }
  for (const [k, s, u, y] of def.items) if (k === 'crack' || (k === 'sign')) { const p = path.P(s, u), h = path.height(p.x, p.z); if (path.gap(s - 3) || path.gap(s + 3) || Math.abs(h - path.floor(s)) > 1.6 || Math.abs(u) > path.width(s) - .5) fail(`${k} at ${s.toFixed(1)} is not on level ground`); if (def.items.some(i => ['npc', 'home', 'want', 'razor', 'mine', 'moray', 'mimic', 'log', 'bounce', 'power', 'slide'].includes(i[0]) && Math.hypot(i[1] - s, i[2] - u) < 3.2)) fail(`${k} at ${s.toFixed(1)} is on top of something`); if (k === 'sign' && def.id !== 'river' && !['koi', 'atlantis', 'delta', 'reef', 'mekong', 'fjord', 'tarn', 'arctic', 'lake', 'rig', 'trench'].includes(def.id)) fail('a ledge for Fugu comes before Fugu'); }
  if (def.items.some(i => i[3] === 'late' && !def.items.some(g => g[0] === 'gate' && i[1] >= g[2] && i[1] <= g[3]))) fail('a second wave with no gate to call it');
  // Boulders need an open slope with room to step aside, going up all the way.
  for (const [k, s0, s1, lanes] of def.items) if (k === 'roll' || k === 'bottles') { if (k === 'roll' && path.floor(s1) < path.floor(s0) + 2) fail(`boulders at ${s0} would have to roll uphill`); for (let s = s0; s <= s1; s++) if (path.gap(s) || path.width(s) < 7) { fail(`${k} at ${s0} have no room at ${s}`); break; } if (lanes.some(u => Math.abs(u) > 6.5)) fail(`${k} at ${s0} leave the path`); if (def.items.some(i => i[1] > s0 && i[1] < s1 && !['pearls', 'hint'].includes(i[0]))) fail(`something stands in the way of the ${k} at ${s0}`); }
  // On board: the ship is dead straight, blades leave room to stand between them, and a row of presses always leaves a way round or a moment to pass.
  if (def.ship) { const a = path.at(def.ship).a, chops = def.items.filter(i => i[0] === 'chop'), rows = [...new Set(chops.map(c => c[1]))].sort((x, y) => x - y); if (path.pts.some((q, i) => i / 2 > def.ship && Math.abs(q.a - a) > 1e-6)) fail('the ship is bent'); if (!def.items.some(i => i[0] === 'haul' && i[1] < def.ship - 6 && i[1] > def.ship - 40)) fail('no net to get on board with'); rows.forEach((s, i) => { if (i && s - rows[i - 1] < 6) fail(`no room to wait before the blade at ${s}`); if (path.gap(s - 4) || path.gap(s + 4)) fail(`blade at ${s} is at the edge of a gap`); }); for (const [k, s0, s1, u, hw, v] of def.items) if (k === 'belt' && (path.gap(s0) || path.gap(s1) || Math.abs(v) > 6 || Math.abs(u) + hw > path.width((s0 + s1) / 2) + .2)) fail(`belt at ${s0} doesn't fit`); }
  // Nobody walks round a machine: every row of blades or presses reaches as far to the side as a hero can.
  for (const s of new Set(def.items.filter(i => i[0] === 'chop').map(i => i[1]))) { const edge = path.width(s) + path.edge, row = def.items.filter(i => i[0] === 'chop' && i[1] === s).map(i => [i[2] - i[3] - .35, i[2] + i[3] + .35]).sort((a, b) => a[0] - b[0]); let at = -edge; for (const [a, b] of row) if (a <= at + .01) at = Math.max(at, b); if (at < edge) fail(`you can walk round the machine at ${s.toFixed(0)} (${at.toFixed(1)} of ${edge.toFixed(1)})`); if (!def.items.some(i => i[0] === 'line' && s > i[1] && s < i[2])) fail(`machine at ${s.toFixed(0)} is on no line`); }
  const clams = def.items.filter(i => i[0] === 'check' || i[0] === 'chamber').map(i => i[1]).sort((a, b) => a - b); clams.forEach((s, i) => { if (i && s - clams[i - 1] < 15) fail(`checkpoints at ${clams[i - 1].toFixed(0)} and ${s.toFixed(0)} are next to each other`); });
  // The searching light: always a rock to run to, and nothing else going on.
  for (const [k, s0, s1] of def.items) if (k === 'search') { const rocks = def.items.filter(i => i[0] === 'rock' && i[1] > s0 && i[1] < s1).map(i => i[1]).sort((a, b) => a - b), at = [s0, ...rocks, s1]; for (let i = 1; i < at.length; i++) if (at[i] - at[i - 1] > 10) fail(`no cover between ${at[i - 1].toFixed(0)} and ${at[i].toFixed(0)}`); if (foes.some(e => e[1] > s0 && e[1] < s1)) fail(`the light at ${s0} has company`); }
  // Things in the way of the raft come one at a time, with time to land in between.
  for (const [k, s, , , , len, , , things] of def.items) if (k === 'raft') things.forEach(([kind, d], i) => { if (d < 12 || d > len - 6 || (i && d - things[i - 1][1] < 9)) fail(`${kind} at ${d} on the raft at ${s.toFixed(0)} comes too soon`); });
  // White water: always downhill, a clear lane past every set of stones, and time to land between one thing and the next.
  for (const [k, s0, s1, things] of def.items) if (k === 'rapids') { const rows = [...new Set(things.map(t => t[1]))].sort((a, b) => a - b); rows.forEach((d, i) => { if (i && d - rows[i - 1] < 10) fail(`rapids at ${s0}: ${d} comes too soon`); if (s0 + d > s1 - 2) fail(`rapids at ${s0}: ${d} is past the end`); const w = path.width(s0 + d) - .8, at = [-w - 1.35, ...things.filter(t => t[1] === d && t[0] === 'stone').map(t => t[2]).sort((a, b) => a - b), w + 1.35]; if (Math.max(...at.slice(1).map((u, j) => u - at[j])) < 5) fail(`rapids at ${s0}: no way past the stones at ${d}`); }); if (path.floor(s1) > path.floor(s0) - 3) fail(`rapids at ${s0} don't go down`); }
  // Shells to slide down: both mouths on level ground clear of things, no gate or checkpoint order broken, and always downhill.
  for (const [k, s0, s1, u0, u1] of def.items) if (k === 'slide') {
    if (path.floor(s1) > path.floor(s0) - 4) fail(`slide at ${s0} doesn't go down`); if (def.items.some(i => i[0] === 'gate' && i[1] > s0 && i[1] < s1)) fail(`slide at ${s0} skips a gate`);
    for (const [s, u] of [[s0, u0], [s1, u1]]) { if (path.gap(s - 2) || path.gap(s + 2)) fail(`slide mouth at ${s} is over a gap`); const p = path.P(s, u), y = path.height(p.x, p.z); if (Math.abs(u) > path.width(s) - 1.5 || Math.abs(y - path.floor(s)) > 1.5) fail(`slide mouth at ${s} is not on the path`); for (const it of def.items) if (['npc', 'home', 'want', 'razor', 'mine', 'moray', 'mimic', 'rock', 'coral', 'power'].includes(it[0]) && Math.hypot(it[1] - s, it[2] - u) < 3) fail(`slide mouth at ${s} is on top of a ${it[0]}`); }
  }
  // Friends and what they ask for: on solid, even ground you can walk to, clear of anything that hurts, and before the last clam.
  const F = FRIENDS[def.id], wants = def.items.filter(i => i[0] === 'want'), S = SCENES[def.id]; if (!F || !S?.intro.length || !S.outro.length || !S.taunt || !S.lore) fail('no story'); if (wants.length !== (F.type === 'lead' ? 1 : 3)) fail(`${F.name} asks for ${wants.length} things`);
  for (const [k, s, u] of def.items) if (['npc', 'home', 'want'].includes(k)) {
    if (path.gap(s - 1.5) || path.gap(s + 1.5)) fail(`${k} at ${s} is over a gap`); if (Math.abs(u) > path.width(s) - .2) fail(`${k} at ${s} is off the path (${path.width(s).toFixed(1)} m wide)`); const p = path.P(s, u), y = path.height(p.x, p.z); if (Math.abs(y - path.floor(s)) > 2) fail(`${k} at ${s} stands ${(y - path.floor(s)).toFixed(1)} m off the floor`); if (def.climbs.some(([a, b]) => s > a - 1.5 && s < b + 1.5) || def.downs.some(([a, b]) => s > a - 1.5 && s < b + 1.5)) fail(`${k} at ${s} is on a cliff`);
    for (const it of def.items) if (['razor', 'mine', 'moray', 'mimic', 'rock', 'knot', 'coral', 'log', 'bounce', 'power', 'check'].includes(it[0]) && it[0] !== 'check' && Math.hypot(it[1] - s, it[2] - u) < 2.4 + (typeof it[4] === 'number' && !['mine', 'moray', 'razor'].includes(it[0]) ? it[4] - 1 : 0)) fail(`${k} at ${s} is on top of ${it[0]} at ${it[1]}`);
  }
  if (def.items.filter(i => i[0] === 'moon').length !== 3) fail(`expected 3 moon shells, found ${def.items.filter(i => i[0] === 'moon').length}`);
}
// Atlantis: mirrors stand on open ground within sight of each other and before their door, nobody can walk past a door, and a column always comes down on the far side.
for (const def of LEVELS) {
  const p = def.pit || def.hull ? null : new Path(def); for (const [k, s, u, more, ds] of def.items) if (k === 'sunbeam') {
    const at = [[s, u], ...more.map(([a, b]) => [s + a, b])], door = s + ds; at.forEach(([a, b], i) => { if (p.gap(a - 2) || p.gap(a + 2) || Math.abs(b) > p.width(a) - 1 || Math.abs(p.height(p.P(a, b).x, p.P(a, b).z) - p.floor(a)) > 1.2) fail(`mirror at ${a} is not on open ground`); if (a > door - 3) fail(`mirror at ${a} is behind its door`); if (def.items.some(o => ['npc', 'want', 'crack', 'power', 'rock', 'topple'].includes(o[0]) && Math.hypot(o[1] - a, o[2] - b) < 2.6)) fail(`something stands in front of the mirror at ${a}`);
      const n = at[i + 1]; if (n) { const A = p.P(a, b), B = p.P(...n), h = p.height(A.x, A.z) + 2.7, h2 = p.height(B.x, B.z) + 2.7; for (let t = .1; t < 1; t += .1) if (p.height(A.x + (B.x - A.x) * t, A.z + (B.z - A.z) * t) > h + (h2 - h) * t - .6) { fail(`no line of sight from the mirror at ${a}`); break; } } }); if (def.items.some(i => ['npc', 'want', 'home', 'power', 'check'].includes(i[0]) && Math.abs(i[1] - door) < 2.5)) fail(`something is stuck in the door at ${door}`); if (def.items.some(i => i[0] === 'check' && i[1] > s - 2 && i[1] < door)) fail(`a clam between the mirrors at ${s}`);
  } else if (k === 'topple') { const g = def.gaps.find(([a]) => a > s && a - s < 4), a = p.at(s), len = def.items.find(i => i[0] === 'topple' && i[1] === s)[5], x = u => p.nearest(p.P(s, 0).x + Math.sin(a.a) * u, p.P(s, 0).z - Math.cos(a.a) * u); if (!g) fail(`column at ${s} stands by no gap`); else { const e = x(len - .5), rock = def.items.some(i => i[0] === 'rock' && Math.hypot(i[1] - e.s, i[2] - e.u) < i[4] + 1); if (!rock && (e.s < g[1] + .4 || Math.abs(e.u) > p.width(e.s) || Math.abs(p.floor(g[1] + 1) - p.floor(s)) > .6)) fail(`column at ${s} comes down short`); } }
}
// The crystal route opens off the ice. It never locks the original route to the finale.
{
  const bonus = LEVELS.find(l => l.id === 'geode'), last = LEVELS.find(l => l.last);
  const old = LEVELS.filter(l => !l.last && !l.optional).map(l => l.id);
  if (!isOpen(last, { cleared: old })) fail('bonus dive blocks the Cold Trench');
  if (isOpen(last, { cleared: [...old.slice(1), bonus.id] })) fail('bonus dive replaces a required boss');
  if (isOpen(bonus, { cleared: [] }) || !isOpen(bonus, { cleared: ['arctic'] })) fail('wrong Geode unlock');
  if (bonus.items.some(([k]) => ['spike', 'cavein'].includes(k))) fail('Mekong hazards in the Geode');
  const banks = bonus.items.filter(([k]) => k === 'chord');
  if (!banks.length || banks[0][3] || !banks.some(i => i[3])) fail('show a safe crystal sequence before the waves');
  const p = new Path(bonus);
  for (const [, s] of banks) for (const offset of [0, 3, 6]) if (p.gap(s + offset)) fail('crystal bank over a gap');
  const keys = bonus.items.filter(it => it[0] === 'rock' && it[6] === 'key');
  if (keys.length !== 3 || bonus.items.filter(it => it[0] === 'moon' && it[4] === 'choir').length !== 1) fail('incomplete Geode moon puzzle');
  for (const [, s, u, y, r] of keys) {
    const q = p.P(s, u);
    if (p.gap(s) || reach(y - p.height(q.x, q.z)) < r) fail(`gold pillar at ${s} cannot be played from the ground`);
  }
  for (const [k, s] of bonus.items) {
    if (k === 'swingBell' && (p.gap(s) || p.width(s) < 9)) fail(`no room for the bell to swing at ${s}`);
    if (k === 'eelBed' && (p.gap(s) || p.gap(s + 13))) fail(`eel bed over a gap at ${s}`);
  }
}
// The map: every dive has a place, nothing overlaps, and you can walk between all of them with any hero.
{
  const say = m => { console.log('  ✗ map: ' + m); bad++; }, P = LEVELS.map(l => { const p = SPOTS[l.id]; if (!p) say(`${l.id} has no place`); return { id: l.id, ...p }; }), T = TREASURES.map(t => ({ id: t.hero + '’s treasure', ...t })), all = [...P, ...T];
  if (Object.keys(SPOTS).length !== LEVELS.length) say('a place without a dive'); if (new Set(TREASURES.map(t => t.hero)).size !== TREASURES.length) say('two treasures for one hero');
  all.forEach((a, i) => { if (Math.hypot(a.x, a.z) > REACH - 6) say(`${a.id} is too close to the edge`); for (const b of all.slice(i + 1)) { const d = Math.hypot(a.x - b.x, a.z - b.z); if (d < (T.includes(a) || T.includes(b) ? 19 : 27)) say(`${a.id} and ${b.id} are ${d.toFixed(0)} m apart`); } });
  for (const a of all) for (let i = 0; i < 12; i++) { const h = bed(a.x + Math.cos(i) * 4, a.z + Math.sin(i) * 4); if (Math.abs(h - bed(a.x, a.z)) > .8) { say(`the ground at ${a.id} isn’t level`); break; } }
  for (let x = -REACH + 8; x < REACH - 8; x += 2) for (let z = -REACH + 8; z < REACH - 8; z += 2) if (Math.hypot(x, z) < REACH - 8 && Math.hypot(bed(x + .5, z) - bed(x - .5, z), bed(x, z + .5) - bed(x, z - .5)) > .7) say(`too steep to walk at ${x}, ${z}`);
  for (const l of LEVELS) if (!from(l.id, LEVELS) && l.id !== 'kelp') say(`no road to ${l.id}`);
  // Played in the order the map suggests, there is always a next dive until the last one is done.
  const S = { cleared: [] }; for (let n = 0; n < LEVELS.length; n++) { const id = upNext(LEVELS, S, isOpen); if (!id) { say(`nowhere to go after ${S.cleared.length} dives`); break; } S.cleared.push(id); } if (upNext(LEVELS, S, isOpen)) say('there is a next dive when all are done');
}
console.log(bad ? `${bad} problem(s)` : 'All levels can be finished.'); process.exit(bad ? 1 : 0);
