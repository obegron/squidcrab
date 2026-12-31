// Renderer, underwater lighting, post-processing and particles.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { SunRays } from './sunrays.js';
import { Lens } from './lens.js';
import { rng, damp } from './path.js';

// Shared by every material, so one write per frame updates the whole sea.
export const U = {
  uTime: { value: 0 }, uNoise: { value: null },
  uDeep: { value: new THREE.Color() }, uMid: { value: new THREE.Color() }, uGlow: { value: new THREE.Color() },
  uSun: { value: new THREE.Vector3(0, 1, 0) }, uFogD: { value: .015 }, uCaustic: { value: 1 }, uSurf: { value: 30 },
  uHero: { value: new THREE.Vector3() },
  uSkin: { value: new THREE.Vector4(1, 1, 1, 0) }, // the heroes' colour, and how much of it
  uWeb: { value: new THREE.Vector2(1, .6) }, uDim: { value: .0038 }, uFar: { value: 0 }, uFine: { value: 1 }, // ripples: how fine, how much they blur with depth. Extra haze at the rim of open levels. Full-detail relief, on High and up
  uAir: { value: 0 }, uUp: { value: 0 }, uSkyA: { value: new THREE.Color() }, uSkyB: { value: new THREE.Color() }, // is there a sky in this level, and is the lens out in it
  uSunV: { value: new THREE.Vector3(0, 1, 0) }, // where the sun appears; can sit lower than the light that casts shadows
};

/** Tileable noise. R: soft fbm, G: caustic web, B: ridges, A: grain. */
function noiseTexture(N = 512) {
  const r = rng(7), data = new Uint8Array(N * N * 4);
  const lattice = P => { const g = new Float32Array(P * P); for (let i = 0; i < g.length; i++) g[i] = r(); return g; };
  const octs = [4, 8, 16, 32, 64, 128].map(P => [P, lattice(P), lattice(P)]);
  const samp = (g, P, x, y) => { const fx = x * P, fy = y * P, X = fx | 0, Y = fy | 0; let u = fx - X, v = fy - Y; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const X1 = (X + 1) % P, Y1 = (Y + 1) % P; const a = g[Y * P + X], b = g[Y * P + X1], c = g[Y1 * P + X], d = g[Y1 * P + X1]; return a + (b - a) * u + (c - a + (a - b - c + d) * u) * v; };
  const C = 11, cx = [], cy = []; for (let i = 0; i < C * C; i++) { cx.push(r()); cy.push(r()); }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const X = x / N, Y = y / N; let f = 0, ri = 0, a = .5;
    for (let o = 0; o < 6; o++) { const [P, g, h] = octs[o]; f += a * samp(g, P, X, Y); ri += a * (1 - Math.abs(samp(h, P, X, Y) * 2 - 1)); a *= .5; }
    const wx = X + (samp(octs[1][1], 8, X, Y) - .5) * .09, wy = Y + (samp(octs[1][2], 8, X, Y) - .5) * .09;
    const gx = Math.floor(wx * C), gy = Math.floor(wy * C); let d1 = 9, d2 = 9;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const k = ((gy + j + C) % C) * C + (gx + i + C) % C; const d = Math.hypot(gx + i + cx[k] - wx * C, gy + j + cy[k] - wy * C); if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; }
    const k = (y * N + x) * 4, e = Math.max(0, 1 - (d2 - d1) * 2.6);
    data[k] = f * 255; data[k + 1] = e * e * 255; data[k + 2] = ri * 255; data[k + 3] = r() * 255;
  }
  const t = new THREE.DataTexture(data, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}

export const WATER = /* glsl */`
uniform float uTime, uFogD, uCaustic, uSurf; uniform sampler2D uNoise; uniform vec3 uDeep, uMid, uGlow, uSun, uSunV, uHero, uSkyA, uSkyB; uniform float uAir, uUp, uFar, uFine, uDim; uniform vec2 uWeb;
vec3 waterCol(vec3 d){
  vec3 c = mix(uDeep, uMid, smoothstep(-.55, .22, d.y));
  c = mix(c, uGlow, pow(smoothstep(.05, 1.05, d.y), 1.7) * .75);
  float s = max(dot(d, uSunV), 0.);
  return c + uGlow * (pow(s, 5.) * .22 + pow(s, 36.) * .7);
}
vec3 airSky(vec3 d){
  float h = clamp(d.y, 0., 1.), s = max(dot(d, uSunV), 0.);
  vec3 c = mix(uSkyB, uSkyA, pow(h, .5)) + vec3(1., .68, .36) * (pow(s, 5.) * .2 + pow(s, 48.) * .55) + vec3(1., .9, .7) * smoothstep(.9988, .9994, s) * 9.;
  vec2 q = d.xz / (h + .2); float n = texture2D(uNoise, q * .045 + uTime * .0006).r * .62 + texture2D(uNoise, q * .15 + uTime * .0012).r * .38;
  float k = smoothstep(.47, .66, n) * smoothstep(.03, .22, h); return mix(c, mix(uSkyB * .92, vec3(1.12, 1.04, .96), smoothstep(.5, .72, n)) + vec3(1., .7, .4) * pow(s, 8.) * .5, k * .8);
}
float caust(vec3 p){
  vec2 q = (p.xz - uSun.xz / max(uSun.y, .3) * p.y) * .075;
  float a = texture2D(uNoise, q + uTime * vec2(.011, .007)).g, b = texture2D(uNoise, q * 1.31 + vec2(.37) - uTime * vec2(.009, .012)).g;
  return min(a, b) * 2.6 + a * b;
}
/** The same web on the bottom: broad and soft in deep water, and gathered in patches as the waves above come and go. */
float ripples(vec3 p){
  float c = caust(p * uWeb.x), dp = clamp((uSurf - p.y) / 45., 0., 1.);
  return mix(c, .32 + c * .22, dp * uWeb.y) * mix(.35, 1.35, smoothstep(.35, .62, texture2D(uNoise, p.xz * .017 + uTime * .004).r));
}
vec3 inWater(vec3 c, vec3 wp, vec3 cam){
  vec3 v = wp - cam; float d = length(v); vec3 dir = v / max(d, .001);
  float wet = d; if (uAir > .5) { float a = cam.y - uSurf, b = wp.y - uSurf; wet = a > 0. ? (b > 0. ? 0. : d * b / (b - a)) : (b > 0. ? d * a / (a - b) : d); } // only the part of the way that is water
  float f = max(1. - exp(-pow(max(wet, 0.) * uFogD, 1.35)), smoothstep(32., 78., d) * uFar);
  c *= mix(vec3(1.), vec3(.62, .93, 1.), clamp(wet * uFogD * .9, 0., 1.)); // red light dies first
  c = mix(c, uAir > .5 && cam.y > uSurf ? mix(uDeep, uMid, .7) : waterCol(dir), f);
  if (uAir > .5) c = mix(c, uSkyB, 1. - exp(-pow((d - wet) * uDim, 1.5)));
  return c;
}
vec4 tri(vec3 p, vec3 n, float s){ vec3 b = pow(abs(n), vec3(4.)); b /= b.x + b.y + b.z; return texture2D(uNoise, p.zy * s) * b.x + texture2D(uNoise, p.xz * s) * b.y + texture2D(uNoise, p.xy * s) * b.z; }
`;

