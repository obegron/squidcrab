// The Okavango: a plain that is dry half the year and under water the other half. Gnus gallop across it over your head, elephants and zebras
// come down to drink, and in the mud there are fish that have slept there since the last rain.
import * as THREE from 'three';
import { std } from './gfx.js';
import { make, merge, paint, tube, warp, bark, V } from './flora.js';
import { ball } from './heroes.js';
import { fish, flat, forked, round } from './reef.js';
import { rng, damp, smooth, lerp, clamp, noise3, wrapAngle } from './path.js';
import { GEO, STAT, FISH } from './enemies.js';
import { Local, KINDS } from './locals.js';
import { Boss } from './bosses.js';

const C = c => new THREE.Color(c), T = V(), D = V(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = V(), P = V(), UP = V(0, 1, 0), vc = (o = {}, a = {}) => std(0xffffff, { vertexColors: true, ...o }, a);
const at = (g, x, y, z) => g.translate(x, y, z), blob = (r, sx, sy, sz, x, y, z, c, d) => at(paint(ball(r, 26, 18).scale(sx, sy, sz), c, d), x, y, z);
const eyes = (x, y, z, r, iris) => [-1, 1].flatMap(q => [blob(r, .55, 1, 1, q * x, y, z, iris), blob(r * .55, .6, 1, 1, q * (x + r * .32), y, z, 0x080806)]);
/** Mud, cracked where it has dried. */
const MUD = (x, y, z) => C(0x5a3820).lerp(C(0xb07a4a), clamp(.5 + noise3(x * 2.4, y * 2.4, z * 2.4) * .8, 0, 1));

Object.assign(make, {
  tigerfish: () => { const L = [fish({ n: 40, rad: 22, h: .2, w: .095, deep: .4, snout: .6, stem: .2, at: (z, y) => C(0xe8eef0).lerp(C(0x5a7a80), smooth(.35, .95, y)).lerp(C(0x14181a), Math.abs(y) < .75 && z < .36 && Math.sin(y * 21) > .55 ? .85 : 0), tail: forked((x, y, z) => z < -.86 ? 0x1a1210 : 0xff5a1c, .3, -.95), fins: [[[[.08, .17], [-.02, .38], [-.16, .15]], 0xff7a2a], [[[-.14, -.14], [-.22, -.32], [-.36, -.08]], 0xff5a1c], [[[.12, -.18], [.02, -.32], [-.04, -.17]], 0xff7a2a]], eye: 0 }), ...eyes(.066, .05, .43, .034, 0xf0c040)]; for (const q of [-1, 1]) for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { const c = new THREE.ConeGeometry(.011, .075, 5); if (s > 0) c.rotateX(Math.PI); L.push(paint(at(c, q * (.012 + i * .009), -.035 + s * .022, .61 - i * .035), 0xffffff)); } return merge(L); },
  tilapia: () => merge([fish({ n: 28, rad: 16, h: .29, w: .105, deep: .4, snout: .6, stem: .24, at: (z, y) => C(0xd8c890).lerp(C(0x4a6a4a), smooth(-.5, .5, y)).lerp(C(0x24382c), Math.sin(z * 26) > .55 && y > -.4 ? .5 : 0), tail: round((x, y, z) => z < -.78 ? 0xd83a24 : 0x5a6a48, .2), fins: [[[[.26, .24], [.16, .44], [-.2, .42], [-.4, .28], [-.4, .08]], (x, y) => y > .36 ? 0xd83a24 : 0x4a5a40], [[[-.12, -.24], [-.28, -.4], [-.4, -.1]], 0x5a6a48]], eye: 0 }), ...eyes(.078, .07, .42, .034, 0xe8a030)]),
  /** Killifish live for one rainy season. Their eggs sleep in the mud until the next. */
  killi: () => merge([fish({ n: 26, rad: 14, h: .2, w: .1, deep: .4, at: (z, y) => C(0x20c0d8).lerp(C(0xe82a1c), Math.sin(z * 40 + y * 9) * Math.sin(y * 13) > .1 ? .85 : 0), tail: round((x, y, z) => z < -.78 ? 0x101418 : 0xff3a1c, .24), fins: [[[[.02, .16], [-.06, .4], [-.34, .36], [-.38, .1]], (x, y) => y > .32 ? 0x9af0ff : 0xe8381c], [[[.02, -.16], [-.06, -.38], [-.34, -.34], [-.38, -.1]], (x, y) => y < -.3 ? 0x9af0ff : 0xe8381c]], eye: 0 }), ...eyes(.07, .05, .44, .03, 0xc8f0ff)]),
  /** The squeaker, a catfish that swims on its back so it can graze the underside of leaves. */
  squeaker: () => { const L = [fish({ n: 26, rad: 14, h: .19, w: .13, deep: .34, at: (z, y) => C(0x5a4226).lerp(C(0xd8b878), noise3(z * 12, y * 5, 2) > .12 ? .8 : 0), tail: forked(0x7a5a34, .24, -.92), fins: [[[[.18, .16], [.1, .44], [-.06, .14]], 0x7a5a34]], eye: .03 })]; for (const q of [-1, 1]) L.push(paint(tube([V(q * .05, -.05, .58), V(q * .2, -.12, .66), V(q * .32, -.2, .5)], .01, .004, 8, 4), 0xc8a870)); return merge(L).rotateZ(Math.PI); },
  /** Protopterus: an eel that breathes air, with four threads for fins. Two metres long here, nose at +z. */
  lungfish() { const g = fish({ n: 54, rad: 22, h: .13, w: .115, deep: .3, snout: .5, stem: .3, at: (z, y) => C(0xd8c49a).lerp(C(0x5a4a34), smooth(-.6, .3, y)).lerp(C(0x2c241c), noise3(z * 16, y * 4, 5) > .16 ? .7 : 0), tail: [[[-.4, .1], [-.7, .09], [-.94, 0], [-.7, -.09], [-.4, -.1]], 0x4a3c2a], fins: [[[[-.02, .11], [-.2, .18], [-.6, .16], [-.6, .02]], 0x4a3c2a], [[[-.12, -.1], [-.3, -.17], [-.6, -.14], [-.6, -.02]], 0x4a3c2a]], eye: 0 }), L = [g, ...eyes(.072, .045, .47, .018, 0x8a6a30)]; for (const q of [-1, 1]) for (const z of [.22, -.16]) L.push(paint(tube([V(q * .08, -.06, z), V(q * .2, -.12, z - .06), V(q * .26, -.2, z - .22)], .012, .003, 8, 4), 0x8a7450)); const m = merge(L); m.scale(1.3, 1.3, 1.9); return m; },
  /** The burrow it sleeps in: a dome of dried mud with a chimney for air. */
  cocoon() { const g = new THREE.SphereGeometry(1, 40, 18, 0, 6.2832, 0, Math.PI / 2); warp(g, v => { const a = Math.atan2(v.z, v.x), n = noise3(Math.cos(a) * 2, v.y * 2, Math.sin(a) * 2) * .14; v.x *= 1.5 * (1 + n); v.z *= 1.5 * (1 + n); v.y = v.y * .85 + n * .2 - .06; if (Math.hypot(v.x, v.z) < .34) v.y -= .3; }); const L = [paint(g, (x, y, z) => Math.hypot(x, z) < .36 ? C(0x2a1810) : MUD(x, y, z).multiplyScalar(Math.abs(Math.sin(Math.atan2(z, x) * 5 + noise3(x * 2, y, z * 2) * 3)) < .09 ? .5 : 1.1))], r = new THREE.TorusGeometry(.38, .13, 9, 26).rotateX(Math.PI / 2); L.push(paint(at(warp(r, v => { v.y += noise3(v.x * 4, 1, v.z * 4) * .1; }), 0, .72, 0), 0x8a5a36, 0xc89060)); return merge(L); },
  /** A castle made by termites, five metres tall. On dry years it is a lookout. */
  termite(seed = 1) { const L = [], r = rng(seed * 23); for (let i = 0; i < 6; i++) { const h = i ? 1.6 + r() * 2.4 : 5, a = i * 1.257, q = i ? .7 + r() * .5 : 0, g = new THREE.ConeGeometry(i ? .75 : 1.3, h, 18, 14); warp(at(g, 0, h / 2 - .2, 0), v => { const k = 1 + noise3(v.x * 1.7 + seed, v.y * 1.1, v.z * 1.7 + i) * .8; v.x = v.x * k + Math.sin(v.y + seed) * .16; v.z *= k; }); L.push(at(g, Math.cos(a) * q, 0, Math.sin(a) * q)); } return paint(merge(L), (x, y, z) => C(0x6a2e18).lerp(C(0xc87848), clamp(y / 5 + noise3(x * 2, y * 2, z * 2) * .5 + .2, 0, 1))); },
  /** Knob-thorn and leadwood, standing in the flood up to their branches. Built 20 tall. */
  acacia(seed = 1, lite = false) { const r = rng(seed * 67), L = [], lean = (r() - .5) * 2.4, top = V(lean, 9 + r() * 3, (r() - .5) * 2); L.push(tube([V(0, -2, 0), V(lean * .1, 2, 0), V(lean * .5, 6, top.z * .4), top], .85, .5, lite ? 6 : 16, lite ? 6 : 12)); for (let i = 0; i < (lite ? 3 : 5); i++) { const a = i * 1.35 + r(), q = 3.4 + r() * 3; L.push(tube([top.clone(), V(top.x + Math.cos(a) * q * .4, top.y + 3.4, top.z + Math.sin(a) * q * .4), V(top.x + Math.cos(a) * q, 21, top.z + Math.sin(a) * q)], .34, .14, lite ? 4 : 10, lite ? 4 : 7)); } for (let i = 0; i < (lite ? 0 : 6); i++) { const a = i * 1.05 + r(); L.push(tube([V(0, .9, 0), V(Math.cos(a) * 1.4, .3, Math.sin(a) * 1.4), V(Math.cos(a) * 3, -.8, Math.sin(a) * 3)], .42, .12, 8, 7)); } return bark(merge(L), .3, 20); },
  /** Papyrus: smooth green poles, each with a mop on top. Built 20 tall, so the mops stand right at the surface. */
  papyrus(seed = 1, lite = false) { const r = rng(seed * 29), L = []; for (let i = 0, n = lite ? 5 : 10; i < n; i++) { const a = r() * 6.28, q = Math.sqrt(r()) * 1.5, h = 17 + r() * 3.6, x = Math.cos(a) * q, z = Math.sin(a) * q, dx = (r() - .5) * 2, dz = (r() - .5) * 2, tip = V(x + dx, h, z + dz); L.push(paint(tube([V(x, 0, z), V(x + dx * .3, h * .5, z + dz * .3), tip], .1, .06, lite ? 4 : 9, 5), (X, y) => C(0x4a4a1a).lerp(C(0x9ab848), smooth(0, 14, y)))); for (let k = 0; k < (lite ? 9 : 26); k++) { const b = k * 2.4, u = .2 + (k % 7) / 7 * 1.1, l = 1.1 + r() * .8, d = V(Math.cos(b) * Math.sin(u), Math.cos(u), Math.sin(b) * Math.sin(u)); L.push(paint(tube([tip, tip.clone().addScaledVector(d, l * .6), tip.clone().addScaledVector(d, l).add(V(0, -.25 * u, 0))], .022, .008, 3, 3), 0x7a9a34, 0xd8d868)); } } return merge(L); },
  /** The blue lily of Africa: narrow pointed petals, white at the heart, yellow in the middle. */
  bluelily() { const L = []; for (let k = 0; k < 2; k++) for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + k * .35, g = ball(.5, 9, 5).scale(.2, .06, 1.1); g.translate(0, 0, .5); paint(g, (x, y, z) => C(0xf4f4ff).lerp(C(0x3a5af0), smooth(.15, .8, z))); g.rotateX(-.45 - k * .5); g.rotateY(a); L.push(g); } L.push(blob(.17, 1, 1.1, 1, 0, .2, 0, 0xffc81c)); return merge(L); },
  /** One plant of it, H tall: pads, and flowers held clear of them. */
  lilies(seed = 1, H = 20) { const h = H / 20, w = .45 + h * .55, r = rng(seed * 59), L = [paint(ball(.36, 10, 7), 0x5a4422)]; for (let i = 0; i < 6; i++) { const a = i * 1.05 + r(), q = (1.5 + r() * 1.9) * w, x = Math.cos(a) * q, z = Math.sin(a) * q, y = H + (i % 3 ? 0 : -.55 - r() * .4); L.push(paint(tube([V(0, .1, 0), V(x * .3, 7 * h, z * .3), V(x * .8, 14 * h, z * .8), V(x, y, z)], .05, .035, 12, 5), (X, Y) => C(0x5a3020).lerp(C(0x9aa040), smooth(0, 17 * h, Y)))); L.push((i % 3 ? make.lily(false).scale((1 + r() * .5) * w, 1, (1 + r() * .5) * w) : make.bluelily().scale(w * 1.1, w * 1.1, w * 1.1)).rotateY(r() * 6).translate(x, y, z)); } return merge(L); },
  /** What grew here before the water came, and still flowers under it. */
  bloom(seed = 1) { const r = rng(seed * 83), L = [], c = [[0xff5a2a, 0xffb060], [0xf04a8a, 0xffc0d8], [0xffc81c, 0xfff0a0]][seed % 3]; for (let i = 0; i < 6; i++) { const a = r() * 6.28, q = r() * .6, x = Math.cos(a) * q, z = Math.sin(a) * q, h = .7 + r() * .9, X = x * 1.6, Z = z * 1.6; L.push(paint(tube([V(x, 0, z), V(x * 1.2, h * .6, z * 1.2), V(X, h, Z)], .022, .014, 5, 4), 0x3a6a24, 0x8ab848)); const N = 6; for (let k = 0; k < N; k++) { const g = ball(.12, 7, 4).scale(.55, .16, 1.2); g.translate(0, 0, .15); g.rotateX(-.35); g.rotateY(k / N * 6.283); L.push(paint(at(g, X, h, Z), ...c)); } L.push(blob(.06, 1, 1, 1, X, h + .03, Z, 0x5a2a14)); } return merge(L); },
  /** A gnu without its legs. The hips are at nought, and it looks along +z. */
  gnubody() { const hide = (x, y, z) => C(0x5e5658).lerp(C(0xa89e9c), smooth(-.4, 1.4, y) * .5).lerp(C(0x1c181e), z > .4 && Math.sin(z * 5.2) > .35 ? .7 : 0), b = ball(1, 34, 22); warp(b, v => { v.x *= 1.05 * (1 + v.z * .12); v.y = v.y * (1.25 + v.z * .28) + .75; v.z *= 3.6; }); const L = [paint(b, hide), blob(1, .5, 1.25, 1.2, 0, 1.6, 3.3, hide)], h = ball(1, 22, 16); warp(h, v => { v.x *= .52 * (1 - Math.max(0, -v.y) * .25); v.y *= 1.35; v.z *= .6; }); h.rotateX(-.5); L.push(paint(at(h, 0, 1.15, 4.7), 0x2a262c, 0x5a545c), blob(.42, 1, .6, 1, 0, .1, 5.2, 0x141216)); for (const q of [-1, 1]) L.push(paint(tube([V(q * .3, 2.2, 4.4), V(q * 1.2, 1.9, 4.4), V(q * 1.45, 2.9, 4.5), V(q * 1, 3.2, 4.5)], .2, .05, 14, 7), 0x1c1816, 0x5a4a3a)); for (let i = 0; i < 12; i++) { const z = 2.6 + (i % 4) * .4, x = ((i * 7) % 5 - 2) * .1; L.push(paint(tube([V(x, .1, z), V(x * 1.2, -.7, z - .1), V(x, -1.4 - (i % 3) * .25, z - .3)], .09, .01, 5, 4), 0xc8bca8, 0x5a5048)); } L.push(paint(tube([V(0, 1.2, -3.5), V(0, .4, -4.4), V(0, -1.3, -4.7), V(.1, -2.5, -4.4)], .14, .22, 12, 6), 0x141014)); return merge(L); },
  /** Half a leg, one metre long, hanging from nought. It gets stretched to fit the water. */
  gnuthigh: () => paint(warp(new THREE.CylinderGeometry(1, 1, 1, 16, 14).translate(0, -.5, 0), v => { const t = -v.y, r = .58 * (1 - smooth(.05, .8, t) * .56) + Math.exp(-((t - .97) ** 2) * 90) * .07 + Math.exp(-((t - .3) ** 2) * 22) * .07; v.x *= r * .82; v.z = v.z * r * 1.25 - Math.sin(t * 3.14) * .1; }), (x, y) => C(0x5e5254).lerp(C(0xa88a6c), smooth(-.35, -1, y))), gnushin: () => { const g = warp(new THREE.CylinderGeometry(1, 1, .93, 14, 16).translate(0, -.465, 0), v => { const t = -v.y / .93, r = .155 + .14 * smooth(.2, 0, t) + Math.exp(-((t - .9) ** 2) * 260) * .07; v.x *= r; v.z = v.z * r * 1.2 + Math.exp(-((t - .02) ** 2) * 60) * .05; }), L = [paint(g, (x, y) => C(0xa88868).lerp(C(0x4a3a34), smooth(-.5, -.9, y)))]; for (const q of [-1, 1]) L.push(paint(at(warp(new THREE.CylinderGeometry(.17, .27, .09, 10), v => { v.z = v.z * 1.4 + .06; }), q * .17, -.955, .05), 0x0e0c0e)); return merge(L); },
  /** One ring of an elephant's trunk, and one of its legs, ten metres long with the sole at nought. */
  trunkring: () => paint(new THREE.CylinderGeometry(1, 1.06, 1, 22, 3).translate(0, 0, 0), (x, y) => C(0x5a5450).lerp(C(0x9a928c), .5 + y)), jumboleg() { const g = new THREE.CylinderGeometry(1.5, 1.35, 10, 26, 22).translate(0, 5, 0); warp(g, v => { const k = 1 + noise3(v.x, v.y * 2.4, v.z) * .1 + Math.exp(-v.y * 2) * .16; v.x *= k; v.z *= k; }); const L = [paint(g, (x, y, z) => C(0x5a544e).lerp(C(0x8e8680), clamp(.5 + noise3(x * 2, y * 5, z * 2), 0, 1)).lerp(C(0x7a5030), smooth(2.4, 0, y)))]; for (let i = -2; i <= 2; i++) { const a = i * .42; L.push(blob(.36, 1, .8, .5, Math.sin(a) * 1.5, .3, Math.cos(a) * 1.5, 0xd8ccb0)); } return merge(L); },
  jumbo() { const b = ball(1, 40, 26); warp(b, v => { v.x *= 3.4; v.y = v.y * 3.2 + 2.4; v.z *= 5.2; v.y += noise3(v.x, v.y, v.z) * .2; }); const L = [paint(b, 0x5a544e, 0x9a928a), blob(2, 1, 1.15, 1, 0, 2.6, 5.8, 0x68605a, 0x9a928a)]; for (const q of [-1, 1]) L.push(paint(tube([V(q * .95, 1.6, 7), V(q * 1.25, -.4, 7.8), V(q * 1.1, -1.5, 9), V(q * .8, -1.5, 10)], .34, .08, 18, 10), 0xe8dcc0, 0xfff8e8)); return merge(L); },
});
/** Heads that come down to drink. Lips at nought, and everything else above. */
const HEAD = {
  zebra: () => muzzle(1, (x, y, z) => y < .55 ? C(0x1c181a) : Math.sin(y * 4.6 + Math.abs(x) * 1.6 + z * .5) > 0 ? C(0xf8f4ec) : C(0x16141a), 9),
  giraffe: () => { const L = [muzzle(1.05, (x, y, z) => { const n = Math.abs(noise3(x * 1.1 + 4, y * .75, z * 1.1)); return y < .5 ? C(0x8a6a4a) : n < .085 ? C(0xf4e0b0) : C(0xb8682a); }, 13)]; for (const q of [-1, 1]) L.push(paint(tube([V(q * .35, 3, -.6), V(q * .42, 3.5, -1.5)], .13, .16, 5, 8), 0x3a2414)); return merge(L); },
  gnu: () => { const L = [muzzle(1.05, (x, y) => C(0x2a262c).lerp(C(0x6a646c), smooth(1, 5, y)), 8)]; for (let i = 0; i < 7; i++) L.push(paint(tube([V((i - 3) * .08, 3.4, 1.2), V((i - 3) * .1, 2.4, 1.7), V((i - 3) * .12, 1.7, 1.8)], .08, .01, 5, 4), 0xc8bca8)); return merge(L); },
  impala: () => muzzle(.75, (x, y, z) => y < .4 ? C(0x2a1a14) : z > .35 ? C(0xfff0dc) : C(0xb8642c), 8),
};
/** Nose down, forehead towards -z, and the neck back up out of the water at an angle. */
function muzzle(k, col, up) { const h = ball(1, 30, 26); warp(h, v => { const t = (v.y + 1) / 2, w = lerp(.42, .78, smooth(0, .8, t)); v.x *= w; v.z *= w * 1.15; v.y = t * 3.5; }); const L = [h, tube([V(0, 2.6, .25), V(0, 4, 1.1), V(0, up * .7, 2.6), V(0, up, 3.8)], .62, 1.05, 26, 16)], own = [paint(merge(L), col)]; for (const q of [-1, 1]) { own.push(blob(.16, .6, 1, 1, q * .62, 2.45, -.25, 0x0c0808), blob(.05, 1, 1, 1, q * .72, 2.52, -.32, 0xffffff), blob(.12, .7, 1, .6, q * .22, .42, -.42, 0x0a0606)); const e = ball(.5, 12, 8).scale(.36, 1.1, .2); e.rotateZ(q * -.75); own.push(paint(at(e, q * .85, 3.7, .1), col === 0 ? 0 : 0x8a7a6a, 0xd8c8b4)); } return merge(own).scale(k, k, k); }

