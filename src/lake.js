// The lake: limestone cut to blades, clear water, and the line where fresh water lies on top of salt.
import * as THREE from 'three';
import { std, U, WATER } from './gfx.js';
import { rng, noise3, clamp, smooth } from './path.js';
import { make, merge, paint, warp } from './flora.js';

const vc = (o = {}, a = {}) => std(0xffffff, { vertexColors: true, ...o }, a), C = c => new THREE.Color(c);
Object.assign(make, {
  /** Limestone pinnacles, fluted by rain from before the sea came in. About 9 tall. */
  karst(seed = 1) {
    const r = rng(seed * 53), L = []; for (let i = 0; i < 6; i++) { const H = i ? 3 + r() * 5 : 9, R = i ? .6 + r() * .6 : 1.35, a = r() * 6.28, q = i ? 1 + r() * 1.3 : 0, sd = r() * 60, g = new THREE.CylinderGeometry(.02, 1, H, 22, 12, true); g.translate(0, H / 2, 0);
      warp(g, v => { const t = v.y / H, b = Math.atan2(v.z, v.x), fl = Math.pow(Math.abs(Math.sin(b * 4 + sd + v.y * .12)), .6), k = R * (Math.pow(Math.max(0, 1 - t), .75) + .04) * (.62 + fl * .42 + noise3(Math.cos(b) * 1.5 + sd, v.y * .5, Math.sin(b) * 1.5) * .3); v.x = Math.cos(b) * k + Math.sin(t * 2.4 + sd) * .3 * t; v.z = Math.sin(b) * k * .8; });
      paint(g, (x, y, z) => C(0x4e5a58).lerp(C(0xd8d4c0), clamp(y / H * .75 + noise3(x * 1.6 + sd, y * .8, z * 1.6) * .5 + .15, 0, 1)).lerp(C(0x7a9a5a), smooth(.1, .5, noise3(x * .9, y * .6 + sd, z * .9)) * .5)); g.translate(Math.cos(a) * q, 0, Math.sin(a) * q); L.push(g); } return merge(L);
  },
});

export function lake(W, geo) {
  const st = vc({ roughness: .9 }, { bump: 1.1, rim: .12, clear: 1 }), low = vc({ side: 2 }, { sway: 'soft', leaf: .8 });
  for (const k of [1, 2, 3]) { W.scatter(geo('karst', k), st, 60, { u: [1.4, 15], size: [.5, 1.9], steep: .05, y: -.5, bias: 1.3 }); W.scatter(geo('karst', k), st, 14, { in: true, min: 6.6, size: [.16, .34], steep: .6, calm: true }); }
  const moss = geo('grass', 0x2f6a3a, 0xa8e070, .8); W.scatter(moss, low, 420, { in: true, min: 3, size: [.3, .7], shadow: false }); W.scatter(moss, low, 520, { u: [-.8, 6], size: [.5, 1.2], steep: .25, shadow: false });
  W.scatter(geo('sponge', 1), vc({}, { rim: .2 }), 55, { u: [-1.2, 5], size: [.4, .9], cols: [0xf0d060, 0xe88a5a, 0xd8e0c0], steep: .35 }); W.scatter(geo('mussels', 1), vc({ roughness: .3 }, { rim: .2 }), 70, { u: [-1.4, 5], size: [.7, 1.4], steep: .2, tilt: .8 });
}

/** The line itself. From above it looks like the surface of another lake; from below, like a mirror. */
export function halocline(W) {
  const y = W.def.salt; if (y === undefined) return;
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: 2, uniforms: U, vertexShader: 'varying vec3 w; void main(){ w = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }', fragmentShader: WATER + `varying vec3 w; void main(){
      vec3 v = w - cameraPosition; float d = length(v); vec3 dir = v / d; vec2 a = texture2D(uNoise, w.xz * .03 + uTime * vec2(.006, .004)).rb - .5, b = texture2D(uNoise, w.xz * .11 - uTime * vec2(.011, .007)).rb - .5; vec3 n = normalize(vec3((a.x + b.x * .7) * .55, 1., (a.y + b.y * .7) * .55));
      float g = 1. - abs(dot(dir, n)), up = step(cameraPosition.y, w.y); vec3 r = reflect(dir, n); vec3 c = mix(waterCol(vec3(r.x, abs(r.y), r.z)) * 1.12, waterCol(vec3(r.x, -abs(r.y) * .4, r.z)) * 1.25 + uGlow * .12, up);
      float band = smoothstep(.49, .53, texture2D(uNoise, w.xz * .05 + a * .3 + uTime * .004).r) * .16; c += uGlow * band; float k = (.1 + pow(g, 2.6) * .72 + band * .6) * smoothstep(.4, 3., d) * smoothstep(60., 30., d); gl_FragColor = vec4(inWater(c, w, cameraPosition), clamp(k, 0., .86)); }` });
  const me = new THREE.Mesh(new THREE.PlaneGeometry(130, 130).rotateX(-Math.PI / 2), m); me.frustumCulled = false; me.renderOrder = 3; W.g.add(me); W.anim.push(() => me.position.set(U.uHero.value.x, y, U.uHero.value.z));
}
/** Crossing the line stirs it up. */
export function crossed(g, p) { const y = g.world.def.salt, up = p.pos.y + .7 > y; if (up !== p.fresh && p.fresh !== undefined) { const at = p.pos.clone().setY(y); g.gfx.rings.spawn(at, .4, 3.4, .9, 0xe8fff4, { y: 0 }); g.gfx.parts.burst(at, 10, { speed: 2.4, size: .9, color: 0xc8f0e4, life: .9, kind: 2, grow: 1.5 }); } p.fresh = up; }
