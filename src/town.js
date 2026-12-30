// The city: where everything lies, and which way leads where. No three.js here, so the tests can read it.
// One metre of ours is a hand's breadth of theirs: everything people have made is seven times too big.
import { clamp, smooth, noise3 } from './path.js';

export const STREET = 24, THICK = 5, KERB = .36, SEWER = 8, SEA = 8.8, DEEP = 1.4, DOCK = 9.7, END = -580, OFF = 64;
/** From the park down to the sea. [name, from z, to z, x, x] */
export const ZONES = [['park', 44, -80, -55, 55], ['verge', -80, -92, -56, 56], ['road1', -92, -126, -56, 56], ['pave', -126, -136, -56, 56], ['square', -136, -212, -48, 48], ['road2', -212, -270, -56, 56], ['kerb', -270, -278, -56, 56], ['alley', -278, -312, -22, 6], ['bend', -312, -324, -22, 22], ['lane', -324, -352, -6, 22], ['market', -352, -412, -46, 46], ['road3', -412, -446, -56, 56], ['quay', -446, END, -20, 20]].map(([id, z0, z1, x0, x1]) => ({ id, z0, z1, x0, x1 }));
export const BEACH = { x: 112, z: -472, x0: 97, x1: 127, z0: -456, z1: -500 };
/** Places that are somewhere else in town: inside the bus, the playground where you change, and the roof of the next bus. The front is always towards smaller z. */
export const BUS = { z: 400, x0: -8.5, x1: 8.5, z0: 436, z1: 364, s: 480, len: 6 }, PLAYGROUND = { x0: -46, x1: 46, z0: 722, z1: 596, s: 487, len: 12 }, DECK = { z: 1000, x0: -40, x1: 40, z0: 1040, z1: 960, s: 500, len: 5 };
/** Which of them this is, or null for the city itself. */
export const place = z => z < 200 ? null : z < 500 ? 'bus' : z < 850 ? 'yard' : 'deck';
const PLACE = { bus: BUS, yard: PLAYGROUND, deck: DECK };
/** How far along the way home. */
export const along = z => { const q = PLACE[place(z)]; return q ? q.s + clamp((q.z0 - z) / (q.z0 - q.z1), 0, 1) * q.len : OFF - z; };
/** The bus at the fish market: where it stands, and where its door is. */
export const HALT = { x: 4.6, door: 1, z: -420.5 };
/** Where the roof of a bus is, and the road it stands on. */
export const ROOF = STREET - KERB + 22;
/** Where things stand. The tests read this. */
export const PLAY = { sand: [-16, 688, 14, 12], spin: [25, 687, 9], swings: [661, [-34, -23, -12, -1]], saw: [15, 652], first: 11, deck: 18, nest: 25, A: [7, 21, 628, 643], B: [-30, -18, 614, 634], bridge: 631, zip: [-24, 614, 571] };
/** The two stops of line 4, in metres. */
export const ROUTE = { KYRKAN: 395, HAMNEN: 830 };
/** What comes when, in metres from where the ride begins. 'l' and 'r' are signs on the left and on the right. */
export const COURSE = [[95, 'branch'], [135, 'l'], [172, 'r'], [212, 'branch'], [250, 'wash'], [286, 'branch'], [318, 'r'], [470, 'l'], [500, 'branch'], [534, 'r'], [566, 'wash'], [660, 'bridge'], [706, 'branch'], [736, 'l'], [768, 'branch']];
/** Does an obstacle of this kind touch somebody with their feet h above the roof? */
export const strikes = (k, x, h, r = .62) => k === 'branch' ? h < 1.05 : k === 'l' ? x < .2 + r : k === 'r' ? x > -.2 - r : k === 'wash' ? h > .55 : k === 'bridge' ? h > -.75 : false;
/** What runs under the street. `r` makes it round. The numbers are the inside of the walls. */
export const DRAINS = { hall: { x0: 0, x1: 18, z0: -78, z1: -163 }, round: { x: 9, z: -177, r: 16, x0: -7, x1: 25, z0: -161, z1: -193 }, pipe: { x0: 4, x1: 14, z0: -191, z1: -286 }, cistern: { x0: -15, x1: 33, z0: -284, z1: -380 } };
/** Holes in the street: [x0, x1, z0, z1]. `up` is steam under a lid, and carries you out again. */
export const HOLES = { pit: { at: [5, 13, -91, -83] }, lift: { at: [16, 21.4, -182.7, -177.3], up: true }, manhole: { at: [6.4, 11.6, -235.4, -230.2] }, gully: { at: [7, 12.4, -339, -333.6] }, steam: { at: [6, 12, -376, -370], up: true } };
/** Lanes of traffic: which way, how fast, how close. Along x, and everything stops for the green man. */
export const LANES = [
  { road: 1, z: -100.5, dir: 1, v: 27, n: 4, kinds: ['wagon', 'taxi', 'mini', 'van'] }, { road: 1, z: -117.5, dir: -1, v: 25, n: 4, kinds: ['mini', 'bus', 'wagon', 'taxi'] },
  { road: 2, z: -220.5, dir: 1, v: 29, n: 4, kinds: ['taxi', 'van', 'mini', 'wagon'] }, { road: 2, z: -245, dir: -1, v: 21, n: 2, kinds: ['tram', 'tram'] }, { road: 2, z: -262, dir: -1, v: 27, n: 4, kinds: ['wagon', 'mini', 'taxi', 'van'] },
  { road: 3, z: -437.5, dir: -1, v: 25, n: 4, kinds: ['mini', 'lorry', 'wagon', 'van'] },
];
export const SIZES = { wagon: [32, 12.4, 10.4], taxi: [31, 12.4, 10], mini: [24, 11, 10.2], van: [36, 13.6, 16], bus: [72, 15.5, 21], tram: [92, 15, 23], lorry: [54, 15.5, 22] }; // length, width, height
export const LIGHTS = { go: 8.5, amber: 1.6, walk: 8 }, FAR = 165, STOP = 13; // seconds; how far away they come from; where they stop, from the middle of the crossing
export const CROSS = { 1: 0, 2: -8, 3: 0 };
/** The nearest clam behind you is where you come back to: [name, x, y, z]. In the order you could meet them. */
export const CLAMS = [['park', -9, STREET, 24], ['gate', -13, STREET, -76], ['hall', 14.6, 9.1, -99], ['square', -15, STREET, -142], ['round', 9, 9.1, -166], ['stop', -14, STREET, -207], ['alley', -8, STREET, -283], ['cistern', 21, DEEP, -300], ['market', -12, STREET, -357], ['bus', 5.6, STREET, 425], ['yard', -9, STREET, 712], ['nest', -25, STREET + 25, 622], ['quay', -12, STREET, -449]];
/** Houses: [x0, x1, z0, z1, floors above the shops]. Only the sides that face a street get a face. */
export const HOUSES = [
  [-160, -48, -136, -212, 3, 'esw'], [48, 160, -136, -212, 3, 'esw'],
  [-160, -22, -278, -324, 2, 'es'], [-160, -6, -324, -352, 2, 'e'], [6, 160, -278, -312, 2, 'ws'], [22, 160, -312, -352, 2, 'w'],
  [-160, -46, -352, -412, 3, 'es'], [46, 160, -352, -412, 3, 'ws'],
];
export const height = (x, z) => {
  if (z < -446 && Math.abs(x) > 20.5) { const q = Math.max(0, BEACH.x0 - 6 - x, x - BEACH.x1 - 20); return Math.max(-9, SEA + 4.8 - (-450 - z) * .19 + noise3(x * .13, 2, z * .13) * .5 - q * .8); }
  if (z < END) return -9; const c = DRAINS.cistern; if (z < c.z0 + 2 && z > c.z1 - 1) return SEWER + (DEEP - SEWER) * smooth(-287, -301, z) + (DOCK - DEEP) * smooth(-348, -364, z);
  return SEWER;
};
export const below = (x, y, z) => y < STREET - THICK + 1.4 && z > -446 && z < 200;
export const zone = z => ZONES.find(q => z > q.z1) || ZONES[ZONES.length - 1];
/** Stands in for the ribbon of an ordinary dive. `s` counts metres from the far end of the park, on the street and under it. */
export class Town {
  constructor(def) { this.def = def; this.pts = [{ x: 0, z: 0, a: 0 }]; this.len = OFF - END; this.R = 8; this.edge = 0; this.cx = 0; this.awake = false; }
  at(s) { return { x: this.cx, z: OFF - s, a: 0 }; }
  P(s, u = 0) { if (s < 14) return { x: BEACH.x + u, z: BEACH.z + 8 - s, a: 0 }; const z = OFF - s, q = zone(z); return { x: (q.x0 + q.x1) / 2 + u, y: STREET, z, a: 0 }; }
  /** `u` runs from -100 to 100 between whatever walls there are here. */
  nearest(x, z, c, y = 99) {
    const o = PLACE[place(z)]; if (o) { this.cx = 0; return { s: along(z), u: x / (o.x1 - o.x0) * 200 }; }
    let q = zone(z), s = OFF - z; if (x > 60 && z < -446) { q = BEACH; s = clamp(BEACH.z + 8 - z, 0, 13); } else if (y !== 99 && below(x, y, z)) q = Object.values(DRAINS).findLast(d => z <= d.z0 && z >= d.z1) || DRAINS.hall;
    this.cx = (q.x0 + q.x1) / 2; return { s: Math.max(s, x > 60 && z < -446 ? 0 : 16), u: (x - this.cx) / (q.x1 - q.x0) * 200 };
  }
  width() { return 100; } floor(s) { return s < 14 ? SEA : STREET; } low() { return -1e9; } gap() { return null; } gapMask() { return 0; } tight() { return 0; }
  height(x, z) { return height(x, z); }
}
/** What is left of a rectangle [x0, x1, z0, z1] when holes are cut out of it. */
export const slabs = () => ZONES.flatMap(q => { let L = [[q.x0 - 4, q.x1 + 4, q.z1, q.z0]]; for (const { at: h } of Object.values(HOLES)) L = L.flatMap(a => { const x0 = Math.max(a[0], h[0]), x1 = Math.min(a[1], h[1]), z0 = Math.max(a[2], h[2]), z1 = Math.min(a[3], h[3]); if (x0 >= x1 || z0 >= z1) return [a]; return [[a[0], x0, a[2], a[3]], [x1, a[1], a[2], a[3]], [x0, x1, a[2], z0], [x0, x1, z1, a[3]]].filter(p => p[1] - p[0] > .01 && p[3] - p[2] > .01); }); return L.map(p => ({ zone: q.id, at: p, y: top(q.id, (p[2] + p[3]) / 2) })); });
export const top = (id, z) => id === 'road1' || id === 'road3' || (id === 'road2') ? STREET - KERB : STREET;