let kinds; export const BREAM = [['tilapia', 14, 1.7], ['killi', 26, .8], ['tigerfish', 6, 1.9], ['squeaker', 12, 1.1], ['tilapia', 16, 1.3], ['killi', 24, .9]].map(([k, n, size]) => ({ geo: () => (kinds ||= {})[k] ||= make[k](), n, size }));

// ---- the herd ---------------------------------------------------------------
const SPEED = 23, GAP = 11.5, FAR = 42;
/** Everything that gallops, in three draw calls. Where they run, the ground shows it a second before. */
export class Runner {
  constructor(W) {
    this.W = W; this.runs = []; const N = this.N = 21, m = vc({ roughness: .8 }, { rim: .15 }), im = (g, n) => { const q = new THREE.InstancedMesh(g, m, n); q.count = 0; q.frustumCulled = false; q.castShadow = true; W.g.add(q); return q; }; this.body = im(make.gnubody(), N); this.thigh = im(make.gnuthigh(), N * 4); this.shin = im(make.gnushin(), N * 4);
  }
  reset() { this.runs.length = 0; }
  /** Across (x, z) along `yaw`, over ground at y. */
  go(g, x, z, yaw, y, n = 3) { if (this.runs.reduce((a, r) => a + r.n, 0) + n > this.N) return; g.mark({ line: 1, x: x - Math.sin(yaw) * 12, z: z - Math.cos(yaw) * 12, y, yaw, w: 3.6, len: 24, t: 1.05 }); this.runs.push({ x, z, yaw, y, n, t: -.55, seed: Math.random() * 6 }); }
  step(g, dt) {
    let b = 0, l = 0, near = null, closest = 14; const top = this.W.def.surface;
    for (const r of this.runs) {
      r.t += dt; const sn = Math.sin(r.yaw), cs = Math.cos(r.yaw), w = SPEED * Math.PI / ((top - r.y) * 1.16);
      for (let i = 0; i < r.n; i++) {
        const d = r.t * SPEED - FAR - i * GAP; if (d < -FAR || d > FAR) continue; const off = Math.sin(i * 2.4 + r.seed) * .3, ph = r.t * w + i * 1.9 + r.seed, x = r.x + sn * d + cs * off, z = r.z + cs * d - sn * off, gy = Math.abs(d) < 7 ? r.y : Math.min(top - 4, this.W.ground(x, z)), y = top - .75 + Math.sin(ph * 2) * .22, L = (y - gy) / 2; if (Math.abs(d) < closest) { closest = Math.abs(d); near = { x, y: gy, z }; }
        this.body.setMatrixAt(b++, M.compose(P.set(x, y, z), Q.setFromEuler(E.set(Math.sin(ph * 2 + 1) * .06, r.yaw, 0, 'YXZ')), S.setScalar(1)));
        for (let k = 0; k < 4; k++) {
          const f = k < 2 ? 1 : -1, q = k % 2 ? 1 : -1, p = ph + (f > 0 ? 0 : 2.2) + (q > 0 ? .55 : 0), a = -Math.sin(p) * .62, bend = Math.max(0, Math.cos(p)) * 1.15, hx = x + sn * f * 2.7 + cs * q * .72, hz = z + cs * f * 2.7 - sn * q * .72;
          this.thigh.setMatrixAt(l, M.compose(P.set(hx, y, hz), Q.setFromEuler(E.set(a, r.yaw, 0, 'YXZ')), S.set(1, L, 1))); const kz = -Math.sin(a) * L, ky = -Math.cos(a) * L, a2 = a + bend; P.set(hx + sn * kz, y + ky, hz + cs * kz);
          const fy = P.y - Math.cos(a2) * L; this.shin.setMatrixAt(l++, M.compose(P, Q.setFromEuler(E.set(a2, r.yaw, 0, 'YXZ')), S.set(1, L, 1))); // hooves meet the mud
          if (bend < .1 && fy < gy + .7 && Math.abs(d) < 22 && Math.random() < dt * 16) { const fz = kz - Math.sin(a2) * L; g.gfx.parts.emit(hx + sn * fz, gy + .3, hz + cs * fz, (Math.random() - .5) * 3, 2 + Math.random() * 2, (Math.random() - .5) * 3, .8 + Math.random() * .6, this.W.def.pal.sandA, .9, Math.random() < .7 ? 2 : 1, { grow: 1 }); }
        }
        for (const p of g.up) { const dx = p.pos.x - r.x, dz = p.pos.z - r.z; if (Math.abs(dx * cs - dz * sn) < 1.55 && Math.abs(dx * sn + dz * cs - d) < 3.9 && p.pos.y < top - 1.4) p.hurt(1, T.set(p.pos.x - sn * 2, p.pos.y, p.pos.z - cs * 2)); }
        for (const e of g.enemies) if (e.alive && !e.wait && e.g.visible) { const dx = e.pos.x - r.x, dz = e.pos.z - r.z; if (Math.abs(dx * cs - dz * sn) < 1.6 && Math.abs(dx * sn + dz * cs - d) < 3.4 && !(r.hit ||= new Set()).has(e)) { r.hit.add(e); e.hit(4, P.set(e.pos.x - sn, e.pos.y, e.pos.z - cs), { heavy: true }); } }
      }
    }
    for (const [m, n] of [[this.body, b], [this.thigh, l], [this.shin, l]]) { m.count = n; m.visible = n > 0; if (n) m.instanceMatrix.needsUpdate = true; } this.runs = this.runs.filter(r => r.t * SPEED - FAR - (r.n - 1) * GAP < FAR);
    if (near) { g.gfx.shake = Math.max(g.gfx.shake, .13); if ((this.beat = (this.beat || 0) - dt) < 0) { this.beat = .15 + Math.random() * .07; g.sound.play('land', 1.6, near); g.sound.play('heavy', .16, near); } }
  }
}
const LANE = 7.5, BEAT = 2.7;
/** A stretch the gnus cross. Every other lane at a time, so there is always somewhere to stand. */
export class Herd {
  constructor(W, s0, s1) { Object.assign(this, { W, s0, s1, next: 0, n: 0, on: false }); this.lanes = []; for (let s = s0 + 3; s < s1; s += LANE) this.lanes.push(s); }
  reset() { this.on = false; this.next = 0; this.W.runner.reset(); }
  step(g, dt) {
    const p = g.lead, W = this.W; if (g.state !== 'play') return; const inn = p.s > this.s0 - 9 && p.s < this.s1 + 3; if (inn && !this.on) { this.on = true; this.next = .5; g.ui.toast('Hooves! Stand between the red lines'); g.ui.hint('herd'); } if (!inn) { this.on = false; return; }
    if ((this.next -= dt) > 0) return; this.next = BEAT; this.n++; this.lanes.forEach((s, i) => { if (i % 2 !== this.n % 2 || s < p.s - 13 || s > p.s + 25) return; const q = W.path.P(s), side = (i >> 1) % 2 ? 1 : -1; W.runner.go(g, q.x, q.z, Math.PI - q.a + side * Math.PI / 2, W.path.floor(s)); });
  }
}

