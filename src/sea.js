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

const SPEED = 7.2; // metres a second, for the big sets
/** Lays the water of a set on the beach. at(): height of whatever is there, u metres from the middle of the way. */
const LIE = /* glsl */`
attribute vec4 m, d; uniform sampler2D tLie; uniform vec4 uLie, uRun; uniform float uAt, uH, uK, uT;
float at(float x, float u){ return texture2D(tLie, vec2((x * (uLie.w - 1.) + .5) / uLie.w, (clamp((u - uLie.x) * uLie.y, 0., 1.) * (uLie.z - 1.) + .5) / uLie.z)).r; }
`;
const FOAM = /* glsl */`
/** Foam as heaps of bubbles. x: along the beach, y: across. Returns its height; froth is what holes are cut with. */
float heap(vec2 p){ return texture2D(uNoise, p * .11).b * .5 + texture2D(uNoise, p * .27 + .4).b * .32 + texture2D(uNoise, p * .7 + .2).r * .3; }
float lace(vec2 p){ vec2 o = (texture2D(uNoise, p * .05).rb - .5) * 2.6 + (texture2D(uNoise, p * .31).br - .5) * .8; float a = texture2D(uNoise, (p + o) * vec2(.1, .15)).g, b = texture2D(uNoise, (p - o * .6) * .31 + .3).g, n = texture2D(uNoise, p * .045 + .6).r; return (a * .55 + b * .5) * (.45 + n * .9) + texture2D(uNoise, p * .8).r * .28 + (n - .5) * .7; }
`;
const ROLL_V = /* glsl */`
varying vec4 vM; varying vec3 w, vN; varying vec4 vD; varying vec3 vR;
vec3 roll(float x, float k, float s, float end, float ds, out float q){ // where a point of the wave sits: x along the way n, y up
  float a = texture2D(uNoise, vec2(s * .021, uK * .004)).r, br = smoothstep(4., 9., uK + (a - .5) * 14.), bo = smoothstep(9., 15., uK + (a - .5) * 14.), curl = br * (1. - bo);
  float H = uH * (.8 + a * .75) * end, front = uAt + sin(s * .35) * .4 + (a - .5) * 1.6 * bo; const float C = .56; float y;
  if (k < C) { float b = k / C; q = -(1. - b) * mix(3., 4.6, bo); y = mix(b * b * (3. - 2. * b), pow(b, 1.5) * (1. - .12 * bo * b), bo); }
  else { float f = (k - C) / (1. - C), F = mix(2.4, 1., br); q = mix(F * f, F * sin(f * 1.5708), bo) + curl * (.62 * sin(3.1416 * min(f * 2.1, 1.)) - .5 * sin(3.1416 * clamp((f - .4) / .6, 0., 1.))) * H; y = mix(1. - f * f * (3. - 2. * f), pow(max(cos(f * 1.5708), 0.), .75), br); if (bo > 0.) y *= mix(1., .9, bo); }
  float l = texture2D(uNoise, vec2(s * .1, (q + uAt * .55) * .1 - uTime * .12)).b + texture2D(uNoise, vec2(s * .27, (q + uAt * .4) * .27 - uTime * .3)).r * .7 - .95, amp = br * y * (.3 + .75 * bo) * min(H, 1.);
  y = y * H + l * amp; q += l * amp * .8 * smoothstep(.4, .7, k); return vec3(front + q, y + at(x, front + q) + .03, br);
}
void main(){
  float q, q1; vec3 a = roll(m.x, m.y, m.z, m.w, 0., q), b = roll(m.x, min(m.y + .03, 1.), m.z, m.w, 0., q1), b0 = roll(m.x, max(m.y - .03, 0.), m.z, m.w, 0., q1), c = roll(m.x, m.y, m.z + .3, m.w, .3, q1);
  vec3 n = vec3(d.x, 0., d.y), t = vec3(d.z, 0., d.w), tk = n * (b.x - b0.x) + vec3(0., b.y - b0.y, 0.), ts = t * .3 + n * (c.x - a.x) + vec3(0., c.y - a.y, 0.);
  vN = cross(tk, ts); vN *= sign(dot(vN, vec3(0., 1., 0.) + n * .6)) ; w = vec3(position.x, 0., position.z) + n * a.x + vec3(0., a.y, 0.); vM = vec4(m.z, q, m.y, a.z); vD = d; vR = vec3(uK, uH, m.w); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`;
