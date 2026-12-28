// The Norwegian river: fast green snowmelt seen from the bottom, a leap over a waterfall in the open air, and the fjord it ends in.
import * as THREE from 'three';
import { std, U, WATER } from './gfx.js';
import { make, merge, paint, rock, bark, tube, warp, V } from './flora.js';
import { flow } from './drift.js';
import { rng, lerp, clamp, smooth, noise3 } from './path.js';

const C = c => new THREE.Color(c), T = V(), vc = (o = {}, a = {}) => std(0xffffff, { vertexColors: true, ...o }, a), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
Object.assign(make, {
  /** A spruce, ten metres tall. */
  spruce(seed = 1) {
    const r = rng(seed * 41), L = [bark(tube([V(0, -.6, 0), V(.05, 5, 0), V(0, 9.6, 0)], .24, .04, 8, 7), .3)];
    for (let i = 0; i < 9; i++) { const k = i / 8, R = lerp(2.15, .35, k) * (.88 + r() * .24), g = new THREE.ConeGeometry(R, 1.75, 18, 3, true); warp(g, v => { const a = Math.atan2(v.z, v.x), q = Math.hypot(v.x, v.z) / R, e = 1 + Math.sin(a * 9 + i * 2) * .14 * q + noise3(Math.cos(a) * 2, i + seed * 3, Math.sin(a) * 2) * .3 * q; v.x *= e; v.z *= e; v.y -= q * q * .45; }); g.rotateY(r() * 6); g.translate(0, 1.7 + k * 7.5, 0); L.push(paint(g, (x, y, z) => { const q = Math.hypot(x, z) / R; return C(0x10241a).lerp(C(0x3f6b3a), smooth(.25, 1, q) * (.7 + noise3(x * 2, y * 2, z * 2) * .5)); })); } return merge(L);
  },
  /** River weed: long green ribbons that lie down in the current, pointing the way along -Z, with small white flowers. */
  crowfoot(seed = 1) {
    const r = rng(seed * 23), L = []; for (let i = 0; i < 15; i++) { const l = 2.2 + r() * 2.6, x = (r() - .5) * .8, d = (r() - .5) * 1.1, h = .25 + r() * .9, g = new THREE.PlaneGeometry(.1 + r() * .1, 1, 1, 12); warp(g, v => { const t = .5 - v.y, w = v.x * (1 - t * .55) * (i % 2 ? 1 : 1.5); v.set(x + d * t + Math.sin(t * 7 + i) * .12 * t + w, .05 + h * Math.sin(Math.min(1, t * 2.4) * 1.57) + Math.sin(t * 9 + i * 2) * .07, -t * l); }); L.push(paint(g, (X, y, z) => C(0x12391f).lerp(C(i % 3 ? 0x5fa03c : 0xa3c852), smooth(0, -l, z)))); if (i % 4 === 0) { const f = new THREE.SphereGeometry(.075, 7, 5); f.scale(1, .6, 1); f.translate(x + d * .8, h + .16, -l * .78); L.push(paint(f, 0xfffdf0)); } } return merge(L);
  },
  /** Salmon, or with `spots` a brown trout. */
  salmon(spots) {
    const b = new THREE.SphereGeometry(1, 28, 18); warp(b, v => { const t = Math.max(0, -v.z), f = Math.max(0, v.z); v.x *= .3 * (1 - t * .6) * (1 - f * f * .4); v.y *= .44 * (1 - t * .55) * (1 - f * f * .4); v.z *= 1.35; }); const L = [paint(b, (x, y, z) => spots ? C(0xe8d8a0).lerp(C(0xa8843c), smooth(-.12, .06, y)).lerp(C(0x4a3c1c), smooth(.1, .3, y)).lerp(C(noise3(x * 9, 4, z * 9) > 0 ? 0x1c140c : 0xb83a20), y > -.08 && noise3(x * 13, y * 13, z * 13) > .3 ? .85 : 0) : C(0xf4f6f4).lerp(C(0x8aa4b0), smooth(-.05, .12, y)).lerp(C(0x2a4a58), smooth(.12, .3, y)).lerp(C(0xd8705a), Math.exp(-((y - .06) ** 2) * 160) * .5).lerp(C(0x101c22), y > .1 && noise3(x * 14, y * 14, z * 14) > .34 ? .8 : 0))];
    const fin = p => { const s = new THREE.ShapeGeometry(new THREE.Shape(p.map(q => new THREE.Vector2(...q)))); s.rotateY(-Math.PI / 2); return spots ? paint(s, 0x5a4420, 0x9a7a3c) : paint(s, 0x38525e, 0x7a939c); }; L.push(fin([[-1.2, .05], [-1.95, .62], [-1.72, 0], [-1.95, -.62], [-1.2, -.05]]), fin([[.2, .38], [-.1, .76], [-.42, .32]]), fin([[-.2, -.36], [-.5, -.62], [-.56, -.28]])); for (const s of [-1, 1]) { const e = new THREE.SphereGeometry(.07, 10, 8); e.translate(s * .2, .1, 1.02); L.push(paint(e, 0x0a0c0e)); } return merge(L);
  },
  /** Mountains around a fjord: heather and forest below, bare rock, then snow. One unit is the height of the top. */
  fjell(seed = 1) {
    const g = new THREE.PlaneGeometry(2.6, 2.6, 56, 56).rotateX(-Math.PI / 2); warp(g, v => { const q = Math.hypot(v.x, v.z) / 1.3, n = 1 - Math.abs(noise3(v.x * 1.7 + seed * 7, seed, v.z * 1.7)) * 1.5, m = noise3(v.x * 4 + seed, 5, v.z * 4) * .16 + noise3(v.x * 9, seed, v.z * 9) * .07; v.y = Math.max(0, 1 - q) ** .8 * (.66 + n * .42 + m) - .06; });
    const n = g.attributes.normal, r = seed * 2.4; return paint(g, (x, y, z, i) => { const up = n.getY(i), k = noise3(x * 6, seed, z * 6) * .1, c = C(0x2c4a2e).lerp(C(0x6a7a42), smooth(.12, .34, y + k)).lerp(C(0x767c84), Math.max(smooth(.74, .5, up), smooth(.36, .5, y + k))).lerp(C(0xf6fafd), smooth(.5, .62, y + k * 1.6) * smooth(.3, .62, up)); const a = Math.sin(Math.atan2(z, x) * 7 + r); return c.lerp(C(0xffffff), a > .994 && y < .5 && y > .03 ? .9 : 0); });
  },
});

