// The sea as seen from a beach: a moving surface that knows how deep it is, and the big sets that sweep the sand.
import * as THREE from 'three';
import { U, WATER } from './gfx.js';
import { clamp, smooth } from './path.js';

const WAVE = /* glsl */`
uniform sampler2D tGround; uniform vec4 uBox;
/* r: ground height, g: churning channel, b: ground height smoothed out, so that crests run in clean lines */
vec3 bed(vec2 p){ vec2 q = (p - uBox.xy) * uBox.zw; vec2 e = min(q, 1. - q); float k = smoothstep(0., .03, min(e.x, e.y)); return mix(vec3(uSurf - 14., 0., uSurf - 14.), texture2D(tGround, clamp(q, 0., 1.)).rgb, k); }
/* x: height above the still surface, y: how much of a breaking crest this is */
vec2 swell(vec2 p, vec3 b){
  float D = uSurf - b.z, t = uTime;
  float open = sin(p.x * .21 + p.y * .13 + t * .9) * .15 + sin(p.y * .27 - p.x * .11 + t * 1.13) * .11 + sin(p.x * .43 - p.y * .31 + t * 1.7) * .05;
  float w = .5 + .5 * sin(p.x * .09 + p.y * .07 + t * .11), s = .5 + .5 * sin(D * 3.6 + t * 1.25 + w * 1.7), a = smoothstep(-.3, .6, D) * (1. - smoothstep(1.8, 5., D));
  float c = s * s * s * a; return vec2(open * smoothstep(.2, 3., D) + c * (.34 + .34 * w) + sin(t * .62 + w * 2.) * .09, c * (.5 + w * .5));
}`;

/** Height map of the level around the shore, baked once from the ground itself. */
function bake(W) {
  const cell = 1.6, nx = Math.ceil(W.nx * W.cell / cell), nz = Math.ceil(W.nz * W.cell / cell), S = W.def.surface, p = W.path, h = new Float32Array(nx * nz), churn = new Float32Array(nx * nz);
  const kept = (x, z) => { const i = Math.round((x - W.x0) / W.cell), j = Math.round((z - W.z0) / W.cell); return i >= 0 && j >= 0 && i < W.nx && j < W.nz && W.keep[j * W.nx + i]; };
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = W.x0 + i * cell, z = W.z0 + j * cell; h[j * nx + i] = kept(x, z) ? clamp(W.ground(x, z), S - 14, S + 30) : S - 14; }
  if (W.ship) h.fill(S - 14); // deep water all the way under her
  for (const [a, b] of W.def.gaps) { if (W.ship || W.wild || p.low((a + b) / 2) < S + .8) continue; for (let s = a - 1; s <= b + 1; s += .7) for (let u = -p.width(s) - 7; u <= p.width(s) + 5; u += .8) { const q = p.P(s, u), i = Math.round((q.x - W.x0) / cell), j = Math.round((q.z - W.z0) / cell); if (i > 0 && j > 0 && i < nx && j < nz) churn[j * nx + i] = 1; } }
  let a = h.slice(), b = new Float32Array(h.length); const R = 3; for (let pass = 0; pass < 2; pass++) { for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { let s = 0; for (let k = -R; k <= R; k++) s += a[j * nx + clamp(i + k, 0, nx - 1)]; b[j * nx + i] = s / (2 * R + 1); } for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { let s = 0; for (let k = -R; k <= R; k++) s += b[clamp(j + k, 0, nz - 1) * nx + i]; a[j * nx + i] = s / (2 * R + 1); } }
  const d = new Uint16Array(nx * nz * 4), H = THREE.DataUtils.toHalfFloat; for (let i = 0; i < nx * nz; i++) { d[i * 4] = H(h[i]); d[i * 4 + 1] = H(churn[i]); d[i * 4 + 2] = H(a[i]); d[i * 4 + 3] = H(1); }
  const t = new THREE.DataTexture(d, nx, nz, THREE.RGBAFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
  return { t, box: new THREE.Vector4(W.x0 - cell / 2, W.z0 - cell / 2, 1 / (nx * cell), 1 / (nz * cell)) };
}

