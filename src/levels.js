// Level data. `Dive` walks forward segment by segment, so heights stack up as they would on a map:
// s is metres along the path, u metres to the right, and y is measured from the start of the segment.
import { keyed } from './path.js';

const PAL = {
  city: { ink: .24, deep: 0x0a3440, mid: 0x3a7a80, glow: 0xffdcae, sun: 0xffc78a, sunI: 3.5, amb: 1.1, fog: .016, sandA: 0xe0c498, sandB: 0xb0946c, rock: 0x857a70, moss: 0x7a8a4a, sunDir: [.62, .66, -.5], sunSeen: [.62, .2, -1], rays: .28, caustic: .7, web: [1.2, .3], skyA: 0x4a6ea8, skyB: 0xf6c79c, haze: .0021 },
  koi: { ink: .2, deep: 0x0e3f48, mid: 0x4fa892, glow: 0xffe6ea, sun: 0xffe8d8, sunI: 2.9, amb: 1.05, fog: .012, sandA: 0xcfc6ae, sandB: 0x8c8672, rock: 0x7c847c, moss: 0x7aa83c, sunDir: [.45, 1, .3], sunSeen: [.4, .5, 1], rays: 1.1, caustic: 1.2, web: [.9, .6] },
  ghost: { ink: .22, deep: 0x04141f, mid: 0x175060, glow: 0x9adcd8, sun: 0xd4ece8, sunI: 1.9, amb: .75, fog: .0145, sandA: 0xb0aa98, sandB: 0x64645c, rock: 0x5a605e, moss: 0x5a6660, sunDir: [-.4, 1, .45], sunSeen: [-.4, .5, -1], rays: .8, caustic: .55, web: [.7, .5] },
  atlantis: { deep: 0x07305a, mid: 0x2a93b8, glow: 0xdcfff0, sun: 0xffecc4, sunI: 2.5, amb: .85, fog: .0105, sandA: 0xc4b48e, sandB: 0x8a7a5a, rock: 0xb4aea0, moss: 0x6f9c80, sunDir: [.45, 1, -.4], sunSeen: [.35, .45, -1], rays: 1.2, caustic: 1.35, web: [1, .85] },
  geode: { deep: 0x110929, mid: 0x423574, glow: 0xffaddc, sun: 0xffdbef, sunI: 2.5, amb: .95, fog: .016, sandA: 0xb9a4cd, sandB: 0x675985, rock: 0x463559, moss: 0x6094aa, sunDir: [.45, 1, -.53], sunSeen: [.3, .46, -1], rays: .8, caustic: .65, web: [.65, .8] },
  mekong: { ink: .14, deep: 0x0c1c14, mid: 0x5a7a48, glow: 0xf4e8a8, sun: 0xffe8b8, sunI: 3.3, amb: 1, fog: .0135, sandA: 0xc09a68, sandB: 0x7c5c3c, rock: 0x7a6a54, moss: 0x5a6a34, sunDir: [-.32, 1, -.45], sunSeen: [-.3, .42, -1], rays: 1, caustic: 1.1, web: [.85, .6] },
  lake: { ink: .3, deep: 0x04424e, mid: 0x1fa49a, glow: 0xd4fbe6, salt: 0x3f9a62, sun: 0xfff4d8, sunI: 2.8, amb: .95, fog: .0105, sandA: 0xb4ab8e, sandB: 0x7e7862, rock: 0x8d8c84, moss: 0x74836a, sunDir: [.34, 1, -.4], sunSeen: [.32, .44, -1], rays: 1, caustic: .95, web: [.7, .5], far: 1 },
  kelp: { deep: 0x032b3c, mid: 0x0b7488, glow: 0x9be8dc, sun: 0xffe6a6, sunI: 3.1, amb: .8, fog: .0135, sandA: 0xcdb587, sandB: 0x877652, rock: 0x74676c, moss: 0x7a4a5e, sunDir: [.3, 1, -.62], sunSeen: [.42, .36, -1], rays: 1, caustic: .95, web: [.75, .75] },
  mangrove: { ink: .14, deep: 0x0a2620, mid: 0x2c7360, glow: 0xe4eeb0, sun: 0xffe2a0, sunI: 3.2, amb: .95, fog: .0145, sandA: 0x9a8058, sandB: 0x5a4630, rock: 0x4a3826, moss: 0x5f6a2c, sunDir: [-.35, 1, -.5], sunSeen: [-.36, .4, -1], rays: .85, caustic: 1.25, web: [1, .5] },
  shore: { ink: .26, deep: 0x06405c, mid: 0x1c9cb0, glow: 0xc4f4e6, sun: 0xffe2b8, sunI: 2.9, amb: .75, fog: .0135, sandA: 0xe6cfa2, sandB: 0xbf9f74, rock: 0x857a70, moss: 0xa8946a, sunDir: [-.62, .62, -.5], sunSeen: [-.6, .34, -.72], rays: .55, caustic: 1.25, web: [1.3, .25], skyA: 0x2a78c4, skyB: 0xbfdcea },
  rig: { ink: .13, deep: 0x04181c, mid: 0x1c5c62, glow: 0xc8ecd4, sun: 0xffe0b0, sunI: 2.2, amb: .85, fog: .0145, sandA: 0x8c8a74, sandB: 0x55594c, rock: 0x4a5250, moss: 0x5a6a50, sunDir: [-.3, 1, -.45], sunSeen: [-.3, .5, -1], rays: .8, caustic: .55, web: [.8, .7] },
  river: { ink: .16, deep: 0x141a08, mid: 0x7d7c26, glow: 0xfff0b0, sun: 0xffeec4, sunI: 3.4, amb: 1.05, fog: .0128, sandA: 0xc8a468, sandB: 0x846038, rock: 0x5a4028, moss: 0x55702a, sunDir: [.38, 1, -.5], sunSeen: [.34, .42, -1], rays: 1, caustic: 1.15, web: [.85, .55] },
  reef: { ink: .34, deep: 0x05397c, mid: 0x1390bd, glow: 0xbdf0fb, sun: 0xfff2d2, sunI: 2.7, amb: .85, fog: .0112, sandA: 0xdcbf8c, sandB: 0xb08f62, rock: 0x86646c, moss: 0xa85a74, sunDir: [.35, 1, -.2], caustic: 1.15, web: [1.15, .45], far: 1 },
  fjord: { ink: .24, deep: 0x04242e, mid: 0x1d6f74, glow: 0xc4ecdc, sun: 0xffe6bc, sunI: 2.9, amb: .85, fog: .0125, sandA: 0x9a9a8c, sandB: 0x5e6460, rock: 0x6c727a, moss: 0x4f6a32, sunDir: [-.5, .72, -.5], sunSeen: [-.5, .36, -.8], rays: .8, caustic: .8, web: [.9, .5], skyA: 0x2f74bc, skyB: 0xd2e4ec },
  trawler: { ink: .2, deep: 0x052a36, mid: 0x1f6a74, glow: 0xb4dcd8, sun: 0xffd9a8, sunI: 2.8, amb: .9, fog: .0135, sandA: 0xa8a490, sandB: 0x6c6c60, rock: 0x6a7076, moss: 0x5a6a48, sunDir: [-.55, .7, -.35], sunSeen: [-.55, .24, -.8], rays: .7, caustic: .8, web: [.9, .5], skyA: 0x2c6ca8, skyB: 0xd8e2e6 },
  tarn: { ink: .18, deep: 0x1a0f06, mid: 0x8a5a1e, glow: 0xf4d490, sun: 0xffe6b4, sunI: 3, amb: 1, fog: .0135, sandA: 0x9a7a4c, sandB: 0x4e3a22, rock: 0x7c7872, moss: 0x5e6a2a, sunDir: [.42, 1, -.4], sunSeen: [.4, .4, -1], rays: 1, caustic: 1.1, web: [.85, .55] },
  arctic: { ink: .22, deep: 0x04263e, mid: 0x2f8ab4, glow: 0xbfe8f8, sun: 0xffeedd, sunI: 2.1, amb: .85, fog: .012, sandA: 0x8298a4, sandB: 0x465c6a, rock: 0xa4c8dc, moss: 0xe8f6fc, sunDir: [-.4, 1, -.45], sunSeen: [-.42, .34, -1], rays: 1, caustic: .8, web: [.7, .5] },
  delta: { ink: .2, deep: 0x123a34, mid: 0x5aa07a, glow: 0xfbeaa8, sun: 0xffeccb, sunI: 3, amb: 1.05, fog: .0125, sandA: 0xc8905a, sandB: 0x7c4c2c, rock: 0x9a6248, moss: 0x7c8a40, sunDir: [-.45, 1, .3], sunSeen: [-.4, .5, 1], rays: 1, caustic: 1.2, web: [.9, .6] },
  hole: { ink: .3, deep: 0x02245a, mid: 0x1583c4, glow: 0xb8ecfa, sun: 0xfff2d8, sunI: 2.9, amb: .95, fog: .0098, sandA: 0xe0cda2, sandB: 0xb09a74, rock: 0xc0ae92, moss: 0x7c6a62, sunDir: [.22, 1, .3], sunSeen: [.3, .5, 1], rays: 1, caustic: 1.1, web: [1.1, .5], far: 1 },
  trench: { ink: .07, deep: 0x02040f, mid: 0x0b1a3e, glow: 0x264f9c, sun: 0x86a8ff, sunI: .6, amb: .4, fog: .0175, sandA: 0x5b6480, sandB: 0x2c3350, rock: 0x272c42, moss: 0x1e5a70, sunDir: [.15, 1, -.3], rays: 0, caustic: 0 },
};


const Y = { topple: [3], rock: [3], knot: [3], coral: [3], leaf: [3], move: [3], log: [3], moon: [3], power: [3], bounceon: [3], float: [3], vent: [3], jet: [3], root: [3, 6], pipe: [3, 6], lava: [3], raft: [3], pearls: [6, 7] };
const SPAN = ['rake', 'feed', 'crane', 'hanabi', 'belt', 'ice', 'rapids', 'roll', 'bottles', 'search', 'slide', 'cavein', 'stream', 'drift', 'surf', 'tunnel', 'cave', 'line', 'ruin', 'herd', 'fruit']; // these run from one s to another
class Dive {
  constructor() { this.s = 0; this.y = 0; this.floor = [[0, 0]]; this.gaps = []; this.items = []; this.flat = []; this.climbs = []; this.downs = []; this.tight = []; this.width = [[0, 9]]; }
  put(items, at, base) { for (const it of items) { const q = it.slice(); q[1] += at; const long = q[0] === 'root' || q[0] === 'pipe'; if (long) q[4] += at; if (q[0] === 'pearls') q[3] += at; if (SPAN.includes(q[0])) q[2] += at; for (const i of Y[q[0]] || []) q[i] += base(long && i === 6 ? q[4] : q[0] === 'pearls' && i === 7 ? q[3] : q[1]); this.items.push(q); } }
  key() { this.floor.push([this.s, this.y]); }
  /** Ground, rising or falling by dy. */
  walk(len, dy = 0, items = [], w = 8.5) { const at = this.s; this.last = 'walk'; this.width.push([at + 3, w]); this.s += len; this.y += dy; this.key(); this.width.push([this.s - 3, w]); this.put(items, at, s => keyed(this.floor, s)); for (const [k, a, b] of items) if (k === 'tunnel' || k === 'chamber' || k === 'ruin') { const e = k !== 'chamber' ? [at + a, at + b] : [at + a - 5, at + a + 5]; this.tight.push(e); for (let s = e[0]; s <= e[1] + 4; s += 5) this.flat.push(s); } return this; }
  /** A brine gap whose far bank is dy higher. */
  gap(len, dy, items) { const at = this.s, y = this.y; this.last = 'gap'; this.width.push([at, 7.5]); this.gaps.push([at, at + len]); this.s += len; this.y += dy; this.key(); this.width.push([this.s, 7.5]); this.put(items, at, () => y); return this; }
  /** A cliff h high. Items sit in front of it, at negative s. */
  up(h, items) { const at = this.s, y = this.y; this.last = 'up'; this.flat.push(at - 9, at - 4, at + 1.7); this.climbs.push([at, at + 1.7]); this.s += 1.7; this.y += h; this.key(); this.put(items, at, () => y); return this; }
  /** Up through the surface in a net, h metres, and in over the stern of a ship. Everything after this is on board. */
  haul(h, back) { this.ship = this.s; this.items.push(['haul', this.s - back]); this.flat.push(this.s, this.s + 2); this.s += 2; this.y += h; this.key(); return this; }
  down(h) { this.last = 'down'; this.downs.push([this.s, this.s + 2]); this.flat.push(this.s, this.s + 2); this.s += 2; this.y -= h; this.key(); return this; }
  check() { this.items.push(['check', this.s + (this.last === 'walk' ? -3 : 3)]); return this; }
  /** Thorns that open once everything in the last `back` metres is beaten. */
  gate(back) { this.items.push(['gate', this.s - 2, this.s - back, this.s - 2]); this.flat.push(this.s - 2); return this; }
  /** From here on there is rock overhead, h above the highest ground nearby, until `sky`. */
  roof(h) { this.lid = [this.s, h]; return this; }
  sky() { this.items.push(['cave', this.lid[0], this.s, this.lid[1]]); return this; }
  end(def) {
    // Keep the entire wave lane level so the ring stays visible at ankle height.
    for (const [kind, s, , active] of this.items) if (kind === 'chord' && active) {
      for (let d = -12; d <= 12; d += 4) this.flat.push(s + d);
    }
    this.items.unshift(['npc', 12, -4.8]); this.walk(20, 0, [['check', 5], ['home', 5, -4.6], ['power', 9, 3, 1.1, 'heart'], ['power', 9, -3, 1.1, 'heart'], ['power', 12, 0, 1.2, 'fury']], 6.5); const len = Math.ceil(this.s + def.arena), path = []; let left = len; for (const [l, t] of def.turns) { const q = Math.min(l, left); if (q > 0) path.push([q, t * q / l]); left -= q; } if (left > 0) path.push([left, 0]);
    this.floor.push([len, this.y]); return { ...def, ship: this.ship, path, floor: this.floor, width: this.width, gaps: this.gaps, items: this.items, flat: this.flat, climbs: this.climbs, downs: this.downs, tight: this.tight };
  }
}
/** Second wave: these stay hidden until everything else guarding their gate is beaten. */
const late = (...list) => list.map(([k, s, u]) => [k, s, u, 'late']);
const foes = (k, ...at) => at.map(([s, u]) => [k, s, u]);
const trail = (s0, s1, n = 7, u0 = 0, u1 = u0) => ['pearls', s0, u0, s1, u1, n, .8, .8]; // along the ground
const air = (s0, u0, y0, s1, u1, y1, n) => ['pearls', s0, u0, s1, u1, n, y0 + .9, y1 + .9]; // from one platform to the next

/** A road of leaves above a valley. It starts from the cliff you would otherwise drop off. */
const road = (...p) => p.flatMap(([s, u, y, r = 2], i) => [['leaf', s, u, y, r, 'road'], ...(i ? [air(p[i - 1][0], p[i - 1][1], p[i - 1][2], s, u, y, 3)] : [])]);
/** A moon shell somewhere only Fugu gets to, and one inside a boulder that has to be smashed. */
const ledge = (s, u, h = 6.8) => [['rock', s, u, h, 2, 'ledge'], ['sign', s, u, 'puffer'], ['moon', s, u, h + 1.2]];
const crack = (s, u) => [['crack', s, u], ['moon', s, u, 1.2]];

