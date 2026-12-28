// The ghost ship: which rooms there are, what lies between them and in what order they open. No three.js here, so the tests can read it.
// She lies across your way: x runs from her stern (-44) to her bow (56), z across her, y up. Three decks: hold 0, lower 9, main 18.
import { clamp, noise3 } from './path.js';

export const HOLD = 0, LOWER = 9, MAIN = 18, THICK = .8, STERN = -44, BOW = 56, RAIL = 1.3;
/** Half her width at x. */
export const beam = x => x < 26 ? 14.2 - Math.max(0, -34 - x) * .12 : 14.2 * Math.max(0, 1 - ((x - 26) / 30) ** 2.2);
/** Half the width you can walk in below deck. */
export const inner = x => Math.max(.2, Math.min(12.4, beam(x) - 1));
/** `s` is where a room begins on a line that only exists for clams, hints and what is left to find. */
export const ROOMS = {
  mess: { s: 30, x0: -10, x1: 16, y: LOWER }, galley: { s: 44, x0: 17, x1: 39, y: LOWER }, hold: { s: 58, x0: -8.5, x1: 30, y: HOLD }, locker: { s: 72, x0: 31, x1: 41.6, y: HOLD },
  cabin: { s: 86, x0: -43, x1: -28.5, y: MAIN }, chart: { s: 100, x0: -43, x1: -28, y: LOWER }, berths: { s: 114, x0: -27, x1: -11, y: LOWER }, engine: { s: 128, x0: -43, x1: -9.5, y: HOLD },
};
export const DECK = 16, LEN = 160, ARENA = 13.2, YARD = { x: 6, z: 8, r: 62 };
/** Holes in the decks: [x0, x1, z0, z1]. `y` is the deck it is in. */
export const HOLES = { crack: { y: MAIN, at: [-4.5, 6.5, -7, 2] }, hatch: { y: MAIN, at: [9, 15, 3, 9] }, trap: { y: MAIN, at: [-40.5, -36.5, -8, -4] }, grate: { y: LOWER, at: [9, 15, 3, 9] }, gash: { y: LOWER, at: [-22, -16.5, 2.5, 8] } };
/** Doors in the walls across her, two metres to each side of the middle. */
export const DOORS = { galley: { x: 16.5, y: LOWER }, bar: { x: -10.5, y: LOWER }, chart: { x: -27.5, y: LOWER }, cabin: { x: -28, y: MAIN }, bulkhead: { x: -9, y: HOLD }, boards: { x: 30.5, y: HOLD } };
export const DOOR = 2.1, TALL = 4.6;
/** Ways from room to room: [from, to, what must have happened first]. One way unless `both`. */
export const WAYS = [
  ['yard', 'deck'], ['deck', 'yard'], ['deck', 'mess'], ['mess', 'galley'], ['galley', 'mess'], ['mess', 'hold', 'winch'], ['hold', 'mess', 'winch'], ['mess', 'deck', 'winch'], ['hold', 'locker'], ['locker', 'hold'],
  ['deck', 'cabin', 'key'], ['cabin', 'deck', 'key'], ['cabin', 'chart', 'course'], ['chart', 'berths'], ['berths', 'chart'], ['berths', 'mess'], ['mess', 'berths', 'bar'], ['berths', 'engine'], ['engine', 'hold', 'steam'], ['hold', 'engine', 'steam'],
];
/** What there is to do, where, and what it takes. */
export const DEEDS = { crank: ['galley'], winch: ['mess', 'crank'], key: ['hold'], course: ['cabin', 'key'], bar: ['berths'], steam: ['engine'], clapper: ['engine', 'steam'], bell: ['deck', 'clapper'] };
/** The valves, in the order that works, and the heading that the log asks for (eighths of a turn from north). */
export const VALVES = ['green', 'red', 'white'], COURSE = 5, POINTS = ['North', 'North-east', 'East', 'South-east', 'South', 'South-west', 'West', 'North-west'];
/** Where the murk stands in the engine room before anybody pumps. */
export const MURK = 2.7;
/** Torn pages from the captain's log. */
export const PAGES = {
  mess: { title: 'Page one: the grand staircase', text: ['Third day aground. The lamps are lit and the watch is kept, as if there were somebody to keep it for.', 'The hold is under the grating at the foot of the stairs, and the capstan opens the grating. But the cook has gone off with the handle again. Try the dining saloon.'] },
  galley: { title: 'Page two: the dining saloon', text: ['Note from the cook. The mate has hidden the key to the captain’s cabin in the hold. It’s in the crate with the swan on.', 'Leave the other three alone. We don’t remember what is in them, but they remember us.'] },
  cabin: { title: 'Page three: the captain’s cabin', text: ['Last entry. We have steered due west all day, and there is no light to the west.', 'At eight bells I shall bring her half-way round from west to south, and nobody is to touch the wheel after that. The way below is under my table. The table goes where the ship goes.'] },
  chart: { title: 'Page four: the chief engineer', text: ['To whoever relieves me. Three valves. If you get them in the wrong order she spits, and you start again.', 'Red won’t turn until green is singing. White goes last. White always goes last. I have told the captain this.'] },
  engine: { title: 'Page five: nobody signed it', text: ['At the end of a watch you strike eight bells, and the next watch comes up, and you can go to sleep.', 'The night she sank, the clapper fell out of the bell. Nobody struck eight bells. So nobody’s watch has ended.'] },
};
const inside = (r, x, z, m = 0) => x > r.x0 - m && x < r.x1 + m && Math.abs(z) < 12.8 + m;
/** Which room this is, or 'deck' or 'yard'. */
export function room(x, z, y = 99) {
  if (Math.abs(z) > beam(x) + .3 || x < STERN || x > BOW) return 'yard'; if (y > MAIN - .9) return y < 25.4 && inside(ROOMS.cabin, x, z, .4) ? 'cabin' : 'deck';
  const d = y > LOWER - .9 ? LOWER : HOLD; let best = null, far = 1e9; for (const k in ROOMS) { const r = ROOMS[k]; if (r.y !== d) continue; const q = Math.max(r.x0 - x, x - r.x1, 0); if (q < far) { far = q; best = k; } } return best;
}