export class Sea {
  constructor(W, gfx) {
    this.W = W; this.gfx = gfx; const { t, box } = bake(W); this.tex = t; const uniforms = { ...U, tGround: { value: t }, uBox: { value: box } };
    const N = 210, g = new THREE.PlaneGeometry(2, 2, N, N).rotateX(-Math.PI / 2), q = g.attributes.position, f = v => Math.sign(v) * (Math.abs(v) * 60 + Math.pow(Math.abs(v), 5) * 240); for (let i = 0; i < q.count; i++) q.setXYZ(i, f(q.getX(i)), 0, f(q.getZ(i))); // fine near the lens, coarse at the horizon
    const m = new THREE.ShaderMaterial({
      side: THREE.DoubleSide, transparent: true, depthWrite: false, uniforms,
      vertexShader: WATER + WAVE + `varying vec3 w, vN; varying vec4 vB; void main(){ w = (modelMatrix * vec4(position, 1.)).xyz; vec3 b = bed(w.xz); vec2 h = swell(w.xz, b); float e = .7; float hx = swell(w.xz + vec2(e, 0.), bed(w.xz + vec2(e, 0.))).x, hz = swell(w.xz + vec2(0., e), bed(w.xz + vec2(0., e))).x;
        vN = vec3(h.x - hx, e, h.x - hz); w.y = uSurf + h.x + b.y * .22 * sin(uTime * 3.1 + w.x * 1.3 + w.z * .9); vB = vec4(b, h.y); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`,
      fragmentShader: WATER + `varying vec3 w, vN; varying vec4 vB; void main(){
        vec3 v = w - cameraPosition; float d = max(length(v), .01); vec3 dir = v / d; float far = smoothstep(90., 12., d);
        vec2 a = texture2D(uNoise, w.xz * .018 + uTime * .012).rb - .5, b = texture2D(uNoise, w.xz * .05 - uTime * vec2(.02, .013)).rb - .5, c = texture2D(uNoise, w.xz * .17 + uTime * vec2(-.03, .04)).rb - .5;
        vec3 col; float al;
        if (gl_FrontFacing) {
          vec3 n = normalize(normalize(vN) + vec3(a.x + b.x + c.x * .8 * far, 0., a.y + b.y + c.y * .8 * far) * mix(.1, .34, far)); float nv = clamp(dot(n, -dir), .02, 1.); float F = .03 + .97 * pow(1. - nv, 5.); vec3 r = reflect(dir, n); r.y = abs(r.y); vec3 sky = airSky(normalize(r));
          float deep = max(w.y - vB.x, 0.), path = deep / max(-dir.y, .16);
          vec3 body = mix(uGlow * .62, uMid, smoothstep(.2, 2.6, deep)); body = mix(body, uDeep * 1.5, smoothstep(3., 13., deep)); body += uGlow * vB.w * .35;
          al = 1. - exp(-path * .2); col = mix(body, sky, F); al = max(al, F);
          float web = texture2D(uNoise, w.xz * .11 + uTime * vec2(.014, .01)).g, fine = texture2D(uNoise, w.xz * .33 - uTime * .02).r;
          float foam = smoothstep(.3, .0, deep) * smoothstep(.36, .66, fine + web * .4) + smoothstep(.45, .95, vB.w) * smoothstep(.32, .66, fine + web * .4) + smoothstep(.12, .5, vB.w) * web * .8 + vB.y * smoothstep(.42, .72, fine * .8 + web * .55) * .85 + vB.y * .08;
          foam = clamp(foam, 0., 1.) * smoothstep(-.02, .05, deep); col = mix(col, vec3(1., .97, .92) * 1.05, foam); al = max(al, foam * .95) * smoothstep(0., .04, deep);
          float h = 1. - exp(-pow(d * .0052, 1.5)); col = mix(col, uSkyB, h); al = mix(al, 1., h);
        } else {
          vec3 n = normalize(vec3(a.x * .9 + b.x * .7, 1., a.y * .9 + b.y * .7) + vec3(vN.x, 0., vN.z) * .8); float k = abs(dot(dir, n)), win = smoothstep(.5, .74, k + (a.x + b.y) * .35), web = caust(vec3(w.x, 0., w.z) * .8);
          col = mix(uMid * .75, uGlow * 1.35, win) + uGlow * web * (.16 + win * .55); col += uGlow * 5. * pow(max(dot(normalize(dir + vec3(n.x, 0., n.z) * .35), uSunV), 0.), 60.); col = mix(col, vec3(1.), smoothstep(.3, .9, vB.w) * .5 + vB.y * .4);
          col = mix(col, waterCol(dir), 1. - exp(-pow(d * uFogD * .75, 1.3))); al = .93;
        }
        gl_FragColor = vec4(col, clamp(al, 0., 1.)); }`,
    });
    this.me = new THREE.Mesh(g, m); this.me.frustumCulled = false; this.me.renderOrder = 1; W.g.add(this.me); this.sets = [];
  }
  /** Mean height of the water here, for anything afloat. */
  level(x, z, t) { return this.W.def.surface + Math.sin(x * .21 + z * .13 + t * .9) * .15 + Math.sin(z * .27 - x * .11 + t * 1.13) * .11; }