const ROLL_F = /* glsl */`
varying vec4 vM; varying vec3 w, vN; varying vec4 vD; varying vec3 vR; uniform float uAt;
void main(){
  vec3 v = w - cameraPosition; float D = length(v); vec3 dir = v / D, N = normalize(vN + vec3(0., 1e-4, 0.)); if (dot(N, dir) > .25) N = -N;
  float k = vM.z, br = vM.w, bo = smoothstep(9., 14., vR.x), f = clamp((k - .56) / .44, 0., 1.), b = clamp(k / .56, 0., 1.); vec2 p = vec2(vM.x, vM.y + uAt * .5 - uTime * 1.6 * f); // the front rolls over itself
  float h = heap(p), e = .06, hx = heap(p + vec2(e, 0.)) - h, hy = heap(p + vec2(0., e)) - h, near = smoothstep(45., 8., D);
  vec3 n1 = vec3(vD.x, 0., vD.y), t1 = vec3(vD.z, 0., vD.w), n = normalize(N - (t1 * hx + (n1 * .7 + vec3(0., -.7, 0.) * f) * hy) * 11. * near);
  // the water itself: glassy at the back, lit through where it is thin
  vec3 g = normalize(N + (texture2D(uNoise, w.xz * .16 + uTime * .05).rbr - .5) * .35); float F = .03 + .97 * pow(clamp(1. - dot(g, -dir), 0., 1.), 5.); vec3 r = reflect(dir, g); r.y = abs(r.y);
  float thin = smoothstep(.2, .56, k) * smoothstep(1., .6, k); vec3 c = mix(mix(uDeep, uMid, .55), uGlow * .8, thin * .4) + uGlow * pow(max(dot(dir, uSunV), 0.), 3.) * thin * .35; c = mix(c, airSky(normalize(r)), F * .8);
  float streak = texture2D(uNoise, vec2(vM.x * .5, vM.y * .06 + uAt * .03)).r; c *= .88 + streak * .24;
  // how much of it has broken
  float crest = smoothstep(.36, .56, k) * smoothstep(.78, .58, k), old = lace(vec2(vM.x, vM.y + uAt)), cover = mix(crest * (.15 + br * .75), max(smoothstep(-.25, .3, f) * .98, smoothstep(.1, 1., b) * .62), bo), foam = smoothstep(1. - cover, 1.22 - cover, mix(old, h * .9 + .12, f));
  float sun = clamp(dot(n, normalize(uSun)) * .62 + .38, 0., 1.), pit = smoothstep(.36, .72, h); vec3 white = mix(vec3(.2, .42, .54), vec3(.97, .95, .9), clamp(sun * (.15 + .85 * pit) + pit * bo * .3 + crest * .35, 0., 1.)) + uGlow * .06;
  c = mix(c, white, foam); c = mix(c, uSkyB, 1. - exp(-pow(D * .0052, 1.5)));
  float edge = smoothstep(.0, .3, b + (old - .5) * .3 * bo) * (1. - smoothstep(.72, 1., f + (h - .55) * .9) * mix(.6, 1., bo)), al = mix(mix(.55, .9, thin), 1., foam) * edge * smoothstep(.02, .3, vR.y) * smoothstep(0., .25, vR.z);
  if (al < .02) discard; gl_FragColor = vec4(c, al); }`;
