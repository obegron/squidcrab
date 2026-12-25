// The four playable animals. Models face +Z; the camera mostly sees their backs.
import * as THREE from 'three';
import { aqua, U } from './gfx.js';
import { merge, paint, tube, warp, V } from './flora.js';
import { damp, noise3, lerp, smooth, clamp } from './path.js';

const Y = V(0, 1, 0), A = V(), B = V(), D = V(), K = V(), M = new THREE.Matrix4();
const ball = (r, w = 24, h = 16) => new THREE.SphereGeometry(r, w, h);
const cap = (r0, r1, l, n = 10) => { const L = [new THREE.CylinderGeometry(r1, r0, l, n, 1).translate(0, l / 2, 0), ball(r0, n, 6), ball(r1, n, 6).translate(0, l, 0)]; return merge(L).rotateX(Math.PI / 2); }; // along +Z

class Model {
  constructor() { this.g = new THREE.Group(); this.body = new THREE.Group(); this.g.add(this.body); this.flash = { value: new THREE.Vector4(1, 1, 1, 0) }; this.mats = []; this.t = Math.random() * 9; this.cloak = 0; }
  mat(color, o = {}, a = {}) { const m = aqua(new THREE.MeshPhysicalMaterial({ color, roughness: .42, clearcoat: .65, clearcoatRoughness: .3, vertexColors: true, ...o }), { rim: .55, flash: this.flash, skin: true, ...a }); this.mats.push(m); return m; }
  add(geo, mat, p = [0, 0, 0], parent = this.body, r) { if (!geo.attributes.color) paint(geo, 0xffffff); const m = new THREE.Mesh(geo, mat); m.position.set(...p); if (r) m.rotation.set(...r); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; }
  eye(p, r, parent, iris = 0x1a1420, pupil) {
    const g = new THREE.Group(); g.position.set(...p); parent.add(g); const e = this.add(ball(r, 20, 14), this.mat(iris, { roughness: .06, clearcoat: 1 }, { skin: false }), [0, 0, 0], g); const s = new THREE.Mesh(ball(r * .24, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff })); s.position.set(r * .35, r * .55, r * .72); g.add(s); if (pupil) pupil(g, r); g.e = e; (this.eyes ||= []).push(g); return g;
  }
  common(dt, s) {
    this.t += dt; const bl = (this.t % 3.7) < .13 ? .12 : 1; for (const e of this.eyes || []) e.scale.y = damp(e.scale.y, bl, 40, dt);
    this.cloak = damp(this.cloak, s.cloak ? 1 : 0, 6, dt); const o = 1 - this.cloak * .8; for (const m of this.mats) { const tr = o < .98; if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; } m.opacity = o; }
    // Squash and stretch: long on the way up, flat on landing.
    this.sq = damp(this.sq || 0, s.grounded ? 0 : clamp(s.vy * .014, -.12, .16), 12, dt); if (s.landed) this.sq = -.26; const q = this.sq; this.body.scale.set(1 - q * .6, 1 + q, 1 - q * .6);
  }
}

