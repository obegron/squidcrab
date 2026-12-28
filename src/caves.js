// Rock overhead: cave roofs with daylight between them, stalactites that let go, and the dressing for the Mekong.
import * as THREE from 'three';
import { std, U } from './gfx.js';
import { rng, noise3, lerp, clamp, smooth, roofY } from './path.js';
import { make, merge, paint, tube, warp, V } from './flora.js';
import { iceM } from './arctic.js';

const vc = (o = {}, a = {}) => std(0xffffff, { vertexColors: true, ...o }, a), C = c => new THREE.Color(c), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = V(), S = V(), T = V();
/** Dripstone: a tapering, ribbed cone. Points up from 0; hang it by turning it over. */
function drip(L, r0, seed, n = 14) {
  const g = new THREE.CylinderGeometry(.05, 1, L, n, 12, true); g.translate(0, L / 2, 0); warp(g, v => { const t = v.y / L, a = Math.atan2(v.z, v.x), k = r0 * (Math.pow(Math.max(0, 1 - t), 1.5) * .85 + .1 * (1 - t) + .035) * (1 + Math.sin(v.y * 5 + seed) * .07 + noise3(Math.cos(a) * 2 + seed, v.y * .7, Math.sin(a) * 2) * .35); v.x = Math.cos(a) * k + Math.sin(t * 2 + seed) * .08 * t; v.z = Math.sin(a) * k; });
  return paint(g, (x, y, z) => C(0x8a7458).lerp(C(0xf0dcb0), clamp(.3 + y / L * .5 + Math.sin(y * 7 + seed) * .14 + noise3(x * 3, y, z * 3) * .3, 0, 1)));
}
Object.assign(make, {
  lantern() { const r = rng(4), L = []; for (let i = 0; i < 7; i++) { const a = i * 2.4, q = i ? .16 + r() * .16 : 0, g = new THREE.SphereGeometry(.13 + r() * .09, 14, 10); g.scale(1, 1.3, 1); g.translate(Math.cos(a) * q, -i * .07 + r() * .2, Math.sin(a) * q); L.push(paint(g, 0xff9a30, 0xffe0a0)); } return merge(L); },
  dripstone(seed = 1) { const r = rng(seed * 31), L = [drip(3.4, .62, seed)]; for (let i = 0; i < 5; i++) { const a = r() * 6.28, q = .5 + r() * .7, d = drip(.8 + r() * 1.7, .2 + r() * .2, seed + i, 9); d.translate(Math.cos(a) * q, 0, Math.sin(a) * q); L.push(d); } return merge(L); },
  /** The Mekong's own giant: a catfish as long as a boat. */
  catfish() {
    const b = new THREE.SphereGeometry(1, 34, 22); warp(b, v => { const t = Math.max(0, -v.z), f = Math.max(0, v.z); v.x *= .5 * (1 - t * .82) * (1 + f * .1); v.y *= .46 * (1 - t * .72) * (1 - f * .22); v.z *= 1.5; });
    const c = (x, y) => C(0xe4ded0).lerp(C(0x55666c), smooth(-.2, .12, y)), L = [paint(b, c)], fin = pts => { const s = new THREE.Shape(pts.map(p => new THREE.Vector2(...p))), g = new THREE.ShapeGeometry(s, 6); return paint(g, 0x4a585e, 0x77868a); };
    const tl = fin([[-1.3, 0], [-1.95, .62], [-1.78, 0], [-1.95, -.6]]); tl.rotateY(-Math.PI / 2); L.push(tl); const d = fin([[.45, .36], [.1, .9], [-.1, .4]]); d.rotateY(-Math.PI / 2); L.push(d);
    for (const s of [-1, 1]) { const p = fin([[0, 0], [.75, -.12], [.5, -.42], [0, -.2]]); p.rotateX(-1.3); if (s < 0) p.scale(-1, 1, 1); p.translate(s * .42, -.15, .7); L.push(p); const e = new THREE.SphereGeometry(.045, 10, 8); e.translate(s * .44, -.08, 1.05); L.push(paint(e, 0x101418)); L.push(paint(tube([V(s * .3, -.12, 1.35), V(s * .62, -.2, 1.5), V(s * .8, -.42, 1.2)], .02, .006, 8, 4), 0x55666c)); } return merge(L);
  },
});

