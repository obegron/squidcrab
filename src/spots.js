// Where everything lies on the map you walk around on. No three.js here, so the tests can read it.
import { smooth, noise3 } from './path.js';

export const REACH = 91; // metres from the middle to the edge
/** One place for every dive: metres east and south of the middle. `road` is where the road there comes from; without it, that is the dive that opens this one. */
export const SPOTS = {
  city: { x: -21, z: 79, tint: 0x9a948c },
  ghost: { x: -59, z: 45, tint: 0x6a7a78, road: 'shore' },
  koi: { x: 22, z: 68, tint: 0xd8d0b8, road: 'mangrove' },
  atlantis: { x: -16, z: -34, tint: 0xe8e0c8 },
  geode: { x: -19, z: -64, tint: 0xb48adc },
  kelp: { x: -4, z: 58, tint: 0xb8a860 }, shore: { x: -33, z: 53, tint: 0xf4dca8 }, mangrove: { x: 37, z: 45, tint: 0x8a7a48 }, river: { x: 62, z: 12, tint: 0x9a6a30 }, reef: { x: 6, z: 18, tint: 0xf0c8b0 }, lake: { x: -26, z: 22, tint: 0x9ac0a8 },
  fjord: { x: 32, z: -11, tint: 0x7a8a78 }, mekong: { x: 62, z: -21, tint: 0xa8804c }, trawler: { x: 14, z: -36, tint: 0x8a9a9a }, delta: { x: 34, z: 18, tint: 0xd8a860 }, tarn: { x: 46, z: -50, tint: 0x8a6430 }, arctic: { x: 9, z: -67, tint: 0xe8f6ff }, rig: { x: -36, z: -8, tint: 0x9a8a68 }, hole: { x: -64, z: 5, tint: 0x4a8ac0 }, trench: { x: -43, z: -46, tint: 0x3a4058, road: 'rig' },
};
/** Four things only one hero each can get at. They hold pearls and nothing you need, so nobody is ever stuck. */
export const TREASURES = [{ hero: 'crab', x: -58, z: 26 }, { hero: 'mantis', x: 57, z: 42 }, { hero: 'puffer', x: -10, z: -13 }, { hero: 'cuttle', x: -68, z: -20 }];
export const SHELF = 6.8, LAIR = 5.6;
const COMFY = [...Object.values(SPOTS).map(p => [p.x, p.z, 11]), ...TREASURES.map(t => [t.x, t.z, 7])];

/** The bottom: rolling sand, level round every place you can go, and a bank round the edge. */
export function bed(x, z) {
  let k = 1; for (const [a, b, r] of COMFY) k = Math.min(k, smooth(r * .6, r * 1.5, Math.hypot(x - a, z - b))); const d = Math.hypot(x, z);
  return (noise3(x * .045, 4, z * .045) * 2.6 + noise3(x * .11, 9, z * .11) * .7) * k + noise3(x * .4, 2, z * .4) * .08 + smooth(REACH - 5, REACH + 7, d) * 13 + Math.max(0, d - REACH) * .4 + smooth(REACH - 2, REACH + 12, d) * noise3(x * .09, 6, z * .09) * 5;
}
/** Which way a place lies from the one its road comes from. */
export const from = (id, levels) => { const p = SPOTS[id], k = p.road || levels.find(l => l.id === id).after; return k ? SPOTS[k] : null; };
/** The next dive to try: the first open one with its boss still in it. */
export const upNext = (levels, save, isOpen) => levels.find(l => isOpen(l, save) && !save.cleared.includes(l.id))?.id;
/** Stands in for the ribbon of an ordinary dive. `s` is always nought, and `u` is how far from the middle you are. */
export class Field {
  constructor(def) { this.def = def; this.pts = [{ x: 0, z: 0, a: 0 }]; this.len = 0; this.R = 1; this.edge = 0; this.a = 0; }
  at() { return { x: 0, z: 0, a: this.a }; }
  P() { return { x: 0, z: 0, a: 0 }; }
  nearest(x, z) { this.a = Math.atan2(z, x); return { s: 0, u: Math.hypot(x, z) }; }
  floor() { return 0; } low() { return -99; } width() { return REACH; } gap() { return null; } gapMask() { return 0; } tight() { return 0; }
  height(x, z) { return bed(x, z); }
}
