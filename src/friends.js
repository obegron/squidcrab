// The friendly ones: somebody to talk to in every dive, and the small favour they ask.
import * as THREE from 'three';
import { std, U } from './gfx.js';
import { make, merge, paint, tube, warp, V } from './flora.js';
import './wilds.js';
import './caves.js';
import { ball } from './heroes.js';
import { damp, wrapAngle, noise3, smooth } from './path.js';
import { FRIENDS, THANKS } from './story.js';

const C = c => new THREE.Color(c), T = V(), D = V();
const at = (g, x, y, z) => g.translate(x, y, z), blob = (r, sx, sy, sz, x, y, z, a, b) => { const g = ball(r, 28, 18); g.scale(sx, sy, sz); paint(g, a, b); return at(g, x, y, z); };
/** Big friendly eyes: white, iris, pupil and a glint, looking along +Z and a little outwards. */
const eyes = (x, y, z, r, iris = 0x3a2416, out = .35) => [-1, 1].flatMap(q => { const e = [paint(ball(r, 18, 12), 0xfffdf4), at(blob(r * .74, 1, 1, .5, 0, 0, 0, iris), 0, 0, r * .68), at(blob(r * .46, 1, 1, .5, 0, 0, 0, 0x08060a), 0, 0, r * .86), at(blob(r * .17, 1, 1, .6, 0, 0, 0, 0xffffff), r * .24, r * .3, r * 1.04)]; return e.map(g => at(g.rotateY(q * out), q * x, y, z)); });
const smile = (w, y, z, c = 0x2a1418) => paint(tube([V(-w, y + w * .32, z - w * .3), V(-w * .5, y - w * .05, z), V(0, y - w * .15, z + w * .06), V(w * .5, y - w * .05, z), V(w, y + w * .32, z - w * .3)], .022, .022, 14, 6), c);
/** A crab that is mostly eyes. Knut and Eira share the build. */
export const crabby = (a, b) => { const L = [blob(1, .62, .42, .54, 0, .56, 0, (x, y) => C(0xfff0dc).lerp(C(a), smooth(-.12, .06, y)).lerp(C(b), smooth(.2, .42, y) * .5))]; for (const q of [-1, 1]) { for (let i = 0; i < 3; i++) L.push(paint(tube([V(q * .45, .5, .16 - i * .2), V(q * .88, .74, .22 - i * .3), V(q * 1.08, 0, .28 - i * .42)], .075, .03, 8, 7), a, b)); L.push(paint(tube([V(q * .4, .5, .4), V(q * .66, .52, .7), V(q * .52, .6, .92)], .09, .1, 8, 7), a), blob(.2, .8, .8, 1.15, q * .47, .64, 1.02, b), paint(tube([V(q * .17, .8, .4), V(q * .2, 1.04, .5)], .05, .045, 4, 6), a)); } L.push(...eyes(.2, 1.16, .52, .17, 0x20405a), smile(.17, .58, .56)); return L; };
const horse = (a, b) => { const spine = [V(0, 1.75, .06), V(0, 1.5, -.12), V(0, 1.1, .1), V(0, .7, .08), V(0, .36, -.1), V(0, .1, 0), V(0, .12, .22), V(0, .3, .2), V(0, .28, .08)], g = tube(spine, .3, .05, 60, 16); warp(g, v => { const k = 1 + Math.sin(v.y * 30) * .05 + Math.exp(-((v.y - 1.1) ** 2) * 7) * .28; v.x *= k; v.z += (k - 1) * .22; }); const L = [paint(g, (x, y, z) => C(a).lerp(C(b), smooth(.05, .3, z) * .8 + Math.max(0, Math.sin(y * 30)) * .15))]; L.push(blob(.33, .92, .95, 1.1, 0, 1.86, .1, a), paint(tube([V(0, 1.8, .3), V(0, 1.74, .6), V(0, 1.73, .82)], .13, .1, 8, 10), b)); for (let i = 0; i < 5; i++) { const c = new THREE.ConeGeometry(.055, .24, 6); c.rotateX(-.5 + i * -.32); L.push(paint(at(c, 0, 2.2 - i * .1, .12 - i * .11), 0xffe08a)); } const f = new THREE.CircleGeometry(.3, 14, 0, Math.PI); f.rotateZ(-Math.PI / 2); f.rotateY(Math.PI / 2); L.push(paint(at(f, 0, 1.1, -.12), 0xffe9a8)); L.push(...eyes(.2, 1.95, .26, .13, 0x2a5a3a, .7)); return L; };
const ray = (a, b) => { const g = new THREE.SphereGeometry(1, 48, 24); warp(g, v => { const x = Math.abs(v.x), n = v.z > 0 ? .8 : 1; v.y *= .2 * (1 - x * .75) + .02; v.z = v.z * (1 - x * .62) * n - x * .16; v.x *= 1.2; v.y += x * x * .1; }); const L = [paint(g, (x, y, z) => y < 0 ? C(0xfdf4e2) : C(a).lerp(C(b), noise3(x * 6, 2, z * 6) > .22 ? 1 : 0))]; L.push(paint(tube([V(0, .02, -.8), V(0, .08, -1.5), V(.1, .16, -2.2)], .07, .015, 12, 7), a)); L.push(...eyes(.24, .27, .42, .14, 0x4a3012, .3), smile(.15, .02, .82)); return L; };