export class Crab extends Model {
  constructor() {
    super(); const shell = this.mat(0xffffff, {}, { mottle: [0xc23f1e, 1.15] }), limb = this.mat(0xffffff), b = this.b = new THREE.Group(); b.position.y = .66; this.body.add(b);
    const c = new THREE.SphereGeometry(1, 56, 36); warp(c, v => { const a = Math.atan2(v.x, v.z), up = v.y > 0; const w = .76 - .12 * Math.cos(a) + .05 * Math.cos(a * 3); v.x *= w; v.z *= .7 + .06 * Math.cos(a * 2); v.y *= up ? .4 : .27; if (up) { v.y += Math.max(0, .09 - Math.hypot(Math.abs(v.x) - .22, v.z + .12) * .32) * 1.1; const n = Math.max(0, noise3(v.x * 9, 1, v.z * 9) - .18); v.y += n * .15; } const f = Math.max(0, Math.cos(a)) ** 14; v.z += f * .1; });
    paint(c, (x, y, z) => { const t = smooth(-.08, .06, y), edge = smooth(.35, .7, Math.hypot(x, z)); return new THREE.Color(0xfff0dc).lerp(new THREE.Color(0xe2532a).lerp(new THREE.Color(0xff8a4a), edge), t); }); this.add(c, shell, [0, 0, 0], b);
    for (let i = 0; i < 16; i++) { const a = (i / 16) * 5 + .64 + Math.PI - 2.5 + 1.0, sp = new THREE.ConeGeometry(.035, .13, 6); sp.rotateX(Math.PI / 2); const m = this.add(paint(sp, 0xffd9b8), limb, [Math.sin(a) * .73, .03, Math.cos(a) * .68], b); m.rotation.y = a; }
    // A little crown of barnacles and a starfish: easy to pick out from behind.
    for (const [x, z, r] of [[.2, -.25, .08], [.3, -.13, .06], [.13, -.38, .055]]) { const g = new THREE.CylinderGeometry(r * .5, r, r * 1.3, 9, 1); this.add(paint(g, 0xb9c8cc, 0xf4fbff), limb, [x, .4 - Math.hypot(x, z) * .1, z], b); }
    const st = new THREE.SphereGeometry(.17, 30, 6); warp(st, v => { const a = Math.atan2(v.z, v.x), k = .38 + .62 * Math.abs(Math.cos(a * 2.5)) ** 1.5; v.x *= k; v.z *= k; v.y *= .25; }); this.add(paint(st, 0x57d8ff), this.mat(0xffffff, { emissive: 0x2a9ad8, emissiveIntensity: .5 }), [-.24, .42, -.16], b, [-.25, .4, .28]);
    for (const s of [-1, 1]) { this.add(paint(cap(.045, .05, .24), 0xf07a40), limb, [s * .15, .17, .6], b, [-1.05, s * .25, 0]); this.eye([s * .175, .41, .7], .105, b, 0x14101c); }
    // Eight legs. `thigh` and `shin` are aimed each frame by two-bone IK.
    const th = paint(cap(.095, .07, 1), (x, y, z) => new THREE.Color(0xe8602f).lerp(new THREE.Color(0xffa368), z)), sh = paint(cap(.07, .022, 1), (x, y, z) => new THREE.Color(0xff9a5c).lerp(new THREE.Color(z > .82 ? 0x3a1a18 : 0xffdcb4), z));
    this.legs = []; for (let i = 0; i < 8; i++) { const s = i < 4 ? 1 : -1, k = i % 4, a = s * (.95 + k * .42); this.legs.push({ hip: V(Math.sin(a) * .56, .62, Math.cos(a) * .46 - .02), rest: V(Math.sin(a) * (1.28 + (k % 3 ? .12 : 0)), 0, Math.cos(a) * 1.18), foot: null, t: 1, from: V(), to: V(), grp: (k + (s > 0 ? 0 : 1)) % 2, th: this.add(th, limb, [0, 0, 0], this.body), sh: this.add(sh, limb, [0, 0, 0], this.body) }); }
    this.arms = [-1, 1].map(s => { const r = new THREE.Group(); r.position.set(s * .48, .02, .5); b.add(r); this.add(paint(cap(.1, .11, .38), 0xe8602f), limb, [0, 0, 0], r, [0, s * .7, 0]); const e = new THREE.Group(); e.position.set(s * .25, 0, .3); r.add(e); const p = ball(.26, 24, 16); warp(p, v => { v.x *= .72; v.y *= .85; v.z *= 1.25; }); this.add(paint(p, (x, y) => y < -.05 ? 0xfff0dc : 0xf0683a), shell, [0, 0, .22], e);
      const fg = () => { const g = tube([V(0, 0, 0), V(.09, 0, .22), V(.03, 0, .5)], .1, .022, 8, 8); return paint(g, (x, y, z) => z > .3 ? 0x2c1618 : 0xff9a5c); }; const f1 = this.add(fg(), limb, [s * .06, 0, .42], e), f2 = this.add(fg(), limb, [-s * .08, 0, .42], e); f1.scale.x = s; f2.scale.x = -s; return { s, r, e, f1, f2 }; });
  }
  update(dt, s) {
    this.common(dt, s); const b = this.b, bob = s.grounded ? Math.sin(this.t * (3 + s.speed * 2)) * .025 * (1 + s.speed * .12) : 0; b.position.y = damp(b.position.y, .66 + bob - (s.slam ? .15 : 0) - (s.guard ? .2 : 0), 14, dt); b.rotation.x = damp(b.rotation.x, clamp(s.speed * .012, 0, .14) - (s.grounded ? 0 : clamp(s.vy * .02, -.25, .25)), 8, dt); b.rotation.z = damp(b.rotation.z, clamp(-s.turn * .05, -.22, .22), 8, dt);
    const cy = Math.cos(s.yaw), sy = Math.sin(s.yaw), toW = (l, o) => o.set(s.pos.x + l.x * cy + l.z * sy, 0, s.pos.z - l.x * sy + l.z * cy);
    let busy = [0, 0]; for (const l of this.legs) if (l.t < 1) busy[l.grp]++;
    for (const l of this.legs) {
      toW(l.rest, A); const lead = s.grounded ? .13 : 0; A.x += s.vel.x * lead; A.z += s.vel.z * lead; const gy = s.under(A.x, s.pos.y + .5, A.z); A.y = s.grounded && Math.abs(gy - s.pos.y) < .8 ? gy : s.pos.y;
      if (!l.foot || l.foot.distanceTo(A) > 3) { l.foot = A.clone(); l.t = 1; }
      if (!s.grounded) { const sw = Math.sin(this.t * 9 + l.rest.x * 3 + l.rest.z) * .12; A.y = s.pos.y - .12 + sw + clamp(-s.vy * .04, -.35, .4); toW(K.copy(l.rest).multiplyScalar(s.slam ? .55 : .82), B); l.foot.x = damp(l.foot.x, B.x, 22, dt); l.foot.z = damp(l.foot.z, B.z, 22, dt); l.foot.y = damp(l.foot.y, A.y + (s.slam ? .6 : 0), 20, dt); l.t = 1; }
      else if (l.t >= 1) { l.foot.y = damp(l.foot.y, A.y, 30, dt); if (Math.hypot(l.foot.x - A.x, l.foot.z - A.z) > .3 && !busy[1 - l.grp]) { l.from.copy(l.foot); l.t = 0; busy[l.grp]++; } }
      if (l.t < 1) { l.t = Math.min(1, l.t + dt * (7 + s.speed * .9)); l.foot.lerpVectors(l.from, A, l.t); l.foot.y += Math.sin(l.t * Math.PI) * .27; }
      const dx = l.foot.x - s.pos.x, dz = l.foot.z - s.pos.z; B.set(dx * cy - dz * sy, l.foot.y - s.pos.y, dx * sy + dz * cy); A.copy(l.hip); A.y += b.position.y - .66; D.subVectors(B, A); const L1 = .72, L2 = .98, d = Math.min(D.length(), L1 + L2 - .01); D.normalize(); const ca = (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), an = Math.acos(clamp(ca, -1, 1)); K.crossVectors(D, Y).normalize(); K.crossVectors(K, D).normalize(); K.multiplyScalar(Math.sin(an) * L1).addScaledVector(D, Math.cos(an) * L1).add(A); B.copy(A).addScaledVector(D, d);
      this.aim(l.th, A, K, L1); this.aim(l.sh, K, B, L2);
    }
    for (const a of this.arms) { const on = s.atk >= 0 && (s.combo === 2 || (s.combo === 0) === (a.s > 0)), k = on ? Math.sin(Math.min(1, s.atk * 1.5) * Math.PI) : 0, open = on ? (s.atk < .3 ? .65 : 0) : .22 + Math.sin(this.t * 2 + a.s) * .08; a.r.rotation.y = damp(a.r.rotation.y, on ? -a.s * .45 * k : a.s * .12, 26, dt); a.r.position.z = damp(a.r.position.z, .5 + k * .55, 30, dt); a.r.rotation.x = damp(a.r.rotation.x, s.slam ? -1.5 : s.grounded ? -.1 + Math.sin(this.t * 2 + a.s) * .05 : -.5, 14, dt); a.e.rotation.y = damp(a.e.rotation.y, on ? 0 : -a.s * .5, 20, dt); a.f1.rotation.y = damp(a.f1.rotation.y, a.s * open, 40, dt); a.f2.rotation.y = damp(a.f2.rotation.y, -a.s * open, 40, dt); }
  }
  aim(m, a, b, L) { m.position.copy(a); M.lookAt(b, a, Y); m.quaternion.setFromRotationMatrix(M); m.scale.z = a.distanceTo(b); }
}