const kelp = new Dive()
  .walk(48, 1, [['hint', 3, 'move'], trail(8, 22), ['hint', 20, 'jump'], ['rock', 28, 0, 1.6, 2.6], air(27, 0, 1.6, 29, 0, 1.6, 3), ['hint', 33, 'attack'], ['scuttler', 39, 1], trail(40, 47, 4)])
  .gap(12, 1, [['rock', 6, 0, .7, 2.3], air(1, 0, 1, 11, 0, 1.6, 6)]).check()
  .walk(32, 5, [['want', 16, -6.4], ...foes('scuttler', [10, -3], [13, 3]), trail(8, 28, 8), ['jelly', 20, 0], ['power', 28, 3, 1.2, 'shield']])
  .up(7, [['rock', -9.5, -3, 1.7, 2.1], ['rock', -5.8, 2, 3.5, 2], ['leaf', -3, -2.2, 5.3, 1.9], air(-9.5, -3, 1.7, -5.8, 2, 3.5, 3), air(-5.8, 2, 3.5, -3, -2.2, 5.3, 3)])
  .walk(24, 0, [['spitter', 12, 4], ['spitter', 17, -4], trail(3, 22), ['rock', 13, 0, 1.8, 2]])
  .gap(24, -4, [['rock', 5, -2, .2, 2.1], ['rock', 11, 2, -.9, 2], ['rock', 17.5, -1, -2.2, 2.1], air(5, -2, .2, 17.5, -1, -2.2, 8), ['rock', 11.5, 6, 1.4, 1.4], ['moon', 11.5, 6, 2.6]]).check()
  .walk(36, -3, [['hint', 4, 'special'], ['scuttler', 13, 0], ...foes('scuttler', [20, -4], [22, 4]), ['urchin', 27, 0], trail(6, 30, 9)], 10).gate(28)
  .gap(40, 5, [['rock', 5, 0, .6, 2.1], ['move', 11, 0, .8, 2.3, 9, 0, 2.6, 7], air(11, 0, 1.2, 20, 0, 3.8, 6), ['rock', 26, 1, 4, 2.2], ['leaf', 31.5, -1.5, 4.6, 1.9], ['rock', 36.5, 0, 4.8, 1.9], air(26, 1, 4, 36, 0, 4.8, 6)]).check()
  .walk(20, 0, [['hint', 6, 'bounce'], ...crack(9, -5.4), trail(5, 14, 5)])
  .up(8, [['bounce', -3, 0, 19], ['pearls', -3, 0, -3, 0, 5, 3, 10]])
  .walk(20, 0, [['hint', 2, 'dash'], ['cuda', 13, 0], trail(3, 17, 6)])
  .down(10).check()
  .walk(38, 2, [['want', 33, 8], ...foes('scuttler', [12, -4], [14, 4], [17, 0]), ['urchin', 24, 2], ['jelly', 28, -4], trail(8, 32, 9), ['rock', 20, -5, 2.2, 1.8], ['power', 20, -5, 3.4, 'rush'], ['hint', -6, 'road'], ...road([4.5, 1.5, 10.6], [10.5, -2, 11.4], [17, 1.5, 12.2], [23.5, -1.5, 13], [30, 1.5, 13.6], [35.6, -1, 13.6]), ['leaf', 18, 6.6, 14.2, 1.8, 'road'], ['moon', 18, 6.6, 15.4]], 10)
  .up(13, [['rock', -14, 0, 1.6, 2.2], ['leaf', -10, 4, 3.4, 2], ['leaf', -5.6, 1.6, 5.2, 2], ['leaf', -8.2, -3.4, 7, 2], ['rock', -3.4, -4.6, 8.8, 2], ['leaf', -4.2, .8, 10.4, 2], air(-14, 0, 1.6, -10, 4, 3.4, 3), air(-10, 4, 3.4, -5.6, 1.6, 5.2, 3), air(-5.6, 1.6, 5.2, -8.2, -3.4, 7, 3), air(-8.2, -3.4, 7, -3.4, -4.6, 8.8, 3), air(-3.4, -4.6, 8.8, -4.2, .8, 10.4, 3)])
  .walk(16, 0, [trail(4, 14, 5)]).check()
  .gap(34, 1, [['leaf', 4.5, 0, .4, 2], ['leaf', 10, 3, 1.2, 2], ['leaf', 15.5, -1, 2, 2], ['move', 21, -3, 1.6, 2.2, 0, 6, 0, 6], ['leaf', 27.5, 0, 1.4, 2], ['rock', 31.4, 0, 1.2, 1.6], air(4.5, 0, .4, 15.5, -1, 2, 7), air(21, 0, 1.6, 31, 0, 1.2, 5)])
  .walk(18, 0, [['spitter', 11, -3], ['jelly', 13, 4], trail(4, 16, 5)])
  .down(11).walk(24, -2, [...foes('cuda', [12, 3], [16, -3]), ['urchin', 19, 0], trail(5, 21, 6)]).check()
  .gap(42, 8, [['leaf', 5, 0, .4, 2], ['rock', 10.5, -3, 2, 2], ['leaf', 16, 0, 3.6, 2], ['move', 21.6, 0, 3.8, 2.2, 8, 0, 2.6, 7], ['rock', 35, 1.5, 7, 2.1], ['leaf', 38.8, -.5, 7.6, 1.6], air(5, 0, .4, 16, 0, 3.6, 7), air(22, 0, 4.2, 29, 0, 6.4, 5)])
  .walk(30, -3, [...foes('jelly', [11, 4], [15, -4]), ['spitter', 20, 0], ['scuttler', 24, 3], ...late(['scuttler', 16, 5], ['scuttler', 16, -5], ['cuda', 25, 0]), trail(5, 26, 7)], 10).gate(23)
  .check()
  .walk(26, 0, [...foes('scuttler', [12, 0], [15, -4], [16, 4]), ['want', 6, 6.6], trail(5, 22, 6)]).down(12)
  .walk(40, 4, [['roll', 5, 37, [0, -5, 4, -2, 6]], trail(6, 14, 4, -4), trail(17, 25, 4, 4), trail(28, 36, 4, -1)], 10)
  .end({ id: 'kelp', name: 'Kelp Forest', blurb: 'Urchins are eating the forest from the roots up.', boss: 'urchin', bossName: 'The Urchin Baron', litter: { bag: 1, can: 1 }, pal: PAL.kelp, surface: 42, open: true, hills: 1.25, pitch: .17, seed: 11, arena: 20, unlock: 'mantis',
    turns: [[60, 0], [70, 45], [80, -75], [80, 65], [80, -60], [80, 55], [80, -45], [80, 60], [80, -60], [80, 45], [80, -30]] });

const mangrove = new Dive()
  .walk(42, 0, [trail(6, 20, 6), ...foes('scuttler', [18, 3], [21, -3]), ['root', 24, -4, .1, 38, 3, .2, 3.4, .95], ['pearls', 28, -2.2, 34, 1.2, 5, 4.4, 4.4]])
  .gap(20, 0, [['root', -2.5, 0, -.2, 9.5, 1.5, .8, 2.2, .9], ['knot', 11, 1.5, .9, 2], ['root', 11.5, 1, .8, 22, 0, -.2, 2, .9], air(1, 0, 1, 8, 1, 2.2, 4), air(14, 1, 2.2, 20, 0, 1, 4)]).check()
  .walk(30, -3, [['spitter', 14, -5], ['spitter', 18, 5], ['scuttler', 16, 0], ['cuda', 24, 0], trail(6, 26, 7), ['knot', 20, -5.5, 2.4, 1.8], ['power', 20, -5.5, 3.6, 'rush']])
  .up(8, [['root', -15, -4, -.2, -7, -3, 3.4, .8, .9], ['knot', -5.5, -2.6, 3.7, 1.9], ['root', -5, -1.5, 3.6, -3, 5, 6, .6, .85], ['knot', -2.6, 5.4, 6.2, 1.8], air(-13, -4, 1, -7, -3, 3.6, 4), air(-5, -1.5, 4, -3, 5, 6.2, 4)])
  .walk(22, 1, [...foes('scuttler', [9, 3], [11, -3]), ['jelly', 15, 0], trail(4, 19, 6)])
  .gap(38, -7, [['knot', 4.5, 0, .2, 1.9], ['root', 5.5, .5, .1, 16, 3.5, -2, 1, .9], ['knot', 17.4, 3.8, -2, 1.9], ['move', 22.5, -3, -3, 2.1, 0, 6, 0, 6], ['knot', 28.4, 0, -4.2, 1.9], ['root', 29.5, 0, -4.3, 40, 0, -7.2, .7, .9], ['knot', 17, -5.8, -.6, 1.5], ['moon', 17, -5.8, .6], air(6, .5, .5, 15, 3.2, -1.4, 5), air(30, 0, -3.6, 38, 0, -6.2, 5)]).check()
  .walk(36, 0, [...foes('scuttler', [12, 4], [14, -4]), ['urchin', 20, 2], ['cuda', 26, -3], trail(6, 30, 8), ['root', 10, -7, .2, 26, -6.4, .4, 4.4, .8], ['pearls', 15, -6.8, 21, -6.6, 5, 5.2, 5.2]], 10).gate(28)
  .walk(18, 0, [trail(3, 8, 3)])
  .up(13, [['root', -16, 5, -.2, -9.5, 5, 3, .5, .9], ['knot', -8, 4.8, 3.2, 1.9], ['root', -8.2, 3.4, 3.2, -9.4, -3.6, 5.6, .9, .85], ['knot', -9.2, -5, 5.8, 1.9], ['root', -8, -5, 5.8, -3.6, -4.2, 8.2, .5, .85], ['knot', -2.8, -3.6, 8.4, 1.8], ['root', -2.8, -2.2, 8.4, -3.2, 3.6, 10.6, .7, .85], ['knot', -3, 5, 10.8, 1.8], air(-15, 5, 1, -10, 5, 3.2, 3), air(-8.4, 2.6, 3.8, -9.3, -3, 5.8, 4), air(-7, -5, 6.2, -4, -4.3, 8.2, 3), air(-2.8, -1, 9.2, -3.1, 3, 10.8, 3)])
  .walk(20, 0, [['spitter', 13, 0], ['jelly', 9, -4], ['want', 15, -6.4], trail(4, 17, 5), ['power', 16, 4, 1.2, 'shield']]).check()
  .gap(30, 0, [['leaf', 4.8, 0, .3, 2], ['leaf', 10, -3, 1.2, 2], ['knot', 15.4, 0, 2.1, 1.9], ['root', 16.4, .5, 2, 31.5, 0, -.2, 1.8, .9], air(4.8, 0, .3, 15, 0, 2.1, 6), air(18, .4, 3, 29, 0, 1.4, 6)])
  .walk(7, 0).down(12).walk(32, -2, [...foes('jelly', [13, 3], [17, -3], [21, 1]), ['spitter', 25, -4], trail(6, 28, 8), ['hint', -8, 'road'], ...road([5, -1, 12.4], [11, 2, 13.2], [17.5, -1, 14]), ['moon', 17.5, -1, 15.2]], 10).check()
  .gap(34, 7, [['knot', 5, 0, .2, 2.1], ['vent', 5, 0, .2, 7], ['pearls', 5, 0, 5, 0, 5, 2.4, 7.4], ['knot', 11.5, 1, 5.2, 2.1], ['root', 12.5, .8, 5.1, 22, -2.5, 6.6, 1.6, .9], ['knot', 23.4, -2.8, 6.7, 1.9], ['leaf', 28.8, 0, 6.8, 1.9], air(14, .4, 6.4, 21, -2, 7, 4)])
  .walk(28, 0, [...foes('scuttler', [10, -4], [12, 4], [15, 0]), ['urchin', 21, 0], ...late(['cuda', 22, 4], ['cuda', 22, -4]), trail(5, 25, 7), ['root', 8, 6.5, .1, 23, 6, .2, 4, .8]], 10).gate(21).check()
  .gap(52, -4, [['root', -2.5, -1, -.2, 12, -3, 1.4, 2.6, .9], ['knot', 13.4, -3, 1.5, 1.9], ['root', 14, -1.6, 1.4, 24, 3, 2.4, 1.6, .85], ['knot', 25.2, 3.6, 2.6, 1.9], ['root', 26, 2.6, 2.4, 37, -2.4, -1, 1.4, .85], ['knot', 38.4, -2.8, -.9, 1.9], ['leaf', 43.4, .5, -1.6, 1.9], ['knot', 48.4, 0, -2.8, 1.9], air(1, -1.6, 1.4, 11, -2.9, 2, 5), air(15, -1.2, 2.2, 23, 2.6, 3, 5), air(27, 2.2, 3, 36, -2, .2, 5)]).check()
  .walk(30, 0, [...foes('jelly', [12, 4], [15, -4]), ['urchin', 20, 0], trail(5, 26, 7)], 10)
  .up(9, [['root', -14, -4.5, -.2, -8.4, -4.8, 3.2, .4, .9], ['knot', -7, -4.8, 3.4, 1.9], ['root', -6.8, -3.4, 3.4, -6.4, 3.4, 5.8, .8, .85], ['knot', -6, 4.8, 6, 1.9], ['leaf', -3, 1.6, 7.6, 1.9], air(-13, -4.5, .8, -8.4, -4.8, 3.4, 4), air(-6.7, -2.4, 4.2, -6.4, 3, 6, 4)])
  .walk(20, 0, [['spitter', 12, 3], ['scuttler', 9, -2], trail(4, 17, 5)]).down(9).check()
  .walk(40, 0, [['cuda', 11, 0], ...foes('scuttler', [20, 3], [23, -3]), ['spitter', 31, 2], ...crack(27, -6.4), ['root', 8, 6.4, .1, 24, 6, .2, 4, .8], ['pearls', 12, 6.4, 20, 6.2, 5, 4.9, 4.9], trail(4, 36, 9)], 10)
  .end({ id: 'mangrove', name: 'Mangrove Roots', blurb: 'Warm, shallow, and something big is lying very still.', boss: 'croc', bossName: 'Mudjaw', after: 'kelp', litter: { bag: 1, can: 2, bottle: 1, cap: 2 }, pal: PAL.mangrove, surface: 22, open: true, hills: 1.3, pitch: .2, seed: 23, arena: 21, unlock: 'puffer',
    turns: [[50, 0], [70, -50], [80, 80], [80, -70], [80, 70], [80, -75], [80, 65], [80, -65], [80, 65], [80, -45], [60, 15]] });

const reef = new Dive()
  .walk(40, 2, [trail(5, 32, 9), ['scuttler', 16, -4], ['jelly', 22, 3], ['spitter', 30, -4], ['coral', 24, -5, 2.2, 1.8]])
  .gap(24, 2, [['coral', 4.6, 0, .5, 2.3], ['coral', 10.5, 2.5, 1.9, 2.2], ['coral', 16, -1, 3, 2.1], ['coral', 20.8, 0, 2.6, 1.7], ['coral', 11, -5.5, 3.4, 1.6], ['moon', 11, -5.5, 4.6], air(4.6, 0, .5, 20.8, 0, 2.6, 8)]).check()
  .walk(34, -3, [...foes('cuda', [13, 3], [17, -3]), ['urchin', 23, 0], trail(6, 30, 8), ['power', 29, 0, 1.2, 'magnet']], 10)
  .up(9, [['hint', -16, 'float'], ['coral', -11, -3, 1.8, 2.1], ['float', -6.2, 0, 2.6, 2.1, 4.6], ['coral', -3, 4, 7.4, 1.9], air(-11, -3, 1.8, -6.2, 0, 2.6, 3), ['pearls', -6.2, 0, -6.2, 0, 4, 4.4, 8], air(-6.2, 0, 7.2, -3, 4, 7.4, 2)])
  .walk(20, 0, [['spitter', 13, 4], ['jelly', 11, -3], trail(4, 17, 5)]).check()
  .gap(36, 3, [['move', 5.4, 0, .4, 2.3, 10, 0, 3, 7.5], ['coral', 20.6, 1, 3.8, 2.1], ['bounceon', 20.6, 1, 3.8, 15], ['coral', 26.5, -1, 7.4, 2.2], ['coral', 32, 1, 5, 2], air(5.4, 0, .4, 15.4, 0, 3.4, 6), air(26.5, -1, 7.4, 32, 1, 5, 4)])
  .walk(34, 0, [...foes('spitter', [14, 5], [14, -5]), ...foes('scuttler', [18, 2], [20, -2]), ['cuda', 25, 0], ['hint', 2, 'cleaner'], ['cleaner', 22, 5], trail(6, 28, 7)], 10).check()
  .walk(24, 0, [['hint', 1, 'moray'], ['moray', 9, -7.6], ['moray', 13, 7.6], ['slide', 20.4, 60, -5.4, 5.6, 'conch'], ['hint', 13, 'slide'], trail(4, 20, 6)]).check().down(8)
  .walk(26, 0, [...foes('razor', [8, 0], [18, 3]), ...foes('scuttler', [11, 3], [13, -3], [16, 0]), ['spitter', 21, -4], trail(5, 22, 6)])
  .down(9).walk(28, -1, [...foes('jelly', [12, -4], [15, 4], [18, 0]), ['moray', 24, -7.6], ...ledge(11, 6.4), trail(5, 25, 7), ['coral', 20, 5.6, 2.3, 1.8], ['power', 20, 5.6, 3.5, 'rush']])
  .gap(40, 6, [['coral', 5, 0, .8, 2.2], ['leaf', 10.4, 2.5, 2, 2], ['leaf', 15.4, -1, 3.2, 2], ['coral', 21, 0, 4.6, 2.2], ['move', 26.4, -4, 5, 2.2, 0, 8, 0, 6], ['coral', 32.4, 0, 6, 2], ['coral', 37, 0, 6, 1.6], ['hint', -9, 'drift'], ['drift', 7, 24, 2.6], air(5, 0, .8, 21, 0, 4.6, 9), air(27, 0, 5.4, 37, 0, 6, 5)]).check()
  .walk(20, 0, [['urchin', 12, 2], ['want', 8, 6.4], ...foes('razor', [7, -2], [15, -3]), trail(4, 15, 5)])
  .up(12, [['coral', -13, 0, 1.6, 2.1], ['coral', -8.8, -4, 3.4, 2], ['coral', -4.4, -1, 5.2, 2], ['coral', -8.6, 2, 6.9, 2], ['coral', -5, 5.4, 8.5, 1.9], ['coral', -2.8, .6, 10.2, 1.9], air(-13, 0, 1.6, -8.8, -4, 3.4, 3), air(-8.8, -4, 3.4, -4.4, -1, 5.2, 3), air(-4.4, -1, 5.2, -8.6, 2, 6.9, 3), air(-8.6, 2, 6.9, -5, 5.4, 8.5, 3), air(-5, 5.4, 8.5, -2.8, .6, 10.2, 3)])
  .walk(22, 0, [...foes('cuda', [12, -3], [15, 3]), trail(4, 19, 5), ['power', 18, 0, 1.2, 'shield']]).check()
  .gap(38, -5, [['move', 5, -4, .4, 2.2, 0, 8, 0, 6], ['hint', -4, 'lane'], ['coral', 11, 0, .6, 2.1], ['stream', 9.5, 30, 5], ['coral', 30, 0, -2.4, 2.6], ['coral', 30, -6.2, .2, 1.5], ['moon', 30, -6.2, 1.4], air(11, 0, 1.6, 30, 0, -1.8, 11)])
  .walk(26, 0, [...foes('scuttler', [9, -4], [11, 4], [14, 0]), ['spitter', 20, 0], ...late(['jelly', 15, 4], ['jelly', 15, -4], ['cuda', 21, 3], ['spitter', 21, -4], ['cleaner', 17, 0]), trail(4, 22, 6)], 10).gate(20).down(8).check()
  .walk(28, 1, [['urchin', 12, -3], ['urchin', 15, 3], ['jelly', 21, 0], ['moray', 18, -7.6], trail(5, 25, 6)])
  .gap(30, 2, [['float', 5.4, 0, .4, 2.3, 4], ['coral', 13, -2, 4.6, 2], ['coral', 18.4, 2, 2.6, 2.1], ['coral', 24.2, -.5, 3.4, 2], ['coral', 27.6, 0, 2.6, 1.4], air(5.4, 0, .4, 24.2, -.5, 3.4, 9)]).check()
  .walk(20, 0, [...foes('cuda', [12, 0]), trail(4, 14, 4)])
  .up(8, [['bounce', -3, 0, 19], ['pearls', -3, 0, -3, 0, 5, 3, 10]])
  .walk(20, 0, [['cuda', 11, 0], ['spitter', 15, 4], ['moray', 9, 7.6], trail(3, 18, 5)])
  .end({ id: 'reef', name: 'Lantern Reef', blurb: 'Every colour there is, and one of them is venomous.', boss: 'lionfish', bossName: 'Queen Volitans', after: 'mangrove', litter: { bag: 1, can: 1 }, pal: PAL.reef, surface: 46, open: true, pitch: .24, hills: 1.35, seed: 37, arena: 22, unlock: null,
    turns: [[50, 10], [70, 55], [80, -80], [80, 70], [80, -65], [80, 70], [80, -70], [80, 65], [80, -60], [80, 40], [60, 0]] });

