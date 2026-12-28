// The map: a small sea bed with a miniature of every dive on it, and you walk from one to the next.
import * as THREE from 'three';
import { cluster } from './geode.js';
import './atlantis.js';
import './koi.js';
import './street.js';
import { World } from './world.js';
import { std, U } from './gfx.js';
import { make, merge, paint, tube, rock, V } from './flora.js';
import { rng, lerp, damp, smooth, noise3, wrapAngle } from './path.js';
import { SPOTS, TREASURES, SHELF, LAIR, REACH, Field, bed, from, upNext } from './spots.js';
import { LEVELS, isOpen } from './levels.js';
import { HEROES } from './data.js';
import { FRIENDS } from './story.js';
import { body, LIFT } from './friends.js';
import { tower } from './ruins.js';
import { iceM } from './arctic.js';
import './delta.js';
import './crew.js';
import { ball } from './heroes.js';

const C = c => new THREE.Color(c), T = V(), D = V(), PAY = 40, SURFACE = 27;
const PAL = { ink: .2, deep: 0x04303f, mid: 0x1c8f9c, glow: 0xc4f6e4, sun: 0xfff0d0, sunI: 3.1, amb: 1.05, fog: .0088, sandA: 0xcdbb92, sandB: 0x8f7d5a, rock: 0x7d8580, moss: 0x7a9a5a, sunDir: [.45, 1, .35], sunSeen: [.4, .4, 1], rays: .8, caustic: 1, web: [1, .6] };
const DEF = { id: 'chart', name: 'The map', pal: PAL, surface: SURFACE, pitch: .44, seed: 77, arena: 1, path: [], floor: [[0, 0]], width: [[0, REACH]], gaps: [], downs: [], climbs: [], items: [] };
const vc = (o = {}, a = {}) => std(0xffffff, { vertexColors: true, roughness: .8, side: 2, ...o }, { rim: .15, clear: 1, ...a });
const at = (g, x, y, z) => g.translate(x, y, z), cyl = (r0, r1, h, n = 18) => new THREE.CylinderGeometry(r0, r1, h, n);
/** Any model, made `h` tall and set down on the ground. */
const fit = (g, h, sink = 0) => { g = g.clone(); g.computeBoundingBox(); const b = g.boundingBox, k = h / (b.max.y - Math.max(b.min.y, 0)); return g.scale(k, k, k).translate(0, -Math.max(b.min.y, 0) * k - sink, 0); };

