// The Mekong's stingray and the lake's barracuda. Same rule as the others: warn, strike, then always an opening.
import * as THREE from 'three';
import { Boss as Base } from './bosses.js';
import { merge, paint, tube, warp, V } from './flora.js';
import { damp, noise3, lerp, smooth, wrapAngle, clamp } from './path.js';
import { ball } from './heroes.js';

const T = V(), D = V(), C = c => new THREE.Color(c);
class Boss extends Base {
  mat(o, a) { return super.mat(o, { clear: 1, ...a }); }
  /** Is the player on this line, and low enough to be hit? */
  lash(x0, z0, yaw, len, w, h = 1.5) { const p = this.game.player, x = p.pos.x - x0, z = p.pos.z - z0, f = x * Math.sin(yaw) + z * Math.cos(yaw), q = Math.abs(x * Math.cos(yaw) - z * Math.sin(yaw)); return f > -1 && f < len && q < w && p.pos.y < this.fy + h && p.hurt(1, T.set(x0, this.fy, z0).clone()); }
  dust(x, z, n = 1, up = 1.5) { for (let i = 0; i < n; i++) this.game.gfx.parts.emit(x + (Math.random() - .5) * 3, this.fy + .2, z + (Math.random() - .5) * 3, 0, up, 0, 1.2, this.game.world.def.pal.sandB, .8, 2, { grow: 1 }); }
}

