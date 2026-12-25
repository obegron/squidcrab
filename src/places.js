// Dressing for the flooded forest and the shoreline, and the litter that turns up in every sea.
import * as THREE from 'three';
import { std, aqua, U } from './gfx.js';
import { rng, lerp, clamp } from './path.js';
import { paint, warp, V } from './flora.js';

const vc = (o = {}, a = {}) => std(0xffffff, { vertexColors: true, ...o }, a), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = V(), S = V();
const mat = (x, y, z, rx, ry, rz, s) => M.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz, 'YXZ')), S.setScalar(s));

export function river(W, geo) {
  const wood = vc({ roughness: .85, side: 2 }, { bump: 1.6, rim: .08, clear: 1 }), leaf = vc({ side: 2, roughness: .5 }, { sway: 'kelp', leaf: 1.3 }), near = vc({ side: 2, roughness: .5 }, { sway: 'kelp', leaf: .9, clear: 1 }), low = vc({ side: 2 }, { sway: 'soft', leaf: 1 });
  for (const k of [1, 2, 3]) { W.scatter(geo('buttress', k), wood, 18, { u: [5.4, 14], fit: 21, fitWide: [.85, 1.25], bias: 1.3, steep: .03, lean: .05 }); W.scatter(geo('buttress', k + 3, true), wood, 60, { u: [12, 36], fit: 21, fitWide: [.8, 1.5], steep: .03, shadow: false }); }
  for (const k of [1, 2, 3]) { W.scatter(geo('sapling', k), near, 46, { u: [-.8, 9], size: [.6, 1.35], steep: .2, lean: .3 }); W.scatter(geo('sapling', k + 3, true), leaf, 95, { u: [6, 34], size: [.8, 1.9], steep: .15, lean: .3, shadow: false }); }
  const meadow = geo('grass', 0x2c5a18, 0xb4d65a, 1); W.scatter(meadow, low, 1500, { in: true, min: 1.6, size: [.45, 1.05], shadow: false, arena: false }); W.scatter(meadow, low, 1100, { u: [-.6, 9], size: [.8, 1.8], steep: .3, shadow: false });
  for (const k of [1, 2]) { W.scatter(geo('sword', k), low, 190, { in: true, min: 3, size: [.6, 1.2] }); W.scatter(geo('sword', k), low, 170, { u: [-.8, 7], size: [.9, 2.1], steep: .3 }); }
  W.scatter(geo('lily'), vc({ side: 2, roughness: .45 }, { leaf: .8 }), 330, { u: [-9, 32], size: [1.1, 3.4], steep: 0, hang: true, lean: .02, shadow: true }); for (const k of [1, 2]) W.scatter(geo('liana', k), vc({ side: 2 }, { sway: 'hang', leaf: 1 }), 85, { u: [-8, 16], size: [.8, 1.6], steep: 0, hang: true, shadow: false });
  const fall = geo('fallen'); W.scatter(fall, std(0xffffff, { side: 2 }), 900, { in: true, size: [.1, .26], cols: [0xc98a2c, 0xa85a20, 0xd8b040, 0x8a3a1c, 0x6a7a2a], tilt: 1, lean: .3, shadow: false, arena: true });
}