// ---- drinkers ---------------------------------------------------------------
/** An elephant, up to its belly. When it drinks, the water under its trunk goes up, and so does anybody standing in it. */
export class Trunk {
  constructor(W, x, y, z, a, h, side = 1) {
    this.W = W; this.t = 0; this.k = 0; this.at = V(x, y, z); this.h = h; this.vent = { x, y, z, h: 0, r: 1.9, own: true }; W.vents.push(this.vent); const top = W.def.surface, m = vc({ roughness: .9 }, { bump: 1.6, rim: .2 }), rx = Math.cos(a) * side, rz = Math.sin(a) * side, yaw = Math.atan2(-rx, -rz), to = (f, r) => V(x + rx * f + rz * r, 0, z + rz * f - rx * r);
    const b = to(16.5, 0); W.mesh(make.jumbo(), m, b.x, top + .2, b.z, yaw); this.root = to(8.6, 0).setY(top + 1.2); this.side = V(rx, 0, rz); const leg = make.jumboleg(); for (const [f, r] of [[12.4, 2.1], [12.4, -2.1], [20, 2.1], [20, -2.1]]) { const q = to(f, r), y0 = W.ground(q.x, q.z) - .3, me = W.mesh(leg, m, q.x, y0, q.z, yaw); me.scale.y = Math.max(.3, (top + 2 - y0) / 10); W.solid.push({ x: q.x, z: q.z, r: 1.6, y0, y1: top + 2, block: false }); }
    const im = this.im = new THREE.InstancedMesh(make.trunkring(), m, 26); im.castShadow = true; im.frustumCulled = false; W.g.add(im); this.curve = new THREE.CatmullRomCurve3([V(), V(), V(), V()]);
  }
  reset() { this.t = 0; this.k = 0; }
  step(g, dt) {
    const near = Math.hypot(g.player.pos.x - this.at.x, g.player.pos.z - this.at.z); this.im.visible = near < 90; if (near > 90) return; this.t += dt; const c = this.t % 7, on = c < 4.8, A = this.at; if (on && this.vent.h === 0 && near < 40) g.sound.play('puff', 1, A); this.vent.h = on ? this.h : 0; this.k = damp(this.k, on ? 1 : 0, 4, dt); if (near < 14) g.ui.hint('trunk');
    const tip = P.set(A.x, A.y + this.h + 1.1 + (1 - this.k) * 1.6, A.z).addScaledVector(this.side, (1 - this.k) * 2.4 + Math.sin(this.t * .9) * .2), p = this.curve.points; p[0].copy(this.root); p[1].copy(this.root).addScaledVector(this.side, -2.6).y -= 1.2; p[2].copy(tip).addScaledVector(this.side, 1.2 + Math.sin(this.t * 1.3) * .4).y += 2.4; p[3].copy(tip);
    for (let i = 0; i < 26; i++) { const u = i / 25; this.curve.getPoint(u, T); this.curve.getTangent(u, D); const R = lerp(1.15, .5, u) * (1 + (i % 2) * .05 + (on ? Math.max(0, Math.sin(this.t * 9 + i * .8)) * .1 : 0)); this.im.setMatrixAt(i, M.compose(T, Q.setFromUnitVectors(UP, D), S.set(R, .62, R))); } this.im.instanceMatrix.needsUpdate = true;
    if (on && near < 45) for (let i = 0; i < 2; i++) { const a = Math.random() * 6.28, q = 1.7 * Math.sqrt(Math.random()); g.gfx.parts.emit(A.x + Math.cos(a) * q, A.y + .2, A.z + Math.sin(a) * q, -Math.cos(a) * q * .5, 6 + Math.random() * 4, -Math.sin(a) * q * .5, .12 + Math.random() * .24, 0xffffff, 1.1, 1, { g: 8 }); }
  }
}
/** Something thirsty. It leaves in a hurry when it sees what lives in the water, and forgets its manners. */
export class Sip {
  constructor(W, x, z, yaw, kind, i) { this.W = W; this.x = x; this.z = z; this.t = i * 2.7 % 7; this.k = 0; this.up = false; this.paid = false; this.me = W.mesh(HEAD[kind](), vc({ roughness: .75 }, { rim: .2, clear: 1 }), x, W.def.surface + 1, z, yaw, 1.15); this.me.visible = false; this.deep = Math.min(4.6, (W.def.surface - W.ground(x, z)) * .5); }
  step(g, dt) {
    const d = Math.min(...g.up.map(p => Math.hypot(p.pos.x - this.x, p.pos.z - this.z)), 99), top = this.W.def.surface; if (d > 62) { this.me.visible = false; this.up = false; return; } this.t += dt; const c = this.t % 13; if (c < .2) this.up = false; if (d < 4.6 && this.k > .6 && !this.up) { this.up = true; g.sound.play('splash', 1, this.me.position); T.set(this.x, top - 2, this.z); g.gfx.parts.burst(T, 26, { speed: 6, size: .5, kind: 1, life: 1.2 }); if (!this.paid) { this.paid = true; g.gain(this.W.dropPearls(T, 4)); } }
    const want = c > .4 && c < 9.5 && !this.up ? 1 : 0, was = this.k; this.k = damp(this.k, want, this.up ? 9 : 2.6, dt); if (was < .22 && this.k >= .22 && want) g.gfx.rings.spawn(T.set(this.x, top - .1, this.z), .4, 4.5, 1.1, 0xf4f8e0); this.me.visible = this.k > .02; const y = top + 1 - this.k * (this.deep + 1); this.me.position.y = y + Math.sin(this.t * 5) * .07 * this.k; this.me.rotation.x = Math.sin(this.t * 1.1) * .04;
    if (this.k > .8 && Math.random() < dt * 9) g.gfx.parts.emit(this.x + (Math.random() - .5), y, this.z + (Math.random() - .5), 0, 1.6, 0, .16 + Math.random() * .2, 0xffffff, 1.1, 1);
  }
}
/** Step on a burrow and it is morning for whoever sleeps there. */
export function burrow(W, x, y, z, v) {
  const G = new THREE.Group(), dome = new THREE.Mesh(make.cocoon(), vc({ roughness: .95 }, { bump: 1.4 })), f = new THREE.Mesh(make.lungfish(), vc({ side: 2, roughness: .5 }, { sway: 'fish', rim: .3 })); for (const o of [dome, f]) o.castShadow = o.receiveShadow = true; G.add(dome, f); G.position.set(x, y, z); W.g.add(G); f.visible = false; const b = { x, y: y + .8, z, r: 1.75, v, sq: 0 }; let t = -1, z0 = 0; W.bounces.push(b);
  W.anim.push(dt => {
    if (b.sq === 1 && t < 0) t = 0; b.sq = damp(b.sq, 0, 5, dt); dome.scale.set(1 + b.sq * .25, 1 - b.sq * .45 + Math.sin(W.t * 1.2) * .012, 1 + b.sq * .25); z0 -= dt; const far = Math.hypot(x - W.gfx.cam.position.x, z - W.gfx.cam.position.z);
    if (t < 0) { if (z0 < 0 && far < 40) { z0 = 1.7; for (let i = 0; i < 3; i++) W.gfx.parts.emit(x + (Math.random() - .5) * .3, y + .9 + i * .12, z, 0, 1.3, 0, .2 + i * .07, 0xffffff, 1.8, 1); } return; } // somebody is breathing down there
    t += dt; f.visible = true; const k = t / 5.2; if (k >= 1) { t = -1; f.visible = false; W.gfx.parts.burst(T.set(x, y + .8, z), 12, { speed: 3, size: .5, color: 0x9a6a40, life: .7, kind: 2, grow: 1 }); return; } // up, once round, grumbling, and back to bed
    const a = k * 9.4, R = Math.sin(k * Math.PI) * 2.7, h = .4 + Math.sin(Math.min(1, k * 1.25) * Math.PI) * 3.4; f.position.set(Math.cos(a) * R, h, Math.sin(a) * R); const j = .03, R2 = Math.sin((k + j) * Math.PI) * 2.7, h2 = .4 + Math.sin(Math.min(1, (k + j) * 1.25) * Math.PI) * 3.4; f.lookAt(T.set(x + Math.cos(a + j * 9.4) * R2, y + h2, z + Math.sin(a + j * 9.4) * R2));
  });
}