const wPupil = (g, r) => { const m = new THREE.MeshBasicMaterial({ color: 0x08060c }), t = new THREE.Mesh(tube([V(-.6, .25, .78), V(-.32, -.22, .97), V(0, .12, 1.02), V(.32, -.22, .97), V(.6, .25, .78)].map(v => v.multiplyScalar(r)), r * .13, r * .13, 18, 5), m); g.add(t); };
export class Cuttle extends Model {
  constructor() {
    super(); const b = this.b = new THREE.Group(); b.position.y = .85; b.scale.setScalar(1.16); this.body.add(b); this.cham = { value: new THREE.Color(0xc06a4a) };
    const skin = this.mat(0xffffff, { roughness: .35 }), arm = this.mat(0xffffff, {}, { sway: 'arm' }), fin = this.mat(0xffffff, { side: 2, transparent: false, emissive: 0x9a7aff, emissiveIntensity: .35 }, { sway: 'fin', leaf: .4 }); this.skin = skin; this.finM = fin;
    const m = ball(1, 48, 32); warp(m, v => { const t = (v.z + 1) / 2, w = .5 * Math.pow(Math.sin(Math.PI * Math.min(.94, .06 + t * .72)), .62); v.x *= w / Math.max(.001, 1) * 1.02; v.y *= w * .72; v.z = v.z * .95 - .35; }); paint(m, (x, y, z) => new THREE.Color(y < -.08 ? 0xfbe6dc : 0x9c3f5a).lerp(new THREE.Color(0xffe2c4), smooth(.55, .8, Math.abs(Math.sin(z * 7.5 + Math.sin(x * 9) * .7))) * (y > -.05 ? .95 : 0))); this.add(m, skin, [0, 0, 0], b);
    const hd = ball(.34, 28, 18); hd.scale(1.05, .8, 1); this.add(paint(hd, (x, y) => y < -.1 ? 0xf6ded0 : 0xc07a62), skin, [0, .02, .62], b);
    const N = 60, p = [], uv = [], ix = [], c = []; for (let i = 0; i <= N; i++) { const a = -2.62 + i / N * 5.24 + Math.PI, ex = Math.sin(a) * .47, z = Math.cos(a) * .93 - .34; for (let j = 0; j < 4; j++) { const k = j / 3, o = 1 + k * .95; p.push(ex * o, -.03 + k * .07, (z + .34) * (1 + k * .34) - .34); uv.push(i / N, k); c.push(...new THREE.Color(0x8a5cff).lerp(new THREE.Color(0xe6d0ff), k).toArray()); if (i < N && j < 3) { const q = i * 4 + j; ix.push(q, q + 4, q + 1, q + 1, q + 4, q + 5); } } }
    const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); fg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); fg.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); fg.setIndex(ix); fg.computeVertexNormals(); this.add(fg, fin, [0, 0, 0], b);
    for (const s of [-1, 1]) { const e = this.eye([s * .31, .1, .68], .15, b, 0xffd76a, wPupil); e.rotation.y = s * .95; }
    this.armG = new THREE.Group(); b.add(this.armG); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28 + .39, x = Math.cos(a), y = Math.sin(a), g = tube([V(x * .15, y * .1, .72), V(x * .24, y * .16 - .02, 1.02), V(x * .19, y * .13 - .08, 1.32), V(x * .24, y * .14 - .16, 1.52)], .085, .018, 12, 8); g.attributes.uv.array.forEach((v, k, q) => { if (k % 2 === 0) q[k] = i / 8; }); this.add(paint(g, (X, Y2, z) => new THREE.Color(0xc07a62).lerp(new THREE.Color(0xffe0d0), smooth(.8, 1.5, z))), arm, [0, 0, 0], this.armG); }
    this.tent = [-1, 1].map(s => { const g = merge([tube([V(0, 0, 0), V(s * .04, .02, .5), V(0, 0, 1)], .045, .04, 10, 7), ball(.1, 12, 8).scale(1, .6, 1.9).translate(0, 0, 1.06)]); const m = this.add(paint(g, (x, y, z) => z > .85 ? 0xff8fb8 : 0xe0a898), arm, [s * .08, -.02, .7], b); m.scale.z = .3; return m; });
  }
  update(dt, s) {
    this.common(dt, s); const b = this.b; b.position.y = damp(b.position.y, .85 + Math.sin(this.t * 2.2) * .07, 10, dt); b.rotation.x = damp(b.rotation.x, (s.grounded ? .46 : .2) - clamp(s.speed * .012, 0, .14) - clamp(s.vy * .035, -.4, .4), 7, dt); b.rotation.z = damp(b.rotation.z, clamp(-s.turn * .09, -.45, .45), 7, dt);
    const k = s.atk >= 0 ? Math.sin(Math.min(1, s.atk * 1.4) * Math.PI) : 0, bite = s.atk >= 0 ? 0 : s.gulp || 0; this.tent.forEach((t, i) => { t.scale.z = damp(t.scale.z, .3 + (s.combo === 2 || s.combo === i ? k * 1.9 : 0) + Math.max(0, bite - .4) * 1.6, 40, dt); }); const wide = 1 + k * .5 + Math.sin(bite * Math.PI) * .55; this.armG.scale.set(wide, wide, 1); /* snatch, open, swallow */ const dash = s.dash > 0 ? 1 : 0; this.armG.scale.z = damp(this.armG.scale.z, 1 + dash * .3, 12, dt);
    const h = s.hover ? .55 : .07 + Math.sin(this.t * .4) * .03; this.skin.color.setHSL(h + Math.sin(this.t * 3) * .02, s.hover || k ? .75 : .3, .93); this.finM.emissiveIntensity = damp(this.finM.emissiveIntensity, s.hover ? 1.6 : .35, 8, dt);
  }
}