export function shore(W, geo) {
  const cm = vc({ roughness: .7 }, { rim: .2 }), soft = vc({ side: 2 }, { sway: 'soft', leaf: .6 }), land = [1.6, 40], wet = [-40, -1.2];
  for (const k of [1, 2, 3]) W.scatter(geo('palm', k), vc({ side: 2, roughness: .7 }, { sway: 'palm', leaf: .8 }), 26, { u: [1.6, 26], side: 1, alt: [2.4, 40], size: [.85, 1.35], steep: .3, lean: .12, bias: 1.4 });
  const marram = geo('grass', 0x7a7a34, 0xd8d080, 1); W.scatter(marram, soft, 1500, { u: [.4, 20], side: 1, alt: [2, 40], size: [.7, 1.7], steep: .3, shadow: false }); W.scatter(marram, soft, 110, { in: true, min: 5, side: 1, alt: [1.2, 40], size: [.4, .9], shadow: false });
  for (const k of [1, 2]) { W.scatter(geo('wrack', k), vc({ roughness: .6 }), 110, { in: true, alt: [.15, 1.7], size: [.5, 1.1], tilt: 1, shadow: false, arena: true }); W.scatter(geo('driftwood', k), vc({ roughness: .9 }, { bump: 1 }), 12, { u: [-1.5, 3], alt: [.8, 8], size: [.7, 1.3], tilt: 1 }); }
  W.scatter(geo('mussels', 1), vc({ roughness: .3 }, { rim: .2 }), 120, { u: [-1.5, 8], alt: [-1.5, .7], size: [.8, 1.6], steep: .2, tilt: .8 }); W.scatter(geo('anemone', 46, 1), vc({ side: 2 }, { sway: 'soft', rim: .3 }), 60, { u: [-2, 6], alt: [-9, -.6], size: [.35, .7], cols: [0x9affc0, 0xffb0d8, 0xffe08a], steep: .4 });
  // Under the waves: seagrass meadows, weed and a little coral.
  const eel = geo('grass', 0x1f5a34, 0x8fc860, 1.4); W.scatter(eel, soft, 1500, { in: true, min: 2.2, alt: wet, size: [.5, 1.1], shadow: false }); W.scatter(eel, soft, 900, { u: [-.5, 9], alt: wet, size: [.8, 1.7], steep: .3, shadow: false });
  for (const k of [1, 2]) W.scatter(geo('staghorn', k), cm, 90, { u: [-1.2, 10], alt: [-40, -2], size: [.5, 1.4], cols: [0xff9a6a, 0xf2c14e, 0xe0708a, 0x8ad0c0], steep: .35 }); W.scatter(geo('brain'), vc({ roughness: .7 }, { bump: 1.5, rim: .2 }), 60, { u: [-1, 12], alt: [-40, -2], size: [.5, 1.6], cols: [0xc8a050, 0x8fae4a], steep: .4, y: -.1 }); W.scatter(geo('sponge', 1), cm, 50, { u: [-1.2, 6], alt: [-40, -2], size: [.5, 1], cols: [0xe8803a, 0xb85a7a], steep: .4 });
  // Rocks standing out at sea.
  const r = rng(91), D = W.def.surface, p = W.path; for (let s = 30; s < p.len; s += 13 + r() * 16) { const u = -p.width(s) - 15 - r() * 21, q = p.P(s, u), n = p.nearest(q.x, q.z), y = W.ground(q.x, q.z); if (Math.abs(n.u) < p.width(n.s) + 13 || y > D + 1 || y < D - 30) continue; const h = 5 + r() * r() * 17, me = W.mesh(geo('stack', 1 + Math.floor(r() * 4)), vc({ roughness: .95 }, { bump: .8 }), q.x, D - 7, q.z, r() * 6); me.scale.set(h * (.8 + r() * .6), h + 7, h * (.8 + r() * .5)); }
  // Gulls, wheeling.
  const gm = vc({ side: 2, roughness: .8 }), flock = []; for (let i = 0; i < 11; i++) { const c = p.P(p.len * (i + .5) / 11, -6), me = W.mesh(geo('gull'), gm, 0, 0, 0, 0, 1 + r() * .5); flock.push({ me, c, R: 9 + r() * 12, h: D + 13 + r() * 9, v: .22 + r() * .16, o: r() * 6 }); }
  W.anim.push(() => { for (const f of flock) { const a = W.t * f.v + f.o; f.me.position.set(f.c.x + Math.cos(a) * f.R, f.h + Math.sin(a * 2.3) * 1.4, f.c.z + Math.sin(a) * f.R); f.me.rotation.set(0, -a, .35, 'YXZ'); f.me.visible = Math.hypot(f.me.position.x - U.uHero.value.x, f.me.position.z - U.uHero.value.z) < 130; } });
}