const SWAY = {
  // Surge rolls through the whole forest, so neighbours lean together. The offset is worked out in world space, then turned back into the plant's own.
  kelp: `float ph = org.x * .09 + org.z * .06; float hh = max(position.y, 0.); vec3 sw = vec3(sin(uTime * .5 + ph + hh * .05) + .55, 0., cos(uTime * .37 + ph * 1.3 + hh * .06) * .7 + .25) * hh * hh * .0032;
    #ifdef USE_INSTANCING
      sw = (sw * mat3(instanceMatrix)) / dot(instanceMatrix[1].xyz, instanceMatrix[1].xyz);
    #endif
    transformed.xz += sw.xz; transformed.xz += normal.xz * sin(uTime * 1.7 + hh * 1.4 + ph) * .1 * step(.02, abs(uv.y - .5));`,
  hang: `float hd = max(-position.y, 0.); transformed.xz += vec2(sin(uTime * .8 + org.x + hd * .4), cos(uTime * .6 + org.z + hd * .3)) * hd * hd * .012;`,
  soft: `float ph = org.x * .7 + org.z * .5; float hh = max(position.y, 0.); transformed.xz += vec2(sin(uTime * 1.1 + ph + hh * .9), cos(uTime * .9 + ph * 1.4 + hh * .8)) * hh * hh * .07;
    vec3 aw = org + position - uHero; float nd = smoothstep(2.2, .3, length(aw.xz)) * smoothstep(3., 0., abs(aw.y)); transformed.xz += normalize(aw.xz + .001) * nd * hh * .4;`,
  palm: `float ph = org.x * .3 + org.z * .2; float hh = max(position.y, 0.); transformed.x += (sin(uTime * .8 + ph) * .6 + .5) * hh * hh * .004; transformed.y += sin(uTime * 2.1 + position.x * 1.4 + position.z * 1.1 + ph) * .07 * smoothstep(7., 10., hh);`,
  bag: `transformed += normal * sin(uTime * 1.3 + position.y * 3. + org.x) * .06; transformed.x += sin(uTime * .9 + position.y * 2.2) * .1;`,
  fish: `float ph = org.x * 1.7 + org.z; transformed.x += sin(uTime * 9. + position.z * 5. + ph) * .16 * smoothstep(.35, -.8, position.z);`,
  bigfish: `transformed.x += sin(uTime * 3. + position.z * 5.) * .11 * smoothstep(.3, -.8, position.z);`,
  ribbon: `transformed.x += sin(uTime * 2.2 + position.z * .8) * (.1 + smoothstep(4.5, -4., position.z) * .55);`,
  jelly: `float jp = uTime * 2.2 + org.x + org.z; float low = smoothstep(.15, -2.5, position.y); transformed.xz *= 1. + sin(jp - position.y * .8) * .1; transformed.x += sin(jp * .6 + position.y * 2.) * .28 * low; transformed.z += cos(jp * .5 + position.y * 1.7) * .28 * low;`,
  fin: `transformed.y += sin(position.z * 7. - uTime * 9.) * .11 * uv.y; `,
  arm: `transformed.x += sin(uTime * 2.6 + uv.x * 6.28 + position.z * 3.) * .06 * smoothstep(.5, 1.3, position.z); transformed.y += cos(uTime * 2.1 + uv.x * 9. + position.z * 3.) * .06 * smoothstep(.5, 1.3, position.z);`,
};

/**
 * Put a standard material under water: directional fog, caustics that respect shadows,
 * procedural bump, plant sway and light through thin leaves.
 */