/** Stands in for the ribbon of an ordinary dive. `awake` is true while the captain is on deck: then the main deck is the end of the level. */
export class Hull {
  constructor(def) { this.def = def; this.pts = [{ x: 0, z: 0, a: 0 }]; this.len = LEN; this.R = ARENA; this.edge = 0; this.a = 0; this.awake = false; }
  at(s) { return s < 14 && this.a !== null ? { x: YARD.x, z: YARD.z, a: this.a } : { x: 0, z: 0, a: 0 }; }
  P(s, u = 0) { if (s < 14) return { x: 16 + u, z: 63 - s, a: 0 }; if (s > LEN - ARENA - 6) return { x: u, y: MAIN, z: LEN - s, a: 0 }; for (const k in ROOMS) { const r = ROOMS[k]; if (s >= r.s && s < r.s + 14) return { x: (r.x0 + r.x1) / 2 + u, y: r.y, z: 0, a: 0 }; } return { x: u, y: MAIN, z: 6, a: 0 }; }
  nearest(x, z, c, y) {
    const k = room(x, z, y); if (k === 'yard') { this.a = Math.atan2(z - YARD.z, x - YARD.x); return { s: clamp(63 - z, 0, 13), u: Math.hypot(x - YARD.x, z - YARD.z) }; }
    if (k === 'deck') return { s: this.awake && Math.abs(x) < 27 ? LEN : DECK + 4, u: 0 }; const r = ROOMS[k]; return { s: r.s + 1 + clamp((x - r.x0) / (r.x1 - r.x0), 0, 1) * 12, u: 0 };
  }
  width(s) { return s < 14 ? YARD.r : 60; }
  floor(s) { return s < 14 ? 0 : s > LEN - ARENA - 6 || s < 30 ? MAIN : Object.values(ROOMS).find(r => s >= r.s && s < r.s + 14)?.y ?? MAIN; }
  low() { return -1e9; } gap() { return null; } gapMask() { return 0; } tight() { return 0; }
  /** The sea bed. Inside the ship it is the bottom of the hold. */
  height(x, z) { if (Math.abs(z) < beam(x) + .2 && x > STERN - .3) return 0; const d = Math.hypot(x - YARD.x, z - YARD.z), k = clamp((Math.abs(z) - beam(x)) / 6, 0, 1); return (noise3(x * .06, 4, z * .06) * 1.3 + noise3(x * .2, 9, z * .2) * .25) * k + Math.max(0, d - 56) ** 1.5 * .3; }
}
/** What is left of a rectangle when holes are cut out of it. Rectangles are [x0, x1, z0, z1]. */
export function cut(r, holes) {
  let L = [r]; for (const h of holes) L = L.flatMap(a => { const x0 = Math.max(a[0], h[0]), x1 = Math.min(a[1], h[1]), z0 = Math.max(a[2], h[2]), z1 = Math.min(a[3], h[3]); if (x0 >= x1 || z0 >= z1) return [a]; return [[a[0], x0, a[2], a[3]], [x1, a[1], a[2], a[3]], [x0, x1, a[2], z0], [x0, x1, z1, a[3]]].filter(q => q[1] - q[0] > .01 && q[3] - q[2] > .01); }); return L;
}