/** Models, each about the size of the hero and looking along +Z. */
const BODY = {
  tove() {
    const L = [blob(1, 1.02, .56, 1.24, 0, .62, -.25, (x, y, z) => C(0x2c5230).lerp(C(0xa6a04a), Math.abs(Math.sin(x * 4.4) * Math.sin(z * 3.6 + 1)) > .24 ? .75 : 0).lerp(C(0xf0deaa), smooth(-.02, -.18, y))), blob(1, 1.12, .12, 1.34, 0, .56, -.25, 0x6a5a2a)];
    L.push(paint(tube([V(0, .6, .75), V(0, .8, 1.2), V(0, 1, 1.42)], .26, .24, 8, 12), 0x8a9a58), blob(.4, .92, .9, 1.08, 0, 1.12, 1.6, 0x9aaa62, 0xb8c078), ...eyes(.25, 1.24, 1.8, .14, 0x4a5a20, .55), smile(.18, 1.0, 1.98)); for (const q of [-1, 1]) { const w = new THREE.CapsuleGeometry(.045, .2, 4, 8); w.rotateZ(Math.PI / 2 + q * .35); L.push(paint(at(w, q * .24, 1.44, 1.86), 0xf4f0e0)); } for (let i = 0; i < 7; i++) L.push(paint(tube([V((i - 3) * .07, .84, 1.86), V((i - 3) * .09, .66, 1.9), V((i - 3) * .1, .46 + Math.abs(i - 3) * .06, 1.84)], .035, .01, 5, 5), 0xeef0dc)); return merge(L);
  },
  knut() { const c = new THREE.CylinderGeometry(.66, .72, .4, 36, 1); warp(c, v => { const a = Math.atan2(v.z, v.x), q = Math.hypot(v.x, v.z); if (q > .3 && v.y < 0) { const k = 1 + Math.sin(a * 18) * .06; v.x *= k; v.z *= k; } }); c.rotateX(-.35); return merge([...crabby(0xe8743a, 0xffb070), paint(at(c, 0, 1.02, -.24), 0xc8202c, 0xf04a4a)]); },
  bo() {
    const L = [blob(1, .72, .6, .72, 0, .6, 0, (x, y, z) => C(0xf6f0c0).lerp(C(0x5a9a3a), smooth(-.1, .22, y - z * .35))), blob(1, .72, .42, .56, 0, 1.06, .24, (x, y) => C(0xf6f0c0).lerp(C(0x6cae42), smooth(-.12, 0, y)))]; for (const q of [-1, 1]) { L.push(blob(.25, 1, 1, 1, q * .36, 1.4, .3, 0x6cae42), paint(tube([V(q * .52, .5, -.1), V(q * .95, .72, .1), V(q * .82, .08, -.05), V(q * 1.02, .04, .45)], .2, .09, 14, 8), 0x4c8a32), paint(tube([V(q * .42, .55, .5), V(q * .56, .3, .72), V(q * .5, .04, .84)], .11, .08, 8, 8), 0x5a9a3a)); for (const d of [-.16, 0, .16]) L.push(blob(.06, 1, .6, 1.5, q * .5 + d, .04, .96, 0xffb84a), blob(.07, 1, .6, 1.6, q * 1.02 + d, .04, .6, 0xffb84a)); } L.push(...eyes(.36, 1.48, .42, .19, 0xd89a1a, .2), smile(.44, 1, .74)); return merge(L);
  },
  rio() { return merge([make.dolphin(), ...eyes(.21, .1, 1.24, .105, 0x3a5a8a, 1.05), smile(.13, -.1, 1.42, 0xa05a6c)]); },
  pla() { return merge([make.catfish(), ...eyes(.38, .16, 1.12, .13, 0x8a6a2a, .75), smile(.3, -.16, 1.44)]); },
  hugo() { return merge(horse(0xf0932a, 0xffd98a)); },
  dipa() { return merge(ray(0x2a7a9a, 0x9ff0ff)); },
  otto() {
    const L = [paint(ball(.72, 34, 24), 0xb87a34, 0xf0b860)], n = (x, z, ry) => { const r = new THREE.TorusGeometry(.33, .075, 10, 28); r.rotateY(ry); L.push(paint(at(r, x, 0, z), 0xffd68a)); const c = new THREE.CircleGeometry(.32, 24); c.rotateY(ry); L.push(paint(at(c, x * 1.02, 0, z * 1.02), 0x0c2a34)); }; n(0, .7, 0); n(.7, 0, Math.PI / 2); n(-.7, 0, -Math.PI / 2); for (const g of L) at(g, 0, 1.12, 0); L.push(...eyes(.13, 1.16, .66, .12, 0xc03a5a, .1)); const co = new THREE.CylinderGeometry(.56, .68, .16, 30); L.push(paint(at(co, 0, .5, 0), 0xffd68a)); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + .39, x = Math.sin(a), z = Math.cos(a); L.push(paint(tube([V(x * .3, .5, z * .3), V(x * .62, .3, z * .62), V(x * .85, .05, z * .85), V(x * 1.12, .1, z * 1.12), V(x * 1.14, .28, z * 1.14)], .15, .035, 14, 8), 0xe0587a, 0xff9ab0)); } return merge(L);
  },
  /** A dipper: a small round bird in a white bib, who walks along the bottom of rivers. */
  fia() {
    const L = [blob(1, .56, .6, .74, 0, .82, -.05, (x, y, z) => C(0x3a2a22).lerp(C(0xfffaf0), z > .22 && y > -.22 && y < .42 ? 1 : 0).lerp(C(0x8a4a2a), z > .2 && y < -.22 ? .8 : 0)), blob(.44, 1, .95, 1, 0, 1.5, .3, (x, y, z) => C(0x4a3428).lerp(C(0xfffaf0), y < -.1 && z > .05 ? 1 : 0))], b = new THREE.ConeGeometry(.09, .42, 8); b.rotateX(Math.PI / 2 + .08); L.push(paint(at(b, 0, 1.46, .88), 0x1c1814), paint(tube([V(0, .95, -.55), V(0, 1.14, -.95), V(0, 1.32, -1.2)], .2, .1, 6, 8), 0x33241c), ...eyes(.2, 1.58, .58, .12, 0x2a1a10, .5));
    for (const q of [-1, 1]) { L.push(blob(.5, .24, .62, 1, q * .54, .86, -.16, 0x33241c, 0x5a4234), paint(tube([V(q * .2, .4, 0), V(q * .22, .16, .04), V(q * .22, .02, 0)], .045, .04, 6, 6), 0x9a8a78)); for (const a of [-.5, 0, .5]) L.push(paint(tube([V(q * .22, .03, 0), V(q * .22 + Math.sin(a) * .26, .02, Math.cos(a) * .28)], .035, .02, 3, 5), 0x9a8a78)); } return merge(L);
  },
  eira() { const s = ball(.16, 30, 6); warp(s, v => { const a = Math.atan2(v.z, v.x), k = .4 + .6 * Math.abs(Math.cos(a * 2.5)) ** 1.5; v.x *= k; v.z *= k; v.y *= .3; }); s.rotateX(.3); return merge([...crabby(0x7ab8e8, 0xe8f6ff), paint(at(s, -.2, 1, .02), 0xff8a5c)]); },
};
const KID = {
  bo() { const t = new THREE.PlaneGeometry(.42, 1.1, 1, 10); t.rotateY(Math.PI / 2); t.rotateX(Math.PI / 2); warp(t, v => { v.y *= 1 - Math.abs(v.z) * .7; }); return merge([blob(.42, 1, .85, 1.15, 0, 0, 0, 0x4a4a3a, 0x7a7a52), paint(at(t, 0, 0, -.85), 0x6a6a48), ...eyes(.24, .12, .3, .16, 0x2a2010, .4), smile(.12, -.1, .44)]); },
  hugo() { return merge(horse(0xffc84a, 0xfff0b0)).translate(0, -1, 0).scale(.5, .5, .5); }, dipa() { return merge(ray(0x5a9a4a, 0xe0ff9a)).scale(.55, .55, .55); },
};
const THING = {
  /** A silver brooch, the kind that hangs with little spoons and wears out a bunad. */
  fia() { const L = [], ring = (R, r, z) => { const t = new THREE.TorusGeometry(R, r, 8, 34); L.push(paint(at(t, 0, 0, z), 0xe8eef4)); }; ring(.36, .05, 0); ring(.2, .035, .04); L.push(blob(.12, 1, 1, .7, 0, 0, .06, 0xffd890)); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; L.push(blob(.065, 1, 1, .6, Math.cos(a) * .28, Math.sin(a) * .28, .04, 0xffffff)); } for (let i = 0; i < 5; i++) { const x = (i - 2) * .15, y = -Math.sqrt(.13 - x * x); L.push(paint(tube([V(x, y, 0), V(x, y - .12, 0)], .015, .015, 3, 5), 0xd0d8e0), blob(.075, 1, 1.25, .35, x, y - .2, 0, 0xf4f8ff)); } return merge(L); },
  tove() { const L = [blob(.3, .8, 1.15, .8, 0, 0, 0, 0x8a7a1c, 0xe0e058)]; for (let i = 0; i < 4; i++) { const a = i * 1.571; L.push(paint(tube([V(0, .3, 0), V(Math.cos(a) * .2, .52, Math.sin(a) * .2), V(Math.cos(a) * .46, .5, Math.sin(a) * .46)], .05, .015, 6, 5), 0x9ae04a)); } return merge(L); },
  pla() { const g = new THREE.LatheGeometry([[0, .42], [.1, .42], [.16, .34], [.22, .1], [.27, -.16], [.38, -.32], [.33, -.32], [.2, -.1]].map(a => new THREE.Vector2(...a)), 28), r = new THREE.TorusGeometry(.1, .035, 8, 18); return merge([paint(g, 0x8a5a1c, 0xffd070), paint(at(r, 0, .5, 0), 0xffd070), blob(.09, 1, 1, 1, 0, -.34, 0, 0x6a3a14)]); },
  otto() { const r = new THREE.TorusGeometry(.2, .065, 10, 24), s = new THREE.CylinderGeometry(.055, .055, .6, 10), L = [paint(at(r, 0, .32, 0), 0xffc850), paint(at(s, 0, -.12, 0), 0xffd880)]; for (const y of [-.24, -.38]) { const b = new THREE.BoxGeometry(.22, .08, .07); L.push(paint(at(b, .13, y, 0), 0xffc850)); } return merge(L); },
};
/** What the three captives are kept in, and who is inside. */
const CAGE = {
  shore() { const b = new THREE.CylinderGeometry(.62, .82, 1.3, 34, 1, true), t = new THREE.CircleGeometry(.62, 30), r = new THREE.TorusGeometry(.82, .06, 8, 34); t.rotateX(-Math.PI / 2); r.rotateX(Math.PI / 2); return merge([paint(at(b, 0, .72, 0), 0xb81c28, 0xf04848), paint(at(t, 0, 1.37, 0), 0xf04848), paint(at(r, 0, .08, 0), 0xffe0d8), paint(tube([V(-.84, .2, 0), V(-.7, .02, .9), V(0, .04, 1.25), V(.7, .02, .9), V(.84, .2, 0)], .035, .035, 20, 6), 0xd8d8d0)]); },
  bars(a, b, gl) { const L = []; for (let i = 0; i < 12; i++) { const q = i / 12 * 6.283, x = Math.cos(q), z = Math.sin(q); L.push(paint(tube([V(x * .74, 0, z * .74), V(x * .86, .6, z * .86), V(x * .6, 1.3, z * .6), V(0, 1.62, 0)], .045, .035, 12, 6), a, b)); } for (const [y, r] of [[.05, .76], [.6, .87], [1.15, .71]]) { const t = new THREE.TorusGeometry(r, .05, 8, 34); t.rotateX(Math.PI / 2); L.push(paint(at(t, 0, y, 0), b)); } return merge(L); },
  river() { return CAGE.bars(0x7a4a20, 0xc89050); }, trench() { return CAGE.bars(0x3a4460, 0x9ab8e0); },
};
const INSIDE = { shore: () => merge(crabby(0xf0a050, 0xffe0a0)).scale(.42, .42, .42), river: () => make.fish(0x20d0ff, 0xff2a3a).scale(1.5, 1.5, 1.5), trench: () => merge(crabby(0x8ac8f0, 0xf4fbff)).scale(.45, .45, .45) };
const SIZE = { tove: 1.05, rio: 1.25, pla: 1, hugo: 1.05, knut: .95, eira: .85, dipa: 1.05, fia: .95 }, LIFT = { rio: 1.35, pla: 1.3, dipa: 1.1 };
const skin = (o = {}, a = {}) => std(0xffffff, { vertexColors: true, roughness: .5, side: 2, ...o }, { rim: .45, ...a });
export const body = id => { const m = new THREE.Mesh(BODY[id](), skin()); m.castShadow = true; m.scale.setScalar(SIZE[id] || 1); const g = new THREE.Group(); g.add(m); return g; };