const BEAM = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: 2, blending: THREE.AdditiveBlending, uniforms: { uTime: U.uTime, uNoise: U.uNoise, tint: { value: new THREE.Color(0xfff0b8) } }, vertexShader: 'varying vec3 n, v; varying vec2 q; void main(){ vec4 p = modelViewMatrix * vec4(position, 1.); n = normalMatrix * normal; v = -p.xyz; q = uv; gl_Position = projectionMatrix * p; }',
  fragmentShader: 'uniform sampler2D uNoise; uniform float uTime; uniform vec3 tint; varying vec3 n, v; varying vec2 q; void main(){ float l = max(length(n) * length(v), 1e-5), e = clamp(abs(dot(n, v)) / l, 0., 1.); float a = pow(e, 2.2) * smoothstep(0., .3, q.y) * smoothstep(1.5, 9., length(v)) * (.45 + texture2D(uNoise, vec2(q.x * 1.5 + uTime * .012, .3)).r) * .22; gl_FragColor = vec4(tint * a, 1.); }' });

export function caves(W, geo) {
  const p = W.path, D = W.def, cold = D.id === 'arctic', list = D.items.filter(i => i[0] === 'cave'); if (!list.length || W.ship) return; W.lamps ||= []; const r = rng(D.seed + 41);
  const mat = cold ? std(0x8fcbe8, { roughness: .2, side: 2, emissive: 0x2a86c0, emissiveIntensity: .3 }, { bump: 1.1, rim: .4, clear: 1 }) : std(0xffffff, { roughness: .95, side: 2 }, { ground: { uSandA: D.pal.rock, uSandB: D.pal.rock, uRock: D.pal.rock, uMoss: D.pal.moss } }), stone = cold ? iceM() : vc({ roughness: .55 }, { bump: 1.1, rim: .15, clear: 1 }), low = W.scatter.bind(W);
  for (const [, s0, s1] of list) {
    const nu = 34, a = s0 - 2.2, L = s1 - s0 + 4.4, ns = Math.ceil(L / 1.1); // in pieces, so the ones behind you aren't drawn
    for (let b = 0; b < ns; b += 36) { const m = Math.min(36, ns - b), pos = [], ix = []; for (let i = 0; i <= m; i++) { const s = a + (b + i) / ns * L, w = p.width(s) + 17; for (let j = 0; j <= nu; j++) { const u = lerp(-w, w, j / nu), q = p.P(s, u); pos.push(q.x, roofY(p, q.x, q.z, { s, u }), q.z); if (i < m && j < nu) { const o = i * (nu + 1) + j, k = o + nu + 1; ix.push(o, o + 1, k, k, o + 1, k + 1); } } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); W.mesh(g, mat, 0, 0, 0); }
    if (D.id === 'geode') continue; // Only the rock vault, no dripstone or lanterns.
    for (let s = s0 + 1; s < s1; s += 40) { // dripstone overhead and along the walls, 40 m at a time
      const e = Math.min(s + 40, s1 - 1), up = [], dn = []; for (let i = 0; i < (e - s) * 2.6; i++) { const t = lerp(s, e, r()), u = (r() * 2 - 1) * (p.width(t) + 5), q = p.P(t, u), y = roofY(p, q.x, q.z, { s: t, u }), gy = W.ground(q.x, q.z), k = .35 + r() * r() * 1.15; if (y - gy < 4) continue; dn.push([q.x, y + .35, q.z, Math.min(k, (y - gy) * (Math.abs(u) < p.width(t) ? .09 : .16))]); if (Math.abs(u) > p.width(t) - .3 && r() < .75) up.push([q.x, gy - .15, q.z, .4 + r() * .9]); }
      for (const [L2, flip] of [[dn, Math.PI], [up, 0]]) for (const v of [0, 1]) { const A = L2.filter((_, i) => i % 2 === v); if (!A.length) continue; const im = new THREE.InstancedMesh(geo(cold ? 'icicle' : 'dripstone', v + 1), stone, A.length); A.forEach(([x, y, z, k], i) => im.setMatrixAt(i, M.compose(P.set(x, y, z), Q.setFromEuler(E.set(flip + (r() - .5) * .1, r() * 6.28, 0)), S.set(k, k * (.8 + r() * .7), k)))); im.castShadow = im.receiveShadow = true; im.computeBoundingSphere(); W.chunks.push(im); W.g.add(im); }
    }
    if (!cold) for (const [k, c] of [[1, 0xffb040], [3, 0x5affc8]]) { low(geo('glow', k), vc({ emissive: c, emissiveIntensity: 1 }, { sway: 'soft', glowN: 1 }), 75 * L / p.len, { s: [s0 + 4, s1 - 4], u: [-2, 5], size: [.5, 1.5], steep: .2, shadow: false }); low(geo('glow', k), vc({ emissive: c, emissiveIntensity: .9 }, { sway: 'soft', glowN: 1 }), 32 * L / p.len, { s: [s0 + 4, s1 - 4], in: true, min: 3.6, size: [.3, .6], shadow: false }); }
    for (let s = s0 + 9; s < s1 - 6; s += 15) { const q = p.P(s, (p.width(s) - .5) * (Math.round(s) % 2 ? 1 : -1)), y = p.floor(s); W.lamps.push(V(q.x, y + 3.2, q.z)); }
  }
  if (D.id !== 'geode') lanterns(W, geo, cold);
  // Daylight falling in between one cave and the next, and at each mouth.
  const beam = BEAM(), at = []; list.sort((a, b) => a[1] - b[1]); for (let i = 1; i < list.length; i++) at.push([(list[i - 1][2] + list[i][1]) / 2, list[i][1] - list[i - 1][2]]);
  W.lightwells = at.map(q => q[0]); const sun = V(...D.pal.sunDir).normalize(), up = V(0, 1, 0); for (const [s, w] of at) for (let i = 0; i < 6; i++) { const q = p.P(s + (r() - .5) * w * .7, (r() - .5) * 11), h = 34, R = .7 + r() * 1.7, me = W.mesh(new THREE.CylinderGeometry(R, R * 1.5, h, 22, 1, true), beam, q.x, p.floor(s) + h / 2 - 3, q.z); me.quaternion.setFromUnitVectors(up, T.copy(sun).lerp(up, .45).normalize()); me.castShadow = me.receiveShadow = false; me.renderOrder = 5; }
}