export class Mantis extends Model {
  constructor() {
    super(); const b = this.b = new THREE.Group(); b.position.y = .58; this.body.add(b); const sk = this.mat(0xffffff, { iridescence: .8, iridescenceIOR: 1.5 }), li = this.mat(0xffffff);
    const cp = ball(.36, 28, 18); cp.scale(.9, .78, 1.25); this.add(paint(cp, (x, y, z) => new THREE.Color(0x0e9a78).lerp(new THREE.Color(0x35e0a0), smooth(-.1, .3, y)).lerp(new THREE.Color(0xff7a3a), smooth(.24, .42, z) * .8)), sk, [0, .28, .3], b, [-.5, 0, 0]);
    this.seg = []; let par = b; for (let i = 0; i < 7; i++) { const g = new THREE.Group(); g.position.set(0, i ? 0 : .12, i ? -.23 : .02); par.add(g); const w = .33 + Math.sin(i / 6 * Math.PI) * .05, s = ball(1, 24, 12); warp(s, v => { v.x *= w; v.y *= v.y > 0 ? .26 : .17; v.z *= .185; }); this.add(paint(s, (x, y, z) => z < -.1 ? 0xff9a3a : new THREE.Color(i % 2 ? 0x12a884 : 0x1fc795).lerp(new THREE.Color(0x2a5ad8), smooth(.16, .33, Math.abs(x)))), sk, [0, 0, 0], g); for (const q of [-1, 1]) if (i < 6) this.add(paint(cap(.045, .02, .24, 6), 0xff5a4a), li, [q * w * .7, -.1, 0], g, [1.2, q * .5, 0]); this.seg.push(g); par = g; }
    this.fan = []; for (const [a, l] of [[0, .42], [.55, .48], [-.55, .48], [1.05, .44], [-1.05, .44]]) { const f = ball(1, 18, 10); f.scale(.15, .035, l * .55); f.translate(0, 0, -l * .55); const m = this.add(paint(f, (x, y, z) => z < -l * .8 ? 0xff4f8a : Math.hypot(x, z + l * .5) < .08 ? 0xffe25a : 0x2a4ae0), sk, [0, 0, -.12], par, [0, a, 0]); this.fan.push([m, a]); }
    for (const s of [-1, 1]) { this.add(paint(cap(.05, .055, .2), 0xff8a4a), li, [s * .12, .5, .52], b, [-.9, s * .5, 0]); this.eye([s * .2, .72, .62], .135, b, 0xb88aff, (g, r) => { const m = new THREE.Mesh(new THREE.TorusGeometry(r * .98, r * .09, 6, 24).rotateY(Math.PI / 2 * 0), new THREE.MeshBasicMaterial({ color: 0x1a1030 })); m.rotation.x = Math.PI / 2; g.add(m); }); const pd = ball(1, 16, 8); pd.scale(.1, .025, .24); this.add(paint(pd, 0xff6a3a, 0xffb060), li, [s * .3, .34, .72], b, [-.2, s * .6, 0]); this.add(tube([V(0, 0, 0), V(s * .15, .4, .2), V(s * .4, .75, -.1)], .02, .006, 10, 5), this.mat(0xff7a5a), [s * .06, .5, .62], b); }
    this.arms = [-1, 1].map(s => { const r = new THREE.Group(); r.position.set(s * .27, .18, .48); b.add(r); this.add(paint(cap(.085, .1, .34), 0x35c890), li, [0, 0, 0], r, [.3, 0, 0]); const c = ball(.17, 20, 14); c.scale(.9, 1, 1.15); const cl = this.add(paint(c, (x, y, z) => z > .08 ? 0xfff0e8 : 0xff2f3c), this.mat(0xffffff, { emissive: 0xff3a2a, emissiveIntensity: .1 }), [0, -.12, .4], r); return { s, r, cl }; });
    this.legs = [-1, 1].flatMap(s => [0, 1, 2].map(i => { const g = new THREE.Group(); g.position.set(s * .2, .12, .25 - i * .17); b.add(g); this.add(paint(cap(.045, .035, .34, 7), 0xffa04a), li, [0, 0, 0], g, [.55, s * 1.2, 0]); this.add(paint(cap(.035, .012, .55, 7), 0xff7a4a), li, [s * .27, -.18, .1], g, [1.4, s * .4, 0]); return { g, s, i }; }));
  }
  update(dt, s) {
    this.common(dt, s); const b = this.b, w = this.t * (s.speed > .5 ? 17 : 0); b.position.y = damp(b.position.y, .58 + (s.grounded ? Math.abs(Math.sin(w)) * .05 : 0) - s.charge * .14, 16, dt); b.rotation.x = damp(b.rotation.x, clamp(s.speed * .015, 0, .14) - (s.grounded ? 0 : clamp(s.vy * .03, -.4, .4)), 8, dt); b.rotation.z = damp(b.rotation.z, clamp(-s.turn * .07, -.3, .3), 8, dt);
    this.seg.forEach((g, i) => { g.rotation.x = damp(g.rotation.x, (i ? .05 : -.1) + Math.sin(this.t * 3 - i * .6) * .03 + (s.grounded ? 0 : .12 * Math.sign(s.vy) * -1), 10, dt); g.rotation.y = damp(g.rotation.y, Math.sin(this.t * (2 + s.speed) - i * .7) * .05 + clamp(s.turn * .05, -.2, .2), 10, dt); }); for (const [m, a] of this.fan) m.rotation.y = a * (s.grounded ? .85 + Math.sin(this.t * 1.7) * .08 : 1.25);
    for (const l of this.legs) l.g.rotation.x = s.grounded ? Math.sin(w + l.i * 2.1 + (l.s > 0 ? 0 : 3.14)) * .5 * Math.min(1, s.speed / 5) : .5;
    for (const a of this.arms) { const on = s.atk >= 0 && (s.combo === 2 || (s.combo === 0) === (a.s > 0)), k = on || s.punch ? (s.punch ? 1 : Math.sin(Math.min(1, s.atk * 1.7) * Math.PI)) : 0; a.r.position.z = damp(a.r.position.z, .48 + k * .75 - s.charge * .34 + (s.charge > .9 ? (Math.random() - .5) * .06 : 0), 50, dt); a.cl.material.emissiveIntensity = .1 + s.charge * 3.2; a.r.rotation.x = damp(a.r.rotation.x, k ? .1 : -.15 - s.charge * .5, 25, dt); }
  }
}