/** A soft column of light, so that something small can be seen from the path. */
const beam = (c, r = .55, h = 7, a = .2) => { const g = new THREE.CylinderGeometry(r * .5, r, h, 20, 1, true); g.translate(0, h / 2, 0); const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: 2, blending: THREE.AdditiveBlending, uniforms: { c: { value: C(c) }, a: { value: a } }, vertexShader: 'varying float y; varying vec3 n, e; void main(){ y = uv.y; n = normalMatrix * normal; vec4 p = modelViewMatrix * vec4(position, 1.); e = p.xyz; gl_Position = projectionMatrix * p; }', fragmentShader: 'uniform vec3 c; uniform float a; varying float y; varying vec3 n, e; void main(){ float k = clamp(1. - y, 0., 1.), f = abs(dot(normalize(n.xz), normalize(e.xz))); gl_FragColor = vec4(c * k * k * f * f * f * smoothstep(0., .22, y) * a, 1.); }' })); m.renderOrder = 5; return m; };

export class Friends {
  constructor(game) {
    const W = game.world, id = W.def.id, F = this.def = FRIENDS[id], q = game.save.s.quests[id] || {}, wants = W.def.items.filter(i => i[0] === 'want'); this.game = game; this.id = id; this.t = 0; this.targets = []; this.got = wants.map((_, i) => !!q.got?.[i]); this.met = !!q.met; this.done = !!q.done; this.use = null; this.chime = 2;
    const spot = k => { const i = W.def.items.find(i => i[0] === k), w = W.path.P(i[1], i[2]); return { s: i[1], pos: V(w.x, W.ground(w.x, w.z), w.z), yaw: Math.PI - w.a + Math.PI }; }; this.start = spot('npc'); this.home = spot('home'); this.place = this.start; this.pos = this.start.pos.clone(); this.yaw = this.start.yaw; this.lift = LIFT[F.id] || 0; this.g = body(F.id); W.g.add(this.g);
    this.bang = new THREE.Mesh(merge([paint(at(new THREE.CapsuleGeometry(.085, .34, 4, 10), 0, .16, 0), 0xffe27a), paint(at(ball(.1, 12, 8), 0, -.28, 0), 0xffe27a)]), new THREE.MeshBasicMaterial({ vertexColors: true, color: 0xffffff })); W.g.add(this.bang);
    this.wants = wants.map(([, s, u], i) => { const w = W.path.P(s, u), y = W.ground(w.x, w.z), o = { i, s, on: !this.got[i], home: V(w.x, y, w.z), pos: V(w.x, y + 1, w.z), hp: 2.4, r: .95, jolt: 0, free: 0, g: new THREE.Group() }; o.g.position.copy(o.home); W.g.add(o.g);
      if (F.type === 'free') { o.cage = new THREE.Mesh(CAGE[id](), skin(id === 'trench' ? { emissive: 0x3a78c0, emissiveIntensity: .35 } : {})); o.cage.castShadow = true; o.cage.scale.setScalar(1.15); o.g.add(o.cage); o.in = new THREE.Mesh(INSIDE[id](), skin(id === 'trench' ? { emissive: 0x6ab8ff, emissiveIntensity: .4 } : {})); o.in.position.y = id === 'river' ? .8 : .1; o.g.add(o.in); if (o.on) this.targets.push({ pos: o.pos, r: o.r, owner: { hit: (d, from, k) => this.knock(o, d, k), get alive() { return o.on; } } }); }
      else { o.in = new THREE.Mesh(F.type === 'lead' ? KID[F.id]() : THING[F.id](), skin(F.type === 'find' ? { emissive: 0xffc860, emissiveIntensity: .35, roughness: .3 } : {})); o.in.castShadow = true; o.g.add(o.in); o.in.position.y = 1.1; }
      o.beam = beam(F.type === 'lead' ? 0x8affc0 : 0xffd87a); o.beam.visible = o.on; o.g.add(o.beam); if (F.type !== 'lead' || this.done) o.g.visible = o.on; return o; });
    // The way out, once the boss is beaten.
    const p = W.path.P(W.path.len, 0), y = W.ground(p.x, p.z), m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: 2, blending: THREE.AdditiveBlending, uniforms: { uTime: U.uTime, uNoise: U.uNoise, a: { value: 0 }, c: { value: W.shore && !W.wild ? C(0xffb050) : new THREE.Color(.25, .8, 1) } }, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform float uTime, a; uniform vec3 c; uniform sampler2D uNoise; varying vec2 v; void main(){ float y = clamp(v.y, 0., 1.); float n = texture2D(uNoise, vec2(v.x * 2. + y * .6, y * .7 - uTime * .22)).r; float k = smoothstep(.42, .72, n + (1. - y) * .16) * (1. - y) * smoothstep(0., .04, y); gl_FragColor = vec4(mix(c, vec3(1., .95, .75), k) * (k * .4 + (1. - y) * .05) * a, 1.); }' });
    this.exit = new THREE.Group(); for (const r of [1.5, 2.3]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.25, r, 13, 40, 1, true).translate(0, 6.5, 0), m); c.renderOrder = 5; this.exit.add(c); } this.exit.position.set(p.x, y, p.z); this.exit.visible = false; this.exitM = m; W.g.add(this.exit);
    const sp = this.light = new THREE.Group(), sh = new THREE.OctahedronGeometry(.42); sh.scale(.6, 1.6, .6); sp.add(new THREE.Mesh(sh, new THREE.MeshBasicMaterial({ color: C(0xfff2c0).multiplyScalar(1.8) })), beam(0xffe6a0, .9, 11, .3)); sp.children[1].position.y = -2.4; sp.visible = false; W.g.add(sp); this.ui();
  }
  get count() { return this.got.filter(Boolean).length; }
  get ready() { return this.wants.length > 0 && this.got.every(Boolean); }
  /** One line for the corner of the screen. */
  ui() { const F = this.def, n = this.got.length; this.game.ui.quest(!this.met && !this.count || this.done ? '' : F.type === 'lead' ? (this.ready ? `${F.one}. ${F.name} is waiting at the last clam` : 'Look for ' + F.thing) : this.ready ? `${F.thing} ${n} of ${n}. ${F.name} is waiting at the last clam` : `${F.thing} ${this.count} of ${n}`); }
  keep(f) { this.game.save.commit(s => { f(s.quests[this.id] ||= { got: [] }); }); this.ui(); }
  take(o) {
    const g = this.game, F = this.def; o.on = false; this.got[o.i] = true; this.met = true; this.keep(q => { q.met = true; q.got = this.got.slice(); }); g.sound.play('moon'); T.copy(o.home).y += 1.2; g.gfx.parts.burst(T, 30, { speed: 5, size: .36, color: 0xffe08a, life: .9 }); g.gfx.rings.spawn(T, .3, 3, .6, 0xffe08a); g.ui.toast(F.type === 'lead' ? F.one : this.ready ? `That’s all of them. ${F.name} is waiting at the last clam` : `${F.one}. ${this.count} of ${this.got.length}`);
    if (F.type === 'find') o.g.visible = false; else if (F.type === 'free') { o.cage.visible = false; o.beam.visible = false; o.free = 4; } else o.beam.visible = false;
  }
  knock(o, d, k = {}) { if (!o.on || k.quiet) return false; o.hp -= d; o.jolt = 1; if (o.hp > 0) return 'clink'; this.game.gfx.parts.burst(o.pos, 24, { speed: 7, size: .4, color: this.id === 'shore' ? 0xf04848 : 0xc8a070, life: .6 }); this.game.sound.play('heavy', .7, o.pos); this.take(o); return 'hit'; }
  /** What attack does right now instead of attacking, if anything: { text, go }. */
  offer() {
    const g = this.game, p = g.player; if (g.state !== 'play' || !p.grounded || g.boss?.on && !g.boss.dead || g.enemies.some(e => e.alive && !e.wait && e.g.visible && e.pos.distanceTo(p.pos) < 4.5)) return null;
    if (g.bossDone && this.exit.position.distanceTo(p.pos) < 2.6) return { text: p.dry() ? 'to leave the beach' : 'to leave this dive', go: () => g.win() };
    if (Math.hypot(this.pos.x - p.pos.x, this.pos.z - p.pos.z) < 3.9 && Math.abs(this.pos.y - p.pos.y) < 2.5) return { text: 'to talk to ' + this.def.name, go: () => this.talk() }; return null;
  }
  talk() {
    const g = this.game, F = this.def, one = t => [['friend', t]]; let L; if (this.done) L = one(F.after); else if (this.ready) { L = F.done; this.done = true; this.keep(q => { q.done = q.met = true; }); } else if (!this.met) { L = F.hi; this.met = true; this.keep(q => { q.met = true; q.got = this.got.slice(); }); } else L = one(F.wait);
    const paid = L === F.done, all = paid && Object.values(g.save.s.quests).filter(q => q.done).length === Object.keys(FRIENDS).length; if (paid) g.gain(THANKS);
    g.ui.drop('friend'); g.scene.play(L, () => { if (!paid) return; g.bank(); g.sound.play('win'); g.gfx.parts.burst(T.copy(this.pos).setY(this.pos.y + 1.6), 50, { speed: 7, size: .4, color: 0xffd86a, life: 1.2 }); if (all) { g.player.hp++; g.ui.hearts(); } g.ui.toast(all ? 'Every friend helped. You have one more heart' : `${F.name} gives you ${THANKS} pearls`); });
  }
  open(b) { this.light.position.copy(b.pos).setY(b.fy + 1.6); this.light.visible = true; this.exit.visible = true; }
  update(dt) {
    const g = this.game, p = g.player, W = g.world, t = this.t += dt, F = this.def, live = g.state === 'play';
    if (live) { const far = p.s > W.path.len * .55 ? this.home : this.start; if (far !== this.place && Math.hypot(this.pos.x - p.pos.x, this.pos.z - p.pos.z) > 40) { this.place = far; this.pos.copy(far.pos); this.yaw = far.yaw; } }
    const x = p.pos.x - this.pos.x, z = p.pos.z - this.pos.z, d = Math.hypot(x, z), near = d < 14 && !g.crew; this.yaw += wrapAngle((near ? Math.atan2(x, z) : this.place.yaw) - this.yaw) * Math.min(1, dt * 3); const hop = near && !this.met && this.lift === 0 ? Math.abs(Math.sin(t * 5)) * .12 : 0; this.g.position.copy(this.pos).y += this.lift + hop + Math.sin(t * 1.7) * (this.lift ? .16 : 0); this.g.rotation.set(0, this.yaw, Math.sin(t * 1.3) * .035); this.g.scale.y = 1 + Math.sin(t * 2.1) * .018; this.g.visible = d < 90;
    this.bang.visible = !g.crew && g.state !== 'scene' && !this.done && (!this.met || this.ready); this.bang.position.copy(this.g.position).y += (this.def.id === 'hugo' ? 2.9 : this.lift ? 1.5 : 2.3) + Math.sin(t * 3) * .1; this.bang.rotation.y = t * 1.6;
    let song = null; for (const o of this.wants) {
      if (o.on) {
        const l = Math.hypot(o.home.x - p.pos.x, o.home.z - p.pos.z); o.g.visible = l < 80; if (l < 24) song = o; o.jolt = damp(o.jolt, 0, 8, dt); if (F.type === 'free') { const j = o.jolt + Math.max(0, Math.sin(t * 1.9 + o.i) - .86) * 2.4; o.cage.rotation.set(Math.sin(t * 38) * j * .09, 0, Math.cos(t * 33) * j * .09); o.in.rotation.y = Math.sin(t * 1.4) * .9; o.in.position.x = Math.sin(t * 2.2) * .16; }
        else { o.in.position.y = 1.1 + Math.sin(t * 2 + o.i) * .13; o.in.rotation.y = F.type === 'lead' ? Math.sin(t * .7) * 1.2 : t * 1.3; if (live && l < 1.8 && Math.abs(p.pos.y - o.home.y) < 2.2) this.take(o); } if (l < 30 && Math.random() < dt * 5) g.gfx.parts.emit(o.home.x + (Math.random() - .5) * 1.4, o.home.y + .3, o.home.z + (Math.random() - .5) * 1.4, 0, 1.1, 0, .16, F.type === 'lead' ? 0x8affc0 : 0xffe08a, 1.4);
      } else if (o.free > 0) { // out of the cage and away
        o.free -= dt; const k = 4 - o.free, crab = this.id !== 'river'; if (crab) { const a = o.s * 3; o.in.position.set(Math.sin(a) * k * 2.2, Math.abs(Math.sin(k * 9)) * .4, Math.cos(a) * k * 2.2); o.in.rotation.y = a; T.copy(o.in.position).add(o.home); o.in.position.y += W.ground(T.x, T.z) - o.home.y; } else { const a = k * 2.6; o.in.position.set(Math.sin(a) * (1 + k * .5), .8 + k * k * .6, Math.cos(a) * (1 + k * .5)); o.in.rotation.y = a + Math.PI / 2; } o.in.scale.setScalar(Math.min(1, o.free)); if (o.free <= 0) o.g.visible = false;
      } else if (F.type === 'lead') this.follow(o, dt, t);
    }
    if (live && song && (this.chime -= dt) <= 0) { this.chime = 2.4; g.sound.play('want', 1, song.home); }
    this.exitM.uniforms.a.value = damp(this.exitM.uniforms.a.value, g.bossDone && g.state !== 'scene' ? 1 : 0, 1.5, dt); if (this.exit.visible && Math.random() < dt * 22) { const a = Math.random() * 6.28; g.gfx.parts.emit(this.exit.position.x + Math.cos(a) * 1.7, this.exit.position.y + .2, this.exit.position.z + Math.sin(a) * 1.7, 0, (g.world.shore && !g.world.wild ? 1 : 4) + Math.random() * 3, 0, .2, g.world.shore && !g.world.wild ? 0xffd87a : 0xffffff, 1.8, g.world.shore && !g.world.wild ? 0 : 1); }
    if (this.light.visible) { this.light.rotation.y = t * 1.2; this.light.children[0].position.y = Math.sin(t * 1.6) * .2; if (live) { D.subVectors(T.copy(p.pos).setY(p.pos.y + 1), this.light.position); const l = D.length(); if (l < 1.4) { this.light.visible = false; g.sound.play('moon'); g.gfx.parts.burst(T, 50, { speed: 7, size: .4, color: 0xfff0b0, life: 1.2 }); g.gfx.rings.spawn(T, .4, 5, .7, 0xfff0b0); g.ui.toast(this.id === 'trench' ? 'The lamp itself' : 'A splinter of the lamp'); } else this.light.position.addScaledVector(D, Math.min(1, dt * 7 / l)); } }
  }
  /** The little one, on your heels until its parent has it back. */
  follow(o, dt, t) {
    const g = this.game, p = g.player, W = g.world; if (o.at === undefined) { o.at = o.pos.clone(); o.g.position.set(0, 0, 0); } const back = this.done, y = back ? this.yaw + 1.1 : p.yaw + Math.PI + Math.sin(t * .8) * .7, to = back ? this.pos : p.pos, r = back ? 1.9 : 1.8; D.set(to.x + Math.sin(y) * r, to.y + 1.25 + Math.sin(t * 2.4) * .2, to.z + Math.cos(y) * r); if (o.at.distanceTo(D) > 24) o.at.copy(D); T.copy(o.at); o.at.lerp(D, 1 - Math.exp(-3.2 * dt)); o.at.y = Math.max(o.at.y, Math.min(W.ground(o.at.x, o.at.z) + .7, D.y)); const vx = o.at.x - T.x, vz = o.at.z - T.z, moving = Math.hypot(vx, vz) > dt * .8; o.in.rotation.y += wrapAngle((moving ? Math.atan2(vx, vz) : Math.atan2(p.pos.x - o.at.x, p.pos.z - o.at.z)) - o.in.rotation.y) * Math.min(1, dt * 8); o.in.rotation.z = Math.sin(t * 7) * .1; o.in.position.copy(o.at); o.g.visible = !g.crew;
  }
}
/** Everyone you have helped, standing behind the crew at the end. */
export function party(game) { const W = game.world, ids = Object.keys(FRIENDS).filter(k => game.save.s.quests[k]?.done); return ids.map((k, i) => { const F = FRIENDS[k], u = (i - (ids.length - 1) / 2) * 2.3, q = W.path.P(13.5 + (i % 2) * 1.6 - Math.abs(u) * .15, u), g = body(F.id); g.position.set(q.x, W.ground(q.x, q.z) + (LIFT[F.id] || 0), q.z); g.rotation.y = -q.a - u * .06; W.g.add(g); return g; }); }