/** The Riverbed Queen: a giant freshwater stingray, four metres across, who is mostly under the floor. */
class Ray extends Boss {
  constructor(g) {
    super(g, 38); this.top = 1.8; this.h = 1.1; this.alt = 1.1; this.beat = 1; this.roll = 0; this.flip = 0; this.sting = 0; this.stab = 0; this.pos.y = this.fy + 1.1; this.b = new THREE.Group(); this.g.add(this.b);
    const K = this.K = 13, J = this.J = 48, base = this.base = [], c = [], ix = []; for (const side of [1, -1]) for (let k = 0; k <= K; k++) for (let j = 0; j < J; j++) {
      const a = j / J * 6.283, r = k / K, sx = Math.sin(a), cz = Math.cos(a), R = 2.75 + Math.abs(sx) ** 3 * 1.25 + Math.max(0, cz) ** 14 * .55, x = sx * R * r, z = cz * R * r, body = Math.exp(-(x * x / 1.5 + (z - .2) ** 2 / 4)), y = side * ((1 - r * r) * .24 + body * (side > 0 ? .62 : .22)); base.push([x, y, z]);
      const n = noise3(x * 1.5, 3, z * 1.5) + noise3(x * 4, 8, z * 4) * .5, q = side > 0 ? C(0x4e3628).lerp(C(0x1e1412), smooth(-.1, .4, n)).lerp(C(0xe0b070), r > .93 ? .7 : smooth(.42, .5, noise3(x * 2.6 + 9, 1, z * 2.6)) * .8) : C(0xffeedd).lerp(C(0xe88a8a), smooth(.55, 1, r)); c.push(q.r, q.g, q.b);
      if (k < K) { const o = (side > 0 ? 0 : (K + 1) * J) + k * J + j, m = (j + 1) % J - j; side > 0 ? ix.push(o, o + J, o + m, o + m, o + J, o + J + m) : ix.push(o, o + m, o + J, o + m, o + J + m, o + J); }
    }
    const d = this.geo = new THREE.BufferGeometry(); d.setAttribute('position', new THREE.BufferAttribute(new Float32Array(base.length * 3), 3)); d.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); d.setIndex(ix); this.skin = this.mat({ roughness: .5, side: 2, emissive: 0xff5a30, emissiveIntensity: 0 }, { bump: 1.2 }); this.disc = this.mesh(d, this.skin, [0, 0, 0], this.b); this.disc.frustumCulled = false; this.wave(0);
    for (const s of [-1, 1]) { this.mesh(paint(ball(.3, 16, 12), 0x4a3220), this.skin, [s * .72, .72, 1.35], this.b); this.mesh(paint(ball(.2, 16, 12), 0xffd040), this.mat({ emissive: 0xffa818, emissiveIntensity: 1, roughness: .1 }), [s * .8, .82, 1.5], this.b); const p = ball(.1, 10, 8); p.scale(1.4, .5, .6); this.mesh(paint(p, 0x0a0604), this.mat(), [s * .84, .86, 1.66], this.b); }
    const mouth = new THREE.TorusGeometry(.4, .09, 8, 22, Math.PI); mouth.rotateX(Math.PI / 2); const gl = [paint(mouth.translate(0, -.42, 1.4), 0xb04a50)]; for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const q = new THREE.CapsuleGeometry(.035, .34, 3, 6); q.rotateZ(Math.PI / 2 - s * .3); q.translate(s * (.75 - i * .06), -.4, .75 - i * .24); gl.push(paint(q, 0xb04a50)); } this.mesh(merge(gl), this.skin, [0, 0, 0], this.b);
    const m = this.mat({ roughness: .55 }, { bump: 1.4 }); this.n = 24; this.seg = Array.from({ length: this.n }, (_, i) => { const r = lerp(.36, .09, i / (this.n - 1)), s = ball(r, 12, 9); s.scale(1, 1, 1.6); return { m: this.mesh(paint(s, i % 4 ? 0x5a4028 : 0xc89a60), m, [0, 0, 0], g.world.g) }; });
    const bl = new THREE.ConeGeometry(.2, 1.5, 8); bl.rotateX(Math.PI / 2); this.barb = this.mesh(paint(bl, 0xfff4d8), this.mat({ emissive: 0xff6a30, emissiveIntensity: .4, roughness: .2 }), [0, 0, 0], g.world.g); this.seg.push({ m: this.barb }); this.trail = Array.from({ length: this.n + 1 }, (_, i) => V(this.pos.x - Math.sin(this.yaw) * (2.6 + i * .3), this.pos.y, this.pos.z - Math.cos(this.yaw) * (2.6 + i * .3))); this.aim = V();
  }
  /** The wings are one sheet with a wave running back along it. */
  wave(t) { const p = this.geo.attributes.position, B = this.base; for (let i = 0; i < B.length; i++) { const [x, y, z] = B[i], a = Math.abs(x) / 4, up = (Math.sin(t * 3.4 * this.beat + z * .55 - Math.abs(x) * .5) * .75 + this.lift_()) * a * a * 1.25; p.setXYZ(i, x * (1 - Math.abs(up) * a * .08), y + up, z); } p.needsUpdate = true; this.geo.computeVertexNormals(); }
  lift_() { return this.wing || 0; }
  *script() {
    const g = this.game, p = g.player; let i = 0; yield* this.wait(.5);
    for (; ;) {
      const s = i % 2 ? 1 : -1; this.alt = 1.3; yield* this.wait(this.rage ? .7 : 1.2, dt => { const a = Math.atan2(this.pos.x - this.c.x, this.pos.z - this.c.z) + s * .6, x = this.c.x + Math.sin(a) * 11, z = this.c.z + Math.cos(a) * 11; this.face(dt, 3.4, Math.atan2(x - this.pos.x, z - this.pos.z)); this.pos.addScaledVector(this.dir(), 7.5 * dt); this.wall(4); });
      const k = (this.rage ? ['bury', 'sting', 'skim', 'slap'] : ['sting', 'bury', 'slap'])[i++ % (this.rage ? 4 : 3)];
      if (k === 'bury') { // settles, vanishes, and comes up under you
        g.sound.play('ink'); this.touch = 0; yield* this.wait(.7, dt => { this.alt = -2.4; this.dust(this.pos.x, this.pos.z, 2, 2.5); });
        for (let n = this.rage ? 3 : 2; n--;) { yield* this.wait(n ? 1.5 : 1.3, dt => { T.subVectors(p.pos, this.pos).setY(0); const d = T.length(); this.face(dt, 8); if (d > .4) this.pos.addScaledVector(T.divideScalar(d), Math.min(d / dt, 9) * dt); this.wall(3.4); this.dust(this.pos.x, this.pos.z, 1, 2); if (Math.random() < .4) g.gfx.parts.emit(this.pos.x, this.fy + .2, this.pos.z, 0, 3, 0, .4, 0xffffff, .8, 1); }); g.sound.play('warn'); g.mark({ x: this.pos.x, z: this.pos.z, r: 4, t: .75 }); yield* this.wait(.75, () => this.dust(this.pos.x, this.pos.z, 1, 3)); this.crash(.7); g.sound.play('roar'); this.touch = 1; yield* this.wait(.45, dt => { this.alt = 4.6; this.h = damp(this.h, 4.6, 12, dt); this.wing = damp(this.wing || 0, -1.2, 10, dt); }); if (n) { this.touch = 0; yield* this.wait(.5, dt => { this.alt = -2.4; this.h = damp(this.h, -2.4, 9, dt); this.wing = damp(this.wing, 0, 8, dt); }); } }
        yield* this.wait(.35, dt => { this.alt = .9; this.h = damp(this.h, .9, 12, dt); this.wing = damp(this.wing, 0, 9, dt); }); this.crash(.5); g.wave(this.pos.x, this.fy, this.pos.z, 12, 16); this.touch = 1; this.flip = 1; yield* this.open(3.2); this.flip = 0; yield* this.wait(.3);
      } else if (k === 'sting') { // the tail comes over her back. The last one sticks
        const N = this.rage ? 5 : 3; for (let n = 0; n < N; n++) { yield* this.wait(n ? .2 : .5, dt => { this.face(dt, 11); this.sting = damp(this.sting, 1, 10, dt); const d = Math.hypot(p.pos.x - this.pos.x, p.pos.z - this.pos.z); if (d > 8) this.pos.addScaledVector(this.dir(), 9 * dt); }); this.yaw = Math.atan2(p.pos.x - this.pos.x, p.pos.z - this.pos.z); const L = 15, y = this.yaw, len = clamp(Math.hypot(p.pos.x - this.pos.x, p.pos.z - this.pos.z), 5, 13); g.sound.play('warn'); g.mark({ line: 1, x: this.pos.x, z: this.pos.z, yaw: y, w: 2.4, len: L, t: .6 }); this.aim.set(this.pos.x + Math.sin(y) * len, this.fy + .3, this.pos.z + Math.cos(y) * len); yield* this.wait(.6, dt => { this.sting = damp(this.sting, 1, 12, dt); }); g.sound.play('swing'); yield* this.wait(.09, dt => { this.stab = Math.min(1, this.stab + dt * 13); }); this.stab = 1; this.lash(this.pos.x, this.pos.z, y, L, 1.4); g.sound.play('heavy'); g.gfx.shake = .35; for (let q = 4; q < L; q += 2.2) g.gfx.parts.burst(T.set(this.pos.x + Math.sin(y) * q, this.fy + .2, this.pos.z + Math.cos(y) * q), 4, { speed: 5, size: .8, color: g.world.def.pal.sandB, life: .6, kind: 2, up: 2, grow: 1 }); if (n < N - 1) yield* this.wait(.22, dt => { this.stab = damp(this.stab, 0, 14, dt); }); }
        this.alt = .8; yield* this.open(2.9); this.stab = 0; this.sting = 0;
      } else if (k === 'skim') { // flat out, a hand above the sand: go over her
        for (let n = 3; n--;) { this.alt = .75; yield* this.wait(.4, dt => this.face(dt, 10)); g.sound.play('warn'); g.mark({ line: 1, x: this.pos.x, z: this.pos.z, yaw: this.yaw, w: 7, len: 36, t: .7 }); yield* this.wait(.7, () => { this.beat = 3; }); g.sound.play('dash'); const d = this.dir(); let far = 0; while (far < 40) { const dt = yield; this.pos.addScaledVector(d, 23 * dt); far += 23 * dt; this.dust(this.pos.x, this.pos.z); if (this.wall(4) && far > 4) break; } this.beat = 1; this.crash(.4); }
        this.flip = 1; yield* this.open(3); this.flip = 0;
      } else { // both wings, again and again
        g.sound.play('charge'); yield* this.wait(.5, dt => { this.face(dt, 7); this.alt = 2.2; }); const N = this.rage ? 4 : 3; for (let n = 0; n < N; n++) { yield* this.wait(n ? .55 : .5, dt => { this.wing = damp(this.wing || 0, 1.7, 8, dt); this.face(dt, 6); }); g.sound.play('heavy'); yield* this.wait(.12, dt => { this.wing = damp(this.wing, -1.5, 30, dt); }); g.wave(this.pos.x, this.fy, this.pos.z, 17, 16); g.gfx.shake = .5; if (this.rage) for (let j = -2; j <= 2; j++) { const a = this.yaw + j * .3; T.copy(this.pos).setY(this.fy + .9); g.shoot({ pos: T, vel: V(Math.sin(a) * 10, 0, Math.cos(a) * 10), r: .35, dmg: 1, life: 2.4, color: 0xffb060, size: 1.1 }); } yield* this.wait(.2, dt => { this.wing = damp(this.wing, 0, 9, dt); }); }
        this.alt = .8; yield* this.open(2.5);
      }
      this.wall(4);
    }
  }
  anim(dt) {
    const t = this.t; this.h = damp(this.h, this.alt, 4, dt); this.pos.y = this.fy + this.h + (this.h > 0 ? Math.sin(t * 1.8) * .1 : 0); if (!this.on) this.wing = 0; if (this.vul) this.wing = damp(this.wing || 0, 0, 6, dt); this.roll = damp(this.roll, this.flip * Math.PI, 7, dt); this.b.rotation.set(0, this.yaw, this.roll + (this.vul ? Math.sin(t * 7) * .08 : 0), 'YXZ'); this.wave(t); this.skin.emissiveIntensity = damp(this.skin.emissiveIntensity, this.vul ? .22 + Math.sin(t * 9) * .1 : 0, 8, dt); this.g.visible = this.dead ? this.g.visible : this.h > -1.6;
    // Tail: trails behind, or curls over the back with the barb hanging in front.
    const root = T.copy(this.pos).addScaledVector(this.dir(), -2.4).clone(), L = this.trail; L[0].copy(root); for (let i = 1; i <= this.n; i++) { D.subVectors(L[i], L[i - 1]); if (D.lengthSq() < 1e-4) D.copy(this.dir()).negate(); D.normalize(); L[i].copy(L[i - 1]).addScaledVector(D, .33); L[i].y = damp(L[i].y, this.pos.y + Math.sin(t * 2 - i * .3) * .16, 6, dt); L[i].x += Math.cos(this.yaw) * Math.sin(t * 2.4 - i * .35) * .008 * i; }
    const k = this.sting, f = this.dir(), up = V(root.x + f.x * .3, this.pos.y + 7, root.z + f.z * .3), rest = V(this.pos.x + f.x * 2.6, this.pos.y + 4.4, this.pos.z + f.z * 2.6), tip = rest.lerp(this.aim, this.stab); up.lerp(V((root.x + this.aim.x) / 2, this.pos.y + 3.4, (root.z + this.aim.z) / 2), this.stab); let prev = root; const pts = []; for (let i = 0; i <= this.n; i++) { const q = i / this.n, a = (1 - q) ** 2, b = 2 * q * (1 - q), c = q * q, v = V(root.x * a + up.x * b + tip.x * c, root.y * a + up.y * b + tip.y * c, root.z * a + up.z * b + tip.z * c); pts.push(L[i].clone().lerp(v, k)); }
    for (let i = 0; i < this.n; i++) { const m = this.seg[i].m; m.position.copy(pts[i]); m.lookAt(pts[i + 1]); m.scale.z = Math.max(1, pts[i].distanceTo(pts[i + 1]) / .42); if (!this.dead) m.visible = this.h > -1.6; } this.barb.position.copy(pts[this.n]); this.barb.lookAt(D.copy(pts[this.n]).multiplyScalar(2).sub(pts[this.n - 1])); if (!this.dead) this.barb.visible = this.h > -1.6;
    this.spheres[0].r = this.h < -.6 ? .01 : 2.3;
  }
}