const trench = new Dive()
  .walk(36, -4, [trail(5, 28, 8), ...foes('scuttler', [14, 3], [17, -3]), ['urchin', 26, 0]])
  .check()
  .walk(50, -3, [['search', 5, 46], ['rock', 10, 2.6, 3.4, 1.9], ['rock', 17.5, -3, 3.4, 2], ['rock', 25, 2.4, 3.6, 1.9], ['rock', 32.5, -2.8, 3.6, 2], ['rock', 40, 1.8, 3.8, 1.9], trail(5, 9, 2, -1), trail(12, 16, 3, 0), trail(20, 24, 3, -1), trail(28, 31, 2, 1), trail(35, 39, 3, -1), trail(43, 48, 3)], 9.5).down(11)
  .walk(24, 0, [...foes('jelly', [11, -3], [14, 3]), ...foes('razor', [9, 1], [16, -1]), ['want', 20, 6.4], trail(5, 20, 5), ['power', 19, 0, 1.2, 'shield']]).check()
  .gap(36, 6, [['rock', 5, 0, .2, 2.1], ['vent', 5, 0, .2, 7.5], ['pearls', 5, 0, 5, 0, 5, 2.4, 8], ['rock', 11.5, 0, 5.6, 2.1], ['move', 17, 0, 5.4, 2.2, 7, 0, 1, 6], ['rock', 29.6, 0, 6.4, 2], ['rock', 12.4, 6, 7.4, 1.4], ['moon', 12.4, 6, 8.6], air(17, 0, 5.6, 24, 0, 6.6, 5)])
  .walk(34, 0, [['urchin', 12, 3], ['urchin', 14, -3], ['tripod', 18, 0], ['jelly', 17, 5], ...foes('scuttler', [23, -4], [24, 4]), trail(6, 28, 7), ['hint', 28, 'road']], 10).check()
  .down(12).walk(30, -3, [...road([5, -1, 12.6], [11, 2, 13.8], [17.5, -1, 15.2]), ['moon', 17.5, -1, 16.4], ['gulper', 14, 0], ['urchin', 23, -2], trail(5, 26, 7)])
  .gap(44, 2, [['log', 5, 0, .2, 5.4, 2.2, 0], ['log', 12, 1, 1, 5.4, 2.2, 25], ['leaf', 18, -1, 1.8, 1.9], ['float', 23.6, 0, 1.8, 2.2, 4.2], ['rock', 29.4, 1, 5.6, 2], ['leaf', 34.6, 0, 4.4, 1.9], ['rock', 39.8, 0, 3, 1.9], air(5, 0, .2, 18, -1, 1.8, 6), air(29.4, 1, 5.6, 39.8, 0, 3, 6)]).check()
  .walk(34, 0, [['goblin', 15, 0], ['want', 22, 6.4], ['tripod', 24, -4], trail(6, 30, 8), ['power', 28, 0, 1.2, 'magnet']])
  .up(12, [['rock', -13.5, 0, 1.7, 2.1], ['rock', -9.2, 3.6, 3.5, 2], ['leaf', -4.8, 1.2, 5.3, 1.9], ['rock', -8, -3, 7, 2], ['leaf', -4.4, -5, 8.7, 1.9], ['rock', -2.8, -.4, 10.3, 1.9], air(-13.5, 0, 1.7, -9.2, 3.6, 3.5, 3), air(-9.2, 3.6, 3.5, -4.8, 1.2, 5.3, 3), air(-4.8, 1.2, 5.3, -8, -3, 7, 3), air(-8, -3, 7, -4.4, -5, 8.7, 3), air(-4.4, -5, 8.7, -2.8, -.4, 10.3, 3)])
  .walk(18, 0, [...foes('scuttler', [9, -3], [11, 3]), trail(4, 15, 4)]).check()
  .gap(40, -8, [['rock', 4.4, 0, .4, 1.9], ['move', 10, -4, 0, 2.1, 0, 8, 0, 5], ['rock', 16, 0, -.6, 1.9], ['leaf', 21, 1.5, -2, 1.9], ['leaf', 26, -1, -3.4, 1.9], ['rock', 31, 0, -5, 1.9], ['rock', 35.8, 0, -6.6, 1.9], air(16, 0, -.6, 35.8, 0, -6.6, 10)])
  .walk(24, -2, [['urchin', 11, 0], ...foes('jelly', [15, 3], [17, -3]), ...crack(8, -5.4), ['mimic', 20, 4.4], trail(5, 21, 5)]).down(13).check()
  .walk(28, 0, [...foes('tripod', [13, 4], [16, -4]), ['urchin', 21, 0], ['gulper', 23, 4], trail(5, 24, 6)], 10)
  .gap(38, 9, [['lava', 5, 0, .4, 2.3], ['lava', 10.6, 2.6, 1.9, 2.2], ['lava', 16, -1, 3.4, 2.2], ['lava', 21.4, 2, 4.9, 2.2], ['lava', 26.6, -1.8, 6.4, 2.2], ['lava', 32, 1, 7.8, 2.2], ['lava', 35.6, -1.6, 8.6, 1.6], air(5, 0, .4, 16, -1, 3.4, 5), air(16, -1, 3.4, 32, 1, 7.8, 7)]).check()
  .walk(26, -3, [['goblin', 13, 0], ['mimic', 21, 4.4], ['want', 21, -6.4], trail(5, 22, 6)])
  .down(10).walk(18, 0, [['jelly', 11, 0], trail(4, 14, 3)]).check()
  .walk(30, 0, [...foes('scuttler', [11, -4], [13, 4], [16, 0]), ['gulper', 22, 0], ...late(['tripod', 23, 5], ['tripod', 23, -5], ['goblin', 14, 0]), trail(5, 26, 7)], 10).gate(22)
  .end({ id: 'trench', name: 'The Cold Trench', blurb: 'Skadi was hatched down here. So was the thing with the lamp.', boss: 'angler', bossName: 'Anglermaw', last: true, litter: { bag: 1, can: 1 }, pal: PAL.trench, surface: 60, hills: 1.3, seed: 53, arena: 23, unlock: null,
    turns: [[95, 0], [55, -55], [80, 80], [80, -70], [80, 75], [80, -75], [80, 60], [80, -65], [80, 65], [80, -40], [60, 10]] });


// The sea stands 14 m over the start. Ground above 14 is dry, and only the crab and the mantis shrimp can walk there.
const shore = new Dive()
  .walk(46, 2, [trail(6, 20, 6), ['scuttler', 24, 2], ['jelly', 31, -3], trail(28, 42, 6)])
  .gap(24, 2, [['rock', 5, 0, .6, 2.2], ['leaf', 10.5, 2, 1.4, 2], ['move', 15.6, -3, 1.6, 2.1, 0, 6, 0, 6], ['rock', 20.6, 0, 2, 2], air(5, 0, .6, 20.6, 0, 2, 7)]).check()
  .walk(30, 1, [['want', 25, -6], ['cuda', 13, 3], ['cuda', 17, -3], ['urchin', 22, 0], trail(5, 26, 7), ['power', 26, 4, 1.2, 'shield']])
  .up(8, [['rock', -12.6, 0, 1.6, 2.1], ['rock', -8.8, -3.4, 3.3, 2], ['leaf', -5, .2, 5, 2], ['rock', -2.8, 4, 6.6, 1.9], air(-12.6, 0, 1.6, -8.8, -3.4, 3.3, 3), air(-8.8, -3.4, 3.3, -5, .2, 5, 3), air(-5, .2, 5, -2.8, 4, 6.6, 3)])
  .walk(32, 2.4, [['hint', 4, 'land'], trail(6, 28, 8), ...foes('scuttler', [20, -2], [24, 2])]).check()
  .walk(46, 0, [['hint', 2, 'surf'], ['surf', 6, 36, 7.5], ['gull', 14, 3], ['scuttler', 22, 0], ['gull', 30, -2], trail(8, 38, 10), ['rock', 21, 5.6, 1.5, 1.7], ['power', 21, 5.6, 2.7, 'rush']], 10)
  .gap(30, 1.5, [['rock', 4.6, 0, .5, 2], ['move', 10.4, -4, -.9, 2.2, 0, 8, 0, 6], ['rock', 16.4, 0, 1, 2], ['log', 22.4, 1, 1.4, 5.4, 2.3, 20], ['rock', 27.2, 0, 1.6, 1.6], ['rock', 16.6, -6, 2.8, 1.5], ['moon', 16.6, -6, 4], air(4.6, 0, .5, 27, 0, 1.6, 8)]).check()
  .walk(24, 0, [['hint', 1, 'razor'], ['want', 20.5, 6], ...foes('razor', [8, 1], [13, -2], [19, 3]), ...foes('gull', [12, 4], [15, -4]), ['scuttler', 18, 0], trail(4, 20, 6)])
  .up(9, [['rock', -13, 2, 1.6, 2.1], ['rock', -9, -2, 3.3, 2], ['rock', -5, 1.6, 5, 2], ['rock', -2.8, -2.6, 6.8, 1.9], air(-13, 2, 1.6, -9, -2, 3.3, 3), air(-9, -2, 3.3, -5, 1.6, 5, 3), air(-5, 1.6, 5, -2.8, -2.6, 6.8, 3)])
  .walk(22, 0, [['gull', 13, 0], ...crack(12, 5.6), trail(4, 18, 5)]).check()
  .gap(34, -3, [['rock', 5, -1, .2, 2], ['rock', 10.6, 1.6, .8, 1.9], ['log', 16.8, 0, .4, 6, 2.3, -15], ['rock', 23, -1.6, -.6, 2], ['rock', 28.8, 0, -1.8, 2], air(5, -1, .2, 28.8, 0, -1.8, 9)])
  .walk(18, 0, [['scuttler', 11, 0], trail(4, 15, 4)]).down(12).check()
  .walk(38, -4, [['hint', 4, 'sea'], ['want', 33, 7], ...foes('jelly', [14, 4], [19, -3]), ['cuda', 26, 0], trail(5, 34, 9), ['urchin', 30, -3]], 10)
  .check()
  .walk(28, 0, [...foes('scuttler', [10, -3], [12, 3]), ['spitter', 18, 0], ['urchin', 21, -3], ...crack(14, 7), trail(4, 24, 6)], 10).gate(21)
  .up(9, [['rock', -12.6, -2, 1.6, 2.1], ['rock', -8.6, 2, 3.3, 2], ['rock', -4.6, -1.4, 5, 2], ['rock', -2.8, 2.8, 6.6, 1.9], air(-12.6, -2, 1.6, -8.6, 2, 3.3, 3), air(-8.6, 2, 3.3, -4.6, -1.4, 5, 3), air(-4.6, -1.4, 5, -2.8, 2.8, 6.6, 3)])
  .walk(66, -.6, [['surf', 8, 34, 6.5], ['surf', 36, 60, 5.2], ...foes('scuttler', [17, -2], [20, 3], [45, 0]), ['gull', 28, 0], ['gull', 50, -3], trail(5, 60, 14), ['rock', 16, -5, 1.6, 1.7], ['rock', 26, 5.4, 1.6, 1.7], ['rock', 42, -4.6, 1.6, 1.8], ['rock', 53, 4.8, 1.6, 1.8], ['power', 26, 5.4, 2.8, 'magnet']], 10).check()
  .gap(36, 3, [['rock', 5, 0, .3, 2.1], ['vent', 5, 0, .3, 6.4], ['pearls', 5, 0, 5, 0, 5, 2.4, 7], ['rock', 11.2, 0, 4.8, 2.1], ['rock', 16.8, -2.4, 4, 2], ['log', 23, 0, 3.4, 5.6, 2.3, 18], ['rock', 29.4, 1, 3.6, 2.1], ['rock', 33.2, 0, 3.2, 1.5], air(11.2, 0, 4.8, 29.4, 1, 3.6, 7)]).check()
  .walk(24, 0, [...foes('gull', [11, 3], [14, -3]), ['scuttler', 18, 0], ...late(['scuttler', 12, 4], ['scuttler', 12, -4], ['gull', 19, 0]), trail(4, 20, 6), ['power', 20, 4, 1.2, 'shield']], 10).gate(16)
  .walk(30, -3, [...foes('scuttler', [11, -3], [13, 3], [16, 0]), trail(4, 22, 6)])
  .end({ id: 'shore', name: 'The Tideline', blurb: 'Where the sea stops. Bring someone with legs.', boss: 'hermit', bossName: 'The Bucket King', after: 'kelp', shore: true, litter: { bag: 2, can: 2, cap: 9, bottle: 3, slipper: 1 }, pal: PAL.shore, surface: 14, open: true, hills: .55, pitch: .24, seed: 71, arena: 21, unlock: null,
    turns: [[60, 0], [70, 40], [80, -60], [80, 55], [80, -65], [80, 60], [80, -55], [80, 60], [80, -50], [60, 30]] });