/** The lip of the fall: the last metre of the river. */
const lip = W => W.def.downs.find(([a, b]) => W.path.floor(a) > W.def.surface && W.path.floor(b) < W.def.surface)[0];
const STREAK = `float streak(vec2 q){ return texture2D(uNoise, vec2(q.x * .13, q.y * .021)).r * .55 + texture2D(uNoise, vec2(q.x * .31 + .4, q.y * .047)).r * .45; }`;

/** The river's own surface. It runs downhill, ten metres above the bed, so it can't be the flat one that every other dive has. */
export class River {
  constructor(W) {
    const p = W.path, end = this.end = lip(W); this.W = W; this.S = W.def.surface; const Y = this.Y = []; for (let s = 0; s <= end + 2; s++) { let y = 0; for (let k = -7; k <= 7; k++) y += p.floor(clamp(s + k, 0, end)); Y.push(y / 15 + lerp(10, 4.2, smooth(end - 10, end, s))); }
    const P = [], F = [], I = [], NU = 10; for (let i = 0, n = Math.ceil((end + 34) / 2); i <= n; i++) { const s = Math.min(end + .4, i * 2 - 34), q = p.at(Math.max(0, s)), d = Math.min(0, s), half = p.width(Math.max(0, s)) + 15, y = this.y(s) - d * .3; for (let j = 0; j <= NU; j++) { const u = lerp(-half, half, j / NU); P.push(q.x + Math.cos(q.a) * u + Math.sin(q.a) * d, y, q.z + Math.sin(q.a) * u - Math.cos(q.a) * d); F.push(s, u); if (i < n && j < NU) { const o = i * (NU + 1) + j; I.push(o, o + 1, o + NU + 1, o + 1, o + NU + 2, o + NU + 1); } } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('f', new THREE.Float32BufferAttribute(F, 2)); g.setIndex(I);
    const m = new THREE.ShaderMaterial({ side: 2, uniforms: U, vertexShader: `attribute vec2 f; uniform float uTime; varying vec2 v; varying vec3 w; void main(){ v = f; w = position; w.y += sin(f.x * .55 - uTime * 3.4 + f.y * .3) * .22 + sin(f.x * .21 - uTime * 2. - f.y * .5) * .3; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`,
      fragmentShader: WATER + STREAK + `varying vec2 v; varying vec3 w; void main(){ vec3 dir = w - cameraPosition; float d = length(dir); dir /= d; vec2 q = vec2(v.y, v.x - uTime * 7.); float s = streak(q * 1.3), f = texture2D(uNoise, vec2(v.y * .19, (v.x - uTime * 7.6) * .06)).r, web = caust(vec3(w.x, 0., w.z) * .8 - vec3(0., 0., uTime));
        float win = smoothstep(.25, .85, abs(dir.y) + (s - .5) * .5); vec3 c = mix(uMid * .85, uGlow * 1.25, win) + uGlow * web * (.12 + win * .4); c = mix(c, vec3(1.) * (.8 + f * .4), smoothstep(.55, .74, s * .7 + f * .4) * .75); c += uGlow * 3. * pow(max(dot(dir, uSunV), 0.), 40.);
        if (gl_FrontFacing) c = mix(vec3(.3, .62, .6), vec3(1.), smoothstep(.42, .66, s * .6 + f * .5)); else c = mix(c, waterCol(dir), 1. - exp(-pow(d * uFogD * .8, 1.3))); gl_FragColor = vec4(c, 1.); }` });
    const me = this.me = new THREE.Mesh(g, m); me.frustumCulled = false; W.g.add(me);
  }
  y(s) { return this.Y[clamp(Math.round(s), 0, this.Y.length - 1)]; }
  /** Is this point still in the river, before the edge? */
  in(s, y) { return s < this.end + .6 && y > this.S; }
  /** How high the lens may go here. */
  cap(pos) { const s = this.W.path.nearest(pos.x, pos.z).s; return this.in(s, pos.y) ? this.y(s) - .7 : null; }
  /** Under the river, in the air over the fjord, or in the fjord: each has its own surface, and the light follows it. */
  lens(gfx) { const c = gfx.cam.position, s = this.W.path.nearest(c.x, c.z).s, on = this.in(s + 6, c.y); /* the last few metres already look out into the open */ gfx.air = !on; U.uAir.value = on ? 0 : 1; U.uSurf.value = on ? this.y(s) : this.S; this.W.sea.me.visible = !on; this.me.visible = c.y > this.S - 4; }
}

/** The big drop: two sheets of white water arching out over the fjord, and what they do to it. */
export class Fall {
  constructor(W) {
    const p = W.path, s = this.s = lip(W), S = W.def.surface, y = p.floor(s) + .4, half = p.width(s) + 1.6, L = [], g = new THREE.PlaneGeometry(1, 1, 30, 34), q = g.attributes.position, h = y - S, a = p.at(s).a; this.W = W; this.t = 0; this.done = false; const full = Math.sqrt(2 * (h + 5) / 22);
    for (const k of [0, 1]) { const e = g.clone(), P = e.attributes.position; for (let i = 0; i < q.count; i++) { const u = q.getX(i) * 2 * half, t = (.5 - q.getY(i)) * full, w = p.P(s, u * (1 + t * .06)), f = -.2 + t * (5.2 - k * 1.7) + noise3(u * .5, k, 1) * t * .9; P.setXYZ(i, w.x + Math.sin(a) * f, y + k * 3.4 * Math.max(0, 1 - Math.abs(u) / half * .3) - 11 * t * t, w.z - Math.cos(a) * f); } L.push(e); }
    const m = new THREE.ShaderMaterial({ transparent: true, side: 2, depthWrite: false, uniforms: U, vertexShader: 'varying vec2 v; varying vec3 w; void main(){ v = uv; w = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: WATER + STREAK + `varying vec2 v; varying vec3 w; void main(){ if (w.y < uSurf + .05) discard; float y = 1. - v.y, x = v.x * ${(half * 2).toFixed(1)}; vec2 q = vec2(x * 1.6, sqrt(y) * 46. - uTime * 21.); float s = streak(q), f = texture2D(uNoise, vec2(x * .33, sqrt(y) * 1.9 - uTime * .95)).r; float k = s * .6 + f * .5, e = smoothstep(0., .05, v.x) * smoothstep(1., .95, v.x);
      vec3 c = mix(vec3(.42, .72, .74), vec3(1.), smoothstep(.36, .62, k + y * .18)); float d = length(w - cameraPosition); c = mix(c, uSkyB, 1. - exp(-pow(d * .0038, 1.5))); gl_FragColor = vec4(c, e * clamp(smoothstep(.3, .58, k + .12 - y * .06) + .22, 0., 1.) * smoothstep(3., 13., d)); }` });
    for (const e of L) { const me = new THREE.Mesh(e, m); me.renderOrder = 3; me.frustumCulled = false; W.g.add(me); }
    const far = full * 5; this.foot = p.P(s, 0); this.foot = V(this.foot.x + Math.sin(a) * far, S, this.foot.z - Math.cos(a) * far); this.a = a; this.half = half;
    const disc = new THREE.Mesh(new THREE.CircleGeometry(1, 48).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, side: 2, depthWrite: false, uniforms: U, vertexShader: 'varying vec2 v; varying vec3 w; void main(){ v = position.xz; w = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }', fragmentShader: WATER + `varying vec2 v; varying vec3 w; void main(){ float r = length(v), n = texture2D(uNoise, w.xz * .09 - v * uTime * .12).r * .6 + texture2D(uNoise, w.xz * .27 - v * uTime * .2).r * .5; float a = smoothstep(1., .35, r + (n - .5) * .7) * smoothstep(.3 + r * .28, .72, n + (1. - r) * .35); gl_FragColor = vec4(vec3(.95, 1., 1.), a * .95); }` })); disc.scale.set(half * 1.5, 1, 13); disc.rotation.y = -a; disc.position.copy(this.foot).y += .22; disc.renderOrder = 4; W.g.add(disc);
  }
  finish() {} reset() { this.done = false; }
  step(g, dt) {
    const p = g.player, W = this.W, S = W.def.surface, near = Math.abs(p.s - this.s) < 75; if (!near) return; const X = Math.cos(this.a), Z = Math.sin(this.a), P = g.gfx.parts;
    for (let i = 0; i < 3; i++) if (Math.random() < dt * 45) { const u = (Math.random() * 2 - 1) * this.half, f = (Math.random() - .3) * 5, x = this.foot.x + X * u + Z * f, z = this.foot.z + Z * u - X * f; if (Math.random() < .3) P.emit(x, S + .3, z, (Math.random() - .5) * 3, 1 + Math.random() * 4, (Math.random() - .5) * 3, .4 + Math.random() * .8, 0xe8f6f8, 1.1, 2, { grow: 1 }); P.emit(x, S - 1 - Math.random() * 9, z, (Math.random() - .5) * 3, -2, (Math.random() - .5) * 3, .2 + Math.random() * .45, 0xf4ffff, 1.8, 1); }
    if ((this.t -= dt) <= 0) { this.t = 1.9; g.sound.play('surf', clamp(1.15 - Math.abs(p.s - this.s) / 60, .1, 1)); }
    if (!this.done && p.s > this.s + .8 && p.s < this.s + 14 && g.state === 'play' && p.pos.y > S) { this.done = true; g.slow = 1; g.gfx.shake = .5; g.input.rumble(.6, .9, 500); }
    if (p.pos.y < S && p.pos.y > S - 5 && p.vel.y < -6) for (let i = 0; i < 6; i++) P.emit(p.pos.x + Math.random() * 2 - 1, p.pos.y + 1 + Math.random() * 2, p.pos.z + Math.random() * 2 - 1, 0, 2, 0, .25 + Math.random() * .4, 0xffffff, 1.4, 1);
  }
}

/** Fast water that carries you down, with stones to steer round and to rest behind, trunks to hop and salmon on their way up. Each thing is [kind, metres in, side]. */
export class Rapids {
  constructor(W, s0, s1, things, geo) {
    Object.assign(this, { W, s0, s1 }); const p = W.path, sm = std(W.def.pal.rock, { roughness: .35 }, { bump: 1.2, rim: .25 }), wood = vc({ roughness: .7, side: 2 }, { bump: 2, rim: .15 }), fish = vc({ roughness: .25, metalness: .3, side: 2 }, { rim: .5 }), r = rng(s0); this.stones = []; this.trunks = []; this.balls = [];
    for (const [kind, d, u = 0] of things) {
      const s = s0 + d, q = p.P(s, u), y = p.floor(s);
      if (kind === 'stone') { const R = 1.35, me = W.mesh(geo('boulder9', 1), sm, q.x, y + .25, q.z, r() * 6, R); me.scale.y = R * 1.25; W.solid.push({ x: q.x, z: q.z, r: R * .92, y0: y - 2, y1: y + 1.75 }); this.stones.push({ s, u, x: q.x, z: q.z, y, R, hit: 0 }); W.eddies.push([s, u]); }
      else if (kind === 'trunk') { const w = p.width(s) + 3, a = p.P(s, -w), b = p.P(s, w), mid = p.P(s, 0), h = .62, me = new THREE.Mesh(bark(tube([V(a.x, y + h + 1.7, a.z), V((a.x + mid.x) / 2, y + h + .1, (a.z + mid.z) / 2), V(mid.x, y + h, mid.z), V((b.x + mid.x) / 2, y + h + .15, (b.z + mid.z) / 2), V(b.x, y + h + 1.4, b.z)], .46, .34, 26, 12), .6), wood); me.castShadow = me.receiveShadow = true; W.g.add(me); this.trunks.push({ s, y: y + h, hit: 0 }); }
      else { const me = W.mesh(geo('salmon'), fish, q.x, y, q.z, 0, 1.15); me.rotation.order = 'YXZ'; const b = { me, s, u, y, live: true, t: r() * 9, pos: me.position, off: 0 }; b.target = { pos: me.position, r: 1, owner: { get alive() { return b.live; }, hit: (_, __, o = {}) => { if (!b.live || o.quiet) return false; this.bonk(b); return 'hit'; } } }; this.balls.push(b); }
    }
  }
  bonk(b) { const g = this.game; b.off = 4; b.live = false; b.me.visible = false; g.gain(this.W.dropPearls(b.pos, 2)); g.sound.play('hit', 1, b.pos); g.gfx.parts.burst(b.pos, 20, { speed: 6, size: .35, kind: 1, life: .8, up: 3 }); }
  finish() {} reset() { for (const b of this.balls) b.off = 0; this.last = undefined; }
  step(g, dt) {
    this.game = g; const p = g.player, W = this.W, near = p.s > this.s0 - 50 && p.s < this.s1 + 25; for (const b of this.balls) if (!near) b.me.visible = b.live = false; if (!near) return; const inside = p.s > this.s0 && p.s < this.s1 && g.state === 'play', a = W.path.at(p.s).a, low = p.pos.y < W.path.floor(p.s) + .9;
    if (inside) { if (this.last !== undefined && g.input.device !== undefined) g.cam.yaw -= clamp(wrap(a - this.last), -.2, .2); g.ui.hint('rapids'); if (low && Math.random() < dt * 20) g.gfx.parts.emit(p.pos.x + Math.random() * 1.6 - .8, p.pos.y + .5, p.pos.z + Math.random() * 1.6 - .8, Math.sin(a) * 3, 2 + Math.random() * 3, -Math.cos(a) * 3, .16 + Math.random() * .22, 0xffffff, .6, 1); if ((this.t = (this.t || 0) - dt) <= 0) { this.t = 2.3; g.sound.play('surf', .45); } } this.last = inside ? a : undefined;
    for (const o of this.stones) { o.hit -= dt; if (inside && o.hit <= 0) for (const p of g.up) if (p.s < o.s && p.pos.y < o.y + 1.3 && Math.hypot(p.pos.x - o.x, p.pos.z - o.z) < o.R + p.r + .12 && p.hurt(1, T.set(o.x, p.pos.y, o.z).clone())) { o.hit = 1.5; g.sound.play('heavy', .5, o); } if (Math.random() < dt * 9) g.gfx.parts.emit(o.x - Math.sin(a) * 1.3, o.y + .8, o.z + Math.cos(a) * 1.3, (Math.random() - .5) * 3, 2.4 + Math.random() * 2, (Math.random() - .5) * 3, .2 + Math.random() * .25, 0xffffff, .6, 1); }
    for (const o of this.trunks) { o.hit -= dt; if (inside && o.hit <= 0) for (const p of g.up) if (Math.abs(p.s - o.s) < .75 && p.pos.y < o.y + .42 && p.hurt(1, null)) { o.hit = 1.5; g.sound.play('heavy', .5); } }
    for (const b of this.balls) { // up in a rush, then the river takes them back again, always nose to the current
      if (b.off > 0) { b.off -= dt; continue; } b.live = b.me.visible = true; b.t += dt; const k = b.t * .42 % 1, up = k < .42, s = b.s + (up ? lerp(7, -7, smooth(0, .42, k)) : lerp(-7, 7, smooth(.42, 1, k))), q = W.path.P(s, b.u + Math.sin(b.t * .9) * .9);
      b.pos.set(q.x, W.path.floor(s) + 1.15 + Math.sin(b.t * 1.7) * .3, q.z); b.me.rotation.set(-.16, -q.a + Math.sin(b.t * (up ? 17 : 8)) * (up ? .24 : .12), 0); if (up && Math.random() < dt * 14) g.gfx.parts.emit(b.pos.x, b.pos.y, b.pos.z, 0, 0, 0, .14 + Math.random() * .12, 0xffffff, .7, 1);
      if (g.state === 'play') for (const p of g.up) if (b.live && Math.hypot(b.pos.x - p.pos.x, b.pos.z - p.pos.z) < 1.2 && Math.abs(b.pos.y - p.pos.y - .7) < 1.1) { if (p.vel.y < -1.5 && p.pos.y > b.pos.y + .1) { p.vel.y = 14; p.jumps = 1; p.adash = 1; this.bonk(b); } else if (p.hurt(1, b.pos)) this.bonk(b); } }
  }
}
make.boulder9 = seed => rock(1, seed + 20, .3, .85, 4);

/** Trout behind the stones: nose to the current, hardly moving, until somebody comes too close. */
function trout(W, geo) {
  const r = rng(W.def.seed + 3), p = W.path, L = [], end = lip(W); for (const [s, u] of W.eddies) for (let i = 0; i < 4; i++) L.push({ s: s + 2.2 + r() * 2.6, u: u + (r() - .5) * 1.9, h: .35 + r() * 1.3, o: r() * 6, k: .75 + r() * .6, d: 0 }); for (let s = 14; s < end - 12; s += 11) for (const q of [-1, 1]) { if (p.gapMask(s)) continue; const n = 2 + Math.floor(r() * 3); for (let i = 0; i < n; i++) L.push({ s: s + r() * 3, u: q * (p.width(s) - .6 + r() * 1.6), h: .5 + r() * 1.6, o: r() * 6, k: .6 + r() * .6, d: 0 }); }
  const im = new THREE.InstancedMesh(geo('salmon', 1), vc({ roughness: .35, metalness: .15, side: 2 }, { sway: 'fish', rim: .35 }), L.length), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = V(), Z = V(); im.frustumCulled = false; im.castShadow = true; W.g.add(im); let was = 0;
  W.anim.push(() => { const t = W.t, dt = clamp(t - was, 0, .1), H = U.uHero.value; was = t; im.visible = W.heroS === undefined || W.heroS < end + 5; if (!im.visible) return; L.forEach((f, i) => { const q = p.P(f.s + f.d + Math.sin(t * .7 + f.o) * .35, f.u + Math.sin(t * .5 + f.o) * .3 + f.d * .12), y = W.ground(q.x, q.z) + f.h, near = Math.hypot(q.x - H.x, q.z - H.z); f.d += near < 4.2 ? dt * 13 : -f.d * dt * .35; if (near > 70) { im.setMatrixAt(i, M.makeScale(0, 0, 0)); return; } im.setMatrixAt(i, M.compose(P.set(q.x, y, q.z), Q.setFromEuler(E.set(0, -q.a + (near < 4.2 ? Math.PI : Math.sin(t * 2.3 + f.o) * .09), 0)), Z.setScalar(f.k * .62))); }); im.instanceMatrix.needsUpdate = true; });
}

export function fjord(W, geo) {
  const p = W.path, D = W.def, end = lip(W), r = rng(D.seed + 9), high = [0, 200], deep = [-70, -4], S = D.surface; W.events.push(new Fall(W));
  // The river bed: weed combed flat by the current, mossy stones, sunken timber, and the bubbles that the rapids drag down.
  const wm = vc({ side: 2, roughness: .5 }, { sway: 'fish', leaf: .9 }), B = {}; for (let i = 0; i < 1500; i++) { const s = r() * (end - 3), w = p.width(s), side = r() < .5 ? -1 : 1, u = side * (r() < .45 ? lerp(3.2, w, r()) : w + r() * 6), q = p.P(s, u); if (p.gapMask(s) > 0 || noise3(q.x * .11, 6, q.z * .11) < -.12 || W.solid.some(c => c.r && Math.hypot(c.x - q.x, c.z - q.z) < c.r + .3)) continue; const n = W.normal(q.x, q.z); if (n.y < .35) continue; const m = new THREE.Object3D(); m.position.set(q.x, W.ground(q.x, q.z) - .03, q.z); m.rotation.set(Math.atan2(W.ground(q.x + Math.sin(q.a), q.z - Math.cos(q.a)) - W.ground(q.x, q.z), 1), -q.a + (r() - .5) * .35, 0, 'YXZ'); m.scale.setScalar(.65 + r() * (Math.abs(u) > w ? 1 : .5)); m.updateMatrix(); const k = Math.floor(s / 40) * 3 + i % 3; (B[k] ||= []).push(m.matrix); }
  for (const k in B) { const im = new THREE.InstancedMesh(geo('crowfoot', 1 + k % 3), wm, B[k].length); B[k].forEach((m, i) => im.setMatrixAt(i, m)); im.castShadow = im.receiveShadow = true; if (B[k].length > 14) im.userData.full = B[k].length; im.computeBoundingSphere(); W.chunks.push(im); W.g.add(im); }
  const moss = vc({ side: 2 }, { sway: 'soft', leaf: .8 }), sm = std(D.pal.rock, { roughness: .6 }, { bump: 1, rim: .15 }); W.scatter(geo('grass', 0x1c4422, 0x86b84a, .8), moss, 1300, { u: [-1.5, 9], alt: high, size: [.4, 1.1], steep: .3, shadow: false }); W.scatter(geo('grass', 0x1c4422, 0x9ac45a, .7), moss, 700, { in: true, min: 3, alt: high, size: [.25, .6], shadow: false });
  W.scatter(geo('boulder9', 2), sm, 90, { u: [.4, 9], alt: high, size: [.7, 2.6], steep: .3, lean: .6, y: -.2 }); for (const k of [1, 2]) { W.scatter(geo('rubble', k), vc({ color: C(D.pal.rock).lerp(C(0xffffff), .3), roughness: .5 }), 150, { in: true, alt: high, size: [.5, 1.4], tilt: 1 }); W.scatter(geo('driftwood', k), vc({ roughness: .9 }, { bump: 1 }), 34, { u: [-1.2, 5], alt: high, size: [.9, 2.2], tilt: 1, steep: .4 }); }
  for (const s of [22, 150, 238]) { const q = p.P(s, 0), w = p.width(s) + 7, h = p.floor(s) + 7.2, a = p.P(s - 2, -w), b = p.P(s + 3, w), me = W.mesh(bark(tube([V(a.x, h + 1.5, a.z), V(q.x, h - .3, q.z), V(b.x, h + .8, b.z)], .75, .4, 24, 14), .9), vc({ roughness: .85 }, { bump: 2, rim: .12 }), 0, 0, 0); me.castShadow = true; } // spruces that came down in some old storm, wedged high above the bed
  for (const k of [1, 2, 3]) W.scatter(geo('spruce', k), vc({ side: 2, roughness: .9 }), 26, { s: [end - 34, end], u: [6, 21], size: [.55, 1.35], steep: .42, lean: .06 });
  W.anim.push(() => { const H = U.uHero.value, s = W.heroS ?? 0; if (s > end || H.y < S || Math.random() > .8) return; for (let i = 0; i < 2; i++) { const d = s + Math.random() * 26 - 5, q = p.P(d, (Math.random() * 2 - 1) * p.width(d)), v = 6 + Math.random() * 4; W.gfx.parts.emit(q.x, p.floor(d) + .4 + Math.random() * 6, q.z, Math.sin(q.a) * v, (Math.random() - .5) * 2, -Math.cos(q.a) * v, .06 + Math.random() ** 3 * .24, 0xf4ffff, 1.6, 1); } });
  W.later.push(() => trout(W, geo)); for (const [k, s0, s1, v] of D.items) if (k === 'stream' && p.floor(s0) > S) flow(W, s0, s1, v, false);
  // Mountains on every side, clear of the water you swim in.
  const pts = p.pts.filter((_, i) => i % 40 === 0), cx = pts.reduce((a, q) => a + q.x, 0) / pts.length, cz = pts.reduce((a, q) => a + q.z, 0) / pts.length, mm = vc({ roughness: 1 }), N = 15; for (let i = 0; i < N; i++) { const a = i / N * 6.283 + r() * .2, w = 95 + r() * 45, h = 120 + r() * 85; let d = 60; const X = Math.sin(a), Z = Math.cos(a); while (pts.some(q => Math.hypot(cx + X * d - q.x, cz + Z * d - q.z) < w * 1.3 + 34)) d += 8; const me = W.mesh(geo('fjell', 1 + i % 4), mm, cx + X * d, S - 6, cz + Z * d, r() * 6); me.scale.set(w, h, w); me.castShadow = false; me.receiveShadow = false; }
  // The fjord: sugar kelp on the walls, cold-water coral on the bottom.
  const km = vc({ side: 2, roughness: .5 }, { sway: 'kelp', leaf: 1, clear: 1 }), cm = vc({ roughness: .7 }, { rim: .25 }); for (const k of [1, 2]) W.scatter(geo('sword', k), km, 260, { u: [-1, 13], alt: deep, size: [1.2, 3.4], steep: .3 });
  W.scatter(geo('grass', 0x3a3410, 0xa89a3a, 1.2), moss, 900, { in: true, min: 2.4, alt: deep, size: [.5, 1.1], shadow: false }); for (const k of [1, 2]) W.scatter(geo('fan', k), vc({ side: 2 }, { sway: 'soft', rim: .3 }), 110, { u: [-1.2, 9], alt: deep, size: [.8, 2.2], cols: [0xff6a3a, 0xff9a8a, 0xf4e8e0, 0xe0405a], steep: .3 });
  for (const k of [1, 3]) W.scatter(geo('staghorn', k), cm, 130, { u: [-1.4, 10], alt: deep, size: [.5, 1.5], cols: [0xfff4ec, 0xffc0b0, 0xff8a5a], steep: .3 }); W.scatter(geo('anemone', 46, 1), vc({ side: 2 }, { sway: 'soft', rim: .4 }), 100, { u: [-1.8, 7], alt: deep, size: [.4, 1], cols: [0xfff0e0, 0xff9a5a, 0xd86a8a, 0xb8e08a], steep: .4 });
  W.scatter(geo('star'), std(0xffffff, { roughness: .8 }, { bump: 5, rim: .2 }), 70, { in: true, alt: deep, size: [.2, .5], cols: [0xff6a3a, 0xc83a5a, 0xf2c14e], tilt: 1, lean: .01, arena: true }); for (const k of [1, 2]) W.scatter(geo('rubble', k), vc({ color: C(D.pal.rock).lerp(C(0xffffff), .25), roughness: .92 }), 60, { in: true, alt: deep, size: [.5, 1.3], arena: true, tilt: .8 }); W.scatter(geo('mussels', 1), vc({ roughness: .3 }, { rim: .2 }), 140, { u: [-1.5, 8], alt: deep, size: [.7, 1.7], steep: .2, tilt: .8 });
}