/** Old Silver: a barracuda who has had a mirror to practise with for a very long time. */
class Barracuda extends Boss {
  constructor(g) {
    super(g, 40); this.top = 1.6; this.h = this.alt = 1.7; this.pos.y = this.fy + 1.7; this.tilt = 0; this.jaw = .1; this.split = 0; this.spheres = [{ pos: this.pos, r: 1.35, owner: this }, { pos: this.hd = V(), r: 1.05, owner: this }, { pos: this.tl = V(), r: 1.05, owner: this }]; this.real = this.fish(this.g); this.ghosts = [1, 2].map(() => { const q = new THREE.Group(); q.visible = false; g.world.g.add(q); return { g: q, f: this.fish(q), pos: V(), yaw: 0 }; }); this.seg = this.ghosts.map(q => ({ m: q.g }));
  }
  fish(par) {
    const b = new THREE.Group(); par.add(b); const sk = this.mat({ roughness: .22, metalness: .55, side: 2 }, { sway: 'fish', rim: .6 }), hide = (x, y, z) => C(0xf4fafa).lerp(C(0x4a7078), smooth(.0, .5, y)).lerp(C(0x20343c), y > -.05 && Math.sin(z * 4.2 + y * 1.4) > .5 ? .65 : 0).lerp(C(0x18242a), y < 0 && noise3(x, y * 2, z * 1.6) > .42 ? .6 : 0), bd = ball(1, 40, 24);
    warp(bd, v => { const t = Math.max(0, -v.z), f = Math.max(0, v.z); v.x *= .62 * (1 - t * .78) * (1 - f * .45); v.y *= .78 * (1 - t * .7) * (1 - f * .5); v.z = v.z * 3.5; }); const fin = (pts, c = 0x3a5a62) => { const s = new THREE.ShapeGeometry(new THREE.Shape(pts.map(p => new THREE.Vector2(...p)))); s.rotateY(-Math.PI / 2); return paint(s, c, 0x9ab8b8); };
    const L = [paint(bd, hide), fin([[-3.2, 0], [-4.7, 1.35], [-4.1, 0], [-4.7, -1.35]]), fin([[-.2, .7], [-.9, 1.6], [-1.1, .55]]), fin([[-1.9, .42], [-2.6, 1.05], [-2.6, .3]]), fin([[-1.9, -.42], [-2.6, -1.05], [-2.6, -.3]])]; for (const s of [-1, 1]) { const p = fin([[0, 0], [-1.1, .28], [-1, -.3]]); p.rotateY(s * .6); p.translate(s * .5, -.1, 1.2); L.push(p); } this.mesh(merge(L), sk, [0, 0, 0], b);
    const up = new THREE.Group(), lo = new THREE.Group(); b.add(up, lo); up.position.set(0, .05, 2.7); lo.position.set(0, -.12, 2.6); const sn = (h, l, o) => { const s = ball(1, 24, 14); warp(s, v => { const t = (v.z + 1) / 2; v.x *= lerp(.46, .17, t); v.y = v.y * h * lerp(1.2, .55, t) + o; v.z = v.z * l + l * .75; }); return s; }, m2 = this.mat({ roughness: .25, metalness: .5 }, {}); this.mesh(paint(sn(.27, 1.05, .1), hide), m2, [0, 0, 0], up); this.mesh(paint(sn(.17, 1.2, -.08), (x, y) => C(0xe8f2f2).lerp(C(0x587880), smooth(-.1, .1, y))), m2, [0, 0, 0], lo);
    const te = d => { const Q = []; for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const c = new THREE.ConeGeometry(.05, .26 + (i % 3 ? 0 : .2), 5); if (d < 0) c.rotateX(Math.PI); c.translate(s * lerp(.36, .13, i / 8), d * .08, .25 + i * .17); Q.push(c); } return paint(merge(Q), 0xffffff); }, tm = this.mat({ roughness: .15 }); this.mesh(te(-1), tm, [0, 0, 0], up); this.mesh(te(1), tm, [0, 0, 0], lo);
    const eye = this.mat({ emissive: 0xffd040, emissiveIntensity: .9, roughness: .1 }); for (const s of [-1, 1]) { this.mesh(paint(ball(.24, 16, 12), 0xffe890), eye, [s * .36, .24, 2.75], b); this.mesh(paint(ball(.12, 10, 8), 0x04080a), tm, [s * .5, .26, 2.84], b); } return { b, up, lo, eye };
  }
  hit(d, from, o) { if (this.split === 1 && this.on && !this.dead) { this.found = true; } return super.hit(d, from, o); }
  circle(dt, v = 11, R = 13, s = 1) { const a = Math.atan2(this.pos.x - this.c.x, this.pos.z - this.c.z) + s * .5, x = this.c.x + Math.sin(a) * R, z = this.c.z + Math.cos(a) * R; this.face(dt, 5, Math.atan2(x - this.pos.x, z - this.pos.z)); this.pos.addScaledVector(this.dir(), v * dt); this.wall(3); }
  *dart(v = 34) { const g = this.game, d = this.dir(); let far = 0; g.sound.play('dash'); this.touch = 1; while (far < 42) { const dt = yield; this.pos.addScaledVector(d, v * dt); far += v * dt; g.gfx.parts.emit(this.pos.x - d.x * 3, this.pos.y + Math.random() - .5, this.pos.z - d.z * 3, 0, 0, 0, .35, 0xdff8ff, .5, 1); if (this.wall(3) && far > 5) break; } }
  *script() {
    const g = this.game, p = g.player; let i = 0; yield* this.wait(.4);
    for (; ;) {
      const s = i % 2 ? 1 : -1; this.alt = 1.7; yield* this.wait(this.rage ? .8 : 1.4, dt => this.circle(dt, 11, 13, s)); const k = (this.rage ? ['mirror', 'dart', 'scales', 'mirror', 'dart'] : ['dart', 'mirror', 'scales'])[i++ % (this.rage ? 5 : 3)];
      if (k === 'dart') { // straight lines, one after the other, and then into the wall
        for (let n = this.rage ? 4 : 3; n--;) { yield* this.wait(.28, dt => { this.face(dt, 14); this.jaw = damp(this.jaw, 1, 9, dt); }); this.yaw = Math.atan2(p.pos.x - this.pos.x, p.pos.z - this.pos.z); g.sound.play('warn'); g.mark({ line: 1, x: this.pos.x, z: this.pos.z, yaw: this.yaw, w: 2.8, len: 40, t: .55 }); this.alt = 1.1; yield* this.wait(.55); yield* this.dart(); this.jaw = .2; } this.crash(.6); this.lean = 1; yield* this.open(3.1); this.lean = 0; this.jaw = .1;
      } else if (k === 'scales') { // turns side on and flashes
        g.sound.play('charge'); yield* this.wait(.7, dt => { this.face(dt, 6, Math.atan2(p.pos.x - this.pos.x, p.pos.z - this.pos.z) + 1.4); this.flash.value.set(1, 1, 1, .3 + Math.sin(this.t * 40) * .25); }); const N = this.rage ? 5 : 4; for (let w = 0; w < N; w++) { g.sound.play('spines'); const y = Math.atan2(p.pos.x - this.pos.x, p.pos.z - this.pos.z), o = w % 2 ? .09 : 0; for (let j = -4; j <= 4; j++) { T.copy(this.pos).setY(this.fy + .8); g.shoot({ pos: T, vel: V(Math.sin(y + j * .19 + o) * 12, 0, Math.cos(y + j * .19 + o) * 12), r: .3, dmg: 1, life: 2.8, color: 0xe8ffff, spine: true, size: 1.3 }); } yield* this.wait(.5, dt => this.face(dt, 5, Math.atan2(p.pos.x - this.pos.x, p.pos.z - this.pos.z) + 1.4)); } this.alt = 1.1; yield* this.open(2.3);
      } else { // three of him, and only one is breathing. Hit that one and the trick is off
        g.sound.play('moon'); g.gfx.rings.spawn(this.pos, .5, 7, .6, 0xe8fff8, { y: 0 }); this.touch = 1; this.found = false; this.split = 1; const o = Math.random() * 6.28, w = Math.floor(Math.random() * 3); let a = Math.atan2(this.pos.x - p.pos.x, this.pos.z - p.pos.z); const all = [this, ...this.ghosts], slot = [w, (w + 1) % 3, (w + 2) % 3]; for (const q of this.ghosts) { q.pos.copy(this.pos); q.yaw = this.yaw; q.g.visible = true; }
        const place = (dt, sp) => { a += dt * sp; all.forEach((q, j) => { const b = a + slot[j] * 2.094, R = 9.5; T.set(p.pos.x + Math.sin(b) * R, 0, p.pos.z + Math.cos(b) * R).sub(this.c).setY(0); if (T.length() > this.R - 3) T.setLength(this.R - 3); T.add(this.c); q.pos.x = damp(q.pos.x, T.x, 5, dt); q.pos.z = damp(q.pos.z, T.z, 5, dt); q.yaw += wrapAngle(Math.atan2(p.pos.x - q.pos.x, p.pos.z - q.pos.z) - q.yaw) * (1 - Math.exp(-9 * dt)); }); for (let j = 0; j < 2; j++) if (Math.random() < dt * 26) g.gfx.parts.emit(this.pos.x + Math.sin(this.yaw) * 3.4, this.pos.y + .3, this.pos.z + Math.cos(this.yaw) * 3.4, (Math.random() - .5), 2, (Math.random() - .5), .28, 0xffffff, 1.3, 1); };
        g.ui.toast('Only one of them breathes', 'mirror'); for (let n = this.rage ? 2 : 1; n-- && !this.found;) { let t = this.rage ? 2 : 2.6; while (t > 0 && !this.found) { const dt = yield; t -= dt; place(dt, .9); } if (this.found) break; g.sound.play('warn'); for (const q of all) { q.yaw = Math.atan2(p.pos.x - q.pos.x, p.pos.z - q.pos.z); g.mark({ line: 1, x: q.pos.x, z: q.pos.z, yaw: q.yaw, w: 2.6, len: 22, t: .75 }); } t = .75; while (t > 0 && !this.found) t -= yield; if (this.found) break; g.sound.play('dash'); let far = 0; while (far < 19) { const dt = yield; far += 32 * dt; for (const q of all) { q.pos.x += Math.sin(q.yaw) * 32 * dt; q.pos.z += Math.cos(q.yaw) * 32 * dt; if (q !== this && Math.hypot(q.pos.x - p.pos.x, q.pos.z - p.pos.z) < 1.7 && p.pos.y < this.fy + 2.6) p.hurt(1, q.pos); } this.wall(3); } }
        this.split = 0; for (const q of this.ghosts) { q.g.visible = false; g.gfx.parts.burst(T.copy(q.pos).setY(this.pos.y), 26, { speed: 6, size: .4, color: 0xe8ffff, life: .7 }); } g.sound.play(this.found ? 'clink' : 'hit'); if (this.found) { this.crash(.5); g.ui.toast('Found him'); } this.alt = 1; this.lean = 1; yield* this.open(this.found ? 3.8 : 2.4); this.lean = 0;
      }
      yield* this.wait(.25);
    }
  }
  anim(dt) {
    this.h = damp(this.h, this.alt, 6, dt); this.pos.y = this.fy + this.h + Math.sin(this.t * 2) * .08; D.copy(this.dir()); this.hd.copy(this.pos).addScaledVector(D, 2.4); this.tl.copy(this.pos).addScaledVector(D, -2); this.tilt = damp(this.tilt, this.vul ? 1.1 + Math.sin(this.t * 5) * .1 : 0, 6, dt);
    const pose = (f, yaw, roll) => { f.b.rotation.set(0, yaw, roll, 'YXZ'); f.up.rotation.x = -this.jaw * .3; f.lo.rotation.x = this.jaw * .42; f.eye.emissiveIntensity = this.vul ? 2 : .9; }; pose(this.real, this.yaw, this.tilt); for (const q of this.ghosts) if (q.g.visible) { q.pos.y = this.fy + this.h + Math.sin(this.t * 2 + 1) * .08; q.g.position.copy(q.pos); pose(q.f, q.yaw, 0); } if (this.dead) for (const q of this.ghosts) q.g.visible = false;
  }
}

export const DEEP = { ray: Ray, barracuda: Barracuda };