// ---- who bites --------------------------------------------------------------
Object.assign(STAT, { tiger: { hp: 2.4, r: .8, y: 1.5, pearls: 4 }, barbel: { hp: 5, r: 1, y: .8, pearls: 7 } }); FISH.push('tiger');
Object.assign(GEO, {
  tiger: () => make.tigerfish(),
  /** Sharptooth catfish: a head like a shovel, eight whiskers and one very long fin. */
  barbel() { const g = fish({ n: 48, rad: 24, h: .15, w: .13, deep: .3, snout: .42, stem: .22, at: (z, y) => C(0xf0e4c8).lerp(C(0x4a4434), smooth(-.55, .05, y)).lerp(C(0x1c1a14), noise3(z * 9, y * 3, 7) > .14 ? .6 : 0), tail: round(0x3a3428, .16), fins: [[[[.12, .13], [.02, .25], [-.44, .22], [-.46, .06]], 0x3a3428], [[[-.08, -.12], [-.2, -.22], [-.45, -.18], [-.46, -.05]], 0x4a4030]], eye: 0 }); warp(g, v => { const k = smooth(.18, .5, v.z); v.y *= 1 - k * .42; v.x *= 1 + k * .55; }); const L = [g, ...eyes(.15, .03, .46, .017, 0xd8c060)]; for (const q of [-1, 1]) for (let i = 0; i < 4; i++) L.push(paint(tube([V(q * (.05 + i * .035), -.02, .58), V(q * (.12 + i * .09), .08 + i * .03, .72 - i * .04), V(q * (.2 + i * .12), .22 + (i % 2) * .08, .66 - i * .08)], .011, .003, 10, 4), 0x2a2418)); return merge(L); },
});
/** Two bites, never one: it goes past, turns on the spot and comes straight back. */
class Tiger extends Local {
  build() { this.side = Math.random() < .5 ? -1 : 1; this.sc = 2.1; this.left = 0; }
  update(dt) {
    if (!this.begin(dt)) return; const g = this.game; let mx = 0, mz = 0, ty = this.yaw; if (!this.calm) this.cd -= dt; const near = this.sees && this.d < 17 && Math.abs(this.dy) < 5;
    if (this.calm) this.st = 'idle';
    else if (this.st === 'idle') { if (near) { const a = Math.atan2(this.dx, this.dz) + this.side * (1.571 - clamp((this.d - 7.5) * .25, -.9, 1.3)); mx = Math.sin(a) * 6.5; mz = Math.cos(a) * 6.5; if (this.cd <= 0 && this.d < 12 && !g.enemies.some(e => e !== this && e.kind === 'tiger' && e.alive && !e.wait && e.st !== 'idle' && e.pos.distanceToSquared(this.pos) < 400)) { this.st = 'aim'; this.cd = .5; this.left = 2; g.sound.play('warn', .8, this.pos); g.ui.hint('tiger'); } } else { const a = this.t * .8 * this.side; mx = Math.cos(a) * 3 + (this.home.x - this.pos.x) * .5; mz = -Math.sin(a) * 3 + (this.home.z - this.pos.z) * .5; } ty = Math.atan2(this.vel.x, this.vel.z); }
    else if (this.st === 'aim') { ty = Math.atan2(this.dx, this.dz); this.flash.value.set(1, .3, .2, .35 + Math.sin(this.t * 45) * .3); if (this.cd <= 0) { this.st = 'go'; this.cd = .55; this.dir = V(this.dx / this.d, 0, this.dz / this.d); g.sound.play('dash', .8, this.pos); } }
    else { mx = this.dir.x * 20; mz = this.dir.z * 20; ty = Math.atan2(mx, mz); if (this.cd <= 0) { if (--this.left > 0) { this.st = 'aim'; this.cd = .42; } else { this.st = 'idle'; this.cd = 2 + Math.random(); } } }
    if (!this.glide(mx, mz, dt)) { this.side = -this.side; if (this.st === 'go') this.cd = 0; } this.pos.y = damp(this.pos.y, this.fy + this.yo + Math.sin(this.t * 2) * .18, 8, dt); this.yaw += wrapAngle(ty - this.yaw) * Math.min(1, dt * 11); this.settle(); this.touch(true);
  }
}
/** Only the whiskers show. Then there is a good deal more. */
class Barbel extends Local {
  build() { this.sc = 3; this.st = 'hid'; this.low = 1; this.lift = 0; }
  hit(d, from, o = {}) { if (this.st === 'hid' && !o.heavy) return false; if (this.st === 'hid') this.rise(); return super.hit(d, from, o); }
  /** Out of the mud. Not to be called wake(): that is what brings in the second wave at a gate. */
  rise() { this.st = 'aim'; this.cd = .6; this.game.sound.play('warn', 1, this.pos); this.game.ui.hint('barbel'); }
  update(dt) {
    if (!this.begin(dt)) return; const g = this.game, pal = g.world.def.pal; let mx = 0, mz = 0, ty = this.yaw, low = 0, up = 0; if (!this.calm) this.cd -= dt; const near = this.sees && Math.abs(this.dy) < 4, puff = (n, s) => { if (Math.random() < dt * n) g.gfx.parts.emit(this.pos.x + (Math.random() - .5) * 2.4, this.fy + .2, this.pos.z + (Math.random() - .5) * 2.4, 0, 1.4, 0, s, pal.sandB, .9, 2, { grow: 1 }); };
    if (this.calm) { if (this.st !== 'hid') this.st = 'walk'; else low = 1; }
    else if (this.st === 'hid') { low = 1; puff(1.2, .4); if (near && this.d < 5.6) this.rise(); }
    else if (this.st === 'aim') { low = .75; ty = Math.atan2(this.dx, this.dz); puff(50, 1); this.pos.x += (Math.random() - .5) * .05; if (this.cd <= 0) { this.st = 'go'; this.cd = .55; this.dir = V(this.dx / this.d, 0, this.dz / this.d); this.yaw = Math.atan2(this.dx, this.dz); g.sound.play('gulper', 1, this.pos); g.sound.play('dash', 1, this.pos); g.gfx.parts.burst(this.pos, 20, { speed: 6, size: 1, color: pal.sandB, life: .8, kind: 2, grow: 1 }); } }
    else if (this.st === 'go') { mx = this.dir.x * 14; mz = this.dir.z * 14; up = Math.sin(clamp(1 - this.cd / .55, 0, 1) * Math.PI) * 1.5; if (this.cd <= 0) { this.st = 'walk'; this.cd = 4.5; g.sound.play('land', 1, this.pos); } }
    else { const x = this.home.x - this.pos.x, z = this.home.z - this.pos.z, d = Math.hypot(x, z); if (this.cd < 2.4 && near && this.d < 8) { ty = Math.atan2(this.dx, this.dz); mx = Math.sin(this.yaw) * 2.6; mz = Math.cos(this.yaw) * 2.6; if (this.cd <= 0) { this.st = 'aim'; this.cd = .6; g.sound.play('warn', 1, this.pos); } } else if (this.cd <= 0) { if (d < 1.2) { this.st = 'hid'; puff(900, 1); } else { mx = x / d * 3; mz = z / d * 3; ty = Math.atan2(x, z); } } }
    if (!this.glide(mx, mz, dt) && this.st === 'go') this.cd = Math.min(this.cd, .02); this.low = damp(this.low, low, low > .5 ? 5 : 14, dt); this.pos.y = damp(this.pos.y, this.fy + this.yo + up, 14, dt); this.yaw += wrapAngle(ty - this.yaw) * Math.min(1, dt * 7); this.settle(); this.g.position.y -= this.low * 1.2; this.m.rotation.z = Math.sin(this.t * 6) * .12 * Math.min(1, this.vel.length() * .3); this.m.rotation.x = this.low > .5 ? -.12 : 0; if (this.low < .5) this.touch(this.st === 'go');
  }
}
Object.assign(KINDS, { tiger: Tiger, barbel: Barbel });