/** Something to see where the lamplight comes from: glowing fruit on a root that has come through the roof, with a soft halo. */
function lanterns(W, geo, cold) {
  const L = W.lamps, up = V(0, 1, 0), fruit = new THREE.InstancedMesh(geo(cold ? 'crystal' : 'lantern'), vc({ emissive: cold ? 0x3ab0ff : 0xffa030, emissiveIntensity: cold ? .9 : 1.5, roughness: .4 }, { glowN: .25 }), L.length), root = new THREE.InstancedMesh(new THREE.CylinderGeometry(.035, .06, 1, 6).translate(0, .5, 0), std(cold ? 0xc8ecfc : 0x4a3420, { roughness: cold ? .2 : .9 }), L.length), at = [];
  L.forEach((l, i) => { const n = W.path.nearest(l.x, l.z), top = roofY(W.path, l.x, l.z, n); fruit.setMatrixAt(i, M.compose(l, Q.setFromAxisAngle(up, i * 2.4), S.setScalar(1))); root.setMatrixAt(i, M.compose(P.copy(l).setY(l.y + .25), Q.identity(), S.set(1, Math.max(.5, top - l.y + .6), 1))); at.push(l.x, l.y - .1, l.z); });
  for (const m of [fruit, root]) { m.frustumCulled = false; W.g.add(m); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)); const halo = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: U, vertexShader: 'uniform float uTime, uFogD; varying float a; void main(){ vec4 p = viewMatrix * vec4(position, 1.); float d = length(p.xyz); a = exp(-pow(d * uFogD, 1.35)) * (.9 + sin(uTime * 1.7 + position.x) * .1); p.xyz *= 1. - .8 / d; gl_Position = projectionMatrix * p; gl_PointSize = min(2400. / d, 500.); }', fragmentShader: 'varying float a; void main(){ float r = max(1. - length(gl_PointCoord - .5) * 2., 0.); gl_FragColor = vec4(' + (cold ? 'vec3(.2, .62, 1.)' : 'vec3(1., .55, .16)') + ' * (r * r * .16 + pow(r, 7.) * .3) * a, 1.); }' }));
  halo.frustumCulled = false; halo.renderOrder = 5; W.g.add(halo);
}