export class Puffer extends Model {
  constructor() {
    super(); const b = this.b = new THREE.Group(); b.position.y = .75; this.body.add(b); this.inf = 0; const sk = this.mat(0xffffff, {}, { mottle: [0x7a5a18, 1.6] }), pl = this.mat(0xffffff), fi = this.mat(0xffffff, { side: 2 }, { leaf: .5 });
    this.ball = new THREE.Group(); b.add(this.ball); const m = ball(.5, 40, 28); warp(m, v => { if (v.z < 0) { const t = -v.z / .5; v.x *= 1 - t * .3; v.y *= 1 - t * .3; v.z *= 1.25; } }); paint(m, (x, y) => new THREE.Color(0xfff6e0).lerp(new THREE.Color(0xffc62e), smooth(-.12, .08, y)).lerp(new THREE.Color(0xc87a10), smooth(.3, .5, y))); this.add(m, sk, [0, 0, 0], this.ball);
    const L = []; for (let i = 0; i < 90; i++) { const y = 1 - (i + .5) / 45, q = Math.sqrt(1 - y * y), a = i * 2.39996; if (y > -.35 && Math.cos(a) * q > .72) continue; const c = new THREE.ConeGeometry(.032, .22, 6); c.translate(0, .1, 0); const n = V(Math.sin(a) * q, y, Math.cos(a) * q); c.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(Y, n)); const zz = n.z < 0 ? 1.1 : .97, xx = n.z < 0 ? 1 + n.z * .26 : .97; c.translate(n.x * .47 * xx, n.y * .47 * xx, n.z * .47 * zz); L.push(paint(c, 0xfffaf0)); } this.spk = this.add(merge(L), pl, [0, 0, 0], this.ball);
    const f = (w, h) => { const g = new THREE.CircleGeometry(1, 20, 0, 6.28); warp(g, v => { const a = Math.atan2(v.y, v.x), q = Math.hypot(v.x, v.y); v.x = v.x * w + w * .8; v.y *= h; v.z = Math.sin(a * 9) * .03 * q; }); return paint(g, (x) => new THREE.Color(0xff9a1e).lerp(new THREE.Color(0xfff0a0), clamp(x / w / 2, 0, 1))); };
    this.side = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(s * .44, 0, .08); g.scale.x = s; this.ball.add(g); this.add(f(.17, .17), fi, [0, 0, 0], g); return { g, s }; }); this.tail = new THREE.Group(); this.tail.position.z = -.6; this.ball.add(this.tail); this.add(f(.2, .22), fi, [0, 0, 0], this.tail, [0, Math.PI / 2, 0]); this.add(f(.14, .13), fi, [0, .42, -.3], this.ball, [0, Math.PI / 2, .7]);
    for (const s of [-1, 1]) this.eye([s * .3, .16, .34], .14, this.ball, 0x1c3a4a, (g, r) => { const w = new THREE.Mesh(ball(r * 1.12, 16, 12), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .3 })); w.position.z = -r * .28; g.add(w); }); this.add(paint(new THREE.TorusGeometry(.085, .042, 10, 20), 0xff8a7a), pl, [0, -.08, .5], this.ball);
  }
  update(dt, s) {
    this.common(dt, s); this.inf = damp(this.inf, s.puff ? 1 : 0, s.puff ? 11 : 16, dt); const b = this.b, k = 1.08 + this.inf * .85; this.ball.scale.setScalar(k); this.spk.scale.setScalar(.88 + this.inf * .17); b.position.y = damp(b.position.y, .75 + this.inf * .4 + Math.sin(this.t * 2.6) * .06, 12, dt); b.rotation.x = damp(b.rotation.x, clamp(s.speed * .015, 0, .15) - clamp(s.vy * .03, -.35, .35) + (s.atk >= 0 ? Math.sin(s.atk * Math.PI) * .5 : 0), 14, dt); b.rotation.z = Math.sin(this.t * 2) * .04 - clamp(s.turn * .06, -.3, .3); b.position.z = damp(b.position.z, s.atk >= 0 ? Math.sin(Math.min(1, s.atk * 1.4) * Math.PI) * .8 : 0, 30, dt); this.ball.rotation.z = s.combo === 2 && s.atk >= 0 ? s.atk * 6.28 : 0;
    for (const f of this.side) f.g.rotation.y = Math.sin(this.t * (12 + s.speed) + (f.s > 0 ? 0 : .6)) * .6 * f.s; this.tail.rotation.y = Math.sin(this.t * (5 + s.speed)) * .5;
  }
}
export const MODELS = { crab: Crab, cuttle: Cuttle, mantis: Mantis, puffer: Puffer };
export { Model, ball, cap };