const river = new Dive()
  .walk(46, 1, [trail(6, 20, 6), ['stream', 10, 40, 2.6], ['hint', 9, 'stream'], ['piranha', 28, 3], ['piranha', 31, -3], trail(26, 42, 6)])
  .gap(24, 2, [['leaf', 5, 0, .6, 2.2], ['leaf', 10.4, 2.5, 1.4, 2], ['log', 16, 0, 1.8, 5, 2.3, -20], ['leaf', 21, 0, 2, 1.8], air(5, 0, .6, 21, 0, 2, 7)]).check()
  .walk(30, 2, [['want', 25, 6.4], ...foes('scuttler', [11, -3], [13, 3]), ['fruit', 4, 27], ['jelly', 19, 0], trail(5, 26, 7), ['log', 20, -5.4, 2.2, 5, 2.4, 0], ['power', 20, -5.4, 3.4, 'shield']])
  .up(10, [['root', -14, 4, -.2, -8, 3.4, 3.2, .6, .9], ['knot', -6.6, 3, 3.4, 1.9], ['leaf', -4, -1, 5.2, 2], ['leaf', -7, -4.4, 6.8, 2], ['log', -3.4, -4.6, 8.4, 4, 2.2, 90], air(-13, 4, .8, -8, 3.4, 3.4, 4), air(-6.6, 3, 3.4, -4, -1, 5.2, 3), air(-4, -1, 5.2, -7, -4.4, 6.8, 3)])
  .walk(34, 0, [['fruit', 3, 31], ...foes('piranha', [11, 3], [13, -3], [26, 0]), trail(4, 30, 8)]).check()
  .gap(40, -5, [['log', 5, 0, .3, 5.4, 2.3, 10], ['leaf', 11.4, 2, .6, 2.1], ['move', 16.6, -3, 0, 2.2, 0, 6, 0, 6], ['knot', 22.4, 0, -.8, 2], ['root', 23.4, .4, -.9, 33, 1.6, -3, 1.6, .9], ['knot', 34.4, 1.8, -3, 1.9], ['leaf', 21.6, -6, 1, 1.6], ['moon', 21.6, -6, 2.2], air(5, 0, .4, 16, 0, .4, 5), air(25, .5, .2, 32, 1.4, -1.6, 5)]).check()
  .walk(48, 0, [['stream', 8, 42, -3], ...foes('piranha', [16, 4], [19, -4]), ['spitter', 27, 0], ['scuttler', 32, 3], ['scuttler', 34, -3], trail(6, 42, 11), ['knot', 24, 6, 2.2, 1.8], ['power', 24, 6, 3.4, 'rush']], 10)
  .up(8, [['log', -10, 0, 1.8, 5, 2.4, 90], ['leaf', -5.8, 2.6, 3.6, 2], ['leaf', -3, -1.4, 5.4, 2], air(-10, 0, 1.8, -3, -1.4, 5.4, 6)])
  .walk(20, 0, [['jelly', 10, 3], ['spitter', 14, -3], ['want', 7, -6.4], trail(4, 17, 5)]).check()
  .gap(36, 2, [['leaf', 4.8, 0, .4, 2], ['leaf', 9.8, -2.6, 1.4, 2], ['leaf', 14.8, 1, 2.4, 2], ['leaf', 19.8, -2, 3.2, 2], ['log', 25.8, 0, 3, 5.4, 2.3, 15], ['knot', 31.8, 0, 2.6, 2], air(4.8, 0, .4, 25, 0, 3, 11)])
  .walk(9, 0).down(11).check()
  .walk(34, -2, [...foes('piranha', [12, -3], [14, 3], [17, 0], [20, 4]), ...late(['piranha', 16, 5], ['piranha', 16, -5], ['spitter', 29, 3], ['spitter', 29, -3]), trail(5, 30, 8), ['power', 26, 0, 1.2, 'fury'], ['hint', -8, 'road'], ...road([5, -2, 11.6], [11.5, 1.5, 12.4], [18, -1.5, 13.2], [24.5, 1.5, 13.4], [30.5, 0, 12.8]), ['moon', 24.5, 1.5, 14.6]], 10).gate(25)
  .gap(104, -2, [['raft', 3.2, 0, .1, 2.6, 97.4, 0, -2, [['hop', 18], ['snag', 30, 1], ['hop', 41], ['duck', 52], ['snag', 63, -1], ['hop', 74], ['duck', 84]]], air(25.5, 1.8, -.4, 30.5, .8, -.5, 3), air(48, -2.3, -.9, 52, -2, -1, 3), air(69, 2.3, -1.3, 73, 2.1, -1.4, 3), air(82, .8, -1.6, 85, .4, -1.7, 2)]).check()
  .walk(36, 0, [['fruit', 3, 24], ['urchin', 12, 3], ['urchin', 16, -3], ['jelly', 24, 0], ['want', 7, -6.4], trail(4, 22, 6)])
  .up(13, [['log', -14, -2, 1.7, 5, 2.4, 80], ['leaf', -9.6, 2.4, 3.4, 2], ['leaf', -5.2, -.6, 5.2, 2], ['knot', -7.6, -4.6, 6.8, 1.9], ['root', -7, -3.4, 6.7, -5, 3.6, 8.8, .6, .85], ['knot', -4.2, 5, 9, 1.9], ['leaf', -2.8, .8, 10.8, 2], air(-14, -2, 1.7, -9.6, 2.4, 3.4, 3), air(-9.6, 2.4, 3.4, -5.2, -.6, 5.2, 3), air(-6.8, -2.4, 7.4, -5.2, 3, 9, 4)])
  .walk(20, 0, [['spitter', 13, 0], ['piranha', 11, -4], trail(4, 17, 5)]).check()
  .down(6)
  .walk(42, 0, [['stream', 6, 36, 3.4], ...foes('piranha', [14, 0], [22, 4], [26, -4]), ['urchin', 32, 0], ...ledge(18, -6.8), trail(5, 38, 10), ['power', 36, 4, 1.2, 'shield']], 10).check()
  .down(9).walk(24, -1, [...foes('scuttler', [10, -3], [12, 3]), ['jelly', 17, 0], trail(4, 20, 5)])
  .end({ id: 'river', whirl: 'mekong', name: 'The Drowned Forest', blurb: 'The river has come up into the trees. Fish swim where birds sat.', boss: 'eel', bossName: 'Poraquê', after: 'mangrove', litter: { bag: 1, can: 1, bottle: 1 }, pal: PAL.river, surface: 40, open: true, hills: 1.2, pitch: .2, seed: 97, arena: 22, unlock: null,
    turns: [[60, 0], [70, -45], [80, 70], [80, -65], [80, 60], [80, -70], [80, 65], [80, -60], [80, 60], [60, -25]] });

const rig = new Dive()
  .walk(18, 0, [trail(5, 16, 5)]).walk(26, 1, [['tunnel', 2, 24], ...foes('scuttler', [12, -2], [15, 2]), trail(3, 23, 8)], 6)
  .walk(14, 0, [trail(3, 12, 4)])
  .gap(28, 2, [['pipe', -2, 0, -.15, 21.4, 1.4, 1.9, 0, 1.15], ['rock', 23, 1.5, 2, 2.1], air(1, .1, .2, 20, 1.3, 1.8, 8)])
  .walk(30, 0, [['chamber', 15], trail(4, 9, 3), trail(21, 27, 3)], 7)
  .walk(16, 0, [['hint', 0, 'mine'], ['mine', 8, 1], ['cuda', 11, 3], ['cuda', 12, -3], trail(3, 13, 4)])
  .up(11, [['rock', -14, -3, 1.6, 2.1], ['root', -13.4, -1.6, 1.5, -9, 4, 3.6, .1, .9], ['rock', -8, 4.8, 3.7, 1.9], ['leaf', -4.6, 1.4, 5.4, 2], ['leaf', -7, -3, 7.2, 2], ['rock', -3, -3.4, 9, 1.9], air(-14, -3, 1.6, -8.6, 4, 3.8, 4), air(-8, 4.8, 3.7, -4.6, 1.4, 5.4, 3), air(-4.6, 1.4, 5.4, -7, -3, 7.2, 3), air(-7, -3, 7.2, -3, -3.4, 9, 3)])
  .walk(30, 0, [['hint', 1, 'jet'], ['want', 27, -6.2], ['jet', 9, -7, 1, 1, 13, 3.6], ['jet', 17, 7, 1, -1, 13, 3.2], ['urchin', 13, 4], ['urchin', 21, -4], trail(4, 26, 8), ['power', 24, 0, 1.2, 'shield']]).check()
  .gap(40, 3, [['rock', 5, 0, .2, 2.1], ['vent', 5, 0, .2, 7], ['pearls', 5, 0, 5, 0, 5, 2.4, 7.6], ['rock', 11.4, -1, 5.4, 2.1], ['move', 17, -4, 5, 2.2, 0, 8, 0, 6], ['log', 23, 0, 4.4, 6, 2.6, 0], ['rock', 29.8, 1, 3.8, 2.1], ['leaf', 35.8, 0, 3.8, 1.9], ['rock', 24.4, 6.2, 6.4, 1.5], ['moon', 24.4, 6.2, 7.6], air(24, 0, 4.4, 35.8, 0, 3.8, 6)])
  .walk(42, 0, [...foes('scuttler', [12, -3], [14, 3]), ['want', 36, -8], ['spitter', 20, 0], ['mine', 25, 4], ['hint', 20, 'rov'], ['rov', 32, 0], trail(5, 38, 9), ['rock', 22, 5.8, 2.1, 1.8], ['power', 22, 5.8, 3.3, 'fury']], 10).check()
  .down(10).walk(12, 0, [trail(4, 10, 3)]).walk(28, -1, [['tunnel', 2, 26], ...foes('jelly', [10, 2], [15, -2]), ['urchin', 20, 0], trail(3, 25, 7)], 6).walk(12, 0, [trail(3, 10, 3)])
  .gap(44, 6, [['rock', 5, 0, .3, 2.1], ['root', 6, .4, .2, 17, -3, 2.8, .2, .95], ['rock', 18.4, -3.2, 2.9, 1.9], ['jet', 13, -7, 2.6, 1, 12, 4], ['move', 23.6, 2, 3, 2.2, 0, 0, 3.6, 6], ['leaf', 29.4, -1, 6.2, 2], ['rock', 34.8, 1, 6.4, 2], ['leaf', 40, 0, 6.4, 1.9], ['rock', 28, 5.6, 7.6, 1.5], ['moon', 28, 5.6, 8.8], air(7, .2, 1.2, 17, -2.9, 3.4, 5), air(29.4, -1, 6.2, 40, 0, 6.4, 5)])
  .walk(30, 0, [['chamber', 15], trail(4, 9, 3), trail(21, 27, 3)], 7)
  .walk(20, 0, [['rov', 12, 3.4], ['mine', 8, 3.4], trail(4, 17, 5)])
  .up(14, [['rock', -15, 0, 1.6, 2.1], ['move', -10.6, -4, 1.8, 2.1, 0, 0, 4.6, 6], ['rock', -5.6, -3, 6.2, 2], ['root', -5, -1.6, 6.1, -4.4, 4.4, 8, .1, .9], ['rock', -4, 5.6, 8.2, 1.9], ['leaf', -6.4, 1.2, 10, 2], ['leaf', -3, -2.4, 11.8, 2], air(-10.6, -4, 2.4, -10.6, -4, 6, 4), air(-5, -1, 6.8, -4.4, 4, 8.2, 4), air(-4, 5.6, 8.2, -6.4, 1.2, 10, 3), air(-6.4, 1.2, 10, -3, -2.4, 11.8, 3)])
  .walk(30, 0, [['jet', 8, 7, 1, -1, 13, 3.4], ['want', 26, 6], ['jet', 14, -7, 1, 1, 13, 3.4], ['jet', 20, 7, 1, -1, 13, 3.4], ...foes('jelly', [11, 0], [24, 3]), trail(4, 27, 8), ['power', 26, -3, 1.2, 'rush']]).check()
  .down(6)
  .walk(26, 0, [...crack(8, 6.6), ...foes('cuda', [11, -3], [14, 3]), ['mine', 17, 0], ...late(['rov', 21, 0], ['scuttler', 20, 4], ['scuttler', 20, -4]), trail(4, 22, 6)], 10).gate(18).down(9)
  .walk(30, 0, [['chamber', 16], trail(6, 10, 2), trail(22, 27, 3)], 7)
  .end({ id: 'rig', name: 'Deepwater Nine', blurb: 'The divers went home years ago. The pumps never stopped.', boss: 'octopus', bossName: 'The Old Roughneck', after: 'reef', litter: { can: 2, bag: 1, bottle: 1 }, pal: PAL.rig, surface: 58, open: true, hills: .9, pitch: .21, seed: 131, arena: 22, unlock: null,
    turns: [[60, 0], [70, 40], [80, -65], [80, 60], [80, -60], [80, 65], [80, -60], [80, 55], [80, -50], [60, 20]] });

// Down the Mekong and into the hill it has hollowed out. `roof` and `sky` start and end a cave.
const mekong = new Dive()
  .walk(44, 1, [['stream', 8, 38, 2.4], trail(6, 22, 7), ['scuttler', 24, 3], ['spitter', 31, -4], trail(26, 40, 6)])
  .gap(26, 1, [['log', 5, 0, .4, 5.4, 2.3, 12], ['leaf', 11, 2.4, 1.2, 2.1], ['move', 16.4, -3, 1.4, 2.2, 0, 6, 0, 6], ['leaf', 22, 0, 1.8, 2], air(5, 0, .4, 22, 0, 1.8, 7)]).check()
  .walk(30, -2, [['cuda', 12, 3], ['cuda', 16, -3], trail(5, 26, 7), ['log', 20, 5.6, 2, 5, 2.4, 0], ['power', 20, 5.6, 3.2, 'shield']])
  .up(8, [['root', -13, -4, -.2, -7.4, -3.6, 3.2, .6, .9], ['knot', -6, -3.2, 3.4, 1.9], ['leaf', -3.4, .8, 5.2, 2], ['rock', -6.6, 4, 6.4, 1.9], air(-12, -4, .8, -7.4, -3.6, 3.4, 4), air(-6, -3.2, 3.4, -3.4, .8, 5.2, 3)])
  .walk(20, 0, [trail(4, 17, 6), ['jelly', 13, 3]]).check().roof(13)
  .walk(34, -2, [['ruin', 4, 30], ['hint', 6, 'spike'], ['spike', 13, 0], ['spike', 20, -3], ['spike', 21, 3], ...foes('hermit', [27, 0]), trail(5, 30, 9)])
  .gap(34, 2, [['rock', 4.8, 0, .3, 2.1], ['rock', 10.4, -2.6, 1.6, 2], ['rock', 15.8, 1, 3, 2], ['leaf', 21.2, -1, 2.6, 2], ['rock', 26.6, 1, 2.8, 2], ['rock', 31, 0, 2.4, 1.6], ['rock', 16, 6.4, 4.6, 1.5], ['moon', 16, 6.4, 5.8], air(4.8, 0, .3, 31, 0, 2.4, 11)]).check()
  .walk(28, 0, [...foes('spitter', [13, 4], [16, -4]), ['urchin', 21, 0], ['ruin', 4, 20], ['spike', 9, 0], ['want', 24, 6.4], trail(4, 24, 7)]).down(9)
  .walk(30, -1, [['ruin', 5, 26], ['spike', 11, 2], ['spike', 14, -2], ...foes('cuda', [18, 0]), ['jelly', 23, 3], trail(5, 27, 8), ['power', 25, -4, 1.2, 'magnet']]).sky()
  .walk(16, 0, [trail(3, 13, 5)]).check().roof(14)
  .gap(40, 7, [['rock', 5, 0, .2, 2.2], ['vent', 5, 0, .2, 7], ['pearls', 5, 0, 5, 0, 5, 2.4, 7.4], ['rock', 11.6, 1, 5.2, 2.1], ['move', 17, 0, 5, 2.2, 7, 0, 1.4, 6.5], ['rock', 29.6, -1, 6.8, 2.1], ['rock', 35.4, 0, 7.2, 2], air(17, 0, 5.2, 24, 0, 6.8, 5)]).check()
  .walk(38, 0, [...ledge(14, 7), ...foes('hermit', [12, -4], [24, 4]), ['want', 34, -8], ['urchin', 20, 2], ['cuda', 26, -3], ['spike', 18, -3], ['spike', 23, 0], trail(5, 32, 9)], 10)
  .walk(14, 0, [trail(3, 11, 4)])
  .up(8, [['rock', -10, 3, 1.7, 2.1], ['rock', -6, -1, 3.5, 2], ['leaf', -3, 2.4, 5.3, 2], air(-10, 3, 1.7, -6, -1, 3.5, 3), air(-6, -1, 3.5, -3, 2.4, 5.3, 3)])
  .walk(18, 0, [['jelly', 11, 0], trail(4, 15, 5)]).check().sky()
  .walk(18, 0, [trail(3, 15, 5), ['power', 9, 4, 1.2, 'rush']]).roof(13)
  .gap(36, -8, [['drift', 6, 30, 2.4], ['rock', 5, 0, .2, 2.1], ['rock', 10.8, -1.6, -.8, 2], ['log', 17, 0, -2, 6, 2.4, -15], ['rock', 23.4, 1.6, -3.4, 2], ['rock', 28.8, 0, -5.2, 2], ['rock', 33, 0, -6.6, 1.6], air(5, 0, .2, 33, 0, -6.6, 11)]).check()
  .walk(66, 0, [['ruin', 5, 59], ['cavein', 8, 62], ['log', 21, -3.5, 1.2, 9, 1.6, 90], ['spike', 28, 0], ['spike', 33, 3.5], ['log', 40, 3.5, 1.2, 9, 1.6, 90], ['spike', 47, -3], ['spike', 52, 1], trail(5, 17, 4), trail(19, 24, 3, 4), trail(27, 36, 4, -4), trail(38, 43, 3, -4), trail(46, 60, 5, 3), ['slide', 63.2, 73.4, -5.4, 5.8, 'snail'], ['hint', 60, 'slide']])
  .down(10).walk(26, 0, [['ruin', 5, 20], ...foes('scuttler', [11, -3], [13, 3]), ['spitter', 18, 0], ['want', 7, -7.4], ...late(['cuda', 20, 4], ['cuda', 20, -4], ['hermit', 12, 0]), trail(5, 22, 6)], 10).gate(18).check()
  .gap(38, 6, [['rock', 5, -1, .4, 2.1], ['root', 6, -.6, .3, 15.4, 2.4, 2.4, 1.2, .9], ['rock', 16.8, 2.8, 2.5, 2], ['rock', 22.2, 0, 4, 2], ['move', 27.6, -3, 4.2, 2.2, 0, 6, 0, 6], ['rock', 33.6, 0, 5.4, 2], air(7, -.4, 1, 15, 2.2, 3, 5), air(22.2, 0, 4, 33.6, 0, 5.4, 5)])
  .walk(20, 0, [['ruin', 5, 16], ['jelly', 11, 2], ...crack(10, -5.4), trail(4, 17, 5)]).sky().check()
  .walk(38, 4, [['roll', 5, 35, [-1, 4, -5, 2, -3]], trail(6, 14, 4, 4), trail(18, 26, 4, -4), trail(29, 35, 3)], 10)
  .down(9).walk(20, 0, [...foes('scuttler', [10, -3], [12, 3]), trail(4, 17, 5), ['power', 15, 0, 1.2, 'shield']])
  .end({ id: 'mekong', towers: [[17, 1, .8, 1], [33, -1, .75, .5], [82, -1, .85, .62], [97, 1, .7, 1], [140, 1, .55, .5], [234, -1, .6, .45], [255, 1, .95, 1], [256, -1, .9, .6], [313, 1, .62, .45], [334, 1, .6, .62], [386, -1, .95, 1], [387, 1, .85, .5], [598, 1, .9, .62], [608, -1, 1, 1], [618, 1, .8, .5], [634, -1, .75, 1], [637, 1, .75, .62]], name: 'The Mekong Caves', blurb: 'The river goes into the hill here. Watch for the red lights.', boss: 'ray', bossName: 'The Riverbed Queen', after: 'river', litter: { bottle: 1, bag: 1 }, pal: PAL.mekong, surface: 42, hills: 1, pitch: .2, seed: 163, arena: 23, unlock: null,
    turns: [[60, 0], [70, 45], [80, -70], [80, 65], [80, -65], [80, 60], [80, -60], [80, 65], [80, -55], [60, 20]] });

