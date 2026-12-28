// A tin of surströmming. Somebody opened it, smelled it, and rowed out to the deep end. What was in there has not been at peace since.
import * as THREE from 'three';
import { std } from './gfx.js';
import { make, merge, paint, tube, warp, V } from './flora.js';
import { ball } from './heroes.js';
import { fish, forked } from './reef.js';
import { damp, smooth, lerp, noise3, wrapAngle } from './path.js';
import { GEO, STAT } from './enemies.js';
import { Local, KINDS } from './locals.js';

const C = c => new THREE.Color(c), T = V(), D = V(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = V(), vc = (o = {}, a = {}) => std(0xffffff, { vertexColors: true, ...o }, a);
const R = 2.5, H = 2.1, N = 16, GAS = 0x9ad63a, STEEL = (x, y, z) => C(0x8a8c88).lerp(C(0xe4e2d4), .5 + noise3(x * 2, y * 5, z * 2) * .7).lerp(C(0x8a4a1c), Math.max(0, noise3(x * 1.3 + 7, y * 2, z * 1.3)) * 1.1);
STAT.tin = { hp: 13, r: 2.5, y: 1.1, pearls: 30 };
Object.assign(GEO, {
  /** Without the lid. The bottom has swollen, as they do. */
  tin() { const L = [], w = new THREE.CylinderGeometry(R, R, H, 56, 10, true).translate(0, 0, 0); warp(w, v => { const k = 1 + .05 * Math.cos(v.y / H * 3.1); v.x *= k; v.z *= k; }); L.push(paint(w, STEEL)); for (const y of [-H / 2, H / 2]) L.push(paint(new THREE.TorusGeometry(R, .11, 10, 56).rotateX(Math.PI / 2).translate(0, y, 0), 0xd8d6c8)); L.push(paint(new THREE.CircleGeometry(R, 40).rotateX(-Math.PI / 2).translate(0, -H / 2 + .1, 0), 0x3a4a1c)); return merge(L); },
});
Object.assign(make, {
  /** Hinged at nought, and reaching towards +z. It has been rolled up a little at the lip. */
  tinlid() { const g = new THREE.CylinderGeometry(R * .97, R * .97, .07, 48, 1).translate(0, 0, R), L = [paint(g, STEEL)]; for (const q of [.55, .8]) L.push(paint(new THREE.TorusGeometry(R * q, .035, 6, 48).rotateX(Math.PI / 2).translate(0, .04, R), 0xb8b6a8)); L.push(paint(new THREE.TorusGeometry(.34, .08, 8, 24).rotateX(Math.PI / 2 - .5).translate(0, .26, R * 1.72), 0xe8e6d8)); const m = merge(L); warp(m, v => { const k = Math.max(0, v.z - R * 1.05); v.y += k * k * .13; }); return m; },
  /** What is left of a herring: skull, backbone, ribs and half a tail. */
  bones() { const c = 0xe4ecc8, L = [paint(tube([V(0, .02, .34), V(0, .035, 0), V(0, 0, -.4), V(0, 0, -.62)], .026, .014, 18, 6), c)]; for (let i = 0; i < 8; i++) { const z = .22 - i * .075, h = .15 * Math.sin((i + 2.2) / 10 * 3.1); for (const q of [-1, 1]) L.push(paint(tube([V(0, .03, z), V(q * h * .55, -.01, z - .02), V(q * h * .3, -h, z - .06)], .011, .005, 6, 4), c)); L.push(paint(tube([V(0, .03, z), V(0, .03 + h * .8, z - .06)], .01, .004, 3, 4), c)); } const s = ball(.12, 18, 12); warp(s, v => { v.x *= .62; v.y *= v.z > 0 ? 1 - v.z * 3.4 : 1.05; v.z *= 1.45; }); L.push(paint(s.translate(0, .02, .43), c)); L.push(paint(tube([V(0, -.08, .36), V(0, -.13, .47), V(0, -.1, .59)], .024, .012, 6, 5), c)); for (let i = 0; i < 7; i++) { const a = (i / 6 - .5) * 1.5; if (i !== 4) L.push(paint(tube([V(0, 0, -.6), V(0, Math.sin(a) * .3, -.6 - Math.cos(a) * .3)], .012, .004, 4, 4), c)); } return merge(L); },
  /** And the ghost of the rest, wearing it. */
  herringskin: () => fish({ n: 30, rad: 16, h: .165, w: .085, deep: .42, snout: .55, stem: .16, eye: 0, at: (z, y) => C(0xd8ffb8).lerp(C(0x3a9a6a), smooth(-.2, .7, y)), tail: forked(0x9af07a, .26, -.92), fins: [[[[.06, .15], [-.04, .3], [-.16, .13]], 0x9af07a], [[[-.2, -.12], [-.28, -.24], [-.36, -.08]], 0x9af07a]] }),
  herringeyes: () => merge([-1, 1].map(q => paint(ball(.042, 12, 8).translate(q * .07, .045, .47), 0xffffff))),
});
/** Printed once, on whatever has a canvas. */
function label() {
  const c = document.createElement('canvas'), W = c.width = 2048, h = c.height = 384, x = c.getContext('2d'); x.fillStyle = '#e8b81c'; x.fillRect(0, 0, W, h); x.fillStyle = '#c42a1c'; x.fillRect(0, 96, W, 192); x.fillStyle = '#f6ecd0'; x.fillRect(0, 86, W, 10); x.fillRect(0, 288, W, 10); x.textAlign = 'center'; x.textBaseline = 'middle';
  for (const o of [0, W / 2]) { x.fillStyle = '#fff6dc'; x.font = '900 118px Georgia, serif'; x.fillText('SURSTRÖMMING', o + W / 4, 196, W / 2 - 60); x.fillStyle = '#7a1a10'; x.font = '700 44px Georgia, serif'; x.fillText('ÖPPNAS UTOMHUS', o + W / 4, 338); x.fillText('ÅRETS FÖRSTA', o + W / 4, 46); for (const q of [-1, 1]) { const X = o + W / 4 + q * 360, Y = 46; x.fillStyle = '#2a5a7a'; x.beginPath(); x.ellipse(X, Y, 62, 17, 0, 0, 7); x.fill(); x.beginPath(); x.moveTo(X + q * 54, Y); x.lineTo(X + q * 92, Y - 20); x.lineTo(X + q * 92, Y + 20); x.fill(); } }
  for (let i = 0; i < 160; i++) { const X = (i * 397) % W, Y = (i * 211) % h, r = 3 + (i * 7) % 26; x.fillStyle = `rgba(${90 + i % 40},${52 + i % 20},20,${.06 + (i % 5) * .05})`; x.beginPath(); x.ellipse(X, Y, r * 1.6, r, i, 0, 7); x.fill(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

/** The fight. It is an ordinary guard of an ordinary gate, with a good deal more in it. */
class Tin extends Local {
  build() {
    const W = this.game.world; this.name = 'Surströmming'; this.top = this.fy + H; this.lid = .32; this.want = .32; this.puffed = 0; this.vul = false; this.on = false; this.clouds = []; this.m.material.side = 2; this.m.position.y = 0; this.g.rotation.set(.07, this.yaw, .05, 'YXZ');
    const add = (g, m, par = this.m) => { const e = new THREE.Mesh(g, m); e.castShadow = e.receiveShadow = true; par.add(e); return e; }, wall = new THREE.CylinderGeometry(R * 1.055, R * 1.055, H * .74, 64, 6, true).rotateY(-Math.PI / 2); warp(wall, v => { const k = 1 + .05 * (Math.cos(v.y / H * 3.1) - 1); v.x *= k; v.z *= k; }); add(wall, std(0xffffff, { map: label(), roughness: .55, side: 0 }, { rim: .25, flash: this.flash }));
    this.soup = add(new THREE.CircleGeometry(R * .97, 40).rotateX(-Math.PI / 2).translate(0, H / 2 - .32, 0), std(0x7ab82a, { roughness: .2, emissive: 0x8aff2a, emissiveIntensity: .8 })); this.hinge = new THREE.Group(); this.hinge.position.set(0, H / 2 + .08, -R); this.m.add(this.hinge); add(make.tinlid(), vc({ metalness: .5, roughness: .4, side: 2 }, { rim: .3, flash: this.flash }), this.hinge);
    const im = (g, m) => { const q = new THREE.InstancedMesh(g, m, N); q.frustumCulled = false; q.count = 0; W.g.add(q); return q; }; this.skin = std(0xffffff, { vertexColors: true, transparent: true, opacity: .3, side: 2, depthWrite: false, emissive: 0x5aff4a, emissiveIntensity: .45, roughness: .3 }, { sway: 'fish', rim: 1.1 }); this.glow = std(0xffffff, { emissive: 0xff3a1a, emissiveIntensity: 3 }, { sway: 'fish' }); this.ims = [im(make.bones(), vc({ emissive: 0x9aff7a, emissiveIntensity: .25 }, { sway: 'fish' })), im(make.herringeyes(), this.glow), im(make.herringskin(), this.skin)]; this.ims[0].castShadow = true;
    this.fish = Array.from({ length: N }, (_, i) => { const f = { i, live: false, out: false, mean: false, back: 0, pos: V(), to: V(), yaw: 0, tilt: 0, size: 0, v: 6 }; f.target = { pos: f.pos, r: .75, owner: { get alive() { return f.live; }, hit: (d, from, o = {}) => { if (!f.live || o.quiet) return false; this.pop(f); this.hurtBy(.4); return 'hit'; } } }; return f; });
    this.col = { x: this.home.x, z: this.home.z, r: R + .1, y0: this.home.y - 1, y1: this.home.y + H + .1 }; W.solid.push(this.col); W.index(); W.events.push({ balls: this.fish, step() { }, reset: () => this.calmDown(), finish() { } }); this.pos.set(this.home.x, this.fy + 1.1, this.home.z);
  }
  get rage() { return this.hp < this.max * .5; }
  /** Nobody left to haunt: back in, and as good as new. */
  calmDown() { if (!this.alive) return; const was = this.on; this.on = false; this.gen = null; this.vul = false; this.hp = this.max; this.want = .32; this.clouds.length = 0; for (const f of this.fish) { f.live = f.out = f.mean = false; f.size = 0; } if (was) { this.game.ui.boss(null); this.game.sound.song(this.game.world.def.id); } }
  pop(f) { const g = this.game; f.live = false; f.mean = false; f.back = 5; f.size = 0; g.sound.play('die', .7, f.pos); g.gfx.parts.burst(f.pos, 12, { speed: 6, size: .22, color: 0xe4ecc8, life: .7, kind: 2, up: 2 }); g.gfx.parts.burst(f.pos, 10, { speed: 3, size: .5, color: 0x8aff5a, life: .8 }); }
  hurtBy(q) { this.hp -= q; this.took += q; this.game.ui.boss(this); if (this.hp <= 0 && this.alive) this.die(); }
  hit(d, from, o = {}) { if (!this.alive || !this.on || o.quiet) return false; this.flash.value.set(1, 1, 1, this.vul ? .7 : .25); this.squash = this.vul ? 1 : .3; this.hurtBy(this.vul ? Math.min(d, this.max * .2) : d * .08); return this.vul || !this.alive ? 'hit' : 'clink'; }
  stunFor() { }
  /** The curse is off. What swims out is herring, silver all over. */
  die() {
    if (!this.alive) return; this.alive = false; this.vul = false; this.on = false; this.gen = null; this.want = -.02; this.free = 0; this.clouds.length = 0; const g = this.game; for (const m of g.marks) { m.t = 0; m.m.visible = false; } g.ui.boss(null); g.sound.song(g.world.def.id); g.sound.play('win'); g.sound.play('tin', 1, this.pos); g.gfx.impactFrame?.(this.pos, .06); g.gfx.shake = .5; for (const f of this.fish) { if (!f.live) { f.pos.copy(this.pos).y += 1.4; f.size = 0; } f.live = f.mean = false; f.out = true; }
    this.skin.emissive.set(0x9ac8e8); this.skin.opacity = .96; this.skin.emissiveIntensity = .12; this.skin.color.set(0xe4f0ff); this.skin.depthWrite = true; this.glow.emissive.set(0x101418); this.glow.color.set(0x101418); T.copy(this.pos).y += 1.4; g.gfx.parts.burst(T, 50, { speed: 8, size: .4, kind: 1, life: 1.6, up: 4 }); g.gain(g.world.dropPearls(T, this.pearls)); g.ui.toast('The herrings are at peace');
  }
  start() { const g = this.game; this.on = true; this.took = 0; this.hp = this.max; this.gen = this.script(); this.gen.next(); g.ui.banner('Surströmming', 'Best before 2009. Somebody opened it anyway.', true); g.ui.boss(this); g.ui.hint('tin'); g.sound.song(g.world.def.id, true); }
  *hold(t, f) { while (t > 0) { const dt = yield; t -= dt; f?.(dt, t); } }
  /** Where the shoal goes when it has nothing better to do: round and round, over your head. */
  round() { for (const f of this.fish) { const a = f.i / N * 6.283 + this.t * 1.15, r = 4.3 + (f.i % 3) * 1.1; f.mean = false; f.v = 9; f.to.set(this.home.x + Math.cos(a) * r, this.fy + 3 + (f.i % 4) * .55, this.home.z + Math.sin(a) * r); } }
  ready() { return this.fish.filter(f => f.live); }
  *script() {
    const g = this.game, W = g.world, x0 = this.home.x, z0 = this.home.z; this.want = 1.25; g.sound.play('hiss', 1, this.pos); g.sound.play('belch', 1, this.pos); g.gfx.shake = .4; let n = 0; yield* this.hold(1.7, () => { while (n < N && Math.random() < .3) this.launch(this.fish[n++]); this.round(); }); for (; n < N; n++) this.launch(this.fish[n]);
    for (; ;) {
      for (let k = 0, K = this.rage ? 4 : 3; k < K; k++) { // all of them, in one line, straight through you
        const p = g.player; yield* this.hold(.55, () => this.round()); const yaw = Math.atan2(p.pos.x - x0, p.pos.z - z0), sx = Math.sin(yaw), sz = Math.cos(yaw), y = this.fy; g.mark({ line: 1, x: x0, z: z0, y, yaw, w: 3.4, len: 17, t: .95 }); g.sound.play('warn', 1, this.pos); const L = this.ready();
        yield* this.hold(.95, () => { L.forEach((f, i) => { const q = 1.2 + (i >> 2) * .75, u = ((i & 3) - 1.5) * .72; f.v = 13; f.to.set(x0 - sx * q + sz * u, y + 2.7 + (i % 2) * .35, z0 - sz * q - sx * u); f.aim = yaw; }); }); g.sound.play('dash', 1, this.pos); let e = 0; yield* this.hold(.92, dt => { e += dt * 25; L.forEach((f, i) => { const q = e - 1.2 - (i >> 2) * 1.15, u = ((i & 3) - 1.5) * .72, x = x0 + sx * q + sz * u, z = z0 + sz * q - sx * u; f.mean = q > R - .2 && q < 17.5; f.v = 60; f.to.set(x, Math.max(W.ground(x, z) + .7 + (i % 2) * .5, q < R + .6 ? y + H + .5 : -99), z); }); }); for (const f of L) { f.mean = false; f.aim = undefined; }
      }
      { // two arms of fish going round. Jump, or walk along between them
        yield* this.hold(.5, () => this.round()); g.ui.toast('Jump over them', 'arms'); const s = Math.random() < .5 ? 1 : -1, p = g.player; let a = Math.atan2(p.pos.z - z0, p.pos.x - x0) + 1.571, v = 0; for (const q of [0, 1]) { const b = a + q * Math.PI; g.mark({ line: 1, x: x0 + Math.cos(b) * R, z: z0 + Math.sin(b) * R, y: this.fy, yaw: Math.PI / 2 - b, w: 1.2, len: 8.5, t: .9 }); } const place = (low, mean) => this.fish.forEach(f => { const b = a + (f.i & 1) * Math.PI, r = R + .7 + (f.i >> 1) * 1.1, x = x0 + Math.cos(b) * r, z = z0 + Math.sin(b) * r; f.v = 14; f.mean = mean; f.aim = -b + (s > 0 ? 0 : Math.PI); f.to.set(x, W.ground(x, z) + (low ? .55 : 2.4), z); }); yield* this.hold(.9, () => place(false, false));
        yield* this.hold(.25, () => place(true, false)); yield* this.hold(this.rage ? 6 : 4.6, dt => { v = damp(v, s * (this.rage ? 1.35 : 1.05), 2, dt); a += v * dt; place(true, true); }); for (const f of this.fish) { f.mean = false; f.aim = undefined; }
      }
      { // and then it burps
        this.round(); g.sound.play('charge', 1, this.pos); const p = g.player, K = this.rage ? 7 : 5, at = []; for (let i = 0; i < K; i++) { const a = i * 2.4 + this.t, r = i ? 5 + (i % 3) * 2.4 : 0, x = i ? x0 + Math.cos(a) * r : p.pos.x, z = i ? z0 + Math.sin(a) * r : p.pos.z; at.push([x, z]); g.mark({ x, z, y: W.ground(x, z), r: 2.3, t: 1.15 }); } yield* this.hold(1.15, () => { this.round(); this.puffed = 1; }); this.puffed = 0; this.squash = 1.4; this.want = 2; g.sound.play('belch', 1, this.pos); g.gfx.shake = .45; T.copy(this.pos).y += 1.3; g.gfx.parts.burst(T, 40, { speed: 9, size: 1.1, color: GAS, life: 1.1, kind: 2, up: 5, grow: 1.4 }); for (const [x, z] of at) this.clouds.push({ x, z, y: W.ground(x, z), t: 3.6 });
      }
      // It is empty now, and it has to fetch them back in. This is when you hit it.
      this.vul = true; this.took = 0; g.sound.play('glug', 1, this.pos); g.ui.toast('It’s wide open. Hit it now', 'tinopen'); let t = this.rage ? 4.4 : 5; while (t > 0 && this.took < this.max * .52) { const dt = yield; t -= dt; for (const f of this.fish) { const a = f.i * 2.4 + this.t * 5, r = 1 * (t / 4); f.mean = false; f.v = 7; f.to.set(x0 + Math.cos(a) * r, this.fy + H + .4 + r * 1.4, z0 + Math.sin(a) * r); if (f.live && f.pos.distanceTo(f.to) < .7) { f.live = false; f.size = 0; f.back = 0; } } if (Math.random() < dt * 14) g.gfx.parts.emit(x0 + Math.cos(this.t * 5) * 2.4, this.top + 1, z0 + Math.sin(this.t * 5) * 2.4, 0, .4, 0, .3, 0xffe97a, .5); }
      this.vul = false; this.want = 1.25; g.sound.play('hiss', .8, this.pos); for (const f of this.fish) f.back = f.i * .06; yield* this.hold(1.2, () => this.round());
    }
  }
  launch(f) { f.live = true; f.out = true; f.size = 0; f.back = 0; f.pos.set(this.home.x + (Math.random() - .5) * 2, this.fy + H + .2, this.home.z + (Math.random() - .5) * 2); }
  update(dt) {
    const g = this.game, p = g.player, d = Math.hypot(p.pos.x - this.home.x, p.pos.z - this.home.z), far = d > 70; this.g.visible = !far; for (const m of this.ims) m.visible = !far; if (far) { if (this.on) this.calmDown(); return; } this.t += dt; this.flash.value.w = damp(this.flash.value.w, 0, 10, dt); this.squash = damp(this.squash, 0, 7, dt);
    if (this.alive && g.state === 'play') { if (!this.on && d < 12.5 && p.grounded) this.start(); else if (this.on && d > 27) this.calmDown(); } if (this.on && this.gen && dt > 0) this.gen.next(dt);
    if (this.on) for (const h of g.up) if (h.on === this.col && h.grounded) { h.vel.y = 13; h.grounded = false; h.on = null; h.jumps = 1; const a = Math.atan2(h.pos.x - this.home.x, h.pos.z - this.home.z); h.vel.x = Math.sin(a) * 7; h.vel.z = Math.cos(a) * 7; g.sound.play('belch', .7, this.pos); T.copy(this.pos).y += 1.2; g.gfx.parts.burst(T, 14, { speed: 4, size: .8, color: GAS, life: .8, kind: 2, up: 3, grow: 1 }); } // not a place to stand
    this.lid = damp(this.lid, this.want, this.want < this.lid ? 9 : 6, dt); this.hinge.rotation.x = -Math.max(0, this.lid + (this.alive ? Math.sin(this.t * (this.on ? 7 : 2.3)) * .05 : 0)); const q = this.squash, u = damp(this.pf || 0, this.puffed, 6, dt); this.pf = u; this.g.position.set(this.home.x + Math.sin(this.t * 55) * .06 * u, this.fy + H / 2 - .12, this.home.z); this.m.scale.set(1 + q * .1 + u * .13, 1 - q * .16 + u * .1, 1 + q * .1 + u * .13); this.soup.material.emissiveIntensity = this.alive ? this.vul ? 2.2 : .8 : .05;
    if (this.alive && Math.random() < dt * (this.on ? 16 : 7)) g.gfx.parts.emit(this.home.x + (Math.random() - .5) * 3, this.top + .2, this.home.z + (Math.random() - .5) * 3, 0, 1 + Math.random(), 0, .5 + Math.random() * .5, GAS, 1.8, 2, { grow: 1 });
    for (const c of this.clouds) { c.t -= dt; const k = Math.min(1, c.t, (3.6 - c.t) * 3); if (Math.random() < dt * 22) { const a = Math.random() * 6.28, r = Math.sqrt(Math.random()) * 1.9; g.gfx.parts.emit(c.x + Math.cos(a) * r, c.y + .3 + Math.random() * 1.2, c.z + Math.sin(a) * r, 0, .5, 0, .95 * k, Math.random() < .5 ? GAS : 0x6a9a2a, .9, 2, { grow: .8 }); } if (c.t < 3.3 && c.t > .4) for (const h of g.up) if (Math.hypot(h.pos.x - c.x, h.pos.z - c.z) < 1.9 && h.pos.y < c.y + 2) h.hurt(.5, T.set(c.x, c.y, c.z)); } this.clouds = this.clouds.filter(c => c.t > 0);
    if (this.free !== undefined) this.free += dt; let n = 0; for (const f of this.fish) {
      if (!this.alive) { if (!f.out) continue; const a = f.i / N * 6.283 + this.free * 1.1, r = 2.5 + this.free * .9; f.v = 9; f.to.set(this.home.x + Math.cos(a) * r, this.fy + 2.4 + this.free * this.free * .55 + (f.i % 4) * .5, this.home.z + Math.sin(a) * r); if (this.free > 6) { f.size = damp(f.size, 0, 2, dt); if (f.size < .05) { f.out = false; continue; } } } else if (!f.live) { if (this.on && !this.vul && f.back > 0 && (f.back -= dt) <= 0) this.launch(f); continue; }
      if (this.alive || this.free < 6) f.size = damp(f.size, 1, 6, dt); D.subVectors(f.to, f.pos); const l = D.length(), go = Math.min(l, f.v * dt * Math.min(1, .25 + l)); if (l > .001) { D.multiplyScalar(1 / l); f.pos.addScaledVector(D, go); } const still = go < .02, yaw = f.aim !== undefined && !(f.mean && f.v > 40) ? f.aim : Math.atan2(D.x, D.z), tilt = f.aim !== undefined || still ? 0 : -Math.asin(D.y) * .8; if (!still || f.aim !== undefined) f.yaw += wrapAngle(yaw - f.yaw) * Math.min(1, dt * 12); f.tilt = damp(f.tilt, tilt, 8, dt);
      if (f.mean && f.live && g.state === 'play') for (const h of g.up) if (Math.hypot(h.pos.x - f.pos.x, h.pos.y + .7 - f.pos.y, h.pos.z - f.pos.z) < 1) h.hurt(1, f.pos);
      M.compose(f.pos, Q.setFromEuler(E.set(f.tilt, f.yaw, Math.sin(this.t * 3 + f.i) * .12, 'YXZ')), S.setScalar(1.75 * f.size * (this.alive ? 1 + (f.mean ? .15 : 0) : .9))); for (const m of this.ims) m.setMatrixAt(n, M); n++;
    }
    for (const m of this.ims) { m.count = n; m.instanceMatrix.needsUpdate = true; } this.glow.emissiveIntensity = this.alive ? 2.4 + Math.sin(this.t * 6) * .8 : 0;
  }
}
KINDS.tin = Tin;