export function aqua(mat, o = {}) {
  const { clear, sway, bump, leaf, mottle, rim, ground, flash, glowN, wob, flow, skin, grain, pave, wet, rides } = o, gr3 = grain ? ` * vec3(${grain.map(v => v.toFixed(3))})` : ''; // grain: how much finer the pattern is along x, y and z, for wood. rides: the pattern goes with the object when it moves, instead of staying where it is in the world
  mat.fog = false;
  mat.customProgramCacheKey = () => JSON.stringify([clear, sway, bump, leaf, !!mottle, rim, !!ground, !!flash, glowN, wob, flow, !!skin, grain, pave, wet, rides]);
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    if (flash) sh.uniforms.uFlash = flash;
    if (mottle) { sh.uniforms.uM = { value: new THREE.Color(mottle[0]) }; sh.uniforms.uMs = { value: mottle[1] }; }
    if (ground) for (const k in ground) sh.uniforms[k] = { value: new THREE.Color(ground[k]) };
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>\nuniform float uTime; uniform vec3 uHero; varying vec3 vWP, vWN, vOP;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        #ifdef USE_INSTANCING
          vec3 org = (modelMatrix * instanceMatrix * vec4(0., 0., 0., 1.)).xyz;
        #else
          vec3 org = modelMatrix[3].xyz;
        #endif
        vOP = position; ${SWAY[sway] || ''}`)
      .replace('#include <project_vertex>', `#include <project_vertex>
        { vec4 wp4 = vec4(transformed, 1.); vec3 wn = objectNormal;
        #ifdef USE_INSTANCING
          wp4 = instanceMatrix * wp4; wn = mat3(instanceMatrix) * wn;
        #endif
        vWP = (modelMatrix * wp4).xyz; vWN = normalize(mat3(modelMatrix) * wn); }`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\n${WATER}\nvarying vec3 vWP, vWN, vOP; float gH, gB; float gWet = 0.;
        ${ground ? `float relief(vec3 p, vec3 n, float fl){ vec4 a = tri(p, n, .045), b = tri(p, n, .21); return mix(b.b * .55 + a.b * .8, (sin((p.x * .8 + p.z * .35 + a.r * 14.) * 3.4) * .5 + .5) * .045 + b.r * .05, fl); }` : bump ? `float relief(vec3 p, vec3 n, float fl){ return (tri(p, n, ${(.35 * bump).toFixed(3)}).b * .3 + tri(p, n, ${(1.1 * bump).toFixed(3)}).r * .12) / ${bump.toFixed(2)}; }` : ''}
        ${pave ? `/** Laid stone, on the ground or up a wall. x: how high, y: a number for each stone. */
        vec2 stones(vec3 p, vec3 n){ vec2 q = abs(n.y) > .6 ? p.xz : abs(n.x) > abs(n.z) ? p.zy : p.xy; q /= vec2(${pave[0].toFixed(2)}, ${pave[1].toFixed(2)}); float row = floor(q.y); q.x += fract(row * .5) + fract(sin(row * 91.7) * 43.3) * ${pave[2] > .5 ? '.35' : '0.'}; vec2 c = floor(q), f = abs(fract(q) - .5) * 2.; float id = fract(sin(dot(c, vec2(12.99, 78.23))) * 43758.5);
          ${pave[2] > .5 ? 'float r = pow(pow(f.x, 3.) + pow(f.y, 3.), .3333) * (1. + id * .1); return vec2(sqrt(max(0., 1. - r * r * .92)), id);' : `vec2 e = (1. - f) * vec2(${pave[0].toFixed(2)}, ${pave[1].toFixed(2)}); return vec2(smoothstep(.0, .11, min(e.x, e.y)), id);`} }
        float puddle(vec3 p){ return ${wet ? `smoothstep(.56, .63, texture2D(uNoise, p.xz * .021).r * .75 + texture2D(uNoise, p.xz * .11).b * .3 + ${(wet * .1).toFixed(3)})` : '0.'}; }` : ''}
        ${flash ? 'uniform vec4 uFlash;' : ''} ${skin ? 'uniform vec4 uSkin;' : ''} ${mottle ? 'uniform vec3 uM; uniform float uMs;' : ''} ${ground ? 'uniform vec3 uSandA, uSandB, uRock, uMoss;' : ''}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 wN = dot(vWN, vWN) > 1e-12 ? normalize(vWN) : vec3(0., 1., 0.); gH = 0.;
        ${clear ? `{ vec3 cv = vWP - cameraPosition, ch = uHero + vec3(0., .9, 0.) - cameraPosition; float hl = length(ch), al = dot(cv, ch) / hl; // part the fronds around the lens and along the line to the hero
          float keep = min(smoothstep(1.1, 3.4, length(cv)), al < hl - .3 ? smoothstep(.75, 1.9, length(cv - ch / hl * al)) : 1.); if (keep < fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(.0671, .00584))))) discard; }` : ''}
        ${ground ? `
          vec4 n1 = tri(vWP, wN, .045), n2 = tri(vWP, wN, .21);
          float flatness = smoothstep(.62, .86, wN.y + (n2.r - .5) * .3);
          float rip = sin((vWP.x * .8 + vWP.z * .35 + n1.r * 14.) * 3.4) * .5 + .5;
          vec3 sand = mix(uSandB, uSandA, clamp(n1.r * .9 + rip * .22 + n2.a * .1, 0., 1.));
          vec3 rock = uRock * (.45 + n2.b * .9) * (.7 + n1.r * .6);
          rock = mix(rock, uMoss * (.5 + n2.r), smoothstep(.42, .62, n1.b * .6 + n1.r * .35 + wN.y * .15) * .75);
          sand = mix(sand, uMoss * (.55 + n2.r * .7), smoothstep(.53, .68, n1.r + n2.r * .18) * .7);
          diffuseColor.rgb *= mix(rock, sand, flatness);
          gB = gH = mix(n2.b * .55 + n1.b * .8, rip * .045 + n2.r * .05, flatness);
          gWet = uAir * smoothstep(uSurf + 1.25, uSurf + .35, vWP.y + (n1.r - .5) * .9); diffuseColor.rgb *= mix(1., .6, gWet * smoothstep(uSurf - .6, uSurf, vWP.y));` : ''}
        ${bump ? `{ vec3 bp = vWP${gr3}${flow ? ' + uTime * vec3(.22, 0., .13)' : ''}; vec4 b1 = tri(bp, wN, ${(.35 * bump).toFixed(3)}); vec4 b2 = tri(bp, wN, ${(1.1 * bump).toFixed(3)}); gB = gH = (b1.b * .3 + b2.r * .12) / ${bump.toFixed(2)}; diffuseColor.rgb *= .55 + b1.r * .6 + b2.b * .3; }` : ''}
        ${pave ? `float pvF = smoothstep(75., 18., length(vWP - cameraPosition)), pvW = puddle(vWP) * step(.8, wN.y); vec2 pvS = stones(vWP, wN); { vec4 d1 = tri(vWP, wN, .06), d2 = tri(vWP, wN, .5); diffuseColor.rgb *= mix(.82, (.66 + pvS.y * .5) * mix(.42, 1., pvS.x), pvF) * (.62 + d1.r * .5 + d2.b * .22); diffuseColor.rgb *= 1. - pvW * .55; }` : ''}
        ${mottle ? `{ float mm = tri(vOP + 3., normalize(vOP + .001), uMs).r; float m2 = tri(vOP, normalize(vOP + .001), uMs * 3.).b; diffuseColor.rgb = mix(diffuseColor.rgb, uM, smoothstep(.5, .6, mm * .75 + m2 * .25)); gH += m2 * .02; }` : ''}`)
      .replace('#include <alphamap_fragment>', `#include <alphamap_fragment>
        ${skin ? 'diffuseColor.rgb = mix(diffuseColor.rgb, uSkin.rgb * (.06 + dot(diffuseColor.rgb, vec3(.3, .59, .11)) * 2.2), uSkin.a);' : ''}`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        ${ground ? 'roughnessFactor = mix(roughnessFactor, .32, gWet * .8);' : ''}${pave ? 'roughnessFactor = mix(roughnessFactor, .07, pvW);' : ''}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        ${pave ? `{ vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx); float det = dot(sx, r1); vec2 dh = vec2(stones(vWP + dFdx(vWP), wN).x, stones(vWP + dFdy(vWP), wN).x) - pvS.x; vec3 pn = abs(det) * normal - sign(det) * (dh.x * r1 + dh.y * r2) * ${pave[3].toFixed(3)}; float pl = length(pn); if (pl > 1e-12 && pl < 1e6) normal = normalize(mix(normal, pn / pl, smoothstep(60., 14., length(vViewPosition)) * (1. - pvW)) + normal * 1e-3); }` : ''}
        ${(ground || bump || mottle) ? `{ vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition); vec3 r1 = cross(sy, normal), r2 = cross(normal, sx); float det = dot(sx, r1);
          vec2 dh = vec2(dFdx(gH), dFdy(gH));
          ${ground || bump ? `if (uFine > .5) { vec3 rp = vWP${gr3}${flow ? ' + uTime * vec3(.22, 0., .13)' : ''}; dh = vec2(relief(rp + dFdx(vWP)${gr3}, wN, ${ground ? 'flatness' : '0.'}), relief(rp + dFdy(vWP)${gr3}, wN, ${ground ? 'flatness' : '0.'})) - gB; } // the built-in difference is shared by 2x2 pixels, which shows as combing and sparks` : ''}
          vec3 gr = sign(det) * (dh.x * r1 + dh.y * r2)${flow ? ' * .35' : ''}; float fade = smoothstep(55., 12., length(vViewPosition)); vec3 pn = abs(det) * normal - gr; float pl = length(pn); if (pl > 1e-12 && pl < 1e6) normal = normalize(mix(normal, pn / pl, fade) + normal * 1e-3); } // slivers have no usable derivatives, and one NaN pixel blackens the frame through bloom` : ''}`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        { float ca = ripples(vWP) * uCaustic * smoothstep(-.1, .7, wN.y) * smoothstep(70., 15., length(vWP - cameraPosition)); reflectedLight.directDiffuse *= mix(.72 + ca, 1., uAir * smoothstep(uSurf - .7, uSurf + .1, vWP.y)); }
        ${leaf ? `{ vec3 vd = normalize(vWP - cameraPosition); float tr = pow(max(dot(vd, uSunV) * .5 + .5, 0.), 3.); vec3 thru = ${clear ? 'vec3(1.5, 1.08, .3) * (.2 + pow(tr, 1.6) * 2.3) * mix(.12, 1., smoothstep(uSurf - 27., uSurf - 7., vWP.y))' : 'uGlow * tr'}; reflectedLight.directDiffuse += diffuseColor.rgb * thru * ${(+leaf).toFixed(2)}; }` : ''}`)
      .replace('#include <opaque_fragment>', `
        ${rim ? `{ float fr = pow(1. - clamp(dot(normalize(vViewPosition), normal), 0., 1.), 3.); outgoingLight += mix(uGlow, uMid, .35) * fr * ${(+rim).toFixed(2)}; }` : ''}
        ${glowN ? `outgoingLight *= 1. + ${(+glowN).toFixed(2)} * (sin(uTime * 2. + vWP.x + vWP.z) * .5 + .5);` : ''}
        ${flash ? 'outgoingLight = mix(outgoingLight, uFlash.rgb, uFlash.a);' : ''}
        #include <opaque_fragment>
        gl_FragColor.rgb = inWater(gl_FragColor.rgb, vWP, cameraPosition);`);
    if (rides) { sh.vertexShader = sh.vertexShader.replace('varying vec3 vWP, vWN, vOP;', 'varying vec3 vWP, vWN, vOP, vOff;').replace('vWP = (modelMatrix * wp4).xyz;', 'vWP = (modelMatrix * wp4).xyz; vOff = modelMatrix[3].xyz;'); sh.fragmentShader = sh.fragmentShader.replace('varying vec3 vWP, vWN, vOP;', 'varying vec3 vWP, vWN, vOP, vOff;').replace(/\b(tri|stones|puddle)\(vWP\b/g, '$1(vWP - vOff').replace(/vec3 (bp|rp) = vWP\b/g, 'vec3 $1 = (vWP - vOff)'); }
  };
  return mat;
}
export const std = (color, o = {}, a = {}) => aqua(new THREE.MeshStandardMaterial({ color, roughness: .75, ...o }), a);

export function makeSky() {
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: U, vertexShader: `varying vec3 d; void main(){ d = position; vec4 p = projectionMatrix * mat4(mat3(modelViewMatrix)) * vec4(position, 1.); gl_Position = p.xyww; }`, fragmentShader: WATER + `varying vec3 d; void main(){ vec3 n = normalize(d); gl_FragColor = vec4(uUp > .5 ? airSky(vec3(n.x, max(n.y, 0.), n.z)) : waterCol(n), 1.); }` });
  const s = new THREE.Mesh(new THREE.SphereGeometry(100, 32, 24), m); s.frustumCulled = false; s.renderOrder = -10; return s;
}

export function makeSurface() {
  const m = new THREE.ShaderMaterial({
    side: THREE.DoubleSide, transparent: true, depthWrite: false, uniforms: U,
    vertexShader: `varying vec3 w; void main(){ w = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`,
    fragmentShader: WATER + `varying vec3 w; void main(){
      vec3 v = w - cameraPosition; float d = length(v); vec3 dir = v / d;
      vec2 a = texture2D(uNoise, w.xz * .018 + uTime * .012).rb - .5, b = texture2D(uNoise, w.xz * .05 - uTime * vec2(.02, .013)).rb - .5;
      vec3 n = normalize(vec3(a.x * .9 + b.x * .7, 1., a.y * .9 + b.y * .7));
      float c = abs(dot(dir, n)), win = smoothstep(.5, .74, c + (a.x + b.y) * .35);
      float web = caust(vec3(w.x, 0., w.z) * .8);
      vec3 col = mix(uMid * .75, uGlow * 1.35, win) + uGlow * web * (.16 + win * .55);
      col += uGlow * 5. * pow(max(dot(normalize(dir + vec3(n.x, 0., n.z) * .35), uSunV), 0.), 60.);
      gl_FragColor = vec4(mix(col, waterCol(dir), 1. - exp(-pow(d * uFogD * .75, 1.3))), .93); }`,
  });
  const s = new THREE.Mesh(new THREE.PlaneGeometry(600, 600).rotateX(Math.PI / 2), m); s.frustumCulled = false; return s;
}

export function makeShafts(n = 34) {
  const g = new THREE.InstancedBufferGeometry(); const q = new THREE.PlaneGeometry(1, 1); g.index = q.index; g.attributes.position = q.attributes.position; g.attributes.uv = q.attributes.uv;
  const r = rng(3), a = new Float32Array(n * 4); for (let i = 0; i < n; i++) { a[i * 4] = r() * 90; a[i * 4 + 1] = r() * 90; a[i * 4 + 2] = 1.2 + r() * r() * 6; a[i * 4 + 3] = r() * 50; }
  g.setAttribute('aS', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = n;
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { ...U, uAmt: { value: 1 } },
    vertexShader: `attribute vec4 aS; uniform vec3 uSun, uHero; varying vec2 vU; varying float vF, vS; varying vec3 w;
      void main(){ vU = uv; vS = aS.w; vec3 c = uHero; vec2 o = mod(aS.xy - c.xz + 45., 90.) - 45. + c.xz; vec3 mid = vec3(o.x, c.y + 8., o.y); vec3 ax = normalize(uSun);
      vec3 side = normalize(cross(ax, mid - cameraPosition)); w = mid + ax * position.y * 46. + side * position.x * aS.z; vec2 dd = o - c.xz;
      vF = smoothstep(45., 28., length(dd)) * smoothstep(3., 14., length(mid.xz - cameraPosition.xz)); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`,
    fragmentShader: `uniform sampler2D uNoise; uniform float uTime, uAmt, uAir, uSurf; uniform vec3 uGlow; varying vec2 vU; varying float vF, vS; varying vec3 w;
      void main(){ float e = smoothstep(0., .5, vU.x) * smoothstep(1., .5, vU.x); float st = texture2D(uNoise, vec2(vU.x * .16 + vS + uTime * .006, vS * .3 + uTime * .013)).r;
      if (uAir > .5 && w.y > uSurf) discard; float a = e * smoothstep(0., .35, vU.y) * smoothstep(1., .75, vU.y) * smoothstep(.36, .72, st) * vF * .2 * uAmt; gl_FragColor = vec4(uGlow * a, 1.); }`,
  });
  const s = new THREE.Mesh(g, m); s.frustumCulled = false; s.renderOrder = 5; return s;
}

export function makeSnow(n = 5000) {
  const r = rng(9), p = new Float32Array(n * 3), k = new Float32Array(n); for (let i = 0; i < n; i++) { p[i * 3] = r() * 44; p[i * 3 + 1] = r() * 44; p[i * 3 + 2] = r() * 44; k[i] = r(); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('k', new THREE.BufferAttribute(k, 1));
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...U, uPx: { value: 900 }, uTint: { value: new THREE.Color(1, 1, 1) } },
    vertexShader: `attribute float k; uniform float uTime, uPx, uAir, uSurf; varying float a; void main(){ vec3 q = position + vec3(sin(uTime * .3 + k * 20.) * .8 + uTime * .22, -uTime * (.12 + k * .2), cos(uTime * .24 + k * 30.) * .8);
      q = mod(q - cameraPosition + 22., 44.) - 22. + cameraPosition; vec4 v = viewMatrix * vec4(q, 1.); float d = -v.z; gl_PointSize = min((.025 + k * k * .06) * uPx / max(d, .1), 26.); a = smoothstep(22., 9., d) * smoothstep(.4, 2.5, d) * (.25 + k * .5); gl_Position = projectionMatrix * v; if (uAir > .5 && q.y > uSurf) gl_Position = vec4(2., 2., 2., 1.); }`,
    fragmentShader: `uniform vec3 uGlow, uTint; varying float a; void main(){ float d = length(gl_PointCoord - .5); gl_FragColor = vec4(mix(uGlow, uTint, .4) * smoothstep(.5, .1, d) * a * .55, 1.); }`,
  });
  const s = new THREE.Points(g, m); s.frustumCulled = false; s.renderOrder = 6; return s;
}

/** One pool for glow (0), bubbles (1) and ink or silt (2). Premultiplied, so they sort of blend together. */
export class Particles {
  constructor(n = 1600) {
    this.n = n; this.i = 0; this.life = new Float32Array(n); this.max = new Float32Array(n); this.vel = new Float32Array(n * 3); this.opt = new Float32Array(n * 3);
    const g = this.g = new THREE.BufferGeometry(); this.pos = new Float32Array(n * 3); this.col = new Float32Array(n * 4); this.dat = new Float32Array(n * 2);
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); g.setAttribute('col', new THREE.BufferAttribute(this.col, 4)); g.setAttribute('dat', new THREE.BufferAttribute(this.dat, 2));
    const m = this.mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { ...U, uPx: { value: 900 } },
      vertexShader: `attribute vec4 col; attribute vec2 dat; uniform float uPx; varying vec4 c; varying float k; varying vec3 w; void main(){ c = col; k = dat.y; w = position; vec4 v = viewMatrix * vec4(position, 1.); gl_PointSize = min(dat.x * uPx / max(-v.z, .3), 420.); gl_Position = dat.x > 0. ? projectionMatrix * v : vec4(2., 2., 2., 1.); }`,
      fragmentShader: `uniform vec3 uGlow; uniform sampler2D uNoise; uniform float uTime; varying vec4 c; varying float k; varying vec3 w; void main(){ vec2 p = gl_PointCoord - .5; float d = length(p) * 2.; if (d > 1.) discard;
        if (k < .5) { float g = pow(1. - d, 2.2); gl_FragColor = vec4(c.rgb * g * c.a * 2.2, 0.); }
        else if (k < 1.5) { float r = smoothstep(.62, .92, d) * smoothstep(1., .93, d); float h = smoothstep(.2, .02, length(p - vec2(-.17, -.17))); float a = (r * .75 + h + .05) * c.a; gl_FragColor = vec4((uGlow * .7 + c.rgb * .5) * a, a * .3); }
        else { float n = texture2D(uNoise, p * .22 + w.xz * .1 + uTime * .01).r; float a = smoothstep(1., .15, d + (n - .5) * .9) * c.a; gl_FragColor = vec4(c.rgb * a, a); } }`,
    });
    this.mesh = new THREE.Points(g, m); this.mesh.frustumCulled = false; this.mesh.renderOrder = 7;
  }
  emit(x, y, z, vx, vy, vz, size, color, life, kind = 0, o = {}) {
    if (kind === 1 && U.uAir.value && y > U.uSurf.value) { o = { ...o, g: -15 }; vy += 2.5; size *= .8; } // out of the water there are no bubbles, only spray
    const i = this.i; this.i = (i + 1) % this.n; const a = i * 3; this.pos[a] = x; this.pos[a + 1] = y; this.pos[a + 2] = z; this.vel[a] = vx; this.vel[a + 1] = vy; this.vel[a + 2] = vz;
    C.set(color); this.col[i * 4] = C.r; this.col[i * 4 + 1] = C.g; this.col[i * 4 + 2] = C.b; this.life[i] = this.max[i] = life; this.dat[i * 2] = size; this.dat[i * 2 + 1] = kind; this.opt[a] = size; this.opt[a + 1] = o.g ?? (kind === 1 ? 3 : 0); this.opt[a + 2] = o.grow || 0;
  }
  burst(p, n, o = {}) {
    const { speed = 5, size = .3, color = 0xffffff, life = .6, kind = 0, up = 0, spread = .2, ...rest } = o;
    for (let i = 0; i < n; i++) { const t = Math.random() * 6.283, y = Math.random() * 2 - 1, q = Math.sqrt(1 - y * y), s = speed * (.35 + Math.random() * .8); this.emit(p.x + (Math.random() - .5) * spread, p.y + (Math.random() - .5) * spread, p.z + (Math.random() - .5) * spread, Math.cos(t) * q * s, y * s + up, Math.sin(t) * q * s, size * (.5 + Math.random() * .8), color, life * (.6 + Math.random() * .7), kind, rest); }
  }
  update(dt) {
    const f = Math.exp(-2.4 * dt);
    for (let i = 0; i < this.n; i++) {
      if (this.life[i] <= 0) continue; const a = i * 3; this.life[i] -= dt; const t = Math.max(0, this.life[i] / this.max[i]);
      this.vel[a] *= f; this.vel[a + 1] = this.vel[a + 1] * f + this.opt[a + 1] * dt; this.vel[a + 2] *= f;
      this.pos[a] += this.vel[a] * dt; this.pos[a + 1] += this.vel[a + 1] * dt; this.pos[a + 2] += this.vel[a + 2] * dt;
      if (U.uAir.value && this.dat[i * 2 + 1] === 1 && this.opt[a + 1] > 0 && this.pos[a + 1] > U.uSurf.value) this.life[i] = 0; this.col[i * 4 + 3] = Math.min(1, t * 2); this.dat[i * 2] = this.life[i] <= 0 ? 0 : this.opt[a] * (this.opt[a + 2] ? 1 + (1 - t) * this.opt[a + 2] : .4 + t * .6);
    }
    for (const k in this.g.attributes) this.g.attributes[k].needsUpdate = true;
  }
}
const C = new THREE.Color();

/** Expanding shock rings and slash arcs. */
export class Rings {
  constructor(scene) {
    this.list = []; const geo = new THREE.RingGeometry(.72, 1, 64, 1).rotateX(-Math.PI / 2), arc = new THREE.RingGeometry(.45, 1, 32, 1, Math.PI * .1, Math.PI * .8).rotateX(Math.PI / 2); // the swing opens towards +z, which is where a hero looks
    for (let i = 0; i < 18; i++) {
      const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Color() }, a: { value: 1 }, inr: { value: .72 } },
        vertexShader: 'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform vec3 c; uniform float a, inr; varying vec3 p; void main(){ float r = (length(p.xz) - inr) / (1. - inr); gl_FragColor = vec4(c * a * smoothstep(0., .8, r) * smoothstep(1., .9, r) * 2.2, 1.); }' });
      const me = new THREE.Mesh(i < 12 ? geo : arc, m); me.visible = false; me.frustumCulled = false; me.renderOrder = 8; scene.add(me); this.list.push({ me, m, t: 0, arc: i >= 12 });
    }
  }
  spawn(p, r0, r1, time, color, o = {}) {
    const e = this.list.filter(e => e.arc === !!o.arc).sort((a, b) => a.t - b.t)[0]; Object.assign(e, { t: time, max: time, r0, r1 });
    e.me.position.set(p.x, p.y + (o.y ?? .12), p.z); e.me.rotation.set(o.tilt || 0, o.yaw || 0, o.roll || 0, 'YXZ'); e.m.uniforms.c.value.set(color); e.m.uniforms.inr.value = o.arc ? .45 : .72; e.me.visible = true;
  }
  update(dt) { for (const e of this.list) if (e.t > 0) { e.t -= dt; const k = 1 - Math.max(0, e.t / e.max), q = 1 - (1 - k) ** 2; e.me.scale.setScalar(e.r0 + (e.r1 - e.r0) * q); e.m.uniforms.a.value = 1 - k; if (e.t <= 0) e.me.visible = false; } }
}

const FINAL = {
  uniforms: { tDiffuse: { value: null }, uTime: U.uTime, uImpact: { value: 0 }, uInk: { value: .2 }, uHurt: { value: 0 }, uFade: { value: 0 }, uAsp: { value: 1.7 }, uC: { value: new THREE.Vector2(.5, .5) }, uExp: { value: 1 }, uRush: { value: 0 }, uHaze: { value: 0 } },
  vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }',
  fragmentShader: /* glsl */`uniform sampler2D tDiffuse; uniform float uTime, uImpact, uHurt, uFade, uAsp, uExp, uRush, uInk, uHaze; uniform vec2 uC; varying vec2 v;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    vec3 aces(vec3 x){ return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
    void main(){
      vec2 c = v - .5; float r2 = dot(c, c); vec2 uv = v + vec2(sin(v.y * 9. + uTime * .9), cos(v.x * 8. + uTime * .8)) * .0011 * smoothstep(.02, .3, r2) + uHaze * .005 * vec2(sin(v.y * 46. + uTime * 3.), cos(v.x * 38. - uTime * 2.4));
      float ca = r2 * .006 + uHurt * .006 + uRush * r2 * .02;
      vec3 col = vec3(texture2D(tDiffuse, uv + c * ca).r, texture2D(tDiffuse, uv).g, texture2D(tDiffuse, uv - c * ca).b);
      col = aces(col * uExp * .82); col = pow(col, vec3(1. / 2.2));
      col = mix(col, col * col * (3. - 2. * col), .35); float l = dot(col, vec3(.3, .59, .11)); col = mix(vec3(l), col, 1.16);
      col *= 1. - smoothstep(.16, .62, r2) * .5;
      col = mix(col, vec3(.75, .06, .1), uHurt * smoothstep(.05, .5, r2) * .75);
      if (uImpact > .01) { vec2 d = (v - uC) * vec2(uAsp, 1.); float an = atan(d.y, d.x), ln = step(.62, h(vec2(floor(an * 26.), 3.))) * smoothstep(.16, .5, length(d)); float ink = step(uInk, l); vec3 two = mix(vec3(.04, .07, .14), vec3(1., .96, .88), abs(ink - ln)); col = mix(col, two, step(.5, uImpact) * .86); }
      col *= 1. - uFade; gl_FragColor = vec4(col + (h(v * 913. + fract(uTime)) - .5) / 160., 1.); }`,
};

/** Falls back a step at a time when frames run long. The game always runs; only the finish changes. */
export const TIERS = [
  { name: 'Low', px: .6, msaa: 0, bloom: false, shadow: 0, shafts: 8, snow: 300 },
  { name: 'Medium', px: .85, msaa: 0, bloom: true, shadow: 1024, shafts: 18, snow: 800 },
  { name: 'High', px: 1, msaa: 4, bloom: true, shadow: 2048, shafts: 34, snow: 3600, fine: true },
  { name: 'Ultra', px: 1.5, msaa: 4, bloom: true, shadow: 4096, shafts: 34, snow: 5000, fine: true },
];

export class Gfx {
  constructor(canvas) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.info.autoReset = true;
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(62, 1, .12, 420);
    U.uNoise.value = noiseTexture();
    this.sky = makeSky(); this.surface = makeSurface(); this.shafts = makeShafts(); this.snow = makeSnow();
    this.parts = new Particles(); this.rings = new Rings(this.scene);
    this.sun = new THREE.DirectionalLight(0xffffff, 3); this.sun.castShadow = true; const s = this.sun.shadow; s.camera.left = s.camera.bottom = -30; s.camera.right = s.camera.top = 30; s.camera.near = 1; s.camera.far = 110; s.bias = -.0006; s.normalBias = .05;
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1);
    this.scene.add(this.sky, this.surface, this.shafts, this.snow, this.parts.mesh, this.sun, this.sun.target, this.hemi);
    this.shake = 0; this.impact = 0; this.hurt = 0; this.fade = 1; this.fadeTo = 0; this.flashes = true; this.rush = 0;
    this.auto = true; this.tier = 2; this.slow = 0; this.fast = 0; this.pmrem = new THREE.PMREMGenerator(r);
    this.setTier(2); addEventListener('resize', () => this.resize());
  }
  setTier(i) {
    this.tier = i; const t = TIERS[i]; U.uFine.value = i > 1 ? 1 : 0; this.composer?.renderTarget1.dispose(); this.composer?.renderTarget2.dispose();
    const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: t.msaa, depthTexture: new THREE.DepthTexture(4, 4) });
    const c = this.composer = new EffectComposer(this.r, rt); c.renderTarget2.depthTexture = new THREE.DepthTexture(4, 4); /* a cloned depth texture shares its storage, and the sun pass would then read the buffer it is drawing into: a black screen without MSAA */ c.addPass(new RenderPass(this.scene, this.cam)); this.rays?.dispose(); this.rays = null; if (i) { c.addPass(this.rays = new SunRays(this.cam, U)); this.rays.strength = this.rayAmt || 0; } this.focal?.dispose(); this.focal = null; if (t.fine) c.addPass(this.focal = new Lens());
    if (t.bloom) c.addPass(this.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), .42, .75, .92));
    c.addPass(this.final = new ShaderPass(FINAL)); for (const k of ['uTime']) this.final.uniforms[k] = U[k];
    this.sun.castShadow = t.shadow > 0; if (t.shadow) { this.sun.shadow.mapSize.set(t.shadow, t.shadow); this.sun.shadow.map?.dispose(); this.sun.shadow.map = null; }
    this.shafts.geometry.instanceCount = t.shafts; this.snow.geometry.setDrawRange(0, t.snow); this.thin(); this.resize();
  }
  /** Fewer plants on the lower tiers. Instances are in random order, so dropping the tail thins them evenly. */
  thin() { const k = [.35, .7, 1, 1][this.tier]; this.scene.traverse(o => { if (o.userData.full) o.count = Math.ceil(o.userData.full * k); }); }
  resize() {
    const w = innerWidth || 2, h = innerHeight || 2, px = Math.min(devicePixelRatio * Math.min(TIERS[this.tier].px, 1), 2) * Math.max(1, TIERS[this.tier].px);
    this.r.setPixelRatio(px); this.r.setSize(w, h, false); this.composer.setPixelRatio(px); this.composer.setSize(w, h);
    this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); this.final.uniforms.uAsp.value = w / h;
    const f = h * px / (2 * Math.tan(this.cam.fov * Math.PI / 360)); this.snow.material.uniforms.uPx.value = f; this.parts.mat.uniforms.uPx.value = f;
  }
  palette(p, surface) {
    this.ink = p.ink ?? .2; // how dark a pixel must be to count as ink in an impact frame
    U.uDeep.value.set(p.deep); U.uMid.value.set(p.mid); U.uGlow.value.set(p.glow); U.uSun.value.set(...p.sunDir).normalize(); U.uSunV.value.set(...(p.sunSeen || p.sunDir)).normalize(); this.rayAmt = p.rays ?? .5; if (this.rays) this.rays.strength = this.rayAmt; U.uFogD.value = p.fog; U.uCaustic.value = p.caustic; U.uWeb.value.set(...(p.web || [1, .6])); U.uFar.value = p.far || 0; U.uDim.value = p.haze ?? .0038; U.uSurf.value = surface; this.surface.position.y = surface; this.air = !!p.skyA; U.uAir.value = this.air ? 1 : 0; U.uUp.value = 0; this.surface.visible = !this.air; U.uSkyA.value.set(p.skyA || 0); U.uSkyB.value.set(p.skyB || 0);
    this.base = [U.uDeep.value.clone(), U.uMid.value.clone(), U.uGlow.value.clone(), new THREE.Color(p.salt ?? p.mid), p.caustic]; this.sun.color.set(p.sun); this.sunI = this.sun.intensity = p.sunI; this.hemiI = this.hemi.intensity = p.amb; this.hemi.color.copy(U.uMid.value).lerp(U.uGlow.value, .45); this.hemi.groundColor.copy(U.uDeep.value).lerp(new THREE.Color(p.sandB), .35);
    this.shafts.material.uniforms.uAmt.value = this.shaftAmt = p.caustic < .5 ? .35 : 1;
    for (const t of this.baked || []) t.dispose(); this.baked = []; const bake = () => { const t = this.pmrem.fromScene(es, 0, .1, 500); this.baked.push(t); return t.texture; }; /* the target owns the memory, not its texture */ const es = new THREE.Scene(); es.add(new THREE.Mesh(this.sky.geometry, new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: U, vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: this.sky.material.fragmentShader })));
    this.envAir = null; if (this.air) { U.uUp.value = 1; this.envAir = bake(); U.uUp.value = 0; } this.wetHemi = [this.hemi.color.clone(), this.hemi.groundColor.clone()]; this.dryHemi = [U.uSkyA.value.clone().lerp(new THREE.Color(0xffffff), .45), new THREE.Color(p.sandA).multiplyScalar(.6)];
    this.env = bake(); this.scene.environment = this.env; this.scene.environmentIntensity = .55;
  }
  /** Water around the lens: dark inside a cave, greener under the salt line, and blurred right at it. */
  mood(cave, salt, haze) { const b = this.base; U.uDeep.value.copy(b[0]).multiplyScalar(1 - cave * .8); U.uMid.value.copy(b[1]).lerp(b[3], salt * .5).multiplyScalar(1 - cave * .78); U.uGlow.value.copy(b[2]).multiplyScalar(1 - cave * .6); this.shafts.material.uniforms.uAmt.value = this.shaftAmt * (1 - cave); U.uCaustic.value = b[4] * (1 - cave * .85); if (this.rays) this.rays.strength = this.rayAmt * (1 - cave * .8); this.final.uniforms.uHaze.value = haze; }
  /** Is the lens out of the water? Light, sky and reflections all change with it. */
  lens() { const up = this.air && this.cam.position.y > U.uSurf.value ? 1 : 0; if (up === U.uUp.value) return up; U.uUp.value = up; this.scene.environment = up ? this.envAir : this.env; const h = up ? this.dryHemi : this.wetHemi; this.hemi.color.copy(h[0]); this.hemi.groundColor.copy(h[1]); return up; }
  /** One or two frames of stark ink-and-paper, thrown up at the instant of a heavy hit. */
  impactFrame(at, t = .055) { if (!this.flashes) return; const p = at.clone().project(this.cam); this.final.uniforms.uC.value.set(p.x * .5 + .5, p.y * .5 + .5); this.impact = t; }
  /** Who the lens is looking at, in metres. Asked for anew every frame; without it everything is sharp. */
  focus(d, k = 1) { this.fd = d; this.fk = k; }
  /** Draw everything once while the loading screen is up, seen or not. Otherwise the first glimpse of each new thing stutters. */
  warm(...looks) {
    const was = []; this.scene.traverse(o => { if (!o.isLight) was.push([o, o.visible, o.frustumCulled]); }); for (const [o] of was) { o.visible = true; o.frustumCulled = false; } for (const f of looks.length ? looks : [() => { }]) { f(); this.focus(9, .01); this.render(0, 0); } for (const [o, v, f] of was) { o.visible = v; o.frustumCulled = f; }
  }
  render(dt, raw) {
    this.lens();
    U.uTime.value += dt; this.impact -= raw; this.hurt = damp(this.hurt, 0, 4, raw); this.shake = damp(this.shake, 0, 7, raw); this.fade = damp(this.fade, this.fadeTo, 7, raw);
    const u = this.final.uniforms; u.uImpact.value = this.impact > 0 ? 1 : 0; u.uInk.value = this.ink; u.uHurt.value = this.hurt; u.uFade.value = this.fade < .004 ? 0 : this.fade; u.uRush.value = this.rush;
    this.sun.position.copy(U.uHero.value).addScaledVector(U.uSun.value, 55); this.sun.target.position.copy(U.uHero.value);
    const c = this.cam, s = this.shake * (this.sway ?? 1); if (s > .001) { c.position.x += (Math.random() - .5) * s; c.position.y += (Math.random() - .5) * s; c.rotateZ((Math.random() - .5) * s * .05); }
    if (this.focal) { this.focal.enabled = this.fk > 0; this.rays.out.uniforms.focus.value.set(this.fd || 9, this.fk || 0); this.fk = 0; }
    this.composer.render(raw);
    if (this.auto && raw < .25) { // step down after ~1.5 s of slow frames, never flip back and forth
      if (raw > 1 / 42) this.slow += raw; else this.slow = Math.max(0, this.slow - raw * 2);
      if (this.slow > 1.5 && this.tier > 0) { this.slow = -2; this.setTier(this.tier - 1); }
    }
  }
}