/** What a wave leaves behind: a skin of water that runs on a little, stops, and slides back to the sea with the foam tearing open in it. */
const FILM_V = /* glsl */`varying vec4 vM; varying vec3 w, vN; varying float vG;
void main(){ float u = mix(uLie.x, uLie.x + 1. / uLie.y, m.y), g = at(m.x, u); w = vec3(position.x + d.x * u, g + .05, position.z + d.y * u); vN = normalize(vec3(0., 1., 0.) - vec3(d.x, 0., d.y) * (at(m.x, u + .4) - at(m.x, u - .4)) / .8); vG = g - uSurf; vM = vec4(m.z, u, m.y, m.w); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`;
const FILM_F = /* glsl */`varying vec4 vM; varying vec3 w, vN; varying float vG; uniform vec4 uRun; uniform float uT;
void main(){
  float s = vM.x, u = vM.y, T = uRun.z, rag = (texture2D(uNoise, vec2(s * .035, .3)).r - .5) * 3.4 + (texture2D(uNoise, vec2(s * .13, .7)).r - .5) * 1.1, top = uRun.y - 1.6 + rag; // the sea stops where it likes
  float due = (u - rag * .55 - (texture2D(uNoise, vec2(s * .31, uT * .02)).r - .5) * 1.3 - .8 - uRun.x) / uRun.w, age = mod(uT - due, T) , last = max(0., uT - (top - uRun.x) / uRun.w + (due > uT ? T : 0.)); if (due > T || age > T - .01) discard;
  float edge = top - .28 * last * last; float in0 = smoothstep(0., .5, edge - u); in0 *= smoothstep(.62, .84, normalize(vN).y); if (in0 <= 0.) discard; // and never up a cliff
  float back = .9 * (1. - exp(-age * 2.5)) - .3 * age * age; vec2 p = vec2(s, u - back); float l = lace(p), h = heap(p * 1.4), gone = clamp(age / min(T, 6.), 0., 1.), land = smoothstep(-.25, .15, vG);
  float side = smoothstep(0., .75, vM.w + (h - .55) * .5), thr = mix(.12, 1.08, pow(gone, .62)) + (1. - side) * .8, foam = smoothstep(thr, thr + .2, l) * (1. - smoothstep(.75, 1., gone)); foam = max(foam, smoothstep(.55, .0, edge - u) * in0 * smoothstep(.3, .6, h) * land * (1. - gone) * step(.6, age)); // a line of suds along the edge
  vec3 v = w - cameraPosition; float D = length(v); vec3 dir = v / D, n = normalize(vN + (texture2D(uNoise, p * .22 + uTime * .02).rbr - .5) * vec3(.24, 0., .24)); float F = .03 + .97 * pow(clamp(1. - dot(n, -dir), 0., 1.), 5.); vec3 r = reflect(dir, n); r.y = abs(r.y);
  float wet = land * (1. - smoothstep(.55, 1., gone)), deep = exp(-age * 1.1); vec3 body = mix(vec3(.2, .17, .11), uMid * .8 + uGlow * .12, deep * .8), c = mix(body, airSky(normalize(r)), F); float al = wet * max(mix(.3, .72, deep), F * .9);
  vec3 white = mix(vec3(.5, .66, .72), vec3(.93, .92, .88), smoothstep(.3, .75, h) * .7 + .3); c = mix(c, white, foam / max(foam + al * (1. - foam), .001)); al = max(al, foam * .95);
  c = mix(c, uSkyB, 1. - exp(-pow(D * .0052, 1.5))); gl_FragColor = vec4(c, al * in0 * smoothstep(.02, .6, vM.w + (h - .55) * .5) * smoothstep(0., .05, vM.z)); }`;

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

  /** A set of rollers that crosses the sand between s0 and s1 every T seconds, from the sea side to the land. Each one swells, breaks, tumbles up the beach and drains back through its own foam. */
  addSet(s0, s1, T) {
    const W = this.W, p = W.path, DS = .3, n = Math.ceil((s1 - s0) / DS), K = 34, base = Array.from({ length: n + 1 }, (_, i) => { const s = Math.min(s1, s0 + i * DS), c = p.at(s); return { s, x: c.x, z: c.z, nx: Math.cos(c.a), nz: Math.sin(c.a), w: p.width(s), end: smooth(0, 5, Math.min(s - s0, s1 - s)) }; });
    const wide = Math.max(...base.map(b => b.w)), from = -wide - 9, to = wide + 1, reach = Math.min(to, from + T * SPEED - .6);
    // The lie of the beach, along by across, so the graphics card can lay the water on it.
    const nu = 72, u0 = from - 7, u1 = to + 3, h = new Uint16Array((n + 1) * nu), low = W.def.surface - .1; for (let j = 0; j < nu; j++) for (let i = 0; i <= n; i++) { const b = base[i], q = u0 + (u1 - u0) * j / (nu - 1); h[j * (n + 1) + i] = THREE.DataUtils.toHalfFloat(Math.max(low, W.ground(b.x + b.nx * q, b.z + b.nz * q))); }
    const lie = new THREE.DataTexture(h, n + 1, nu, THREE.RedFormat, THREE.HalfFloatType); lie.minFilter = lie.magFilter = THREE.LinearFilter; lie.needsUpdate = true;
    const uniforms = { ...U, tLie: { value: lie }, uLie: { value: new THREE.Vector4(u0, 1 / (u1 - u0), nu, n + 1) }, uAt: { value: 0 }, uH: { value: 0 }, uK: { value: 0 }, uT: { value: 0 }, uRun: { value: new THREE.Vector4(from, reach, T, SPEED) } };
    const grid = rows => { // a sheet of (n + 1) x rows; across: x = where along the beach (0..1), y = 0..1 from the sea to the land
      const g = new THREE.BufferGeometry(), P = new Float32Array((n + 1) * rows * 3), M = new Float32Array((n + 1) * rows * 4), D = new Float32Array((n + 1) * rows * 4), ix = []; let c = 0;
      for (let i = 0; i <= n; i++) { const b = base[i], l = base[Math.max(0, i - 1)], r = base[Math.min(n, i + 1)], ds = Math.max(.01, r.s - l.s); for (let k = 0; k < rows; k++, c++) { P.set([b.x, 0, b.z], c * 3); M.set([i / n, k / (rows - 1), b.s, b.end], c * 4); D.set([b.nx, b.nz, (r.x - l.x) / ds, (r.z - l.z) / ds], c * 4); if (i < n && k < rows - 1) ix.push(c, c + rows, c + 1, c + rows, c + rows + 1, c + 1); } }
      g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('m', new THREE.BufferAttribute(M, 4)); g.setAttribute('d', new THREE.BufferAttribute(D, 4)); g.setIndex(ix); return g;
    };
    const add = (rows, order, vertexShader, fragmentShader, o) => { const m = new THREE.ShaderMaterial({ side: 2, transparent: true, uniforms, vertexShader: WATER + LIE + vertexShader, fragmentShader: WATER + FOAM + fragmentShader, ...o }), me = new THREE.Mesh(grid(rows), m); me.frustumCulled = false; me.renderOrder = order; me.visible = false; W.g.add(me); return me; };
    const film = add(nu, 2, FILM_V, FILM_F, { depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }), me = add(K, 3, ROLL_V, ROLL_F); (this.lies ||= []).push(lie);
    this.sets.push({ s0, s1, T, me, film, uniforms, base, on: false, u: 0, h: 0, wide, reach });
  }
  update(t, dt, hero, sound) {
    const S = this.W.def.surface; this.me.position.set(Math.round(this.gfx.cam.position.x / 2) * 2, 0, Math.round(this.gfx.cam.position.z / 2) * 2);
    for (const e of this.sets) {
      const near = hero.s > e.s0 - 45 && hero.s < e.s1 + 45, k = (t % e.T) * SPEED, from = -e.wide - 9, to = e.wide + 1, u = e.u = from + k, V = e.uniforms; e.film.visible = near; V.uT.value = t % e.T; e.on = near && u < to; e.me.visible = e.on; if (!e.on) { e.told = false; continue; }
      const rise = smooth(0, 5, k), fall = smooth(0, 6, to - u); e.h = 1.25 * rise * fall; V.uAt.value = u; V.uK.value = k; const seen = V.uH.value = 1.35 * rise * smooth(0, 7, e.reach - u); e.me.visible = seen > .02;
      if (!e.told && hero.s > e.s0 - 12 && hero.s < e.s1 + 12) { e.told = true; sound.play('surf'); }
      const wild = smooth(5, 11, k) * seen; for (let i = 0; i < 6; i++) if (Math.random() < dt * 34 * wild) { const b = e.base[Math.floor(Math.random() * e.base.length)], q = u + .2 + Math.random() * .6, y = Math.max(S, this.W.ground(b.x + b.nx * q, b.z + b.nz * q)), f = 3 + Math.random() * 5; if (b.end > .5) this.gfx.parts.emit(b.x + b.nx * q, y + seen * (.6 + Math.random() * .5), b.z + b.nz * q, b.nx * f, 2 + Math.random() * 3.4, b.nz * f, .07 + Math.random() ** 3 * .34, 0xdfeef2, .4 + Math.random() * .4, 2, { g: -13, grow: .8 }); }
      for (const h of hero.game.up) if (h.s > e.s0 + 1 && h.s < e.s1 - 1 && e.h > .45 && Math.abs(h.u - u - .4) < .75) { const g = Math.max(S, this.W.ground(h.pos.x, h.pos.z)); if (h.pos.y < g + e.h * .8 && !h.on) { const a = this.W.path.at(h.s).a; h.washed(Math.cos(a), Math.sin(a)); } }
    }
  }
  dispose() { this.tex.dispose(); for (const l of this.lies || []) l.dispose(); }
}