// Fresh water over salt. Below the line you weigh less, so those stretches are built for longer, higher jumps.
const lake = new Dive()
  .walk(46, 4, [['roll', 17, 43, [1, -4, 5, -1, 3]], trail(6, 16, 4), trail(20, 28, 4, -4), trail(31, 42, 5, 3)], 9.5)
  .gap(26, 1, [['rock', 5, 0, .4, 2.2], ['rock', 10.4, -2.4, 1.6, 2], ['leaf', 15.8, .6, 2.2, 2], ['rock', 21.2, 0, 1.8, 2], air(5, 0, .4, 21.2, 0, 1.8, 8)]).check()
  .walk(26, -1, [...foes('cuda', [12, 3], [15, -3]), trail(5, 22, 6), ['power', 21, 4, 1.2, 'shield']]).down(15)
  .walk(30, 0, [['hint', 0, 'salt'], trail(4, 26, 8), ['jelly', 16, 0], ['scuttler', 22, 3]]).check()
  .gap(42, 0, [['rock', 7, 0, .4, 2.1], ['rock', 21, 1, .6, 2.1], ['rock', 35, -.5, .6, 2.1], ['rock', 21.4, -5.6, 3.4, 1.5], ['moon', 21.4, -5.6, 4.6], air(9.5, 0, 3, 18.5, 1, 3.4, 6), air(23.5, 1, 3, 32.5, -.5, 3.2, 6)]).check()
  .walk(24, 0, [...foes('scuttler', [10, -3], [12, 3]), ['urchin', 17, 0], trail(4, 21, 6)])
  .up(13, [['rock', -8, 0, 4.6, 2.2], ['rock', -4, 3.4, 8.2, 2.1], ['rock', -6.6, -2.4, 10.6, 2], air(-8, 0, 4.6, -4, 3.4, 8.2, 4), air(-4, 3.4, 8.2, -6.6, -2.4, 10.6, 4)])
  .walk(24, 1, [['spitter', 13, -4], ['spitter', 16, 4], trail(4, 20, 6)]).check()
  .gap(38, 5, [['rock', 5, 0, .4, 2.1], ['move', 11, 0, .8, 2.2, 7, 0, 2, 6.5], ['rock', 24, 1, 3.6, 2.1], ['leaf', 29.4, -1.6, 4.6, 2], ['rock', 34.6, 0, 5, 1.9], air(11, 0, 1.2, 18, 0, 3.2, 5), air(24, 1, 3.6, 34.6, 0, 5, 5)]).check()
  .walk(38, 0, [['hint', 1, 'glass'], ['want', 34, -8], ...foes('glass', [13, -4], [18, 4]), ['urchin', 23, 0], ['jelly', 28, 3], ...crack(22, 7), trail(5, 32, 9)], 10)
  .walk(12, 0, [trail(3, 9, 3)]).down(9)
  .walk(18, 0, [trail(4, 14, 4), ['scuttler', 10, 0]]).check().down(9)
  .walk(14, 0, [trail(4, 12, 3)]).roof(16).walk(34, -1, [['spike', 12, 0], ['spike', 18, 3], ['spike', 24, -3], ['jelly', 21, 0], trail(4, 30, 9), ['power', 29, 0, 1.2, 'magnet']])
  .gap(46, 0, [['rock', 6.6, 0, .4, 2.1], ['rock', 17, -2, 3.6, 2.1], ['move', 24.6, 1, 3.4, 2.3, 7, 0, -1.6, 6.5], ['rock', 40.4, 0, 2.6, 2.1], ['rock', 18, 5.4, 7, 1.6], ['moon', 18, 5.4, 8.2], air(6.6, 0, 1.4, 17, -2, 4.4, 5), air(25, 1, 3.4, 31, 1, 2, 5)]).check()
  .walk(26, 0, [...foes('scuttler', [11, -3], [13, 3], [16, 0]), trail(4, 22, 6)]).sky()
  .walk(14, 0, [trail(3, 11, 4)])
  .up(17, [['rock', -10, 0, 4.6, 2.2], ['rock', -5.4, -3.6, 8.4, 2.1], ['rock', -9, .6, 11.2, 2.1], ['leaf', -4.6, 3.4, 13.2, 2.1], ['rock', -2.8, -1, 15.2, 1.9], air(-10, 0, 4.6, -5.4, -3.6, 8.4, 4), air(-5.4, -3.6, 8.4, -9, .6, 11.2, 4), air(-9, .6, 11.2, -4.6, 3.4, 13.2, 3)])
  .walk(22, 0, [['cuda', 12, 0], trail(4, 18, 5)]).check()
  .walk(24, 0, [...foes('jelly', [11, -3], [14, 3]), ['spitter', 18, 0], ...late(['glass', 19, 4], ['glass', 19, -4], ['scuttler', 12, 0]), trail(4, 20, 6)], 10).gate(17).check()
  .down(15).walk(24, 0, [['cuda', 11, 3], ['glass', 15, -3], trail(4, 20, 6), ['power', 18, 0, 1.2, 'rush']])
  .gap(40, -3, [['rock', 6.8, -1, .2, 2.1], ['float', 14, 1, .4, 2.3, 4.4], ['rock', 24.6, 0, 3, 2.2], ['rock', 35.4, 0, -.6, 2.1], air(6.8, -1, .2, 14, 1, 1, 4), air(24.6, 0, 3, 35.4, 0, -.6, 6)]).check()
  .walk(20, 0, [...foes('scuttler', [10, -3], [12, 3]), trail(4, 17, 5)])
  .end({ id: 'lake', name: 'Mirror Lake', blurb: 'Fresh water on top, salt below, and a line between them like glass.', boss: 'barracuda', bossName: 'Old Silver', after: 'reef', litter: { bottle: 1 }, pal: PAL.lake, surface: 40, salt: -5, hills: 1, pitch: .22, seed: 211, arena: 23, unlock: null,
    turns: [[60, 0], [70, -45], [80, 70], [80, -65], [80, 65], [80, -60], [80, 65], [80, -65], [80, 55], [60, -20]] });

// The bottom of a fast river, high above the fjord it falls into. The river has a surface of its own, ten metres up. Things in `rapids` are [kind, metres in, metres to the right].
const fjord = new Dive()
  .walk(36, -2, [trail(6, 20, 6), ['hint', 26, 'rapids']])
  .walk(86, -18, [['stream', -6, 80, 6.5], ['rapids', 0, 82, [['stone', 13, 2.6], ['stone', 25, -3.2], ['salmon', 25, 2.4], ['trunk', 38, 0], ['stone', 51, 0], ['salmon', 62, -3], ['salmon', 62, 3.2], ['stone', 73, -2], ['stone', 73, 4.6]]], trail(9, 17, 4, -2), trail(21, 29, 4, 2.4), air(35, 0, .8, 41, 0, .8, 4), trail(46, 56, 5, -4), trail(59, 66, 4, 0), trail(70, 78, 4, 1.4)], 8)
  .walk(30, 0, [...foes('scuttler', [15, -3], [18, 3]), ['cuda', 21, 0], ['want', 24, -6.2], trail(8, 26, 6), ['power', 12, 5, 1.2, 'shield']], 9.5).check()
  .down(7)
  .walk(22, -1, [['scuttler', 12, 2], trail(5, 18, 5), ...crack(13, -5.6)])
  .gap(34, -6, [['rock', 5, 0, .2, 2.1], ['log', 11.4, -1, -.6, 5.4, 2.3, 14], ['move', 17.6, 3, -1.6, 2.2, 0, -6, 0, 6], ['rock', 24, 0, -3, 2.1], ['rock', 29.8, 1, -4.4, 1.9], ['rock', 17.4, -7, .6, 1.5], ['moon', 17.4, -7, 1.8], air(5, 0, .2, 29.8, 1, -4.4, 9)]).check()
  .walk(18, -1, [['cuda', 12, 2], trail(4, 15, 4)])
  .walk(102, -24, [['stream', 3, 96, 7.5], ['rapids', 6, 99, [['trunk', 12, 0], ['stone', 24, -2.6], ['stone', 24, 2.8], ['salmon', 35, 0], ['trunk', 46, 0], ['stone', 58, -4.2], ['stone', 58, 4.2], ['salmon', 58, 0], ['trunk', 70, 0], ['stone', 82, 1.6], ['salmon', 82, -3.2]]], air(15, 0, .8, 21, 0, .8, 4), trail(27, 33, 4, 0), trail(38, 45, 4, 3), air(49, 0, .8, 55, 0, .8, 4), trail(61, 68, 4, 0), air(73, 0, .8, 79, 0, .8, 4), trail(84, 94, 5, 5)], 8)
  .walk(30, 0, [...foes('scuttler', [13, -4], [13, 4], [17, 0]), ['spitter', 19, -4], ['cuda', 20, 3], ['want', 9, 6], trail(5, 26, 6), ['power', 23, -5, 1.2, 'magnet']], 10).gate(22).check()
  .walk(38, -6, [['stream', 4, 44, 6.5], ['rapids', 4, 37, [['stone', 8, -2], ['trunk', 19, 0]]], trail(4, 12, 4, 2.4), air(21, 0, .8, 25, 0, .8, 3), trail(32, 37, 4)], 8)
  .down(44)
  .walk(50, -4, [['pearls', 4, 0, 15, 0, 9, 33, 9], ['cuda', 34, -3], ['jelly', 38, 4], trail(24, 46, 7)], 11).check()
  .walk(34, -5, [...foes('scuttler', [12, -4], [15, 4]), ['urchin', 21, 0], ['spitter', 26, -4], trail(5, 30, 8), ...ledge(15, 6.6)], 10.5).gate(25)
  .gap(36, 4, [['rock', 5, 0, .3, 2.1], ['float', 11.6, 0, -.6, 2.2, 4.6], ['rock', 18.4, -1.6, 3.2, 2], ['log', 24.6, 0, 3.4, 5.6, 2.3, -16], ['rock', 31, 1, 4, 2], air(18.4, -1.6, 3.2, 31, 1, 4, 6)]).check()
  .walk(26, 0, [['cuda', 11, 3], ['cuda', 14, -3], ['want', 21, 6.2], trail(4, 22, 6)])
  .down(13)
  .walk(32, -2, [...foes('jelly', [12, 4], [15, -4]), ['urchin', 20, 2], ['spitter', 24, 0], ...late(['scuttler', 14, 5], ['scuttler', 14, -5], ['cuda', 20, -3]), trail(5, 28, 7), ['power', 25, 5, 1.2, 'rush']], 10).gate(24)
  .end({ id: 'fjord', name: 'Storfossen', blurb: 'Snowmelt, white water, and one very long drop to the fjord.', boss: 'wolffish', bossName: 'Old Steinbit', after: 'river', shore: true, wild: true, litter: { can: 1, bag: 1 }, pal: PAL.fjord, surface: -84, hills: .35, pitch: .2, seed: 307, arena: 22, unlock: null,
    turns: [[34, 0], [60, 38], [80, -52], [90, 48], [90, -44], [90, 40], [60, -14], [60, 0], [90, 44], [90, -40]] });

/** Three presses side by side fill the lane from wall to wall, so there is always one to go under and never a way round. */
const presses = (s, ...ph) => ph.map((f, i) => ['chop', s, (i - 1) * 5, 2.4, 3.2, f, 'press']);
const trawler = new Dive()
  .walk(46, 1, [trail(6, 20, 6), ['scuttler', 26, 2], ['jelly', 33, -3], trail(26, 42, 6)])
  .walk(42, 0, [['cuda', 9, 2], ['hint', 3, 'trawl'], trail(4, 20, 6)])
  .haul(33, 20)
  .walk(46, 0, [['hint', 14, 'plant'], ['check', 17], ...foes('gull', [26, 3], [29, -3]), ['scuttler', 34, 0], trail(20, 42, 8), ['rock', 33, 5.6, 1.4, 1.5], ['power', 33, 5.6, 2.6, 'shield']], 10)
  .roof(9.5)
  .walk(62, 0, [['hint', 2, 'belt'], ['belt', 6, 30, -3.4, 2.5, -4.5, 3], ['belt', 6, 30, 3.4, 2.5, 4.5, 0], ['belt', 34, 58, 0, 3.2, -5.5, 5], trail(8, 28, 7, 3.4), trail(36, 56, 7, 0), ['scuttler', 32, 5], ['scuttler', 32, -5], ['want', 45, -6.6], ['power', 46, 6, 1.2, 'rush']], 8.6)
  .gap(30, 2, [['rock', 5, 0, .3, 2.1], ['move', 11, -4, .8, 2.1, 0, 8, 0, 6], ['rock', 17, 0, 1.2, 2], ['move', 21.4, 0, 1.6, 2, 4.6, 0, .4, 5], ['rock', 16.6, 6.4, 2.6, 1.4], ['moon', 16.6, 6.4, 3.8], air(5, 0, .3, 27, 0, 2, 9)]).check()
  .sky().roof(9.5)
  .walk(31, 0, [['hint', 2, 'chop'], ['line', 3, 29], ['chop', 9, 0, 7.4, 3.2, 0], ['chop', 17, 0, 7.4, 3.2, .4], ['chop', 25, 0, 7.4, 2.8, .1], trail(5, 29, 9)], 6.4)
  .walk(13, 0, [['rov', 7, 0], ['want', 6, 6.2], ['power', 6, -5, 1.2, 'heart']], 7.8)
  .walk(26, 0, [['line', 1, 24], ['belt', 1, 23, 0, 5.4, -3.6, 0], ['chop', 4.5, 0, 7.4, 3.4, .2], ['chop', 11.5, 0, 7.4, 3.4, .55], ['chop', 18.5, 0, 7.4, 3.4, .9], trail(2, 22, 8)], 6.4).check()
  .sky().roof(13.5)
  .walk(22, 0, [['scuttler', 7, 2], trail(3, 10, 4)], 8)
  .up(8, [['rock', -9.5, -3, 1.7, 2.1], ['rock', -5.8, 2, 3.5, 2], ['rock', -3, -2.4, 5.3, 1.9], air(-9.5, -3, 1.7, -5.8, 2, 3.5, 3), air(-5.8, 2, 3.5, -3, -2.4, 5.3, 3)])
  .walk(26, 0, [...foes('scuttler', [10, -3], [12, 3]), ['rov', 17, 0], ...late(['scuttler', 11, 4], ['scuttler', 11, -4]), trail(4, 21, 6)], 8.6).gate(21).check()
  .walk(9, 0, [['hint', 0, 'chute'], ['slide', 4.5, 17.5, 0, 0, 'chute', 'must']], 7).down(6).walk(13, 0, [], 7).check()
  .sky().roof(8.5)
  .walk(36, -2, [['hint', 2, 'ice'], ['ice', 3, 36], ['line', 6, 34], ...presses(13, 0, .5, 0), ...presses(21, .5, 0, .5), ...presses(29, 0, .33, .66), trail(5, 33, 9)], 6.4)
  .walk(20, -1, [['ice', 0, 17], ['scuttler', 5, 3], ['scuttler', 8, -3], trail(3, 17, 4)], 8.6)
  .walk(20, 0, [...crack(10, -5), ['want', 13, 5.8], trail(4, 16, 4)], 8.6).check()
  .gap(34, 3, [['rock', 5, 0, .3, 2], ['move', 10.6, 0, .8, 2.1, 6, 0, .8, 5], ['rock', 22, -1.5, 2, 2], ['move', 27, 4, 2.4, 2, 0, -7, .2, 5.5], air(5, 0, .3, 30, 0, 2.6, 9)]).check()
  .sky().roof(9)
  .walk(58, 0, [['line', 6, 53], ['belt', 5, 53, 0, 5, 3.4, 0], ...presses(12, 0, .5, 0), ...presses(21, .6, .3, 0), ...presses(30, .5, 0, .5), ['chop', 39, 0, 7.4, 3, .6], ['chop', 47, 0, 7.4, 3, .1], trail(6, 52, 13), ['rock', 25.5, -6, 2.4, 1.2], ['moon', 25.5, -6, 3.7]], 6.4)
  .sky()
  .walk(34, 0, [...foes('gull', [12, 3], [15, -4], [18, 0]), ['scuttler', 20, 2], ...late(['rov', 17, 0], ['scuttler', 15, -4], ['scuttler', 15, 4]), trail(4, 28, 7), ['power', 25, -5, 1.2, 'magnet']], 10).gate(25)
  .end({ id: 'trawler', name: 'The Trawler', blurb: 'She has a net, a fish factory and no crew. Get caught, then get out.', boss: 'winch', bossName: 'Gudrun', after: 'fjord', shore: true, open: true, litter: null, pal: PAL.trawler, surface: 26, hills: .4, pitch: .27, seed: 419, arena: 20, unlock: null,
    turns: [[24, 0], [50, 24]] });

