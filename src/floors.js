// What lies on the bottom: stones, shells, weed and wood, in patches with clearings between them.
// It draws its own random numbers, so adding something here never moves the rest of a level.
import * as THREE from 'three';
import { std } from './gfx.js';
import { rng, clamp, noise3 } from './path.js';
import { make, merge, paint, rock, warp } from './flora.js';

const vc = (o = {}, a = {}) => std(0xffffff, { vertexColors: true, ...o }, a), C = c => new THREE.Color(c);
Object.assign(make, {
  /** A handful of broken stone. */
  rubble(seed = 1) { const r = rng(seed * 71), L = []; for (let i = 0; i < 9; i++) { const a = r() * 6.28, q = Math.sqrt(r()) * 1.1, s = .1 + r() * r() * .32, g = rock(s, seed * 9 + i, .42, .7, 1); g.rotateY(r() * 6); g.translate(Math.cos(a) * q, s * .25, Math.sin(a) * q); const k = .6 + r() * .5; L.push(paint(g, C(0xffffff).multiplyScalar(k * .7), C(0xffffff).multiplyScalar(k))); } return merge(L); },
  /** Shells swept together by the current. */
  drift(seed = 1) { const r = rng(seed * 37), L = []; for (let i = 0; i < 15; i++) { const a = r() * 6.28, q = Math.sqrt(r()), s = .07 + r() * .1, g = new THREE.SphereGeometry(s, 9, 4, 0, 6.29, 0, Math.PI / 2); g.scale(1, .45, .8 + r() * .3); g.rotateX((r() - .5) * .9); g.rotateY(r() * 6.28); g.translate(Math.cos(a) * q * 1.3, .01 + r() * .05, Math.sin(a) * q * .6); const c = C([0xf4e2cc, 0xe8b8a0, 0xfff6e8, 0xc8a890, 0xd8c8d8][i % 5]); L.push(paint(g, c.clone().multiplyScalar(.6), c)); } return merge(L); },
  /** A low, ragged mat of algae. */
  mat(seed = 1) { const h = new THREE.SphereGeometry(1, 26, 7, 0, 6.29, 0, Math.PI / 2); warp(h, v => { const a = Math.atan2(v.z, v.x), k = .72 + noise3(Math.cos(a) * 1.8 + seed * 5, 0, Math.sin(a) * 1.8) * .42; v.x *= k; v.z *= k; v.y = v.y * .13 + Math.max(0, v.y - .2) * noise3(v.x * 5 + seed, 1, v.z * 5) * .07 - .02; }); return paint(h, (x, y, z) => C(0x1c3a28).lerp(C(0x6c8a48), clamp(y * 5 + noise3(x * 4, seed, z * 4) * .4, 0, 1))); },
});

