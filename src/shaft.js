// A dive that goes straight down. No three.js here, so the tests can read it.
import { clamp, keyed, smooth, noise3 } from './path.js';

export const LIP = 22; // metres from the middle of the hole to its rim
/** How wide the hole is, by depth. The narrow places are where the clams are. */
const WIDE = [[0, LIP], [30, 19], [70, 16.5], [96, 14], [104, 12.5], [122, 17], [200, 17], [212, 12], [232, 18], [292, 18], [304, 12.5], [320, 16.5], [390, 16.5], [400, 12], [413, 16], [468, 16], [480, 12.5], [493, 16], [529, 16], [540, 12], [556, 14], [600, 14], [610, 12.5], [630, 14], [648, 20.6], [660, 21]];
/** How fast you sink when you do nothing about it, in metres a second. The last stretch is a long, fast fall. */
const RATE = [[0, 5.2], [100, 5.8], [300, 5.4], [404, 5.6], [544, 5.8], [554, 10], [598, 10], [606, 5.6], [614, 5.6], [630, 9], [660, 9]];
/** The part of the hole that breathes. Out for four seconds, in for four. */
export const BREATH = { from: 312, to: 394, beat: 8 };
/** Between these depths a ship is stuck in the hole. */
export const WRECK = [408, 534];
export const wide = d => keyed(WIDE, Math.max(0, d));
export const milk = d => smooth(224, 238, d) * (1 - smooth(290, 304, d)); // the white cloud half way down
export const gloom = d => keyed([[0, 0], [60, .08], [190, .42], [240, .3], [290, .4], [320, .68], [420, .74], [540, .8], [560, .86], [640, .8], [660, .74]], d);
export const breathing = d => smooth(BREATH.from - 4, BREATH.from + 6, d) * (1 - smooth(BREATH.to - 8, BREATH.to, d));
/** Metres a second downwards at depth d, `t` seconds into the dive. Below nought means that you are being blown up again. */
export const rate = (d, t = 0) => { const k = breathing(d), v = keyed(RATE, d); return k ? v * (1 - k) + (3.1 + 5.3 * Math.sin(t / BREATH.beat * Math.PI * 2)) * k : v; };

/** Stands in for the ribbon of an ordinary dive. `s` is how deep you are, and `u` how far from the middle. The first fourteen metres are the walk to the rim. */
export class Shaft {
  constructor(def) { this.def = def; this.pts = [{ x: 0, z: 0, a: 0 }]; this.len = def.deep; this.R = def.arena; this.edge = 0; this.a = 0; }
  at() { return { x: 0, z: 0, a: this.a }; }
  P(s, u = 0) { return s < 14 ? { x: u, z: LIP + 15 - s, a: 0 } : { x: u, z: 0, a: 0 }; }
  nearest(x, z, c, y = 0) { const r = Math.hypot(x, z); this.a = Math.atan2(z, x); return { s: y > -1 ? clamp(LIP + 15 - r, 0, 13) : clamp(-y, 14, this.len), u: r }; }
  width(s) { return s < 14 ? LIP + 24 : wide(s) - 1.1; }
  floor(s) { return s < 14 ? 0 : -s; }
  low() { return -1e9; } gap() { return null; } gapMask() { return 0; } tight() { return 0; }
  height(x, z) { const r = Math.hypot(x, z); return r < LIP ? -this.len + noise3(x * .2, 3, z * .2) * .16 : (noise3(x * .07, 4, z * .07) * 1.1 + noise3(x * .2, 9, z * .2) * .25) * smooth(LIP, LIP + 7, r) + smooth(LIP + 21, LIP + 33, r) * 12 + noise3(x * .12, 2, z * .12) * 3 * smooth(LIP + 24, LIP + 34, r); }
}
/** Where something at `d` metres and `deg` degrees round sits, `r` metres from the middle. */
export const spot = (d, deg, r) => { const a = deg * Math.PI / 180; return { x: Math.cos(a) * r, y: -d, z: Math.sin(a) * r, a }; };
/** A ledge grows out of the wall: most of it is in the open. */
export const ledge = (d, deg, r) => ({ ...spot(d, deg, wide(d) - r * .62), r });