// A brown lake in a Swedish forest. The path runs along the bottom, up among the stems and once right under the lily pads.
const tarn = new Dive()
  .walk(46, 2, [trail(6, 20, 6), ['eka', 24, 7.2, .7], ['hint', 21, 'crayfish'], ['crayfish', 30, 1], ['want', 38, -6.6], trail(26, 42, 6)], 9.5)
  .gap(28, 3, [['leaf', 5, 0, .4, 2.2], ['leaf', 11, 2.4, 1.2, 2.1], ['leaf', 17, -.8, 2, 2.1], ['leaf', 23, 1, 2.6, 2.1], air(5, 0, .4, 11, 2.4, 1.2, 3), air(11, 2.4, 1.2, 17, -.8, 2, 3), air(17, -.8, 2, 23, 1, 2.6, 3)]).check()
  .walk(34, -1, [['perch', 14, -3], ['perch', 16, 3], ['perch', 19, 0], trail(5, 28, 7), ['power', 28, 4, 1.2, 'shield']], 9.5).gate(26)
  .down(8)
  .walk(48, -2, [['pike', 15, -7.4], ['pike', 27, 7.4], ['crayfish', 36, -2], ...crack(39, 5.6), trail(5, 44, 12)], 9.5).check()
  .gap(42, 6, [['rock', 5, 0, .4, 2.2], ['move', 11.4, 0, .8, 2.3, 7, 0, 2, 6.5], ['leaf', 25, 1.4, 3.8, 2.1], ['rock', 25, 7, 5.8, 1.6], ['moon', 25, 7, 7], ['leaf', 31, -1.4, 4.8, 2.1], ['rock', 37, 0, 5.6, 2], air(12, 0, 1.2, 18, 0, 3, 4), air(25, 1.4, 3.8, 31, -1.4, 4.8, 3), air(31, -1.4, 4.8, 37, 0, 5.6, 3)]).check()
  .walk(30, 0, [['crayfish', 12, -3], ['crayfish', 15, 3], ['urchin', 20, 0], ['want', 24, 6.4], trail(4, 26, 7)])
  .up(10, [['rock', -9.5, -3, 1.7, 2.1], ['rock', -5.8, 2, 3.5, 2], ['leaf', -3.2, -2.2, 5.4, 2], ['leaf', -6.4, -1, 7.6, 2], air(-9.5, -3, 1.7, -5.8, 2, 3.5, 3), air(-5.8, 2, 3.5, -3.2, -2.2, 5.4, 3)])
  .walk(20, 0, [['perch', 12, 2], ['perch', 14, -2], trail(3, 17, 5), ['power', 16, 5, 1.2, 'rush']]).check()
  .gap(56, 1, [['leaf', 5, 0, .4, 2.1], ['leaf', 11, -2.6, 1.4, 2], ['leaf', 16.6, .4, 2.4, 2], ['leaf', 22.4, 3, 3, 2], ['leaf', 28.4, .2, 3.4, 2.4], ['leaf', 34.4, -2.8, 3, 2], ['leaf', 40.2, 0, 2.4, 2], ['leaf', 46, 2.4, 1.8, 2], ['rock', 51.4, 0, 1.4, 2], air(5, 0, .4, 11, -2.6, 1.4, 3), air(11, -2.6, 1.4, 16.6, .4, 2.4, 3), air(16.6, .4, 2.4, 22.4, 3, 3, 3), air(22.4, 3, 3, 28.4, .2, 3.4, 3), air(28.4, .2, 3.4, 34.4, -2.8, 3, 3), air(34.4, -2.8, 3, 40.2, 0, 2.4, 3), air(40.2, 0, 2.4, 46, 2.4, 1.8, 3)]).check()
  // Somebody opened a tin of surströmming out here, and thought better of it.
  .walk(46, 0, [['tin', 24, 0], trail(5, 12, 3), ['power', 7, 5, 1.2, 'heart'], ['power', 7, -5, 1.2, 'shield']], 13).gate(38).check()
  .walk(34, 0, [['pike', 18, 7], ['crayfish', 13, -3], ...late(['perch', 20, -3], ['perch', 22, 3], ['pike', 25, -7]), trail(5, 30, 8), ...ledge(26, 6.4, 6.6)], 10).gate(26)
  .down(14)
  .walk(46, 7, [['hint', 0, 'bottles'], ['bottles', 8, 42, [0, 4, -4, 2, -2]], trail(6, 18, 4, 4), trail(22, 32, 4, -4), trail(35, 44, 4, 1)], 9.5).check()
  .gap(34, -3, [['rock', 5, -1, .2, 2.1], ['log', 11.6, 1, -.4, 5.6, 2.3, -14], ['move', 18.4, -2, -.8, 2.3, 0, 5, 0, 6], ['leaf', 24.6, 0, -1.4, 2.1], ['rock', 30, 0, -2.2, 2], air(5, -1, .2, 11.6, 1, -.4, 3), air(24.6, 0, -1.4, 30, 0, -2.2, 3)])
  // Under the bathing place: crates that somebody left to cool, and more bottles on the way down.
  .walk(28, 0, [['crayfish', 11, -3], ['crayfish', 15, 3], trail(4, 24, 6)]).check()
  .up(11, [['rock', -10, 0, 1, 2.2, 'back'], ['vent', -10, 0, 1, 6.6], ['pearls', -10, 0, -10, 0, 4, 2.6, 7], ['leaf', -5, 2.6, 6.2, 2.1], ['leaf', -3.2, -2, 8.8, 2], air(-5, 2.6, 6.2, -3.2, -2, 8.8, 3)])
  .walk(48, 1, [['bottles', 6, 45, [-3, 3, 0, 5, -5, 1]], trail(6, 16, 4, -4), ['pearls', 20, 0, 26, 0, 4, 5, 5], trail(30, 38, 4, 4), trail(40, 46, 3)], 9.5).check()
  .gap(50, 2, [['rock', 5, 0, .4, 2.1, 'back'], ['rock', 11.4, -2.6, 1.8, 2, 'back'], ['log', 17.6, 0, 2.4, 5.6, 2.3, 16], ['rock', 24, 2.4, 3.4, 2, 'back'], ['move', 30, 0, 3.4, 2.3, 7, 0, .6, 6], ['leaf', 43, 0, 3, 2.2], air(5, 0, .4, 11.4, -2.6, 1.8, 3), air(11.4, -2.6, 1.8, 24, 2.4, 3.4, 5), air(30, 0, 3.6, 37, 0, 4.2, 4)]).check()
  .walk(38, 0, [['perch', 14, -3], ['perch', 16, 3], ['pike', 21, 7], ...late(['pike', 24, -7], ['pike', 27, 7], ['crayfish', 20, 0]), trail(5, 32, 8), ['power', 33, 4, 1.2, 'shield']], 10).gate(28)
  .down(10)
  .walk(38, -1, [['crayfish', 12, 0], ['perch', 20, -3], ['perch', 22, 3], ['perch', 24, 0], ['eka', 30, -7, -.5], ['want', 31, 6.6], trail(5, 34, 9), ['power', 27, 0, 1.2, 'magnet']], 10)
  .end({ id: 'tarn', name: 'Näckrossjön', blurb: 'A Swedish forest lake: brown water, white lilies, and something old among the reeds.', boss: 'pike', bossName: 'Gammelgäddan', after: 'fjord', litter: { bottle: 1, can: 1 }, pal: PAL.tarn, surface: 33, hills: .5, pitch: .22, seed: 419, arena: 23, unlock: null,
    turns: [[60, 0], [70, 45], [80, -65], [80, 60], [80, -65], [80, 65], [80, -60], [80, 60], [80, -55], [80, 40], [60, 0]] });

// Under the pack ice. Slippery where it shines, dark blue where the seals have dug, and open water between the floes.
const arctic = new Dive()
  .walk(48, -2, [trail(6, 20, 6), ['hint', 20, 'ice'], ['ice', 24, 46], ['scuttler', 32, -2], ['scuttler', 36, 3], trail(24, 44, 6, -3, 3)], 9.5)
  .gap(28, 3, [['hint', -3, 'floe'], ['leaf', 5, 0, .4, 2.3], ['leaf', 11, -2.4, 1.2, 2.1], ['leaf', 17, .6, 2, 2.2], ['leaf', 23, -1, 2.6, 2.1], air(5, 0, .4, 11, -2.4, 1.2, 3), air(11, -2.4, 1.2, 17, .6, 2, 3), air(17, .6, 2, 23, -1, 2.6, 3)]).check()
  .walk(34, 0, [['narwhal', 17, 0], ...crack(24, -5.8), trail(5, 30, 8), ['power', 28, 4, 1.2, 'shield']], 9.5)
  .walk(26, 0, [['hint', 8, 'tunnel'], ['slide', 20.4, 62, -5.4, 5.6, 'ice'], ['jelly', 13, 3], trail(4, 18, 5)]).check().down(9)
  .walk(18, 0, [['scuttler', 9, 0], trail(4, 14, 4)]).down(9)
  .walk(48, -2, [['walrus', 24, 0], ['ice', 28, 46], ['scuttler', 34, -4], ['scuttler', 36, 4], trail(16, 44, 9), ['power', 40, 0, 1.2, 'magnet']], 10).gate(34).check()
  .gap(46, 5, [['rock', 5, 0, .4, 2.2], ['move', 11.6, 0, .8, 2.3, 8, 0, 1.6, 7], ['rock', 26.4, 1, 3, 2.1], ['rock', 26, 6.8, 5.4, 1.6], ['moon', 26, 6.8, 6.6], ['leaf', 32.4, -1.4, 3.8, 2.1], ['rock', 38.4, 0, 4.4, 2.1], air(12, 0, 1.2, 19, 0, 2.8, 4), air(26.4, 1, 3, 32.4, -1.4, 3.8, 3), air(32.4, -1.4, 3.8, 38.4, 0, 4.4, 3)])
  .walk(18, 0, [trail(4, 14, 4)]).check().roof(16)
  .walk(56, -2, [['ice', 14, 50], ['spike', 14, 0], ['spike', 20, 3.4], ['spike', 26, -3], ['jelly', 31, 2], ['spike', 38, 0], ['spike', 43, -3.6], trail(8, 24, 5, 0, 3), trail(28, 50, 7, -3, 1)])
  .gap(26, 2, [['rock', 6, 0, .4, 2.1], ['rock', 13, -2, 1.4, 2], ['rock', 20, 0, 1.8, 2.1], air(6, 0, .4, 20, 0, 1.8, 6)]).check()
  .walk(36, 0, [['narwhal', 15, 2], ['want', 25, -6.6], trail(5, 32, 8), ['spike', 28, 1]], 9.5).sky()
  .walk(14, 0, [trail(3, 11, 3)])
  .up(13, [['rock', -10, 0, 2.2, 2.2], ['rock', -5.4, 3.4, 4.6, 2.1], ['leaf', -3.6, -1.4, 7, 2.1], ['leaf', -7.6, -3.2, 9.2, 2], ['rock', -3, 2.6, 11, 1.9], air(-10, 0, 2.2, -5.4, 3.4, 4.6, 3), air(-5.4, 3.4, 4.6, -3.6, -1.4, 7, 3), air(-3.6, -1.4, 7, -7.6, -3.2, 9.2, 3)])
  .walk(38, 0, [['walrus', 14, -3], ['jelly', 18, 5], ...late(['narwhal', 24, 4], ['narwhal', 24, -4]), trail(5, 32, 8), ...ledge(30, -6.6, 6.6)], 10).gate(28).check()
  .gap(48, -2, [['leaf', 5, 0, .4, 2.2], ['move', 11.4, 2, .4, 2.3, 7, -4, .6, 6.5], ['leaf', 25, -1, 1, 2.3], ['float', 31.6, 1, .2, 2.3, 4.4], ['rock', 41.6, 0, 2.4, 2.2], air(12, 2, 1, 18, -2, 1.4, 4), air(25, -1, 1, 31.6, 1, 1, 3)]).check()
  .walk(40, 0, [['ice', 8, 34], ['walrus', 20, 0], ['scuttler', 14, -4], ['scuttler', 14, 4], ['narwhal', 28, 0], trail(5, 36, 10), ['power', 35, 0, 1.2, 'rush']], 10).gate(34)
  .end({ id: 'arctic', name: 'Under the Ice', blurb: 'Pack ice, playful seals, and penguins who really shouldn’t be here.', boss: 'leopard', bossName: 'Leonora', after: 'tarn', litter: { bag: 1 }, pal: PAL.arctic, surface: 36, hills: .7, pitch: .2, seed: 523, arena: 23, unlock: null,
    turns: [[60, 0], [70, -45], [80, 65], [80, -60], [80, 65], [80, -65], [80, 60], [80, -60], [80, 60], [80, -40]] });

// The Okavango in flood: a shallow plain that the gnus cross, and between the plains the deep channels where the hippos walk.
const delta = new Dive()
  .walk(44, 1, [trail(6, 20, 6), ['sip', 17, 6.4, 'zebra'], ['sip', 21, 8, 'zebra'], ['sip', 15, -8.4, 'impala'], ['hint', 24, 'lung'], ['scuttler', 28, 1], trail(26, 36, 4)], 9.5)
  .up(5, [['bounce', -4, 0, 17], ['pearls', -4, 0, -4, 0, 4, 3, 7]])
  .walk(26, 0, [['tiger', 13, 3], ['tiger', 16, -3], trail(4, 22, 6), ['sip', 8, 7.6, 'impala']], 9.5).check()
  .walk(54, 0, [['herd', 5, 49], trail(8, 16, 3, -4), trail(20, 30, 4, 4), trail(34, 46, 5, -2), ['power', 27, -6, 1.2, 'shield']], 10).check()
  .down(13)
  .walk(50, -1, [['barbel', 15, 0], ['barbel', 26, -4], ['want', 32, 6.8], ['tiger', 35, 3], ['tiger', 37, -3], trail(5, 46, 11), ['power', 42, 4, 1.2, 'heart']], 10).gate(38).check()
  .gap(48, 5, [['leaf', 5, 0, .4, 2.2], ['leaf', 11, 2.6, 1.4, 2.1], ['rock', 17, 0, 2.4, 2.1], ['move', 23.4, -2, 2.6, 2.3, 7.4, 2, 1, 6.5], ['leaf', 37, 0, 4, 2.2], ['leaf', 43, -2, 4.6, 2.1], ['leaf', 17, 7, 4.2, 1.7], ['moon', 17, 7, 5.4], air(5, 0, .4, 11, 2.6, 1.4, 3), air(11, 2.6, 1.4, 17, 0, 2.4, 3), air(24, -2, 3, 31, 0, 4, 4), air(37, 0, 4, 43, -2, 4.6, 3)]).check()
  .walk(44, 0, [['scuttler', 11, -3], ['scuttler', 13, 3], ...crack(19, -5.6), trail(5, 30, 8), ['sip', 22, 8, 'giraffe'], ['sip', 10, -8.6, 'zebra']], 9.5)
  .up(9, [['rock', -9.6, 0, 1, 2.3], ['vent', -9.6, 0, 1, 7.4, 'trunk'], ['pearls', -9.6, 0, -9.6, 0, 4, 3, 8], ['leaf', -4.4, -2.6, 7.2, 2.1], air(-9.6, 0, 7.4, -4.4, -2.6, 7.2, 2)])
  .walk(22, 0, [['tiger', 12, 0], trail(3, 18, 5), ['power', 16, 5, 1.2, 'rush']], 9.5).check()
  .walk(66, 0, [['herd', 5, 62], ['want', 33, -6.8], trail(8, 16, 3, 4), trail(22, 32, 4, -4), trail(38, 48, 4, 4), trail(52, 62, 4), ['scuttler', 25, 3], ['scuttler', 41, -3], ['power', 47, 6, 1.2, 'heart']], 10).check()
  .down(9)
  .walk(40, -2, [['barbel', 14, 3], ['barbel', 22, -3], ...ledge(30, 6.6, 6.6), trail(5, 36, 9), ['sip', 26, -9, 'gnu']], 10)
  .gap(40, 4, [['leaf', 5, 0, .4, 2.2], ['log', 11.6, 0, 1, 5.6, 2.3, 14], ['leaf', 18, -2.4, 2, 2.1], ['leaf', 24, .6, 2.8, 2.1], ['rock', 30, 0, 3.4, 2.1], ['leaf', 35.6, 0, 3.8, 2], air(5, 0, .4, 11.6, 0, 1, 3), air(11.6, 0, 1, 24, .6, 2.8, 5), air(30, 0, 3.4, 35.6, 0, 3.8, 3)]).check()
  .walk(40, 0, [['tiger', 13, -4], ['tiger', 15, 4], ['barbel', 22, 0], ...late(['tiger', 20, -4], ['tiger', 22, 4], ['barbel', 27, 0]), trail(5, 34, 9), ['power', 34, 4, 1.2, 'shield'], ['sip', 30, -8.8, 'zebra'], ['sip', 33, -8, 'zebra']], 10).gate(32).check()
  .up(7, [['bounce', -4.4, 0, 20], ['pearls', -4.4, 0, -4.4, 0, 4, 3, 9]])
  .walk(50, 0, [['herd', 4, 46], ['tiger', 24, 0], trail(6, 44, 11), ['power', 22, 6, 1.2, 'magnet']], 10).check()
  .down(8)
  .walk(34, 0, [['barbel', 13, -3], ['want', 22, 6.6], ['sip', 18, -8.4, 'giraffe'], ['sip', 26, 8.4, 'gnu'], trail(5, 30, 8)], 10)
  .end({ id: 'delta', name: 'The Okavango', blurb: 'Half the year this is grass. Mind the hooves, and don’t wake anybody in the mud.', boss: 'hippo', bossName: 'Mma Kubu', after: 'river', litter: { cap: 1 }, pal: PAL.delta, surface: 14, plain: 4.4, open: true, hills: .35, pitch: .2, seed: 733, arena: 23, unlock: null,
    turns: [[60, 0], [70, 50], [80, -65], [80, 60], [80, -60], [80, 65], [80, -60], [80, 55], [60, 0]] });