/** Mma Kubu, who hasn't been out to graze since the night went away. */
class Hippo extends Boss {
  constructor(g) {
    super(g, 40); this.top = 2.6; this.alt = 1.85; this.pos.y = this.fy + this.alt; this.jaw = 0; this.spin = 0; this.gait = 0; this.flip = 0; const B = this.b = new THREE.Group(); this.g.add(B), this.g.rotation.order = 'YXZ'; const sk = this.mat({ roughness: .4 }, { rim: .3 });
    const hide = (x, y, z) => C(0xeaa294).lerp(C(0x7a6072), smooth(-1, .1, y + noise3(x, y, z) * .5)).lerp(C(0x544458), smooth(.4, 1.6, y) * .7).multiplyScalar(1 + noise3(x * 5, y * 5, z * 5) * .22), b = ball(1, 48, 32); warp(b, v => { v.x *= 1.75 * (1 + v.z * -.06); v.y = v.y * 1.6 - (v.y < 0 ? .08 : 0); v.z *= 2.55; }); this.mesh(paint(b, hide), sk, [0, .1, -.6], B);
    const H = this.hd = new THREE.Group(); H.position.set(0, .5, 1.6); B.add(H); const up = ball(1, 36, 24); warp(up, v => { const t = (v.z + 1) / 2; v.x *= lerp(1.05, 1.22, smooth(.45, .95, t)) * (1 - Math.exp(-((t - .5) ** 2) * 26) * .2); v.y = v.y * lerp(.95, .72, t) + .25; if (v.y < 0) v.y *= .3; v.z = v.z * 1.65 + 1.1; }); const L = [paint(up, (x, y, z) => hide(x, y * 1.6 + .5, z).lerp(C(0xe8a498), z > 2.1 ? .45 : 0))];
    for (const q of [-1, 1]) { L.push(blob(.34, .8, 1, 1, q * .62, 1.12, .42, 0x7a6070), blob(.24, 1, .8, 1.1, q * .55, .66, 2.2, 0x9a7680), blob(.11, 1, .6, 1.1, q * .56, .8, 2.3, 0x1c1014), blob(.26, .5, 1.1, .8, q * .82, 1.36, -.25, 0xd88a84)); for (const [x, z, h] of [[.72, 2.2, .55], [.36, 2.5, .34]]) L.push(paint(at(new THREE.ConeGeometry(.11, h, 9).rotateX(Math.PI), q * x, -.2 - h * .3, z), 0xfff0cc)); for (let i = 0; i < 5; i++) L.push(paint(tube([V(q * (.2 + i * .13), .2 + (i % 2) * .1, 2.62 - i * .05), V(q * (.24 + i * .17), .08 + (i % 2) * .1, 2.98 - i * .06)], .014, .006, 3, 4), 0x2a1c20)); } this.mesh(merge(L), sk, [0, 0, 0], H);
    this.eye = this.mat({ emissive: 0xffb030, emissiveIntensity: .9, roughness: .1 }); this.mesh(merge(eyes(.84, 1.2, .56, .17, 0xffc040)), this.eye, [0, 0, 0], H);
    const J = this.lo = new THREE.Group(); J.position.set(0, .1, .2); H.add(J); const j = ball(1, 32, 16); warp(j, v => { v.x *= 1.02 + Math.max(0, v.z) * .16; v.y = v.y > 0 ? v.y * .1 : v.y * .55; v.z = v.z * 1.4 + 1.25; }); const JL = [paint(j, (x, y) => y > -.02 ? C(0xf07a80) : C(0xe8a090).lerp(C(0x8a6470), .4))]; JL.push(blob(.55, 1, .22, 1.7, 0, .1, 1.3, 0xe85a68)); for (const q of [-1, 1]) for (const [x, z, h, r] of [[.78, 2.05, 1.05, .17], [.34, 2.35, .62, .1], [.8, 1.3, .3, .13], [.8, .9, .28, .13]]) JL.push(paint(tube([V(q * x, 0, z), V(q * x * 1.06, h * .6, z + .08), V(q * x, h, z - .05)], r, r * .35, 8, 9), 0xfff0cc, 0xffffff)); this.mesh(merge(JL), sk, [0, 0, 0], J);
    this.legs = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([x, z]) => { const l = new THREE.CylinderGeometry(.55, .5, 1.5, 18, 5).translate(0, -.6, 0), P = [paint(l, 0x6a5464, 0x7a6272)]; for (let i = -1; i < 3; i++) P.push(blob(.17, 1, .8, 1, (i - .5) * .24, -1.28, .46, 0x2a2024)); const G = new THREE.Group(); G.position.set(x * 1.02, -.45, z * 1.45 - .5); B.add(G); this.mesh(merge(P), sk, [0, 0, 0], G); return G; });
    const tl = this.tail = new THREE.Group(); tl.position.set(0, .75, -3); B.add(tl); this.mesh(merge([paint(tube([V(0, 0, 0), V(0, -.35, -.3), V(0, -.85, -.35)], .16, .1, 8, 8), 0x5a4654), blob(.2, .5, 1, 1, 0, -.95, -.36, 0x2a1c20)]), sk, [0, 0, 0], tl);
    this.spheres = [{ pos: this.pos, r: 1.75, owner: this }, { d: 2.7, pos: V(), r: 1.35, owner: this }];
  }
  *script() {
    const g = this.game, p = g.prey, W = g.world; let i = 0; yield* this.wait(.5);
    for (; ;) {
      const L = this.rage ? ['herd', 'run', 'flop', 'muck'] : ['run', 'muck', 'flop'], k = L[i++ % L.length]; this.touch = 1; this.gait = 0;
      if (k === 'run') { // three times across, mouth first. The last time she forgets about the bank
        const N = this.rage ? 4 : 3; for (let n = 0; n < N; n++) { yield* this.wait(n ? .35 : .7, dt => { this.face(dt, 8); this.jaw = .5; this.gait = .5; }); g.sound.play('warn', 1, this.pos); this.yaw = Math.atan2(p.pos.x - this.pos.x, p.pos.z - this.pos.z); const d = this.dir(), len = Math.max(10, 2 * ((this.c.x - this.pos.x) * d.x + (this.c.z - this.pos.z) * d.z)); g.mark({ line: 1, x: this.pos.x, z: this.pos.z, yaw: this.yaw, w: 4, len, t: .7 }); yield* this.wait(this.rage ? .55 : .68, () => { this.jaw = 1; }); g.sound.play('roar', .6, this.pos); let far = 0, v = 8; while (far < len + 4) { const dt = yield; v = Math.min(23, v + 60 * dt); this.gait = 1; this.pos.addScaledVector(d, v * dt); far += v * dt; if (Math.random() < .7) g.gfx.parts.emit(this.pos.x, this.fy + .3, this.pos.z, 0, 2, 0, 1.2, W.def.pal.sandA, .8, 2, { grow: 1 }); if (this.wall(3.2) && far > 5) break; } this.jaw = 0; this.gait = 0; this.crash(.5); }
        this.lean = 1; yield* this.open(3.2); this.lean = 0;
      } else if (k === 'muck') { // what hippos do with their tails. It is worse than it sounds
        yield* this.wait(.85, dt => { this.face(dt, 7, Math.atan2(this.pos.x - p.pos.x, this.pos.z - p.pos.z)); this.gait = .5; this.spin += dt * 22; }); g.ui.toast('Look out behind her', 'muck'); const s = Math.random() < .5 ? 1 : -1; let t = 0, a = 0, T1 = this.rage ? 3 : 2.3; yield* this.wait(T1, dt => { t += dt; this.spin += dt * 34; const w = Math.atan2(this.pos.x - p.pos.x, this.pos.z - p.pos.z) + Math.sin(t * 2.6) * s * .95; this.yaw += wrapAngle(w - this.yaw) * Math.min(1, dt * 6); if ((a -= dt) <= 0) { a = .085; g.sound.play('glug', .7, this.pos); const y = this.yaw + Math.PI + (Math.random() - .5) * .5; T.copy(this.pos).addScaledVector(this.dir(), -2.8).setY(this.fy + .8); g.shoot({ pos: T, vel: V(Math.sin(y) * 11.5, 0, Math.cos(y) * 11.5), r: .38, dmg: 1, life: 2.4, color: [0x7a4a1c, 0x9a6a2a, 0x5a3a14][Math.floor(Math.random() * 3)], size: 1.9 }); } }); this.jaw = .6; yield* this.open(2.7); this.jaw = 0;
      } else if (k === 'flop') { // up through the surface, and down on you
        const N = this.rage ? 3 : 2; for (let n = 0; n < N; n++) { yield* this.wait(.45, dt => { this.face(dt, 8); this.alt = damp(this.alt, 1.2, 9, dt); }); g.sound.play('jump', 1, this.pos); this.touch = 0; const y0 = this.alt, H = W.def.surface - this.fy + 6; yield* this.wait(.6, (dt, t) => { const q = 1 - t / .6; this.alt = lerp(y0, H, q * q * .4 + q * .6); }); g.sound.play('splash', 1, this.pos); let e = 0; const x = this.pos.x, z = this.pos.z; g.mark({ x: p.pos.x, z: p.pos.z, r: 4, t: 1.05 }); const X = p.pos.x, Z = p.pos.z; yield* this.wait(.75, dt => { e += dt / .75; this.pos.x = lerp(x, X, Math.min(1, e)); this.pos.z = lerp(z, Z, Math.min(1, e)); }); this.wall(3); this.flip = 1; yield* this.wait(.32, (dt, t) => { this.alt = lerp(1.5, H, Math.max(0, t / .32) ** .7); }); this.alt = 1.5; this.touch = 1; this.crash(.8); g.wave(this.pos.x, this.fy, this.pos.z, 16, this.rage ? 16 : 13); g.gfx.parts.burst(this.pos, 40, { speed: 8, size: .5, kind: 1, life: 1.4, up: 4 }); if (n < N - 1) { yield* this.wait(.35); this.flip = 0; } } yield* this.open(3); this.flip = 0; this.alt = 1.85;
      } else { // she has friends up there
        g.sound.play('roar', 1, this.pos); g.gfx.shake = .5; g.ui.toast('She is calling the herd', 'callherd'); yield* this.wait(.9, dt => { this.jaw = 1; const x = this.c.x - this.pos.x, z = this.c.z - this.pos.z, d = Math.hypot(x, z); this.pos.y += 0; if (d > 1) { this.pos.x += x / d * 9 * dt; this.pos.z += z / d * 9 * dt; } }); this.jaw = .2; const y = Math.random() * 3.14; for (let w = 0; w < 4; w++) { const a = y + w * 1.571, sx = Math.cos(a), sz = -Math.sin(a); for (const o of w % 2 ? [-11.5, -4, 4, 11.5] : [-8, 0, 8]) W.runner.go(g, this.c.x + sx * o, this.c.z + sz * o, a, this.fy, 2); yield* this.wait(2.1, dt => this.face(dt, 3)); } yield* this.wait(1.2);
      }
      yield* this.wait(.3);
    }
  }
  anim(dt) {
    this.pos.y = this.fy + (this.h = damp(this.h ?? 1.85, this.alt + (this.vul && !this.flip ? -.25 : 0), this.alt > 3 ? 60 : 24, dt)); const d = this.dir(); for (const s of this.spheres) if (s.d) s.pos.copy(this.pos).addScaledVector(d, s.d).y += .3; this.ph = (this.ph || 0) + dt * (3 + this.gait * 15); const G = this.gait; this.fl = damp(this.fl || 0, this.flip, 9, dt); this.ti = damp(this.ti || 0, this.lean ? 1 : 0, 6, dt);
    this.b.rotation.set(Math.sin(this.ph) * .07 * G + this.ti * .22, this.yaw, this.fl * 2.7 + Math.sin(this.t * 6) * .1 * this.ti, 'YXZ'); this.b.position.y = Math.abs(Math.sin(this.ph)) * .22 * G; this.jw = damp(this.jw || 0, clamp(this.jaw, 0, 1), 12, dt); this.lo.rotation.x = this.jw * .95; this.hd.rotation.x = -this.jw * .55 + this.ti * .3 + Math.sin(this.t * 1.7) * .03; this.legs.forEach((l, i) => { l.rotation.x = Math.sin(this.ph + [0, 3.1, 2.3, 5.4][i]) * (.14 + G * .75) * (this.fl > .4 ? 1.6 : 1); }); this.tail.rotation.z = this.spin; this.eye.emissiveIntensity = this.vul ? 2.2 : .9;
  }
}
export const PLAIN = { hippo: Hippo };