/** The landmarks. Each gets `put(geometry, material, x, z, turn, size, y)`, with z pointing away from the road, and `solid(x, z, r, h)`. */
const MARK = {
  city(put, solid) { // what falls off a quay: a street lamp, a parasol, a traffic cone and a bicycle
    const m = vc({ metalness: .3, roughness: .6 }, { bump: .3 }), k = .34; put(make.lamppost(), m, -5, 8, 0, k); put(make.lampglass(), std(0xffc070, { emissive: 0xffa040, emissiveIntensity: 1.6 }), -5, 8, 0, k); solid(-5, 8, .6, 9); put(make.lamppost(), m, 5.4, 9, .4, k); put(make.lampglass(), std(0xffc070, { emissive: 0xffa040, emissiveIntensity: 1.6 }), 5.4, 9, .4, k); solid(5.4, 9, .6, 9);
    put(make.parasol(), vc(), 0, 9.4, .3, .62); solid(0, 9.4, .6, 8); put(make.bistro(), m, -2.6, 8.6, 0, .42); solid(-2.6, 8.6, 1, 2); put(make.cafechair(), vc(), -1.4, 6.6, 2.4, .42); put(make.bicycle(0xb83a34), m, 4.2, 5.4, .5, .5); solid(4.2, 5.4, 1.4, 2.6); put(make.cone(), vc(), -6.2, 4.4, 1, .55); solid(-6.2, 4.4, .6, 2); put(make.hydrant(), m, 7.4, 6, 0, .5); solid(7.4, 6, .6, 2.6);
  },
  ghost(put, solid) { // her bow, coming up out of the sand
    const m = vc({ roughness: .9 }, { bump: 1.4 }), L = [], r = i => Math.abs(Math.sin(i * 12.9898) * 43758.5) % 1; for (const q of [-1, 1]) for (let j = 0; j < 11; j++) { const y = j * .72, P = []; for (let i = 0; i <= 8; i++) { const t = i / 8; P.push(V(q * (3.4 + j * .1) * (1 - t ** 2.2), y + t * t * 1.4, 13 - t * 9.5)); } const s = new THREE.CatmullRomCurve3(P); for (let i = 0; i < 9; i++) { if (r(i + j * 9 + q) < .13) continue; const a = s.getPoint(i / 9), b = s.getPoint((i + 1) / 9), l = a.distanceTo(b); L.push(paint(new THREE.BoxGeometry(.16, .66, l + .05).rotateX(-Math.atan2(b.y - a.y, Math.hypot(b.x - a.x, b.z - a.z))).rotateY(Math.atan2(b.x - a.x, b.z - a.z)).translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2), C(0x5a4634).multiplyScalar(.7 + r(i * 3 + j) * .6))); } }
    L.push(paint(at(cyl(.3, .45, 10), 0, 9, 10), 0x4a3828, 0x7a5c40), paint(tube([V(0, 7, 5), V(0, 9.4, 1.6), V(0, 10.6, -1.4)], .28, .12, 10, 8), 0x5a4230)); put(merge(L), m, 0, 0); solid(0, 9, 3.4, 8); solid(0, 5.4, 1.6, 8); put(make.kedge(), vc({ metalness: .3 }), -5.6, 6, .5, .8); solid(-5.6, 6, .8, 3);
    for (const x of [-1.6, 1.6]) put(ball(.3, 14, 10), std(0xffc070, { emissive: 0xff9a3a, emissiveIntensity: 2 }), x, 5.4, 0, 1, 8.8);
  },
  koi(put, solid) {
    const m = vc({ roughness: .85 }, { bump: .5 }); put(make.torii(8, 7), m, 0, 8, 0); for (const q of [-1, 1]) solid(q * 4, 8, .6, 7); put(make.toro(), m, -5.6, 5.6, 0, 1.3); put(make.toro(), m, 5.6, 5.6, 0, 1.3); solid(-5.6, 5.6, .8, 3); solid(5.6, 5.6, .8, 3);
    put(make.bonsai(3, true), m, -7, 9.6, .4, 2); put(make.bonsai(4, false), m, 7.2, 9.8, 2, 1.8); solid(-7, 9.6, 1.6, 4); solid(7.2, 9.8, 1.5, 4); put(make.lotuses(2, 4), vc({ side: 2 }, { leaf: .8, clear: 1 }), 3.4, 11, 1);
  },
  atlantis(put, solid) {
    const m = vc({ roughness: .62 }, { bump: .5 }); put(make.temple(1), m, 0, 11, 0, .62); solid(0, 11, 5.4, 6);
    for (const [x, z, h, left] of [[-6, 4, 7, 1], [6, 4, 7, 1], [-8, 8, 7, .4], [8.4, 8.6, 7, .65]]) { put(make.column(h, .6, left, x), m, x, z, x); solid(x, z, .8, h * left); }
    put(make.amphora(1), m, -3.6, 4.6, 1, .8); put(make.amphora(2), m, 3.9, 5, 2, .65);
  },
  geode(put, solid) {
    const g = cluster();
    for (const [x, z, k, c] of [[-4, 8, 1.1, 0xff66bc], [0, 11, 1.8, 0x8e51ff], [4, 7, .9, 0x43ffff]]) {
      put(g, vc({ flatShading: true, emissive: c, emissiveIntensity: .48 }), x, z, x, k);
      solid(x, z, k, 4 * k);
    }
  },
  kelp(put, solid) { const m = vc({ roughness: .5 }, { sway: 'kelp', leaf: 1, clear: 1 }); [[-5, 5, 1], [-2, 8, 2], [2.4, 6, 3], [5.6, 8.6, 1], [-7, 10, 3], [1, 11.5, 2]].forEach(([x, z, k], i) => put(fit(make.giant(k), 25 - i * 1.4), m, x, z, i)); put(rock(1.6, 5, .35, .7), vc({}, { bump: 1 }), -6.4, 2.4, 0, 1, 0, 0x7d8580); },
  shore(put, solid) { // a bucket, a parasol and somebody's sandcastle
    const L = [], sand = 0xf0cf8c, dark = 0xb08a4c; L.push(paint(at(new THREE.BoxGeometry(6, 2.2, 6, 1, 1, 1), 0, .9, 0), dark, sand)); for (const [x, z, h] of [[-3, -3, 3.6], [3, -3, 3.6], [-3, 3, 4.2], [3, 3, 4.2], [0, .6, 5.6]]) { L.push(paint(at(cyl(1, 1.15, h), x, h / 2, z), dark, sand), paint(at(cyl(1.25, 1.1, .5), x, h + .2, z), sand)); for (let i = 0; i < 6; i++) { const a = i * 1.047; L.push(paint(at(new THREE.BoxGeometry(.42, .5, .42), x + Math.cos(a) * 1.02, h + .65, z + Math.sin(a) * 1.02), sand)); } }
    L.push(paint(at(new THREE.CylinderGeometry(.03, .03, 1.8, 5), 0, 7, .6), 0x8a5a2a), paint(new THREE.PlaneGeometry(1.1, .6).translate(.56, 7.5, .6), 0xe8433a), paint(at(new THREE.CircleGeometry(.9, 20).scale(1, 1.5, 1), 0, .7, -3.06), 0x5a3f1e)); put(merge(L), vc({ roughness: 1 }, { bump: 1.6 }), 0, 9); solid(0, 9, 4.3, 6);
    const P = [paint(at(cyl(.14, .14, 9, 10), 0, 4.5, 0), 0xf4f0e4)]; for (let i = 0; i < 8; i++) P.push(paint(new THREE.ConeGeometry(4, 1.7, 5, 1, true, i * .7854, .7854).translate(0, 8.4, 0), i % 2 ? 0xe8433a : 0xfff6e4)); put(merge(P).rotateZ(.2), vc(), 7, 6); solid(7, 6, .5, 8);
    put(merge([paint(at(new THREE.CylinderGeometry(1.5, 1.1, 2.4, 26, 1, true), 0, 1.2, 0), 0x2a7ad0), paint(at(cyl(1.1, 1.1, .1), 0, .1, 0), 0x2a7ad0), paint(tube([V(-1.5, 2.3, 0), V(-1.2, 3.4, .2), V(0, 4, .3), V(1.2, 3.4, .2), V(1.5, 2.3, 0)], .07, .07, 16, 6), 0xf4f0e4)]), vc({ roughness: .4 }), -6.6, 5); solid(-6.6, 5, 1.5, 2.4); put(make.star(), vc(), -4, 1.6, 1, 1, .2, 0xff7a3c); },
  mangrove(put, solid) { const m = vc({}, { bump: 1.4, clear: 1 }); [[0, 9, 14, 1], [-7, 7, 10, 2], [7, 8, 11, 3]].forEach(([x, z, h, k]) => { put(fit(make.mangrove(k), h), m, x, z, k); solid(x, z, 1.1, 9); }); },
  river(put, solid) { const m = vc({}, { bump: 1.2, clear: 1 }); [[0, 9, 24, 1], [-7.5, 8, 19, 2], [7, 10, 21, 3]].forEach(([x, z, h, k]) => { put(fit(make.buttress(k), h), m, x, z, k * 2); solid(x, z, 1.5, 20); }); for (const x of [-4, 3, 6]) put(make.sword(1 + Math.abs(x) % 2), vc({}, { sway: 'soft', leaf: .8 }), x, 4, x, 1.8); },
  reef(put, solid) { const m = vc({ roughness: .7 }, { bump: 1.6, rim: .22 }), R = [0xff6f61, 0xffd35c, 0xf25fa2, 0x9b6bff, 0x43d6c5, 0xff9a3c]; [[0, 9, 3.4], [-5, 7, 2.6], [5.4, 7.6, 2.8], [-2, 12, 2.2]].forEach(([x, z, k], i) => { put(rock(k, i + 3, .3, .8), vc({}, { bump: 1 }), x, z, i, 1, 0, 0x8a7a80); solid(x, z, k * .8, k * .7); put(make.table(1), m, x, z, i, k * .9, k * .75 + 1, R[i]); }); for (let i = 0; i < 16; i++) { const a = i * 2.4, q = 2.5 + (i % 5) * 1.3; put(i % 3 ? make.staghorn(1 + i % 3) : make.brain(), m, Math.cos(a) * q * 1.25, 8.6 + Math.sin(a) * q * .75, a, .8 + (i % 4) * .4, 0, R[i % 6]); } for (const x of [-7.6, 7.8]) put(make.fan(1), vc({}, { sway: 'soft', rim: .3 }), x, 5.4, 0, 2, 0, 0xc03a8a); },
  hole(put, solid) { const m = vc({ roughness: .9 }, { bump: 1.2, clear: 1 }), L = []; for (let i = 0; i < 26; i++) { const a = i * .2417; L.push(at(rock(1.05 + (i % 3) * .3, i, .3, .7, 3), Math.cos(a) * 5.4, .35, Math.sin(a) * 5.4)); } put(paint(merge(L), 0xb8a888, 0xe8dcc0), m, 0, 9.5); put(new THREE.CircleGeometry(5.2, 48).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ vertexShader: 'varying vec2 v; void main(){ v = uv - .5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 v; void main(){ float d = length(v) * 2.; gl_FragColor = vec4(mix(vec3(.004, .012, .06), vec3(.03, .3, .62), smoothstep(.55, 1., d)), 1.); }' }), 0, 9.5, 0, 1, .32); for (let i = 0; i < 10; i++) { const a = i * .628; put(i % 2 ? make.staghorn(1 + i % 3) : make.fan(1 + i % 2), vc({}, { sway: i % 2 ? undefined : 'soft', rim: .3 }), Math.cos(a) * 6.8, 9.5 + Math.sin(a) * 6.8, a, 1.3, 0, [0xff7f6a, 0xffb04a, 0xc03a8a][i % 3]); } put(cyl(.05, .05, 20, 5).translate(0, 10, 0), std(0xf4f0e0), 0, 9.5); solid(0, 9.5, 6, 1.1); },
  lake(put, solid) { const m = vc({ roughness: .95 }, { bump: 1.2 }); [[-6.5, 8, 17, 1], [6.5, 8.5, 19, 2], [0, 13, 22, 3]].forEach(([x, z, h, k]) => { put(fit(make.karst(k), h, .6), m, x, z, k); solid(x, z, 3, h); }); put(new THREE.TorusGeometry(2.6, .34, 10, 40).rotateX(Math.PI / 2), std(0x9af0ff, { emissive: 0x4ad0f0, emissiveIntensity: .7, transparent: true, opacity: .7 }, { rim: 1 }), 0, 6.6, 0, 1, 1); },
  fjord(put, solid, W) { const m = vc({ roughness: 1, side: 0 }, { bump: .6 }); [[-5.4, 8.6, 11, 1], [5.4, 9, 13, 2], [0, 13, 17, 3]].forEach(([x, z, h, k]) => { put(make.fjell(k).clone().scale(.42, 1, .42), m, x, z, k, h, -.8); solid(x, z, h * .3, h * .6); }); for (const [x, z, h] of [[-4, 3.6, 5], [4.4, 3.4, 6], [-8.4, 4.4, 4.4], [8.6, 4.6, 5]]) put(fit(make.spruce(1 + Math.round(h) % 3), h), vc({ roughness: .9 }), x, z, x); W.fall = { x: 0, z: 6.4 };
    put(new THREE.PlaneGeometry(2.2, 12, 1, 12).translate(0, 6, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: 2, uniforms: { uTime: U.uTime, uNoise: U.uNoise }, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform float uTime; uniform sampler2D uNoise; varying vec2 v; void main(){ float n = texture2D(uNoise, vec2(v.x * .7, v.y * .8 + uTime * .5)).r, e = smoothstep(0., .25, v.x) * smoothstep(1., .75, v.x); gl_FragColor = vec4(vec3(.85, .96, 1.), e * clamp(.25 + n * .9, 0., 1.) * smoothstep(1., .9, v.y)); }' }), 0, 6.8, 0, .8); },
  mekong(put, solid) { const m = vc({ roughness: .95 }, { bump: 1.2 }), s = vc({ roughness: .92 }, { bump: 1.3 }); [[-8, 9, 15, 2], [8, 9, 17, 3]].forEach(([x, z, h, k]) => { put(fit(make.karst(k), h, .6), m, x, z, k, 1, 0, 0xd8b890); solid(x, z, 3, h); }); put(tower(1, 1), s, 0, 9, 0, .95); solid(0, 9, 2.8, 12); for (const x of [-4.2, 4.2]) { put(tower(2, .62), s, x, 12, 1, .6); solid(x, 12, 1.8, 5); } },
  trawler(put, solid, W) { // she lies up at the surface, and her net comes all the way down
    const g = new THREE.SphereGeometry(1, 40, 20, 0, 6.2832, Math.PI / 2, Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); p.setXYZ(i, x * 3.4 * (1 - Math.max(0, z) ** 3 * .5), y * 4.6 * (1 - Math.abs(z) * .25), z * 11); } g.computeVertexNormals();
    const L = [paint(g, (x, y) => C(y > -.9 ? 0x1f4a6a : 0x9a3024)), paint(at(new THREE.BoxGeometry(.3, 2, 8), 0, -4.6, -1), 0x7a2a20), paint(at(new THREE.SphereGeometry(.45, 12, 10), 0, -3.4, -9.6), 0xd8a83c)]; for (let i = 0; i < 4; i++) { const b = new THREE.BoxGeometry(.5, 1.5, .16); b.translate(0, .9, 0); b.rotateZ(i * 1.571); L.push(paint(at(b, 0, -3.4, -10), 0xd8a83c)); } put(merge(L), vc({ roughness: .5 }), 0, 8, Math.PI / 2 - .5, 1, SURFACE + .2 );
    const N = [], q = (a, k) => { const r = lerp(.5, 3.6, k ** 1.4); return V(Math.cos(a) * r, lerp(17, 1.2, k), Math.sin(a) * r + (1 - k) * 2); }; for (let i = 0; i < 16; i++) N.push(paint(tube(Array.from({ length: 9 }, (_, j) => q(i * .3927 + j * .1, j / 8)), .035, .035, 16, 4), 0xd8c89a)); for (let j = 1; j < 9; j++) { N.push(paint(tube(Array.from({ length: 25 }, (_, i) => q(i * .2618, j / 8)), .035, .035, 30, 4), 0xd8c89a)); } for (let i = 0; i < 10; i++) { const a = i * .6283, f = q(a, 1); N.push(paint(at(new THREE.SphereGeometry(.34, 12, 9), f.x, f.y, f.z), 0xff9a2a)); } put(merge(N), vc(), 0, 8); put(make.crate(0), vc({ roughness: .5 }), 5.4, 5, .5, 1, .95); put(make.crate(1), vc({ roughness: .5 }), -5.6, 6, -.3, 1, .95); solid(5.4, 5, .9, .95); solid(-5.6, 6, .9, .95); },
  tarn(put, solid) { const pad = vc({ roughness: .45 }, { leaf: .9, clear: 1, sway: 'soft' }); [[-4, 6, 1, 7], [3.4, 7.4, 2, 9.5], [7, 5, 3, 6], [-7.4, 9, 4, 11]].forEach(([x, z, k, h]) => put(make.nackros(k, h), pad, x, z, k, 1.1)); for (const [x, z] of [[-1, 12], [3, 13], [-5, 13], [7, 12]]) put(make.reeds(1 + Math.abs(x) % 2), vc({}, { clear: 1 }), x, z, x, .75); put(make.eka(), vc({}, { bump: 1.2 }), .4, 8, .9, 1.7, .5); solid(.4, 8, 1.7, 1.2); },
  delta(put, solid) { const m = vc({ roughness: .9 }, { bump: 1.6 }); for (const [x, z, h, k] of [[-6, 9, 20, 1], [6.4, 10, 22, 2]]) { put(fit(make.acacia(k), h), m, x, z, k); solid(x, z, 1, 12); } for (const [x, z, s, k] of [[0, 9, 1.6, 1], [-3, 12, 1.1, 2], [3.6, 6.6, .8, 3]]) { put(make.termite(k), m, x, z, k, s); solid(x, z, s * 1.3, s * 4); } for (let i = 0; i < 9; i++) put(make.bloom(1 + i % 3), vc({}, { sway: 'soft' }), Math.sin(i * 2.4) * 6.4, 5 + (i % 4) * 1.4, i, 1.3); put(make.lilies(5, 5), vc({ roughness: .45 }, { leaf: .9, clear: 1 }), -4.4, 5.4, 0, 1.2); put(make.cocoon(), m, 4.2, 4, 0, .8); },
  arctic(put, solid, W) { const m = iceM(); [[0, 11, 3.4, 1], [-7, 8, 2.4, 2], [7, 8.6, 2.8, 3]].forEach(([x, z, k, n]) => { put(make.hummock(n), m, x, z, n, k); solid(x, z, k * 1.15, k * 3); }); for (const [x, z, k] of [[-3, 8, 5], [5, 13, 6.4], [-9, 14, 5.6]]) put(make.floe(1 + Math.abs(x) % 3), m, x, z, x, k, SURFACE - .4); W.birds = true; },
  rig(put, solid) { put(make.jacket(1), vc({ metalness: .3, roughness: .55 }, { bump: 1.1 }), 0, 11, .4, 1.08); for (const [x, z] of [[4.9, 13], [-4.9, 9], [2, 6.4], [-2, 15.6]]) solid(x, z, .9, 26); put(merge([paint(at(cyl(1.3, 1.3, 3.6), 0, 1.8, 0), 0xd05a1c, 0xf09a4a), paint(at(cyl(1.36, 1.36, .2), 0, 1.2, 0), 0x7a3414), paint(at(cyl(1.36, 1.36, .2), 0, 2.4, 0), 0x7a3414)]), vc({ roughness: .5 }, { bump: 1 }), -7, 5, 0, .8); solid(-7, 5, 1.1, 2.9); },
  trench(put, solid, W) { const m = vc({ roughness: .95 }, { bump: 1.5 }); W.smoke = []; [[-5.6, 7, 1, 1.25], [4.8, 8, 2, 1.5], [0, 12.5, 1, 1.9]].forEach(([x, z, k, s]) => { put(make.chimney(k), m, x, z, k, s, 0, 0x6a6a80); solid(x, z, 1.4 * s, 6 * s); const q = W.spot.to(x, z); W.smoke.push([q.x, q.y + 6.7 * s, q.z]); }); for (let i = 0; i < 7; i++) put(make.basalt(1 + i % 3), m, Math.cos(i * .75 - .7) * 10.5, 7 + Math.sin(i * .75 - .7) * 8, i, 1.1, -.4, 0x8a8aa8); for (const [x, z, k, c] of [[-2.6, 6, 1, 0x2fe0ff], [2.4, 5.4, 2, 0x8a6bff], [7.4, 5, 3, 0x3dffb0], [-8, 4, 2, 0x2fe0ff]]) put(make.glow(k), vc({ emissive: c, emissiveIntensity: 1.2 }, { sway: 'soft', glowN: 1 }), x, z, k, 2.2); },
};
/** Seen from below: rising light, thorns when it is shut. */
const veil = c => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: 2, blending: THREE.AdditiveBlending, uniforms: { uTime: U.uTime, uNoise: U.uNoise, a: { value: 1 }, c: { value: c } }, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform float uTime, a; uniform vec3 c; uniform sampler2D uNoise; varying vec2 v; void main(){ float y = clamp(v.y, 0., 1.), n = texture2D(uNoise, vec2(v.x * 2. + y * .6, y * .5 - uTime * .16)).r, k = smoothstep(.4, .75, n + (1. - y) * .2) * (1. - y) * smoothstep(0., .04, y); gl_FragColor = vec4(mix(c, vec3(1., .97, .85), k * .6) * (k * .5 + (1. - y) * (1. - y) * .12) * a, 1.); }' });

export class Chart extends World {
  constructor(gfx, save) { super(DEF, gfx); this.path = new Field(DEF); this.chart = true; this.save = save; this.brisk = 1.3; this.bossGate = { open: true, s: 0, set() { } }; this.bubbles = []; }
  async build(progress) {
    progress(.05); await this.terrain(p => progress(.05 + p * .4)); this.tint(); this.places(); progress(.6); await new Promise(r => setTimeout(r)); this.roads(); this.hoards(); this.meadow(); this.pearly(); this.index(); progress(.85); await new Promise(r => setTimeout(r)); this.schools = []; this.shoal(); this.gfx.palette(PAL, SURFACE); this.gfx.scene.add(this.g); this.gfx.thin(); progress(1);
  }
  /** The sand takes the colour of the water it lies under. */
  tint() {
    const L = Object.values(SPOTS).map(p => ({ ...p, c: C(p.tint).multiplyScalar(1.25) })), base = C(0xffffff), c = C(0); let mat;
    for (const { me } of this.land) { const p = me.geometry.attributes.position, a = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); c.copy(base); for (const q of L) { const k = smooth(19, 8, Math.hypot(x - q.x, z - q.z) + noise3(x * .2, 3, z * .2) * 5); if (k > 0) c.lerp(q.c, k * .85); } c.toArray(a, i * 3); } me.geometry.setAttribute('color', new THREE.BufferAttribute(a, 3)); mat = me.material; } mat.vertexColors = true; mat.needsUpdate = true;
  }
  /** Shared by everything that stands still: one mesh per model and material. */
  set(g, m, x, y, z, ry, k, c) { if (c !== undefined) { g = g.clone(); const n = g.attributes.position.count, a = new Float32Array(n * 3), q = C(c), old = g.attributes.color; for (let i = 0; i < n; i++) { a[i * 3] = q.r * (old ? old.getX(i) : 1); a[i * 3 + 1] = q.g * (old ? old.getY(i) : 1); a[i * 3 + 2] = q.b * (old ? old.getZ(i) : 1); } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); } return this.mesh(g, m, x, y, z, ry, k); }
  places() {
    const S = this.save.s, next = upNext(LEVELS, S, isOpen); this.dives = LEVELS.map((def, i) => {
      const p = SPOTS[def.id], q = from(def.id, LEVELS) || { x: 0, z: 90 }, a = Math.atan2(p.x - q.x, p.z - q.z), y = bed(p.x, p.z), sn = Math.sin(a), cs = Math.cos(a), to = (x, z) => { const X = p.x + cs * x + sn * z, Z = p.z - sn * x + cs * z; return V(X, bed(X, Z), Z); };
      const o = this.spot = { def, i, at: V(p.x, y, p.z), a, to, open: isOpen(def, S), won: S.cleared.includes(def.id), next: def.id === next }; MARK[def.id]((g, m, x, z, ry = 0, k = 1, h = 0, c) => { const w = to(x, z); return this.set(g, m, w.x, (h > 9 ? 0 : w.y) + h, w.z, a + ry, k, c); }, (x, z, r, h) => { const w = to(x, z); this.solid.push({ x: w.x, z: w.z, r, y0: w.y - 2, y1: w.y + h, block: r > 2.5 }); }, this);
      if (this.fall && !this.fall.at) this.fall.at = to(this.fall.x, this.fall.z); if (this.birds === true) { const c = to(0, 7); this.birds = Array.from({ length: 9 }, (_, i) => ({ me: this.mesh(make.penguin(), vc({ roughness: .5 }), 0, 0, 0, 0, 1.1), c, i })); }
      // The way in: a ring of stones, and light if you may, thorns if you may not.
      const ring = [], r = rng(i + 5); for (let k = 0; k < 14; k++) { const b = k * .4488, g = rock(.34 + r() * .16, k + i, .3, .8, 2); ring.push(paint(g.translate(Math.cos(b) * 2.3, .1, Math.sin(b) * 2.3), o.won ? 0xe8c878 : 0xb8c0bc)); } this.mesh(merge(ring), vc({ roughness: .9 }, { bump: 1 }), p.x, y, p.z);
      if (o.open) { o.m = veil(o.won ? C(0xffb040) : new THREE.Color(.2, .75, 1)); for (const R of [1.5, 2.1]) { const h = o.next ? 24 : 7, me = this.mesh(new THREE.CylinderGeometry(R * (o.next ? 1 : 1.2), R, h, 36, 1, true).translate(0, h / 2, 0), o.m, p.x, y, p.z); me.castShadow = false; me.renderOrder = 5; } }
      else { const L = []; for (let k = 0; k < 17; k++) { const b = k * .3696 + r() * .2, h = 1.8 + r() * 1.5, R = 1.9; L.push(paint(tube([V(Math.cos(b) * R, -.4, Math.sin(b) * R), V(Math.cos(b + .2) * R * 1.05, h * .5, Math.sin(b + .2) * R * 1.05), V(Math.cos(b + .5) * R * .35, h, Math.sin(b + .5) * R * .35)], .17, .03, 8, 6), 0x200c1e, 0xff4a5a)); } this.mesh(merge(L), std(0xffffff, { vertexColors: true, emissive: 0xff2a48, emissiveIntensity: .2, roughness: .5 }, { rim: .5, glowN: .5 }), p.x, y, p.z); this.solid.push({ x: p.x, z: p.z, r: 2, y0: y - 1, y1: y + 2.6 }); }
      // Whoever you have helped there has moved in next door.
      if (S.quests[def.id]?.done) { const F = FRIENDS[def.id], w = to(-5, -1.2), g = body(F.id); g.position.copy(w); this.g.add(g); o.pal = { F, g, at: w, lift: LIFT[F.id] || 0, yaw: a + Math.PI }; }
      return o; });
  }
  /** Stepping stones from each dive to the ones it opens. They shine once the way is open. */
  roads() {
    const dim = [], lit = [], r = rng(4); for (const o of this.dives) { const q = from(o.def.id, LEVELS); if (!q) continue; const A = V(q.x, 0, q.z), B = o.at, L = Math.hypot(B.x - A.x, B.z - A.z), nx = (B.z - A.z) / L, nz = -(B.x - A.x) / L, bow = (r() - .5) * 9; for (let d = 4.2; d < L - 3.4; d += 1.5) { const t = d / L, k = Math.sin(t * Math.PI) * bow + (r() - .5) * .5; (o.open ? lit : dim).push([lerp(A.x, B.x, t) + nx * k, lerp(A.z, B.z, t) + nz * k, r()]); } }
    const g = rock(.5, 3, .25, .4, 2), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = V(); for (const [L, m] of [[lit, std(0xffefc8, { emissive: 0xffc860, emissiveIntensity: .5, roughness: .4 }, { rim: .5 })], [dim, std(0x74807c, { roughness: .9 }, { bump: 1 })]]) { if (!L.length) continue; const im = new THREE.InstancedMesh(g, m, L.length); L.forEach(([x, z, k], i) => im.setMatrixAt(i, M.compose(T.set(x, bed(x, z) + .04, z), Q.setFromAxisAngle(D.set(0, 1, 0), k * 6), S.setScalar(.6 + k * .5)))); im.receiveShadow = true; this.g.add(im); }
  }
  hoards() {
    this.hoard = TREASURES.map(({ hero, x, z }, i) => { const o = new Hoard(this, hero, V(x, bed(x, z), z), i); if (this.save.s.chart.includes(hero)) o.open(true); return o; });
  }
  meadow() {
    const r = this.r, taken = [...Object.values(SPOTS).map(p => [p.x, p.z, 17]), ...TREASURES.map(t => [t.x, t.z, 6])], free = (x, z, k = 1) => Math.hypot(x, z) < REACH + 6 && !taken.some(([a, b, q]) => Math.hypot(x - a, z - b) < q * k), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = V();
    const sow = (g, m, n, lo, hi, k, cols, solid) => { const L = []; for (let t = 0; t < n * 6 && L.length < n; t++) { const a = r() * 6.283, d = Math.sqrt(r()) * (REACH + 5), x = Math.cos(a) * d, z = Math.sin(a) * d; if (free(x, z, k)) L.push([x, z, lerp(lo, hi, r() ** 1.6)]); } const im = new THREE.InstancedMesh(g, m, L.length); L.forEach(([x, z, s], i) => { im.setMatrixAt(i, M.compose(T.set(x, bed(x, z) - .1 * s, z), Q.setFromEuler(E.set(0, r() * 6.28, 0)), S.setScalar(s))); if (cols) im.setColorAt(i, C(cols[Math.floor(r() * cols.length)])); if (solid && s > .9) this.solid.push({ x, z, r: s * .85, y0: bed(x, z) - 1, y1: bed(x, z) + s * .62 }); }); im.castShadow = n < 400; im.receiveShadow = true; im.userData.full = L.length; this.g.add(im); };
    sow(make.grass(), vc({}, { sway: 'soft', leaf: .8 }), 2600, .4, 1.1, .5); sow(rock(1, 3, .38, .78, 3), std(0x7d8580, { roughness: .95 }, { bump: .8 }), 90, .4, 2.6, 1, null, true); for (const k of [1, 2]) sow(make.fan(k), vc({}, { sway: 'soft', rim: .3 }), 40, .5, 1.3, .8, [0xc9663a, 0x9a3f6a, 0xffc03a]); sow(make.sponge(1), vc({}, { rim: .2 }), 40, .5, 1.1, .8, [0xe8803a, 0xd8a83c, 0xb85a7a]); sow(make.star(), std(0xffffff, { roughness: .8 }, { bump: 5, rim: .2 }), 50, .2, .45, .4, [0xff7a3c, 0xe0445a, 0xf2c14e, 0x8a5cff]);
  }
  shoal() {
    const r = this.r; [[0xf07a28, 0xffd9a0, 14, 40], [0xffc21a, 0x1a3aa8, -6, 20], [0xd8e4ea, 0x3a5a6a, 24, -24], [0x20d0ff, 0xff2a3a, 50, 4], [0x7d7698, 0xded6ea, -30, -28], [0xd8e4ea, 0x4a7a98, -30, 40]].forEach(([a, b, x, z]) => { const N = 20, im = new THREE.InstancedMesh(make.fish(a, b), std(0xffffff, { vertexColors: true, roughness: .35, side: 2 }, { sway: 'fish', rim: .3 }), N); im.frustumCulled = false; im.castShadow = true; this.g.add(im); this.schools.push({ im, c: V(x, bed(x, z) + 6 + r() * 4, z), R: 7 + r() * 5, sp: .22 * (r() < .5 ? -1 : 1), ph: r() * 6, f: Array.from({ length: N }, () => ({ o: V((r() - .5) * 3.4, (r() - .5) * 2, (r() - .5) * 3.4), k: .4 + r() * .3, j: r() * 6, push: V() })) }); });
  }
  update(dt, hero, magnet, up) {
    super.update(dt, hero, magnet, up); const t = this.t, P = this.gfx.parts, F = this.fall; if (F && Math.hypot(F.at.x - hero.x, F.at.z - hero.z) < 60) for (let i = 0; i < 2; i++) if (Math.random() < dt * 40) P.emit(F.at.x + (Math.random() - .5) * 2.4, F.at.y + .3, F.at.z + (Math.random() - .5), (Math.random() - .5) * 2, 1 + Math.random() * 2, (Math.random() - .5) * 2, .5, 0xe8f8ff, 1.2, 1);
    for (const { me, c, i } of this.birds || []) { const a = t * .5 + i * .32, R = 8 + (i % 3) * 1.2; me.position.set(c.x + Math.cos(a) * R, c.y + 9 + Math.sin(a * 2 + i) * 3, c.z + Math.sin(a) * R); me.rotation.set(-Math.cos(a * 2 + i) * .5, Math.atan2(-Math.sin(a), Math.cos(a)), .35, 'YXZ'); }
  }
}