/** Straight down. Items are [kind, metres deep, degrees round the wall, ...]; src/shaft.js knows how wide the hole is and how fast you sink, and src/pit.js builds it. A plate is a crust right across, with one hole in it: [plate, depth, x, z, size]. */
const strand = (d0, x0, z0, d1, x1, z1, n = 5) => ['strand', d0, x0, z0, d1, x1, z1, n];
const plates = (...L) => L.flatMap(([d, x, z, r], i) => [['plate', d, x, z, r], ...(i ? [strand(L[i - 1][0] + 2.5, L[i - 1][1], L[i - 1][2], d - .5, x, z)] : [])]);
/** The same in wood. A fifth number means that the hatch is shut until the sharks round it are beaten. */
const decks = (...L) => plates(...L).map(i => i[0] === 'plate' ? ['deck', ...i.slice(1), L.find(l => l[0] === i[1])[4]] : i);
const hole = { id: 'hole', pit: true, name: 'The Blue Hole', blurb: 'There is no path here, only down. Step off the edge.', boss: 'lusca', bossName: 'Lusca', after: 'lake', litter: null, pal: PAL.hole, surface: 24, pitch: .3, seed: 611, arena: 20, deep: 660, unlock: null,
  path: [], floor: [[0, 0]], width: [[0, 20]], gaps: [], downs: [], climbs: [], items: [
    ['npc', 12, 0], ['hint', 0, 'edge'], ['hint', 14, 'sink'], ['helix', 9, 60, 26, 9, 90, 520],
    // The blue: coral plates all the way round, jellies, and a wheel of jacks
    ['ledge', 26, 60, 3], ['ledge', 37, 170, 2.8], ['ledge', 48, 270, 3], ['ledge', 60, 20, 3.2], ['ledge', 72, 120, 2.8], ['ledge', 76, 215, 2.6], ['ledge', 86, 330, 2.6], ['jacks', 44, 11.5],
    ['jelly', 42, 0, 5], ['jelly', 45, 180, 6], ['jelly', 57, 100, 5], ['jelly', 63, 250, 7], ['jelly', 68, 0, 3], ['jelly', 80, 60, 5], ['jelly', 83, 190, 5], ['jelly', 88, 300, 6], ['urchin', 72, 120],
    ['power', 48, 270, 1.2, 'shield'], ['want', 60, 20], ['hint', 78, 'riser'], ['riser', 99, 240, 25], ['moon', 76, 215], ['helix', 66, 96, 14, 6, 180, 520], ['check', 102, 90, 4],
    // Stone teeth: old columns to steer between, sharks, and a roof that hasn't finished falling
    ['plate', 113, 5, 3, 4.6], ['hint', 105, 'crust'], ['teeth', 124, 200], ['hint', 122, 'teeth'], ['beam', 126, 20, 0, 2.4], ['beam', 135, 100, 5, 2.2], ['beam', 143, 60, -6, 2.4], ['shark', 151, 9.5, 1], ['ledge', 152, 200, 3], ['urchin', 152, 200], ['beam', 163, 150, 4, 2.2], ['shark', 169, 9, -1], ['ledge', 172, 30, 3],
    ['ledge', 180, 130, 3.2], ['want', 180, 130], ['beam', 184, 40, -5, 2.4], ['shark', 191, 10, 1], ['beam', 199, 120, 5, 2.2], ['power', 172, 30, 1.2, 'heart'], ['helix', 116, 206, 30, 7, 0, 1000], ['check', 210, 270, 4], ['power', 210, 285, 1.2, 'heart'],
    // The cloud: you see a few metres. The pearls know the way
    ['hint', 222, 'cloud'], strand(216, 0, -4, 239, 6, 0, 8), ...plates([240, 6, 0, 3.8], [252, -5, 5, 3.6], [264, -4, -7, 3.6], [276, 7, -4, 3.5], [288, 0, 6, 3.6]), strand(290, 0, 6, 301, 4, 0, 4), ['moon', 264, 40, 11], ['jelly', 246, 300, 5], ['jelly', 258, 180, 7], ['jelly', 270, 330, 5], ['jelly', 282, 60, 6], ['power', 276, 160, 9, 'magnet'], ['check', 302, 0, 4],
    // The breath: down for four seconds, up for four
    ['hint', 310, 'breath'], ...plates([330, 5, 4, 4.4], [346, -5, 2, 4.4], [362, 2, -6, 4.4], [378, -3, 4, 4.4]), ['jelly', 324, 200, 5], ['jelly', 338, 120, 6], ['jelly', 354, 330, 6], ['jelly', 370, 210, 6], ['jelly', 386, 0, 5], ['shark', 354, 10.5, 1], ['want', 346, 330, 10], ['urchin', 362, 170, 9], ['urchin', 378, 330, 8], ['power', 362, 60, 10, 'heart'], ['ledge', 386, 280, 2.8], ['check', 398, 180, 4],
    // The wreck: she went down in here long ago and got stuck. Her hatches are the only way through, and two of them are shut
    strand(402, -4, 0, 415, -4, 3, 5), ...decks([417, -4, 3, 3.6], [433, 5, 3, 3.6], [451, 0, -5, 3.8, 1], [467, 3, 4, 3.6]), ['hint', 408, 'wreck'], ['urchin', 417, 0, 9], ['urchin', 433, 200, 8], ['mast', 425, 70, 0, 1.5], ['jelly', 427, 180, 7], ['shark', 445, 9.5, 1, 451], ['shark', 446, 9.5, -1, 451], ['power', 451, 60, 11, 'heart'], ['jelly', 459, 300, 7], ['jelly', 460, 120, 7], ['mast', 460, 10, -3, 1.4], ['urchin', 467, 230, 9],
    ['check', 480, 270, 4], ...decks([497, 4, -3, 3.6], [515, -4, 2, 3.8, 1], [530, 2, 4, 3.6]), ['mast', 489, 140, 3, 1.5], ['barrels', 484, 528], ['jelly', 505, 30, 7], ['shark', 508, 9.5, 1, 515], ['shark', 509, 8, -1, 515], ['shark', 510, 10.5, 1, 515], ['power', 515, 300, 11, 'fury'], ['mast', 522, 100, -4, 1.4], ['check', 540, 180, 4],
    // The fall
    ['hint', 548, 'fall'], ...plates([560, 4, 0, 4.4], [572, -1, 4, 4.2], [584, -4, -2, 4.2], [596, 2, -4, 4.4]), ['rocks', 554, 598], strand(544, -3, 0, 559, 4, 0, 6), ['moon', 578, 200, 10.5],
    ['check', 610, 90, 4.6], ['home', 610, 90], ['power', 610, 66, 1.2, 'heart'], ['power', 610, 116, 1.2, 'heart'], ['power', 620, 270, 3, 'fury'], ['helix', 616, 644, 16, 6, 270, 760]] };

// The Singing Geode. Each pillar plays its note when somebody lands on it.
const keys = (...notes) => notes.flatMap(([s, u, y, pitch, radius = 2.15], i) => {
  const stone = ['rock', s, u, y, radius, pitch];
  return i ? [stone, air(...notes[i - 1].slice(0, 3), s, u, y, 3)] : [stone];
});
const geode = new Dive()
  // The otters' shell midden. Follow the notes up to the lip of the first drop.
  .walk(38, 3, [['chord', 15, 1], ['otter', 21, -5], ['eelBed', 5, 1], trail(5, 23, 7, 0, -2), ['skater', 26, 3]], 10)
  .up(9, keys([-12, -2, 1.6, 63], [-8, 2.6, 3.4, 66], [-4, -2.6, 5.3, 70], [-3, 3, 7.2, 75]))
  .walk(26, 2, [trail(3, 21, 6), ['chimer', 12, 1], ['want', 18, -6.5]], 10).check()
  // The nursery. A jelly carries you up and across the water with its brood.
  .gap(48, 7, [['rock', 5, 0, .6, 2.4, 70], ['move', 11, -1, 1, 2.7, 25, 2, 5.2, 6],
    air(11, -1, 1, 36, 1, 6.2, 10), ['rock', 42, -1, 6.6, 2.5, 75], ['rock', 42, -6.3, 8.6, 1.75, 78], ['moon', 42, -6.3, 9.8]])
  .walk(35, 1, [['skater', 12, 4], ['chimer', 17, -3], ['skater', 22, -4], trail(5, 28, 8)], 11).gate(30).check()
  .down(18)
  // A cargo of bells. Some are still attached to their chains.
  .walk(54, 0, [['swingBell', 14, -1], ['swingBell', 29, 1], ['swingBell', 43, -1],
    trail(5, 16, 5, 0, 5), trail(19, 30, 5, 4, -5), trail(33, 45, 5, -4, 5), ['power', 34, -6, 1.2, 'shield']], 9.5).check()
  .walk(48, 0, [['bellhop', 25, 0], ['power', 6, 4, 1.2, 'heart'], trail(4, 16, 5)], 13).gate(40).check()
  .down(14)
  .walk(30, -5, [['otter', 13, 5.4], ['eelBed', 3, -1], ['want', 19, -6.5], trail(6, 25, 7, 3, -3)], 10)
  .roof(19)
  .gap(49, -6, [...keys([5, 0, .8, 75], [11, -3, 2.4, 78], [17, -4, 3.9, 82], [23, -1, 2, 78]),
    ...keys([11, 3.5, -1, 70], [17, 4, -1.7, 66], [23, 4.2, -2.3, 63]),
    ['power', 17, -4, 5.1, 'magnet'], ...keys([29, 1, -2, 65, 2.6], [35, -2.5, -3, 66], [41, .5, -4, 65], [46, 2, -5.3, 63])])
  .walk(38, 0, [['hint', 1, 'chord'], ['chord', 14, -1, true], ['rock', 13, 4, 1.7, 2.4, 70], ['chimer', 27, -4], trail(4, 26, 7, -2, 4)], 10).sky().check()
  // Three gold keys in an open amphitheatre. The moon inside is optional.
  .walk(43, 0, [['rock', 11, -5, 1.6, 2.1, 63, 'key'], ['rock', 16, .6, 2.8, 2.2, 66, 'key'],
    ['rock', 21, 5, 1.8, 2.1, 70, 'key'], ['moon', 23, -4, 1.6, 'choir'], trail(4, 9, 3, -2, -5)], 11)
  .up(14, [['float', -9, 0, 1.3, 2.6, 9.4], air(-9, 0, 2, -9, 0, 10.4, 5), ['rock', -3.4, 2.6, 12.2, 2.1, 75]])
  .walk(35, 2, [['skater', 13, -4], ['chimer', 20, 1], ...late(['skater', 18, 4], ['skater', 22, -4]), trail(5, 27, 8)], 10).gate(30).check()
  .gap(44, 9, keys([5, 0, 1, 63], [11, 2.8, 2.6, 65], [17, .5, 4.4, 66], [22, -3, 6, 70], [28, -.6, 7.6, 75], [34, 3, 9.3, 78], [40, 0, 10, 82]))
  .walk(27, 2, [['otter', 10, -5.5], ['power', 10, 4, 1.2, 'heart'], ['rock', 16, 5, 1.9, 2, 70], ['rock', 21, .5, 3.9, 2, 75], ['rock', 18, -5, 5.9, 1.8, 78], ['moon', 18, -5, 7.1], trail(4, 22, 6)], 10).check()
  .down(21)
  .walk(60, 0, [['swingBell', 11, 1], ['swingBell', 23, -1], ['chord', 37, 1, true], ['rock', 37, -4, 1.5, 2.3, 75],
    ['skater', 47, 4], trail(6, 14, 4, -5), trail(16, 25, 4, -3, 5), trail(30, 44, 6, 4, -4), ['want', 53, -6.4]], 10).check()
  .roof(18).gap(58, 8, [['rock', 5, 0, .6, 2.4, 63], ['move', 11, 1, 1, 2.6, 13, -4, 3, 4],
    ['rock', 30, 0, 4.5, 2.6, 70], ['move', 36, 3, 5, 2.6, 11, -4, 2, 4], ['rock', 53, 0, 7.6, 2.4, 75],
    air(11, 1, 1, 24, -3, 4, 6), air(36, 3, 5, 47, -1, 7, 5)])
  .walk(29, 2, [['chord', 7, 1], ['eelBed', 10, 1], ['eelBed', 9, -1], ['power', 17, -4, 1.1, 'heart'], trail(4, 24, 6)]).sky().check()
  .up(10, keys([-12, 0, 2, 63], [-9, -5, 4, 66], [-5, -.8, 6, 70], [-4, 4.6, 8, 75]))
  .walk(42, 0, [['chord', 12, -1, true], ['chimer', 17, 3], ['skater', 24, -4], ['skater', 28, 4], trail(6, 34, 9)], 11).gate(34)
  .end({ id: 'geode', name: 'The Singing Geode', blurb: 'A choir of crystals has lost its highest notes.', after: 'arctic', optional: true,
    boss: 'carillon', bossName: 'Carillon', pal: PAL.geode, surface: 51, open: true, pitch: .24, hills: .8, seed: 163, arena: 21,
    turns: [[55, -28], [80, 52], [68, -57], [92, 63], [85, -73], [76, 48], [60, -26], [90, 70], [80, -55], [72, 50], [60, 0]] });