/** Papyrus, drowned thorn trees, termite castles, and more flowers than you would expect. */
export function delta(W, geo) {
  const reed = vc({ side: 2, roughness: .6 }, { sway: 'kelp', leaf: 1, clear: 1 }), soft = vc({ side: 2 }, { sway: 'soft', leaf: 1 }), wood = vc({ roughness: .9 }, { bump: 1.6, rim: .1, clear: 1 }), mud = vc({ roughness: .95 }, { bump: 1.4 }), pad = vc({ side: 2, roughness: .45 }, { leaf: .9, clear: 1 }), D = W.def;
  for (const k of [1, 2, 3]) { W.scatter(geo('papyrus', k), reed, 34, { u: [-.4, 7], fit: 20, fitWide: [.8, 1.2], bias: 1.2, steep: .04, lean: .05 }); W.scatter(geo('acacia', k), wood, 9, { u: [3, 16], fit: 20, fitWide: [.8, 1.2], steep: .1, lean: .05 }); W.scatter(geo('acacia', k + 3, true), wood, 22, { u: [14, 36], fit: 20, fitWide: [.8, 1.3], steep: .05, lean: .05, shadow: false }); W.scatter(geo('termite', k), mud, 20, { u: [.8, 18], size: [.5, 1.5], steep: .5 }); W.scatter(geo('lilies', k), pad, 26, { u: [-1, 13], fit: 20, fitWide: [.85, 1.3], steep: .1, lean: .02 }); }
  for (const k of [4, 5]) W.scatter(geo('papyrus', k, true), reed, 120, { u: [6, 34], fit: 20, fitWide: [.9, 1.6], steep: .04, lean: .07, shadow: false }); W.scatter(geo('lily', false), pad, 260, { u: [-9, 30], size: [.8, 2], steep: 0, hang: true, lean: .02 });
  for (const [k, H] of [[4, 3], [5, 4.6]]) W.scatter(geo('lilies', k, H), pad, 34, { u: [-1.4, 7], size: [.8, 1.2], steep: .3, lean: .04 });
  const grass = geo('grass', 0x5a5a1c, 0xe0cc60, 1.3), green = geo('grass', 0x3a5a1c, 0xa8c850, 1); W.scatter(grass, soft, 1500, { in: true, min: 1.6, size: [.6, 1.5], shadow: false, clump: 2.1, thin: -.05 }); W.scatter(green, soft, 1000, { in: true, min: 1.2, size: [.4, 1], shadow: false }); W.scatter(grass, soft, 1500, { u: [-.6, 12], size: [1, 2.6], steep: .3, shadow: false });
  for (const k of [1, 2, 3]) { W.scatter(geo('bloom', k), soft, 120, { in: true, min: 2, size: [.6, 1.2], shadow: false, clump: 3 + k, thin: .1 }); W.scatter(geo('bloom', k), soft, 90, { u: [-1, 8], size: [.9, 1.8], steep: .35, shadow: false }); }
}