export function floors(W, geo) {
  const id = W.def.id, pal = W.def.pal, was = W.r; W.r = rng(W.def.seed * 13 + 5);
  const soft = vc({ side: 2 }, { sway: 'soft', leaf: .8 }), stone = vc({ color: C(pal.rock).lerp(C(0xffffff), .25), roughness: .92 }), shell = vc({ roughness: .5 }, { rim: .15 }), coral = vc({ roughness: .7 }, { rim: .22 }), green = vc({ roughness: .9 }, { bump: 2 });
  const put = (g, m, n, k, o) => W.scatter(g, m, n, { in: true, shadow: false, clump: k, tilt: .8, lean: .2, ...o });
  const stones = (n, o) => { for (const k of [1, 2]) put(geo('rubble', k), stone, n / 2, 1.3, { size: [.5, 1.3], arena: true, shadow: true, ...o }); }, shells = (n, o) => { for (const k of [1, 2]) put(geo('drift', k), shell, n / 2, 2.7, { size: [.6, 1.3], arena: true, ...o }); };
  const weed = (g, n, o) => put(g, soft, n, 4.1, { min: 2.2, size: [.4, 1], tilt: 0, lean: .1, ...o });
  if (id === 'kelp') { weed(geo('grass', 0x2a2c10, 0x8c8a34), 1300, { size: [.5, 1.3] }); stones(70); shells(36); for (const k of [1, 3]) put(geo('staghorn', k), coral, 34, 5.5, { min: 3.4, size: [.16, .38], cols: [0xc2568c, 0xd98ab0, 0xe07a9a] }); }
  else if (id === 'shore') { shells(90, { alt: [-20, 30], thin: .2 }); stones(60, { alt: [-20, 30] }); }
  else if (id === 'mangrove') { weed(geo('grass', 0x3c3a14, 0xa8a040, .8), 700); stones(30); for (const k of [1, 2]) put(geo('driftwood', k), vc({ roughness: .9 }, { bump: 1 }), 12, 6.1, { min: 4, size: [.4, .8], shadow: true, thin: 0 }); }
  else if (id === 'river') { weed(geo('grass', 0x2c5a18, 0xb4d65a, 1), 2400, { size: [.5, 1.2] }); for (const k of [1, 2]) put(geo('sword', k), soft, 260, 5.3, { min: 3, size: [.6, 1.4], tilt: 0, shadow: true }); put(geo('driftwood', 1), vc({ roughness: .9 }, { bump: 1 }), 16, 6.1, { min: 4, size: [.5, 1], shadow: true, thin: 0 }); stones(40); }
  else if (id === 'mekong') { stones(190, { thin: 0 }); shells(24); put(geo('driftwood', 2), vc({ roughness: .9 }, { bump: 1 }), 14, 6.1, { min: 4, size: [.5, 1], shadow: true, thin: 0 }); }
  else if (id === 'reef') {
    const REEF = [0xff6f61, 0xff9a3c, 0xffd35c, 0xf25fa2, 0x9b6bff, 0x43d6c5, 0x4aa8ff]; weed(geo('grass'), 1700, { size: [.35, .85], thin: .15, arena: true }); stones(130); shells(80);
    for (const k of [1, 2, 3]) put(geo('staghorn', k), coral, 90, 5.5, { min: 2.8, size: [.16, .5], cols: REEF, shadow: true, arena: true }); put(geo('brain'), vc({ roughness: .7 }, { rim: .22, bump: 1.5 }), 60, 7.2, { min: 3.4, size: [.18, .5], cols: [0xd8b04a, 0x8fae4a, 0xe08a6a, 0x9a7ac8], shadow: true, arena: true }); put(geo('sponge', 1), coral, 40, 5.5, { min: 4, size: [.25, .6], cols: REEF, shadow: true }); put(geo('anemone', 46, 1), vc({ side: 2 }, { sway: 'soft', rim: .4 }), 40, 7.2, { min: 3.4, size: [.2, .4], cols: [0x9affc0, 0xffb0d8, 0xc8a0ff, 0xffe08a] });
  }
  else if (id === 'lake') { for (const k of [1, 2, 3]) put(geo('mat', k), green, 75, 4.1, { size: [.5, 2], lean: .02, tilt: 1, thin: .05, arena: true }); weed(geo('grass', 0x2f6a3a, 0xa8e070, .8), 1900, { size: [.3, .85], arena: true }); stones(240, { thin: 0 }); shells(110); for (const k of [1, 2]) put(geo('driftwood', k), vc({ roughness: .9 }, { bump: 1 }), 16, 6.1, { min: 3.6, size: [.5, 1.2], shadow: true, thin: 0 }); }
  else if (id === 'tarn') { stones(110); for (const k of [1, 2]) put(geo('driftwood', k), vc({ roughness: .9 }, { bump: 1 }), 18, 6.1, { min: 4, size: [.5, 1.2], shadow: true, thin: 0 }); weed(geo('grass', 0x2e3a10, 0x9aa848, .8), 1100, { size: [.3, .9], arena: true }); put(geo('mussels', 1), vc({ roughness: .5 }, { rim: .15 }), 26, 5.5, { min: 3.4, size: [.35, .7] }); }
  else if (id === 'delta') { stones(60); for (const k of [1, 2]) put(geo('driftwood', k), vc({ roughness: .9 }, { bump: 1 }), 12, 6.1, { min: 4, size: [.5, 1.1], shadow: true, thin: 0 }); weed(geo('grass', 0x5a5a1c, 0xe0cc60, .8), 1100, { size: [.3, .8], arena: true }); }
  else if (id === 'arctic') { stones(130, { thin: 0 }); shells(50); for (const k of [1, 2]) put(geo('sponge', k), coral, 26, 5.5, { min: 4, size: [.2, .5], cols: [0xffd88a, 0xe89a7a, 0xf0f0e8] }); }
  else if (id === 'rig') { stones(90); put(geo('mussels', 1), vc({ roughness: .3 }, { rim: .2 }), 70, 5.5, { min: 3.2, size: [.5, 1] }); shells(30); }
  else if (id === 'trench') { stones(150, { thin: 0 }); put(geo('worms', 1), vc({ roughness: .5 }, { sway: 'soft', rim: .3 }), 40, 5.5, { min: 4.4, size: [.35, .8], shadow: true }); for (const [k, c] of [[1, 0x2fe0ff], [3, 0x3dffb0]]) put(geo('glow', k), vc({ emissive: c, emissiveIntensity: .9 }, { sway: 'soft', glowN: 1 }), 110, 4.1, { min: 3, size: [.2, .55], tilt: 0 }); }
  W.r = was;
}