// The sunken city. [sunbeam, s, u, more mirrors as [metres on, u], metres to the door]; [topple, s, u, y, radius, length].
const atlantis = new Dive()
  .walk(38, -2, [trail(6, 22, 6), ['jelly', 20, 3], ['hoplite', 29, -2], trail(26, 35, 4)], 9)
  .walk(40, 0, [['sunbeam', 11, -5.4, [[11, 5]], 22.5], trail(6, 32, 7)], 9).check()
  .gap(16, 0, [['topple', -1.5, 0, 0, 1.15, 19], air(2, 0, .9, 14, 0, .9, 6)])
  .walk(42, -3, [['hoplite', 13, -3], ['hoplite', 16, 3], ['want', 20, 6.6], ['cuda', 27, 0], trail(5, 38, 9), ...crack(33, -6)], 10)
  .up(8, [['rock', -10, 3, 1.6, 2.2], ['rock', -6.4, -1, 3.6, 2.1], ['rock', -3.4, 2.8, 5.8, 2], air(-10, 3, 1.6, -6.4, -1, 3.6, 3), air(-6.4, -1, 3.6, -3.4, 2.8, 5.8, 3)])
  .walk(44, 0, [['bull', 21, 0], ...late(['bull', 26, -4], ['hoplite', 27, 4]), trail(5, 38, 9), ['power', 35, 5, 1.2, 'heart']], 10.5).gate(36).check()
  .gap(42, 4, [['rock', 5, 0, .5, 2.2], ['move', 11, -1, 1, 2.4, 9, 2, 1.6, 7], ['rock', 26, 1, 2.6, 2.2], ['rock', 31.5, -2, 3.4, 2.1], ['rock', 37, 0, 3.8, 2.1], ['rock', 26, 7.4, 4.4, 1.6], ['moon', 26, 7.4, 5.6], air(5, 0, .5, 11, -1, 1, 3), air(20, 1, 2.6, 26, 1, 2.6, 3), air(26, 1, 2.6, 37, 0, 3.8, 6)])
  .walk(60, 0, [['power', 7, -4, 1.2, 'shield'], ['sunbeam', 12, 6, [[11, -5.6], [23, 5.4]], 37], ['hoplite', 29, -2.5], ['hoplite', 40, 2.5], trail(5, 45, 10), ['want', 30, -7]], 10).check()
  .down(11)
  .walk(48, -2, [['bull', 18, 2], ['jelly', 27, -5], ['jelly', 30, 5], trail(5, 42, 10), ...ledge(38, 7, 6.6), ['power', 43, 0, 1.2, 'fury']], 10.5)
  .gap(34, 3, [['topple', -1.5, 0, 0, 1.15, 19], ['rock', 19.4, -2.4, .5, 2.6], ['rock', 25, -.4, 1.6, 2.1], ['rock', 30, -1.4, 2.6, 2.1], air(2, -.2, .9, 16, -2, .9, 6), air(19.4, -2.4, .5, 30, -1.4, 2.6, 6)]).check()
  .walk(46, 0, [['hoplite', 15, -5], ['hoplite', 18, 0], ['hoplite', 15, 5], ...late(['bull', 26, -3], ['bull', 26, 3]), ['want', 33, -7], trail(5, 41, 10), ['power', 39, 4, 1.2, 'heart']], 11).gate(38).check()
  .walk(52, 3, [['sunbeam', 10, -6, [[10, 6], [20, -6], [28, 5]], 41], ['bull', 27, 0], trail(5, 48, 12)], 10)
  .end({ id: 'atlantis', name: 'Atlantis', blurb: 'White streets, bronze guards, and doors that only open for the sun.', after: 'reef', optional: true,
    boss: 'talos', bossName: 'Talos', pal: PAL.atlantis, surface: 46, open: true, pitch: .24, hills: .5, seed: 419, arena: 18,
    turns: [[78, 0], [60, -38], [90, 70], [92, -66], [70, 58], [84, -52], [90, 40]] });

// The Koi Garden. [rake, from, to], [feed, from, to], [crane, from, to] and [hanabi, from, to] are things that happen up there. A bounce is a deer scarer, a move is a koi.
const koi = new Dive()
  .walk(42, 1, [trail(6, 22, 6), ['heike', 28, 1.5], trail(26, 36, 4)], 9.5)
  .up(5, [['bounce', -4.4, 0, 17], ['pearls', -4.4, 0, -4.4, 0, 4, 3, 7]])
  .walk(50, 0, [['feed', 8, 44], ['heike', 15, -3], ['heike', 26, 3], ['heike', 29, -2], trail(5, 44, 9), ['want', 35, 6.8]], 10).check()
  .gap(46, 3, [['leaf', 5, 0, .4, 2.2], ['move', 11.4, 0, .8, 2.2, 9, -3, 1.2, 6.5], ['leaf', 27, -2.4, 2.4, 2.1], ['rock', 27, 4, 4.2, 1.9], ['moon', 27, 4, 5.4], ['leaf', 33, 0, 2.8, 2.1], ['rock', 39.6, 0, 3, 2.3], air(5, 0, .4, 11, 0, .8, 3), air(27, -2.4, 2.4, 39.6, 0, 3, 6)])
  .walk(62, 0, [['rake', 8, 56], trail(12, 22, 4, 3), trail(26, 38, 5, -3), trail(42, 54, 5, 2), ['power', 32, 6.4, 1.2, 'heart'], ['heike', 44, 0]], 10).check()
  .down(9)
  .walk(48, -1, [['kappa', 16, 0], ['heike', 24, -4], ['heike', 25, 4], ...late(['kappa', 25, 0], ['heike', 20, -4]), trail(5, 42, 9), ['power', 41, -4, 1.2, 'shield']], 10.5).gate(37).check()
  .walk(56, 0, [['crane', 6, 50], ['heike', 22, 3], ['heike', 36, -3], ['want', 30, -7], trail(6, 48, 10), ...crack(42, 6)], 10)
  .up(9, [['bounce', -4.4, 0, 21.5], ['pearls', -4.4, 0, -4.4, 0, 4, 4, 10]])
  .walk(24, 0, [trail(4, 20, 5), ['power', 14, 4, 1.2, 'rush'], ['heike', 12, -2]], 9.5).check()
  .gap(58, 2, [['rock', 5, 0, .4, 2.3], ['move', 11.6, 1, .8, 2.3, 11, 0, .8, 6.5], ['rock', 29.4, 0, 1.6, 2.2], ['move', 36, 0, 1.6, 2.3, 9, 3, .8, 6], ['leaf', 51.6, 1.4, 2.2, 2.3], ['leaf', 29.4, -6.6, 3.2, 1.9], ['power', 29.4, -6.6, 4.4, 'magnet'], air(5, 0, .4, 11, 1, .8, 3), air(22, 1, 1.8, 29, 0, 1.8, 3), air(36, 0, 1.8, 45, 3, 2.6, 4)])
  .walk(54, 0, [['feed', 6, 48], ['kappa', 20, 2], ['heike', 30, -4], ['heike', 33, 3], trail(5, 48, 10), ...ledge(44, 7, 6.6)], 10.5).check()
  .down(8)
  .walk(60, 0, [['rake', 6, 54], ['crane', 30, 56], ['want', 26, 6.8], trail(8, 20, 5, -2), trail(24, 40, 6, 3), trail(44, 56, 5, -1), ['power', 16, -6, 1.2, 'shield']], 10).check()
  .walk(48, 0, [['kappa', 15, -4], ['kappa', 17, 4], ...late(['heike', 20, -5], ['heike', 22, 0], ['heike', 20, 5], ['kappa', 28, 0]), trail(5, 42, 10), ['power', 41, 4, 1.2, 'heart']], 11).gate(38).check()
  .up(6, [['bounce', -4.4, 0, 18.5], ['pearls', -4.4, 0, -4.4, 0, 4, 3, 8]])
  .walk(44, 0, [['hanabi', 0, 90], ['heike', 14, -3], ['heike', 22, 3], ['heike', 30, 0], trail(5, 40, 11)], 10)
  .end({ id: 'koi', name: 'The Koi Garden', blurb: 'Four hundred years of careful raking. Mind the rake.', boss: 'ryu', bossName: 'Ryū', after: 'mekong', optional: true, litter: { cap: 1 }, pal: PAL.koi, surface: 21, plain: 8, open: true, hills: .35, pitch: .22, seed: 887, arena: 21,
    turns: [[70, 0], [70, 50], [85, -65], [85, 60], [80, -60], [85, 62], [80, -58], [85, 50], [70, 0]] });

// The ghost ship. No path at all: rooms, doors and holes, which src/hull.js knows about and src/ghost.js builds. Things are [kind, room number, x, y, z, ...].
const HOLD = 0, LOWER = 9, MAIN = 18, line = (s, a, b, n) => ['pearls', s, ...a, ...b, n], crew = (s, x, y, z, room, late) => ['shade', s, x, y, z, room, late];
const ghost = { id: 'ghost', hull: true, name: 'The Last Watch', blurb: 'A ghost ship. Nobody will tell you the way. The doors want keys, and the logbook is in pieces.', boss: 'vane', bossName: 'Captain Vane', after: 'trawler', optional: true, litter: null, pal: PAL.ghost, surface: 46, pitch: .3, seed: 1912, arena: 13, unlock: null,
  path: [], floor: [[0, 0]], width: [[0, 60]], gaps: [], downs: [], climbs: [], items: [
    // On the sand and up the fallen mast to the deck
    ['hint', 3, 'haunt'], line(4, [12.5, 2.9, 44.9], [-.2, 19.4, 15.6], 13), line(6, [32, 1.2, 30], [52, 1.2, 26], 7), line(6, [-20, 1, 24], [-38, 1, 24], 9), line(6, [-51, 1.2, 15], [-52, 1.2, -1], 5), ['moon', 10, -51.5, 0, -7], ['power', 9, 54, 0, -14, 'magnet'],
    ['npc', 20, -17, MAIN, 8, 2.4], ['home', 20, -17, MAIN, 8, 2.4], ['check', 20, 'deck'], line(20, [-24, 18.9, 4], [-24, 18.9, -8], 6), line(20, [11, 18.9, -9], [29, 18.9, -9], 8), line(20, [36, 18.9, 4], [46, 18.9, 0], 5), line(20, [31.4, 35.2, 0], [34.6, 35.2, 0], 4), ['moon', 20, 33, 34.4, 0], ['power', 20, 44, MAIN, -3, 'fury'],
    // The crew's mess and the galley
    ['check', 34, 'mess'], line(34, [1, 10.2, 1.2], [1, 13.5, -5.4], 7), line(34, [-8.6, 15.1, -5], [-8.6, 15.1, 9], 8), line(34, [10, 15.1, -8], [14.8, 15.1, -8], 4), line(34, [14.9, 15.1, -5], [14.9, 15.1, .4], 4), line(34, [-6, 9.9, -10.9], [9, 9.9, -10.9], 7), ['power', 34, 11.5, LOWER, -8.6, 'heart'], line(48, [19, 9.8, 2.6], [35, 9.8, 2.6], 9), ['want', 48, 37.4, LOWER, 8.6], crew(50, 24, LOWER, 5, 'galley', true), crew(50, 31, LOWER, -5, 'galley', true), crew(50, 27, LOWER, 0, 'galley', true),
    // The cargo hold, with somebody in three of the four crates, and the chain locker
    ['check', 62, 'hold'], ['hint', 60, 'cargo'], line(62, [-6, .9, 0], [8, .9, -4], 7), line(64, [18, .9, 2], [28, .9, 2], 6), line(64, [21.5, 3.3, -9.6], [21.5, 5.3, -9.6], 3), ['want', 65, 27.6, 5.1, 10], crew(60, -2, HOLD, -3, 'hold'), crew(66, 21, HOLD, 1, 'hold'), crew(66, 24, HOLD, -4.6, 'hold', 'anchor'), crew(66, 24, HOLD, 4.4, 'hold', 'star'), crew(62, 5, HOLD, -6.4, 'hold', 'whale'),
    ['moon', 76, 39.6, HOLD, 5.6], line(76, [33, .9, -5], [39, .9, -5], 6), ['power', 76, 34, HOLD, 5, 'shield'],
    // The captain's cabin, the chart room below it, and the bunks
    line(90, [-30, 18.9, -6], [-30, 18.9, 6], 7), line(90, [-41.4, 18.9, -1], [-41.4, 18.9, 6], 5), line(104, [-41, 9.8, -2], [-30, 9.8, 2], 7), ['want', 102, -41.6, LOWER, -9.4], ['check', 118, 'berths'], line(120, [-25, 9.8, -8], [-15, 9.8, -8], 6), line(118, [-25, 9.8, 5], [-24, 9.8, 9], 4), crew(118, -20, LOWER, -4, 'berths'), crew(122, -14, LOWER, 4, 'berths'), ['power', 118, -24, LOWER, -9, 'heart'],
    // The engine room
    ['hint', 128, 'valves'], line(134, [-23.8, 5.3, 5.4], [-34, 5.3, 5.4], 6), line(130, [-39, 5.2, 4], [-39, 5.4, -4], 5), line(134, [-33, 5.3, -6.6], [-25, 5.3, -6.6], 5), line(136, [-36, .9, 0], [-14, .9, -1], 9), ['power', 130, -38.8, 4.4, .1, 'heart'], ['stoker', 132, -27, 4.4, 5.4, 'engine'], ['stoker', 137, -12.4, 4.2, -6, 'engine'],
  ] };

// The city. No path here either, but two ways through: along the street or underneath it. src/town.js knows where everything lies and src/city.js builds it. Things are [kind, metres from the far end of the park, x, y, z, ...].
// Nobody to beat, nothing to collect: you only want to go home.
const UP = 24, WALK = 9.1, ROOF = 45.64, some = (k, L, y) => L.map(([x, z]) => [k, 64 - z, x, y, z]);
const city = { id: 'city', city: true, shore: true, name: 'A Long Way from the Sea', blurb: 'A gull has other plans for you. It is a big town, and you are very small.', after: 'shore', optional: true, litter: null, pal: PAL.city, surface: 8.8, pitch: .27, seed: 1621, arena: 8, unlock: null,
  path: [], floor: [[0, 0]], width: [[0, 100]], gaps: [], downs: [], climbs: [], items: [
    ['hint', 142, 'cross'], ['npc', 66, -8, UP, -2, .6], ['home', 422, 15, UP, -358, .4], ['want', 224, -20, UP + 5.15, -160], ['want', 241, -3, WALK, -177], ['want', 354, -18.8, UP + 6.4, -290.2],
    // The park, and the pavements
    ...some('mouse', [[27, -4], [30, -20], [40, -18], [25, -9]], UP), ...some('pigeon', [[-2, -34], [4, -40], [1, -47], [-3, -62], [5, -66]], UP), ...some('mouse', [[-18, -86], [-22, -83], [28, -87]], UP), ['power', 118, 20, UP, -54, 'shield'],
    // The square
    ...some('pigeon', [[-6, -160], [6, -156], [-10, -174], [12, -186], [-2, -192]], UP), ...some('mouse', [[-26, -164], [-28, -176], [-27, -192], [30, -157], [28, -170]], UP), ['rat', 208, 38, UP, -144], ['power', 248, 44, UP, -184, 'heart'],
    // Between the tram and the market
    ...some('mouse', [[12, -274], [18, -275]], UP), ['cat', 366, -8, UP, -302], ...some('mouse', [[-15, -308], [0, -306]], UP), ...some('rat', [[2, -318], [10, -330], [12, -346]], UP), ['power', 386, 18, UP, -322, 'heart'],
    ...some('pigeon', [[2, -384], [-4, -394], [10, -400]], UP), ...some('mouse', [[-18, -360], [22, -372], [-16, -396]], UP), ['rat', 460, 20, UP, -397], ['power', 516, 0, UP, -452, 'rush'],
    // The long way round: the bus, the playground, the roof of the next bus
    ['mouse', 480.9, -5.2, UP, 425.6], ['mouse', 484.3, -5.6, UP, 384.2], ['roach', 481.3, -5.4, UP, 420.4], ['roach', 483.9, 5.4, UP, 389], ['roach', 484.4, 5.6, UP, 383], ['power', 483.4, -5.8, UP, 395, 'heart'],
    ['mouse', 489.7, -32, UP, 694], ['mouse', 490.6, -34, UP, 684], ['mouse', 489.1, 12, UP, 700], ['mouse', 492.1, 30, UP, 668], ['mouse', 494.2, -20, UP, 646], ['mouse', 494.8, -8, UP, 640], ['pigeon', 491.4, 6, UP, 676], ['pigeon', 491.8, 9, UP, 672], ['pigeon', 490.4, -38, UP, 686], ['rat', 493.9, -32, UP, 650], ['power', 490.7, 25, UP + 1, 683, 'heart'],
    ['pigeon', 503.1, -3, ROOF, 990], ['pigeon', 504.2, 4, ROOF, 973], ['power', 504.4, 0, ROOF, 970, 'shield'],
    // Underneath
    ...some('rat', [[15.5, -112], [2.6, -124], [15.6, -146]], WALK), ...some('roach', [[2.4, -104], [2.6, -108], [15.4, -130], [15.8, -134], [2.4, -152]], WALK), ...some('rat', [[20, -170], [-2, -186]], WALK), ...some('roach', [[18, -186], [0, -168]], WALK), ['power', 249, 19, WALK, -185, 'heart'],
    ...some('roach', [[7, -221], [11, -223], [7, -236], [11, -249], [8, -262], [10, -276]], 8), ...some('crayfish', [[3, -314], [15, -322], [26, -330]], 1.4), ['power', 390, 9, 1.4, -326, 'shield'], ...some('rat', [[-4, -368], [22, -370]], 9.7), ['power', 440, 24, 9.7, -376, 'heart'],
  ] };

export const LEVELS = [kelp, shore, city, mangrove, river, mekong, koi, delta, fjord, trawler, ghost, tarn, arctic, reef, lake, hole, rig, atlantis, geode, trench];
/** A dive is open once the boss it follows is beaten. The finale requires all main dives. */
export const isOpen = (def, save) => (def.last ? LEVELS.every(l => l === def || l.optional || save.cleared.includes(l.id)) : !def.after) || save.cleared.includes(def.after) || save.cleared.includes(def.id);