/** Something shut away that takes one particular hero to get at: a slam, a full punch, a float, or not being seen. */
class Hoard {
  constructor(W, hero, p, i) {
    this.W = W; this.hero = hero; this.i = i; this.at = p; this.got = false; this.cd = 0; this.jolt = 0; this.pos = p.clone(); this.g = new THREE.Group(); this.g.position.copy(p); W.g.add(this.g); this.c = C(HEROES[hero].color).getHex(); const stone = vc({ roughness: .9 }, { bump: 1.2 }), add = (g, m) => { const me = new THREE.Mesh(g, m); me.castShadow = me.receiveShadow = true; this.g.add(me); return me; };
    this.pearl = new THREE.Mesh(new THREE.SphereGeometry(.55, 26, 18), std(0xffffff, { roughness: .12, emissive: 0xffd8a0, emissiveIntensity: .9 }, { rim: .8 })); this.g.add(this.pearl); this.pearl.position.y = .9; this.target = { pos: V(p.x, p.y + 1, p.z), r: 1.9, owner: { get alive() { return !o.got && (hero === 'crab' || hero === 'mantis'); }, hit: (d, f, k) => o.hit(k) } }; const o = this;
    if (hero === 'crab') { const L = [paint(cyl(2.2, 2.3, .55, 9).translate(0, .3, 0), 0x6c7470, 0xaab0a8)]; for (let k = 0; k < 5; k++) { const a = k * 1.2566 + .3; L.push(paint(tube([V(0, .59, 0), V(Math.cos(a) * .8, .59, Math.sin(a + .3) * .8), V(Math.cos(a) * 1.9, .59, Math.sin(a) * 1.9)], .05, .03, 6, 4), 0x1c2426)); } this.lid = add(merge(L), stone); this.pearl.visible = false; this.col = { x: p.x, z: p.z, r: 2.15, y0: p.y - 1, y1: p.y + .58, still: true }; W.solid.push(this.col); }
    if (hero === 'mantis') { this.lid = add(paint(rock(1.9, 11, .16, 1.05, 5).translate(0, 1.4, 0), (x, y) => C(0x7a3f34).lerp(C(0xd88a68), Math.min(1, Math.max(0, y / 2.6)))), stone); this.pearl.visible = false; this.col = { x: p.x, z: p.z, r: 1.9, y0: p.y - 1, y1: p.y + 3.2 }; W.solid.push(this.col); }
    if (hero === 'puffer') { const g = cyl(2.5, 3.1, SHELF + 2, 24); g.translate(0, SHELF / 2 - 1, 0); add(paint(g, (x, y, z) => C(0x6c7470).lerp(C(0xc8c0a0), smooth(0, SHELF, y) * .7 + noise3(x, y, z) * .3)), stone); W.solid.push({ x: p.x, z: p.z, r: 2.55, y0: p.y - 2, y1: p.y + SHELF, still: true }); this.pearl.position.y = SHELF + .9; this.pos.y += SHELF; }
    if (hero === 'cuttle') { const L = []; for (let k = 0; k < 9; k++) { const a = 1.2 + k * .5; L.push(paint(rock(1.1, k + 2, .3, .9, 3).translate(Math.cos(a) * 2.6, .5 + (k > 2 && k < 7 ? .7 : 0), Math.sin(a) * 2.6), 0x565e60, 0x9aa49c)); } add(merge(L), stone); this.eye = add(new THREE.SphereGeometry(.5, 24, 16), new THREE.MeshBasicMaterial({ color: C(0xffd23a).multiplyScalar(1.4) })); this.eye.position.set(0, 2.5, 0); this.pupil = new THREE.Mesh(new THREE.SphereGeometry(.24, 16, 12), new THREE.MeshBasicMaterial({ color: 0x100818 })); this.pupil.scale.set(.5, 1.4, .5); this.pupil.position.z = .38; this.eye.add(this.pupil); const s = add(paint(tube([V(0, 0, -2), V(0, 1.8, -2.1), V(0, 2.6, -1.2), V(0, 2.5, -.2)], .42, .5, 14, 12), 0x3a4a2a, 0x7a8a4a), vc({ roughness: .5 }, { bump: 1 })); this.eye.name = 'eye'; this.neck = s; }
  }
  say(g) { if (!(this.told > g.levelT)) { this.told = g.levelT + 3; const H = HEROES[this.hero], on = g.save.s.heroes.includes(this.hero), what = { crab: 'This slab is too heavy to shift. It has to be hit hard, from above', mantis: 'Solid. Only one very hard punch would break it', puffer: 'There is something up there, too high to jump to', cuttle: 'It sees you, and it won’t let you past' }[this.hero]; g.ui.toast(`${what}. ${on ? { crab: `${H.name} could slam it`, mantis: `${H.name} could, with a full charge`, puffer: `${H.name} could puff up and float`, cuttle: `${H.name} could hide in her ink` }[this.hero] : 'Somebody you haven’t met yet could help'}`); } }
  hit(k = {}) { if (this.got || k.quiet) return false; const g = this.game, p = g.player; this.jolt = 1; if (!k.smash || p.id !== this.hero) { this.say(g); return 'clink'; } this.take(g); return 'hit'; }
  open(quiet) { this.got = true; this.pearl.visible = false; if (this.col) this.col.off = true; if (this.lid) this.lid.visible = false; if (this.eye) this.eye.visible = this.neck.visible = false; }
  take(g) {
    this.open(); T.copy(this.pos).y += 1; g.gain(PAY); g.bank(s => { if (!s.chart.includes(this.hero)) s.chart.push(this.hero); }); g.sound.play('moon'); if (this.lid) { g.sound.play('heavy'); g.gfx.shake = .5; g.gfx.parts.burst(T, 40, { speed: 9, size: .8, color: 0x8a9088, life: .9, kind: 2, up: 3, grow: 1 }); } g.gfx.parts.burst(T, 50, { speed: 7, size: .4, color: 0xffe0a0, life: 1.1 }); g.gfx.rings.spawn(T, .4, 5, .6, 0xffe0a0); const n = g.save.s.chart.length; g.ui.toast(`Treasure ${n} of ${TREASURES.length}. ${PAY} pearls`);
  }
  step(g, dt) {
    this.game = g; if (this.got) return; const t = this.W.t, q = g.near(this.at).pos, d0 = Math.hypot(q.x - this.at.x, q.z - this.at.z); if (d0 > 60) return; this.jolt = Math.max(0, this.jolt - dt * 4); this.cd -= dt; if (this.lid) this.lid.rotation.z = Math.sin(this.jolt * 30) * this.jolt * .02; this.pearl.position.y += Math.sin(t * 2) * .0016;
    if (Math.random() < dt * 12) { const a = Math.random() * 6.28; g.gfx.parts.emit(this.at.x + Math.cos(a) * 3, this.at.y + .2, this.at.z + Math.sin(a) * 3, 0, 2.6 + Math.random(), 0, .26, this.c, 1.7, 1); }
    if (this.hero === 'puffer' && d0 < 5.5 && q.y < this.pos.y - 3) this.say(g);
    for (const p of g.up) { const x = p.pos.x - this.at.x, z = p.pos.z - this.at.z, d = Math.hypot(x, z) || .1; if (!this.lid && d < 2 && Math.abs(p.pos.y - this.pos.y) < 1.8) return this.take(g); if (this.hero !== 'cuttle' || p.cloak > 0 || d > LAIR + 6) continue; this.eye.rotation.y += wrapAngle(Math.atan2(x, z) - this.eye.rotation.y) * Math.min(1, dt * 8); if (d < LAIR && !p.ride) { p.dash = p.punch = p.slam = 0; p.vel.x = x / d * 17; p.vel.z = z / d * 17; if (this.cd > 0) continue; this.cd = .5; p.vel.y = 5; p.grounded = false; p.on = null; g.sound.play('moray', 1, this.at); g.gfx.shake = .25; g.gfx.rings.spawn(T.copy(p.pos).setY(p.pos.y + .8), .3, 2.4, .3, 0xffe08a); this.eye.scale.setScalar(1.5); g.as(p, () => this.say(g)); } }
    if (this.eye) this.eye.scale.setScalar(damp(this.eye.scale.x, 1, 6, dt));
  }
}

