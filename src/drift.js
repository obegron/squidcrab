// Things the water does to you, and two animals that make use of it: currents, the lift jelly and the razor clam.
import * as THREE from 'three';
import { std, aqua, U } from './gfx.js';
import { rng, noise3, clamp, damp, smooth } from './path.js';
import { merge, paint, tube, warp, V } from './flora.js';

const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = V(), S = V();
/** A current drawn as streaks of plankton. Along the path when `side` is false, otherwise across it; positive is onward, or to the right. */
export function flow(W, s0, s1, v, side) {
  const p = W.path, L = s1 - s0, n = Math.round(L * 5), r = rng(s0 * 17 + 3), g = new THREE.IcosahedronGeometry(1, 0), c = W.trench ? 0x7ae0ff : 0xe4fff4;
  const im = new THREE.InstancedMesh(g, aqua(new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: .7, transparent: true, opacity: .55, depthWrite: false }), {}), n), mid = p.P((s0 + s1) / 2), f = Array.from({ length: n }, () => ({ s: r(), u: r(), h: -1 + r() * 9, k: .8 + r() * .5, z: .5 + r() }));
  im.frustumCulled = false; W.g.add(im); W.streams.push({ s0, s1, v, side }); const wrap = q => q - Math.floor(q);
  W.anim.push(() => {
    im.visible = Math.hypot(U.uHero.value.x - mid.x, U.uHero.value.z - mid.z) < L + 45; if (!im.visible) return;
    f.forEach((e, i) => {
      const w0 = p.width(s0 + e.s * L) + 1, go = W.t * v * 1.7 * e.k, a = side ? e.s : wrap(e.s + go / L), b = side ? wrap(e.u + go / (2 * w0)) : e.u, s = s0 + a * L, q = p.P(s, (b * 2 - 1) * w0), t = side ? b : a, k = clamp(Math.min(t, 1 - t) * 7, 0, 1);
      P.set(q.x, p.floor(s) + e.h + Math.sin(W.t * .9 + i) * .2, q.z); Q.setFromEuler(E.set(0, side ? Math.atan2(Math.cos(q.a), Math.sin(q.a)) : Math.atan2(Math.sin(q.a), -Math.cos(q.a)), 0)); im.setMatrixAt(i, M.compose(P, Q, S.set(.028 * k, .028 * k, (.1 + Math.abs(v) * .11) * e.z * k)));
    }); im.instanceMatrix.needsUpdate = true;
  });
}

let bell; const BELL = () => {
  const L = [paint(new THREE.LatheGeometry([[0, 0], [.35, 0], [.66, -.02], [.86, -.08], [.98, -.2], [1.03, -.36], [.97, -.46], [.8, -.38], [.4, -.3], [0, -.28]].map(q => new THREE.Vector2(...q)), 40), (x, y, z) => new THREE.Color(0xfff6d8).lerp(new THREE.Color(0xffa04a), smooth(.25, 1, Math.hypot(x, z)) * (.6 + .4 * Math.abs(Math.sin(Math.atan2(z, x) * 8)))))];
  for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, q = i % 2 ? .88 : .3, l = i % 2 ? 1.5 : 1.1; L.push(paint(tube([V(Math.cos(a) * q, -.35, Math.sin(a) * q), V(Math.cos(a + .2) * q * .9, -.35 - l * .5, Math.sin(a + .2) * q * .9), V(Math.cos(a) * q * .75, -.35 - l, Math.sin(a) * q * .75)], i % 2 ? .025 : .1, .012, 7, 5), i % 2 ? 0xffd9a0 : 0xffb070)); } return merge(L);
};
/** Swims up `h` metres when you land on it, holds there until it tires, then sinks again whether you are on it or not. */
export function lift(W, x, y, z, R, h) {
  const m = aqua(new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, opacity: .9, side: 2, roughness: .25, emissive: 0xff9a3a, emissiveIntensity: .3 }), { sway: 'jelly', rim: .8 }), me = W.mesh(bell ||= BELL(), m, x, y, z, 0, R), c = { x, z, r: R, y0: y - .6, y1: y, px: x, py: y, pz: z }; W.solid.push(c);
  let k = 0, st = 'rest', t = 0, v = 0, beat = 0;
  W.movers.push({ c, step(_, dt) {
    const on = c.rider; c.rider = false; t += dt; let to = 0;
    if (st === 'rest') { if (!on) t = 0; else if (t > .3) { st = 'up'; t = 0; } } else if (st === 'up') { to = on ? 2.3 + Math.sin(beat * 7) * 1.1 : 0; if (k >= h) { st = 'hold'; t = 0; } else if (!on && t > 1.2) st = 'down'; if (on) t = 0; } else if (st === 'hold') { if (t > (on ? 2.6 : 1)) st = 'down'; } else { to = -1.7; if (k <= 0) { st = 'rest'; t = -.4; } }
    beat += dt; v = damp(v, to, 6, dt); k = clamp(k + v * dt, 0, h); if ((k === 0 && v < 0) || (k === h && v > 0)) v = 0;
    c.y1 = y + k + Math.sin(W.t * 1.2 + x) * .05; c.y0 = c.y1 - .6; const tired = st === 'hold' && t > 1.5 || st === 'down', q = st === 'up' ? Math.sin(beat * 7) * .07 : 0; me.position.y = c.y1; me.scale.set(R * (1 - q), R * (1 + q * 2), R * (1 - q)); m.emissiveIntensity = damp(m.emissiveIntensity, tired ? .05 : st === 'up' ? .8 : .3, 5, dt);
  } });
}

export const TALL = 2.3; // how far a razor clam stands out of the sand
export const RAZOR = () => {
  const L = []; for (const q of [-1, 1]) { const g = new THREE.CylinderGeometry(1, 1, TALL + .5, 18, 22, false); warp(g, v => { const t = v.y / (TALL + .5) + .5; v.x = v.x * .44 + Math.sin(t * 3) * .07; v.z = Math.max(0, v.z * q) * q * .22 + q * .015; v.y += (TALL - .5) / 2; v.x *= .93 + .07 * Math.sin(t * Math.PI); }); L.push(paint(g, (x, y) => new THREE.Color(0xe8d8a8).lerp(new THREE.Color(0x6a4a24), clamp(.45 + Math.sin(y * 13 + Math.abs(x) * 5) * .3 + noise3(x * 4, y * 2, q) * .4, 0, 1)))); }
  const foot = new THREE.SphereGeometry(.2, 12, 8); foot.scale(1.5, .5, .8); foot.translate(.07, TALL + .02, 0); L.push(paint(foot, 0xffc8a8)); return merge(L);
};
/** All you see of one that is waiting: two holes and a little heap. */
export const HOLES = () => { const L = []; for (const q of [-1, 1]) { const t = new THREE.TorusGeometry(.17, .075, 8, 18).rotateX(-Math.PI / 2); t.translate(q * .24, .04, 0); L.push(paint(t, 0xf0dcb0)); const d = new THREE.CircleGeometry(.15, 16).rotateX(-Math.PI / 2); d.translate(q * .24, .05, 0); L.push(paint(d, 0x120c0a)); } return merge(L); };
let holes; export const holesMesh = W => new THREE.Mesh(holes ||= HOLES(), std(0xffffff, { vertexColors: true, roughness: .9 }));