/** A stalactite over the path that has been waiting for somebody to walk under it. */
export function spike(W, geo, s, u) {
  const cold = W.def.id === 'arctic', q = W.path.P(s, u), gy = W.ground(q.x, q.z), top = roofY(W.path, q.x, q.z, { s, u }), y = Math.min(top, gy + 11), me = W.mesh(geo(cold ? 'icicle' : 'dripstone', 3), vc({ roughness: .5, emissive: 0xff5a20, emissiveIntensity: .16 }, { bump: 1.1, rim: .4 }), q.x, y + .3, q.z, 0, 1.05); me.rotation.x = Math.PI; W.spikes.push({ x: q.x, z: q.z, y: y + .3, gy, me, st: 'hang', t: 0, v: 0, py: y + .3 });
}
export function spikes(W, dt, lead, g) {
  for (const k of W.spikes) {
    const p = g.near(k);
    const d = Math.hypot(k.x - p.pos.x, k.z - p.pos.z); if (d > 60) continue; k.t -= dt; const m = k.me, e = m.material;
    if (k.st === 'hang') { if (d < 2.9 && g.state === 'play' && p.pos.y < k.y - 4) { k.st = 'shake'; k.t = .75; g.sound.play('warn', 1, k); } }
    else if (k.st === 'shake') { m.position.x = k.x + (Math.random() - .5) * .14; e.emissiveIntensity = .9; if (Math.random() < dt * 40) { const a = Math.random() * 6.28; g.gfx.parts.emit(k.x + Math.cos(a) * 1.3, k.gy + .15, k.z + Math.sin(a) * 1.3, 0, .6, 0, .3, 0xff8a40, .4); g.gfx.parts.emit(k.x, k.y - 1, k.z, (Math.random() - .5) * 2, -2, (Math.random() - .5) * 2, .5, W.def.pal.sandA, .8, 2, { grow: 1, g: -5 }); } if (k.t <= 0) { k.st = 'fall'; k.v = 3; k.py = k.y; } }
    else if (k.st === 'fall') { k.v = Math.min(26, k.v + 46 * dt); k.py -= k.v * dt; const tip = k.py - 3.6; if (d < 1.35 && tip < p.pos.y + 1.2 && k.py > p.pos.y) p.hurt(1, T.set(k.x, p.pos.y, k.z).clone()); if (tip <= k.gy) { k.st = 'gone'; k.t = 6; g.sound.play('heavy', 1, k); if (d < 14) g.gfx.shake = Math.max(g.gfx.shake, .3); T.set(k.x, k.gy + .6, k.z); g.gfx.parts.burst(T, 22, { speed: 7, size: .7, color: 0xe8d4a8, life: .8, kind: 2, up: 3, grow: 1 }); } }
    else if (k.t <= 0) { k.st = 'grow'; k.t = 1.5; } if (k.st === 'grow' && k.t <= 0) k.st = 'hang';
    if (k.st !== 'shake') { m.position.x = k.x; e.emissiveIntensity = .16; } m.visible = k.st !== 'gone'; m.position.y = k.st === 'fall' ? k.py : k.y; m.scale.setScalar(1.05 * (k.st === 'grow' ? clamp(1 - k.t / 1.5, .02, 1) : 1));
  }
}