/** Takes the seat the friends have in a dive: who you can talk to, and where you can go in. */
export class Guide {
  constructor(game) { this.game = game; this.W = game.world; this.wants = []; this.pos = V(); this.met = true; this.targets = this.W.hoard.map(h => h.target); this.here = null; for (const h of this.W.hoard) h.game = game; }
  near(p, r = 3) { return this.W.dives.find(o => Math.hypot(o.at.x - p.pos.x, o.at.z - p.pos.z) < r && Math.abs(o.at.y - p.pos.y) < 3); }
  offer() {
    const g = this.game, p = g.player; if (g.state !== 'play' || !p.grounded) return null; const o = this.near(p); if (o?.open) return { text: 'to dive to ' + o.def.name, go: () => g.ui.dive(o.i, g.clam(o.i)) };
    const f = this.W.dives.find(o => o.pal && Math.hypot(o.pal.at.x - p.pos.x, o.pal.at.z - p.pos.z) < 3.4); return f ? { text: 'to talk to ' + f.pal.F.name, go: () => this.talk(f.pal) } : null;
  }
  /** A real conversation, with the same camera and words as down in the dives. */
  talk({ F, g, at, lift }) {
    const ui = this.game.ui; this.def = F; this.pos.copy(at); this.lift = lift; if (!ui.faces[F.id]) { const p = g.position.clone(), y = g.rotation.y; ui.friend({ def: F, g }); g.position.copy(p); g.rotation.y = y; } ui.faces.friend = ui.faces[F.id];
    this.game.scene.play([['friend', F.after]]);
  }
  update(dt) {
    const g = this.game, t = this.W.t; for (const o of this.W.dives) if (o.pal) { const f = o.pal, p = g.near(f.at), x = p.pos.x - f.at.x, z = p.pos.z - f.at.z, d = Math.hypot(x, z); f.g.visible = d < 90; f.g.rotation.y += wrapAngle((d < 13 ? Math.atan2(x, z) : f.yaw) - f.g.rotation.y) * Math.min(1, dt * 3); f.g.position.y = f.at.y + f.lift + Math.sin(t * 1.7 + o.i) * (f.lift ? .16 : 0); f.g.scale.y = 1 + Math.sin(t * 2.1 + o.i) * .018; }
    if (g.state !== 'play') return; const p = g.lead; let o = null, best = 13; for (const q of this.W.dives) { const d = Math.hypot(q.at.x - p.pos.x, q.at.z - p.pos.z); if (d < best) { best = d; o = q; } } if (o !== this.here) { this.here = o; g.ui.place(o); }
  }
}