  /** A set of rollers that crosses the sand between s0 and s1 every T seconds, from the sea side to the land. */
  addSet(s0, s1, T) {
    const W = this.W, p = W.path, n = Math.ceil((s1 - s0) / 1.1), PR = [[-3.4, 0], [-2.4, .28], [-1.5, .66], [-.7, 1.02], [0, 1.2], [.5, 1.16], [.82, .94], [.86, .7], [.62, .56], [.42, .36], [.5, .14], [.95, .04], [1.7, 0]], K = PR.length, g = new THREE.BufferGeometry(), pos = new Float32Array((n + 1) * K * 3), uv = new Float32Array((n + 1) * K * 2), ix = [];
    for (let i = 0; i <= n; i++) for (let k = 0; k < K; k++) { uv[(i * K + k) * 2] = s0 + i * 1.1; uv[(i * K + k) * 2 + 1] = k / (K - 1); if (i < n && k < K - 1) { const q = i * K + k, r = q + K; ix.push(q, r, q + 1, r, r + 1, q + 1); } }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(pos.length), 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(ix);
    const m = new THREE.ShaderMaterial({ side: 2, transparent: true, uniforms: { ...U, uA: { value: 0 } }, vertexShader: 'varying vec2 u; varying vec3 w, n; void main(){ u = uv; w = position; n = normal; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }', fragmentShader: WATER + `uniform float uA; varying vec2 u; varying vec3 w, n; void main(){
      vec3 dir = normalize(w - cameraPosition), N = dot(n, n) > 1e-9 ? normalize(n) : vec3(0., 1., 0.); if (dot(N, dir) > 0.) N = -N; float F = .04 + .96 * pow(clamp(1. - dot(N, -dir), 0., 1.), 5.); vec3 r = reflect(dir, N); r.y = abs(r.y);
      float a = texture2D(uNoise, vec2(u.x * .09, u.y * .5 - uTime * .35)).r, b = texture2D(uNoise, vec2(u.x * .21 + .3, u.y * 1.1 - uTime * .6)).r, k = a * .6 + b * .5; vec3 c = mix(mix(uMid, uGlow, smoothstep(.1, .5, u.y) * .75), airSky(normalize(r)), F) + uGlow * pow(max(dot(dir, uSunV), 0.), 4.) * .35;
      float lip = smoothstep(.24, .42, u.y) * smoothstep(.72, .5, u.y), foam = clamp(smoothstep(.62, .4, k - lip * .25) * .0 + smoothstep(.46, .62, k + lip * .22) + smoothstep(.72, .86, u.y), 0., 1.); c = mix(c, vec3(1., .98, .94) * 1.08, foam); gl_FragColor = vec4(c, uA * mix(.86, 1., foam) * smoothstep(0., .12, u.y) ); }` });
    const me = new THREE.Mesh(g, m); me.frustumCulled = false; me.renderOrder = 2; me.visible = false; W.g.add(me); const base = Array.from({ length: n + 1 }, (_, i) => { const s = Math.min(s1, s0 + i * 1.1), c = p.at(s); return { s, x: c.x, z: c.z, nx: Math.cos(c.a), nz: Math.sin(c.a), w: p.width(s), end: smooth(0, 5, Math.min(s - s0, s1 - s)) }; });
    this.sets.push({ s0, s1, T, me, m, base, n, K, PR, on: false, u: 0, h: 0, was: 0, wide: Math.max(...base.map(b => b.w)) });
  }
  update(t, dt, hero, sound) {
    const S = this.W.def.surface; this.me.position.set(Math.round(this.gfx.cam.position.x / 2) * 2, 0, Math.round(this.gfx.cam.position.z / 2) * 2);
    for (const e of this.sets) {
      const near = hero.s > e.s0 - 45 && hero.s < e.s1 + 45, k = (t % e.T) * 7.2, from = -e.wide - 9, to = e.wide + 1, u = e.u = from + k; e.on = near && u < to; e.me.visible = e.on; if (!e.on) { e.told = false; continue; }
      const rise = smooth(0, 5, k), fall = smooth(0, 6, to - u); e.h = 1.25 * rise * fall; e.m.uniforms.uA.value = Math.min(1, rise * 1.5) * Math.min(1, fall * 1.6); const P = e.me.geometry.attributes.position.array, N = e.K; let c = 0;
      for (const b of e.base) { const uu = u + Math.sin(b.s * .35 + e.s0) * .55, hh = e.h * (.88 + .16 * Math.sin(b.s * .8 + t)) * b.end; const gy = Math.max(S - .1, this.W.ground(b.x + b.nx * uu, b.z + b.nz * uu)); for (const [pu, py] of e.PR) { const q = uu + pu * (.55 + .45 * b.end); let y = gy; if (pu < -1 || pu > .9) y = Math.max(S - .1, this.W.ground(b.x + b.nx * q, b.z + b.nz * q)); P[c++] = b.x + b.nx * q; P[c++] = y + .04 + py * hh; P[c++] = b.z + b.nz * q; } }
      e.me.geometry.attributes.position.needsUpdate = true; e.me.geometry.computeVertexNormals(); if (!e.told && hero.s > e.s0 - 12 && hero.s < e.s1 + 12) { e.told = true; sound.play('surf'); }
      for (let i = 0; i < 3; i++) if (Math.random() < dt * 40 * e.h) { const b = e.base[Math.floor(Math.random() * e.base.length)], q = u + .8; this.gfx.parts.emit(b.x + b.nx * q, S + 1.4 + e.h, b.z + b.nz * q, b.nx * 4, 2 + Math.random() * 2, b.nz * 4, .16 + Math.random() * .2, 0xffffff, .7, 1); }
      for (const h of hero.game.up) if (h.s > e.s0 + 1 && h.s < e.s1 - 1 && e.h > .45 && Math.abs(h.u - u - .4) < .75) { const g = Math.max(S, this.W.ground(h.pos.x, h.pos.z)); if (h.pos.y < g + e.h * .8 && !h.on) { const a = this.W.path.at(h.s).a; h.washed(Math.cos(a), Math.sin(a)); } }
    }
  }
  dispose() { this.tex.dispose(); }
}