/** A stretch of cave that comes down behind whoever swims into it. It keeps pace: stand still and it catches you, keep moving and it doesn't. */
const HEAP = 70;
export function cavein(W, geo, s0, s1) {
  const g = new THREE.IcosahedronGeometry(1, 2); warp(g, v => v.multiplyScalar(.75 + Math.abs(noise3(v.x * 1.3 + 4, v.y * 1.3, v.z * 1.3)) * .7)); g.computeVertexNormals(); paint(g, 0x5c4a38, 0xa89070);
  const me = new THREE.InstancedMesh(g, vc({ roughness: .9 }, { bump: 1.2, rim: .15 }), HEAP); me.castShadow = me.receiveShadow = true; me.frustumCulled = false; me.visible = false; W.g.add(me); W.falls.push({ s0, s1, me, st: 'wait', at: s0, t: 0, n: 0, due: 0, rocks: [] });
}
export function resetFalls(W) { for (const c of W.falls) { c.st = 'wait'; c.rocks.length = 0; c.me.visible = false; } }
export function caveins(W, dt, p, g) {
  const parts = g.gfx.parts, pw = W.path; for (const c of W.falls) {
    if (c.st === 'wait') { if (p.s > c.s0 && p.s < c.s1 - 10 && g.state === 'play') { c.st = 'run'; c.at = c.s0 - 9; c.t = 1; c.due = c.n = 0; g.sound.play('roar', 1, pw.P(c.at)); g.gfx.shake = .6; g.ui.toast('The roof is coming down. Swim'); g.input.rumble(.8, .6, 500); } else continue; }
    if (c.st === 'run') {
      c.t -= dt; if (c.t <= 0) { c.at += dt * (p.s - c.at > 12 ? 10 : 6.6); c.due += dt * 26; } else c.due += dt * 9;
      if (g.state === 'play') { for (const q of g.up) if (c.at > q.s - .4) { const hit = q.hurt(1, pw.P(c.at - 2, q.u || 0)); if (q !== p) { g.scoop(q); continue; } if (hit) c.at -= 5; c.at = Math.min(c.at, p.s - .4); } g.gfx.shake = Math.max(g.gfx.shake, .1 + .16 * clamp(1 - (p.s - c.at) / 12, 0, 1)); }
      if (c.at >= c.s1 || p.s > c.s1 + 3) { c.st = 'done'; g.sound.play('heavy', 1, pw.P(c.at)); g.ui.toast('That way is shut'); }
      for (; c.due > 1; c.due--) { const s = Math.min(c.at - Math.random() * 3.5, c.s1 - 1), w = pw.width(s), u = (Math.random() * 2 - 1) * (w + 1), q = pw.P(s, u), gy = W.ground(q.x, q.z), k = .5 + Math.random() * .95; c.rocks[c.n++ % HEAP] = { x: q.x, z: q.z, y: Math.min(roofY(pw, q.x, q.z, { s, u }), gy + 14), gy: gy + k * .3, k, v: 2, a: Math.random() * 6, w: (Math.random() - .5) * 8 }; if (c.n % 6 === 0) g.sound.play('heavy', .4, q); parts.emit(q.x, gy + 1 + Math.random() * 3, q.z, 0, .6, 0, .9 + Math.random() * .7, 0x4a3a26, 1.3, 2, { grow: 1.2 }); }
    }
    c.me.visible = c.rocks.length > 0; c.me.count = c.rocks.length; if (c.st === 'done' && !c.rocks.some(r => r.y > r.gy)) continue;
    c.rocks.forEach((r, i) => { if (r.y > r.gy) { r.v += 30 * dt; r.y -= r.v * dt; r.a += r.w * dt; if (r.y <= r.gy) { r.y = r.gy; for (let n = 0; n < 3; n++) parts.emit(r.x, r.gy, r.z, (Math.random() - .5) * 5, 1.5, (Math.random() - .5) * 5, .6, 0x6a5438, .7, 2, { grow: 1 }); } } c.me.setMatrixAt(i, M.compose(P.set(r.x, r.y, r.z), Q.setFromEuler(E.set(r.a, r.a * .7, 0)), S.setScalar(r.k))); }); c.me.instanceMatrix.needsUpdate = true;
  }
}

/** River weed and trees out in the light; the caves get dripstone instead. */
export function mekong(W, geo) {
  const lit = [], cv = W.def.items.filter(i => i[0] === 'cave').sort((a, b) => a[1] - b[1]); let s = 0; for (const [, a, b] of cv) { if (a - s > 6) lit.push([s, a - 4]); s = b + 4; } lit.push([s, W.path.len]);
  const wood = vc({ roughness: .85, side: 2 }, { bump: 1.6, rim: .08, clear: 1 }), low = vc({ side: 2 }, { sway: 'soft', leaf: 1 }), near = vc({ side: 2, roughness: .5 }, { sway: 'kelp', leaf: .9, clear: 1 }), meadow = geo('grass', 0x2c5a18, 0xc4c85a, 1);
  for (const q of lit) { const f = (q[1] - q[0]) / W.path.len, add = (g, m, n, o) => W.scatter(g, m, n * f, { ...o, s: q }); add(meadow, low, 1100, { in: true, min: 1.8, size: [.45, 1], shadow: false }); add(meadow, low, 900, { u: [-.6, 9], size: [.8, 1.7], steep: .3, shadow: false }); for (const k of [1, 2]) { add(geo('sword', k), low, 150, { in: true, min: 3, size: [.6, 1.2] }); add(geo('sword', k), low, 190, { u: [-.8, 7], size: [.9, 2], steep: .25 }); add(geo('sapling', k), near, 60, { u: [-.6, 9], size: [.6, 1.4], steep: .15, lean: .3 }); add(geo('buttress', k), wood, 15, { u: [5.4, 13], fit: 21, fitWide: [.8, 1.2], steep: .03, lean: .05 }); } add(geo('lily'), vc({ side: 2, roughness: .45 }, { leaf: .8 }), 260, { u: [-9, 20], size: [1.1, 3.2], steep: 0, hang: true, lean: .02 }); }
  for (const k of [1, 2]) W.scatter(geo('karst', k), vc({ roughness: .9 }, { bump: 1, clear: 1 }), 26, { u: [2.5, 13], size: [.5, 1.3], steep: .1, y: -.6 });
}