/** A handful of things that shouldn't be here. Counts come from the level: next to none far out, more where people swim. */
export function litter(W, geo) {
  const L = W.def.litter; if (!L) return; const r = rng(W.def.seed * 7 + 5), p = W.path, D = W.def.surface, glass = c => aqua(new THREE.MeshPhysicalMaterial({ color: c, transparent: true, opacity: .62, roughness: .08, side: 2, clearcoat: 1, depthWrite: false }), { rim: .7 });
  const kinds = {
    can: { m: () => vc({ metalness: .55, roughness: .38 }, { rim: .2 }), s: 1, y: 0 }, cap: { m: () => vc({ roughness: .5 }), s: 1, y: .03, cols: [0xe04030, 0x3a78d0, 0xf0f0ea, 0xe8b830, 0x38a060] }, slipper: { m: () => vc({ roughness: .8 }), s: 1.15, y: .02 },
    bottle: { g: 'shard', m: i => glass([0x3f8a4a, 0x8a5a22, 0xa8d8c8][i % 3]), s: 1, y: 0 }, bag: { m: () => aqua(new THREE.MeshPhysicalMaterial({ color: 0xf4f8fa, transparent: true, opacity: .34, roughness: .25, side: 2, depthWrite: false }), { sway: 'bag', rim: .8 }), s: 1.15, float: true },
  };
  W.litter = []; for (const k in L) for (let i = 0; i < L[k]; i++) {
    const K = kinds[k]; for (let tries = 0; tries < 60; tries++) {
      const s = lerp(12, p.len - p.R - 6, (i + r() * .9 + .05) / L[k]), w = p.width(s), u = (r() < .5 ? -1 : 1) * lerp(2.6, w - .6, r()), q = p.P(s, u), y = W.ground(q.x, q.z), dry = W.def.shore && !W.wild ? y - D : -9;
      if (p.gapMask(s) > 0 || W.normal(q.x, q.z).y < .86 || W.solid.some(c => c.r && Math.hypot(c.x - q.x, c.z - q.z) < c.r + 1.2)) continue; if (W.def.shore && !W.wild && (K.float ? dry > -4 : k !== 'can' && (dry < -3.5 || dry > 3.4)) && tries < 50) continue; if (K.float && dry > -3.5) break;
      const me = W.mesh(geo(K.g || k), K.m(i), q.x, y + (K.y || 0), q.z, 0, K.s * (.9 + r() * .2)); if (K.cols) me.material.color.set(K.cols[i % 5]); W.litter.push({ k, s, u, me });
      if (K.float) { const h = 1.8 + r() * 2.4, o = r() * 6; me.renderOrder = 3; W.anim.push(() => { const t = W.t; me.position.set(q.x + Math.sin(t * .13 + o) * 1.8, y + h + Math.sin(t * .37 + o) * .5, q.z + Math.cos(t * .11 + o) * 1.8); me.rotation.set(Math.sin(t * .3 + o) * .4, t * .12 + o, Math.cos(t * .23) * .35); }); }
      else { const n = W.normal(q.x, q.z), up = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), n); me.quaternion.setFromAxisAngle(V(0, 1, 0), r() * 6.28).premultiply(up); } break;
    }
  }
}

/** Leaves carried along by the current, so you can see where it runs and how hard. */
export function stream(W, geo, s0, s1, v) {
  const n = Math.round((s1 - s0) * 2.4), im = new THREE.InstancedMesh(geo('fallen'), std(0xffffff, { side: 2 }, { leaf: .6 }), n), r = rng(s0 * 13 + 1), C = new THREE.Color(), c = [0xd8a03a, 0xa8c84a, 0xc86a28, 0x7aa030], p = W.path, f = Array.from({ length: n }, (_, i) => { im.setColorAt(i, C.set(c[i % 4])); return { o: r() * (s1 - s0), u: (r() * 2 - 1) * .86, h: .5 + r() * r() * 5, k: .8 + r() * .5, a: r() * 6 }; });
  im.frustumCulled = false; W.g.add(im); W.streams.push({ s0, s1, v }); const mid = p.P((s0 + s1) / 2), L = s1 - s0;
  W.anim.push(() => { const hx = U.uHero.value.x - mid.x, hz = U.uHero.value.z - mid.z; im.visible = Math.hypot(hx, hz) < L + 55; if (!im.visible) return; const t = W.t; f.forEach((e, i) => { let q = (e.o + t * v * 1.9 * e.k) % L; if (q < 0) q += L; const s = s0 + q, w = p.P(s, e.u * p.width(s) + Math.sin(t * .8 + e.a) * .5), end = clamp(Math.min(q, L - q) / 3, 0, 1); im.setMatrixAt(i, mat(w.x, Math.max(W.ground(w.x, w.z) + .15, p.floor(s) + e.h + Math.sin(t * 1.4 + e.a) * .3), w.z, t * 1.7 * e.k + e.a, t + e.a, t * 1.1, .2 * end)); }); im.instanceMatrix.needsUpdate = true; });
}
export const FALLEN = () => warp(new THREE.CircleGeometry(1, 10).rotateX(-Math.PI / 2), v => { v.x *= .42; v.y = v.z * v.z * .12 + .03; });
