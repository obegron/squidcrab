// Small hostile things. Each one asks one question of the player.
import * as THREE from 'three';
import { std, aqua, U } from './gfx.js';
import './wilds.js';
import { chimer, skater } from './geode.js';
import { make, merge, paint, tube, warp, V } from './flora.js';
import { damp, wrapAngle, noise3 } from './path.js';
import { ball, cap } from './heroes.js';
import { RAZOR, TALL, holesMesh } from './drift.js';

/** How often each kind makes itself heard, in seconds. */
const SPEAK = { chimer: 4.5, skater: 3.2, moray: 2.6, mine: 1.5, rov: 1.7, glass: 1.4, hermit: 1.8, mimic: 2.8, cleaner: 1.9, scuttler: 1.6, gulper: 3.1, goblin: 2.4, crayfish: 1.7, narwhal: 2.6, walrus: 2.9 };
const cache = {}, T = V(), D = V();
export function spikes(n, r, len, w, tip = 0xffffff, base = 0x222222, jit = .3) { const L = []; for (let i = 0; i < n; i++) { const y = 1 - (i + .5) / n * 2, q = Math.sqrt(1 - y * y), a = i * 2.39996, l = len * (1 - jit + Math.abs(noise3(i * 1.7, 2, 3)) * jit * 2), c = new THREE.ConeGeometry(w, l, 6); c.translate(0, l / 2, 0); paint(c, base, tip); c.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), V(Math.cos(a) * q, y, Math.sin(a) * q))); c.translate(Math.cos(a) * q * r * .95, y * r * .95, Math.sin(a) * q * r * .95); L.push(c); } return merge(L); }
export const GEO = {
  chimer, skater,
  scuttler() { const L = []; for (let i = 0; i < 7; i++) { const w = .5 + Math.sin((i + 1) / 8 * Math.PI) * .28, s = ball(1, 20, 10); s.scale(w, .34, .2); s.translate(0, .36, .55 - i * .2); L.push(paint(s, (x, y, z) => new THREE.Color(0xf0d4c0).lerp(new THREE.Color(i % 2 ? 0xa04a78 : 0xc25a80), y > .28 ? 1 : .2))); for (const q of [-1, 1]) L.push(paint(tube([V(q * w * .8, .3, .55 - i * .2), V(q * (w + .22), .28, .55 - i * .2), V(q * (w + .3), 0, .5 - i * .22)], .05, .02, 5, 5), 0xf2b8a0)); } for (const q of [-1, 1]) { const e = ball(.12, 12, 8); e.translate(q * .24, .48, .7); L.push(paint(e, 0xfff27a)); const pu = ball(.06, 8, 6); pu.translate(q * .25, .5, .8); L.push(paint(pu, 0x140810)); L.push(paint(tube([V(q * .15, .42, .75), V(q * .4, .6, 1.05), V(q * .7, .55, 1.25)], .03, .01, 6, 4), 0xffc0a0)); } return merge(L); },
  urchin() { const g = merge([paint(ball(.6, 24, 16), 0x2a1038), spikes(110, .6, .75, .05, 0xd070ff, 0x3a1458)]); return g; },
  razor() { return RAZOR(); }, gull() { return make.gull(); }, piranha() { return make.piranha(); },
  jelly() { return make.jelly(); }, spitter() { return make.fish(0xd8c24a, 0x3a3a50); },
  cuda() { const b = ball(1, 20, 14); warp(b, v => { const t = v.z; v.x *= .16 * (1 - Math.max(0, -t) * .7) * (t > .5 ? 1 - (t - .5) * .8 : 1); v.y *= .2 * (1 - Math.max(0, -t) * .65) * (t > .5 ? 1 - (t - .5) * .9 : 1); v.z *= 1.35; }); paint(b, (x, y, z) => new THREE.Color(y < -.03 ? 0xe8f0f0 : 0x5a7a88).lerp(new THREE.Color(0x20303c), Math.abs(Math.sin(z * 7)) < .25 && y > 0 ? .8 : 0)); const L = [b], tri = (a, c) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); g.setIndex([0, 1, 2]); g.computeVertexNormals(); return paint(g, c); }; L.push(tri([0, 0, -1.2, 0, .5, -1.8, 0, 0, -1.5], 0x38505c), tri([0, 0, -1.2, 0, 0, -1.5, 0, -.5, -1.8], 0x38505c), tri([0, .15, -.5, 0, .45, -.85, 0, .1, -.9], 0x38505c), tri([0, -.15, -.5, 0, -.42, -.85, 0, -.1, -.9], 0x38505c)); for (const q of [-1, 1]) { const e = ball(.07, 10, 8); e.translate(q * .1, .06, .85); L.push(paint(e, 0xffd23c)); const p = ball(.035, 8, 6); p.translate(q * .15, .07, .88); L.push(paint(p, 0x100808)); } for (let i = 0; i < 8; i++) { const c = new THREE.ConeGeometry(.015, .08, 4); c.rotateX(i % 2 ? Math.PI : 0); c.translate((i % 4 < 2 ? 1 : -1) * .045, .0, 1.02 + (i >> 1) * .06); L.push(paint(c, 0xffffff)); } return merge(L); },
};
Object.assign(GEO, {
  /** A crab that carries a river snail's shell in front of it like a door. */
  hermit() {
    const L = [], body = ball(1, 20, 12); body.scale(.62, .42, .7); body.translate(0, .5, -.15); L.push(paint(body, 0x7a3a22, 0xe88a4a));
    for (const q of [-1, 1]) { for (let i = 0; i < 3; i++) L.push(paint(tube([V(q * .45, .5, .2 - i * .32), V(q * 1, .72, .25 - i * .4), V(q * 1.25, 0, .3 - i * .5)], .09, .03, 7, 6), 0xf0a060, 0x9a4a2a)); L.push(paint(tube([V(q * .2, .8, .3), V(q * .26, 1.25, .5), V(q * .28, 1.55, .62)], .05, .04, 6, 6), 0xf0a060)); const e = ball(.14, 12, 10); e.translate(q * .28, 1.62, .66); L.push(paint(e, 0xfff2b0)); const u = ball(.07, 8, 6); u.translate(q * .29, 1.64, .77); L.push(paint(u, 0x140810)); }
    const sh = ball(1, 64, 48); sh.rotateX(Math.PI / 2); warp(sh, v => { const a = Math.atan2(v.y, v.x), r = Math.hypot(v.x, v.y), k = 1 + Math.sin(r * 15 - a) * .045; v.x *= .88 * k; v.y *= .82 * k; v.z = v.z * .34 + (1 - r) * .34 * Math.sign(Math.max(v.z, 0)); }); sh.translate(0, .84, .82); L.push(paint(sh, (x, y, z) => { const dx = x, dy = y - .84; return new THREE.Color(0x3a2412).lerp(new THREE.Color(0xf6e2b0), Math.sin(Math.hypot(dx, dy) * 15 - Math.atan2(dy, dx)) > -.35 ? 1 : 0); }));
    return merge(L);
  },
  /** Clear as a window: a spine, a silver bag of insides and two eyes. */
  glass() { const b = ball(1, 24, 16); warp(b, v => { const t = v.z; v.x *= .17 * (1 - Math.max(0, -t) * .7); v.y *= .36 * (1 - Math.max(0, -t) * .75); v.z *= 1.2; }); paint(b, (x, y, z) => new THREE.Color(0xbfeee8).lerp(new THREE.Color(0xffffff), Math.abs(Math.sin(z * 14)) < .3 && z < .4 ? 1 : 0)); const L = [b], gut = ball(.2, 14, 10); gut.scale(.55, .8, 1.3); gut.translate(0, -.08, .55); L.push(paint(gut, 0xe8f4ff)); for (const q of [-1, 1]) { const e = ball(.1, 12, 8); e.translate(q * .12, .06, .88); L.push(paint(e, 0xff8a5a)); const p = ball(.05, 8, 6); p.translate(q * .19, .07, .91); L.push(paint(p, 0x100808)); const s = new THREE.Shape([[0, 0], [-.6, .5], [-.4, 0]].map(a => new THREE.Vector2(...a))), g = new THREE.ShapeGeometry(s); g.scale(1, q, 1); g.rotateY(-Math.PI / 2); g.translate(0, 0, -1); L.push(paint(g, 0xd8fff8)); L.push(paint(tube([V(q * .06, -.05, 1.1), V(q * .35, .1, 1.35), V(q * .6, .3, 1.3)], .018, .006, 7, 4), 0xffffff)); } return merge(L); },
  /** The half with teeth in it. The other half is only a shell. */
  mimic() { const b = make.shell(); b.scale(1.3, -1.3, 1.3); const L = [paint(b, 0xe8b09a, 0xf6d4c0)]; for (let i = 0; i < 15; i++) { const a = (i / 14 - .5) * 3.5, c = new THREE.ConeGeometry(.09, .42 + (i % 2) * .16, 6); c.translate(Math.sin(a) * 1.08, .16, Math.cos(a) * 1.02); L.push(paint(c, 0xf2e2c0, 0xffffff)); } return merge(L); },
});
export const STAT = { chimer: { hp: 3.6, r: .88, y: .68, pearls: 5 }, skater: { hp: 2.5, r: .8, y: 1.15, pearls: 4 }, hermit: { hp: 4.5, r: .95, y: .8, pearls: 5 }, glass: { hp: 2.4, r: .8, y: 1.25, pearls: 4 }, mimic: { hp: 5, r: 1.2, y: .7, pearls: 10 },  razor: { hp: 3, r: .75, y: 1.2, pearls: 3 }, scuttler: { hp: 2.4, r: .8, y: .4, pearls: 2 }, urchin: { hp: 4, r: 1, y: .95, pearls: 3 }, jelly: { hp: 2, r: .95, y: 1.9, pearls: 2 }, spitter: { hp: 2.6, r: .8, y: 1.7, pearls: 3 }, cuda: { hp: 3, r: .8, y: 1.15, pearls: 3 }, piranha: { hp: 1.8, r: .72, y: 1.2, pearls: 2 }, gull: { hp: 2.2, r: .85, y: 3.1, pearls: 3 } };
export const FISH = ['skater', 'spitter', 'cuda', 'piranha', 'glass'];

export class Enemy {
  constructor(game, o) {
    this.game = game; Object.assign(this, o, STAT[o.kind]); this.max = this.hp; this.yo = this.y; this.fy = o.y; this.home = V(o.x, o.y, o.z); this.pos = V(o.x, o.y + this.yo, o.z); this.vel = V(); this.alive = true; this.stun = this.frozen = 0; this.t = Math.random() * 6; this.cd = 1 + Math.random(); this.st = 'idle'; this.yaw = Math.PI - o.a + Math.PI; this.flash = { value: new THREE.Vector4(1, 1, 1, 0) }; this.owner = this; this.poison = 0; this.squash = 0;
    const k = o.kind, m = k === 'jelly' ? aqua(new THREE.MeshStandardMaterial({ vertexColors: true, color: 0xff6a8a, transparent: true, opacity: .78, side: 2, emissive: 0xff3a6a, emissiveIntensity: .6, roughness: .2 }), { sway: 'jelly', rim: .9, flash: this.flash }) : std(0xffffff, { vertexColors: true, roughness: .4, side: FISH.includes(k) || k === 'gull' ? 2 : 0, emissive: 0xff2a50, emissiveIntensity: 0 }, { sway: FISH.includes(k) ? 'fish' : undefined, rim: .5, flash: this.flash, clear: k === 'cat' ? 1 : undefined });
    if (k === 'glass') { m.transparent = true; m.opacity = .07; m.roughness = .1; } if (k === 'hermit') m.side = 2;
    this.g = new THREE.Group(); this.m = new THREE.Mesh(cache[k] ||= GEO[k](), m); this.m.castShadow = true; this.sc = { spitter: 1.55, jelly: .85, cuda: 1.15, piranha: .8, gull: 1.05, glass: 1.2 }[k] || 1; this.g.add(this.m); if (k === 'scuttler') this.m.position.y = -.4; if (k === 'hermit') this.m.position.y = -.8; if (k === 'mimic') this.shut(); game.world.g.add(this.g); this.g.position.copy(this.pos); if (k === 'razor') { this.k = 0; this.g.rotation.y = this.yaw; this.g.visible = false; this.holes = holesMesh(); this.holes.position.copy(this.home); this.holes.rotation.y = this.yaw; game.world.g.add(this.holes); }
  }
  /** Is the shell between this one and whoever is hitting it? */
  guarded(from, o) { if (this.kind === 'mimic') return this.k < .4; if (this.kind !== 'hermit' || !from || o.heavy || this.stun > 0 || this.frozen > 0 || this.st === 'rest') return false; const x = from.x - this.pos.x, z = from.z - this.pos.z; return (x * Math.sin(this.yaw) + z * Math.cos(this.yaw)) / (Math.hypot(x, z) || 1) > .15; }
  /** The false clam's lid, and the light it fishes with. */
  shut() {
    this.k = 1; this.m.position.y = -.3; this.hinge = new THREE.Group(); this.hinge.position.set(0, -.28, -1.2); const t = new THREE.Mesh(make.shell(), std(0xf1c7b2, { roughness: .4, side: 2 }, { bump: 2, rim: .3, flash: this.flash })); t.scale.setScalar(1.3); t.position.z = 1.2; t.castShadow = true; this.hinge.add(t);
    this.bait = new THREE.Mesh(ball(.42, 20, 14), std(0xff8a2a, { roughness: .15, emissive: 0xff6a10, emissiveIntensity: 1 }, { rim: .8 })); this.bait.position.y = -.08; this.g.add(this.hinge, this.bait); this.g.rotation.y = -this.a + Math.PI * 1.75;
  }
  /** Looks like a clam that is already open. A real one only opens when you get there. */
  mimic(dt, d) {
    const g = this.game, p = g.player, held = this.stun > 0 || this.frozen > 0; if (!held) this.cd -= dt; let to = 1, j = 0;
    if (this.st === 'idle') { to = .75; if (d < 2.9 && Math.abs(p.pos.y - this.fy) < 2.5 && p.cloak <= 0 && g.state === 'play') { this.st = 'aim'; this.cd = .55; g.sound.play('warn', 1, this.pos); } }
    else if (this.st === 'aim') { j = Math.sin(this.t * 60) * .05; if (this.cd <= 0) { this.st = 'bite'; this.cd = .5; this.k = 0; g.sound.play('heavy', 1, this.pos); g.gfx.shake = Math.max(g.gfx.shake, .3); g.gfx.parts.burst(this.pos, 16, { speed: 6, size: .3, kind: 1, life: .8 }); if (d < 2.3 && p.pos.y < this.fy + 1.6 && p.cloak <= 0 && p.hurt(1, this.home)) g.ui.toast('That was no clam'); } }
    else if (this.st === 'bite') { to = 0; if (this.cd <= 0) { this.st = 'gape'; this.cd = 2.6; } }
    else { to = 1.25; if (this.cd <= 0) this.st = 'idle'; }
    this.k = damp(this.k, to, 7, dt); this.pos.set(this.home.x, this.fy + this.yo, this.home.z); this.g.position.set(this.pos.x + j, this.pos.y, this.pos.z); this.hinge.rotation.x = -this.k * 1.05; this.bait.material.emissiveIntensity = (1 + Math.sin(this.t * 2.2) * .35) * Math.min(1, this.k * 1.4); const q = this.squash; this.g.scale.set(1 + q * .12, 1 - q * .15, 1 + q * .12);
  }
  /** Second wave: up out of the sand. */
  wake() { this.wait = false; this.cd = 1.1; this.stun = .7; const g = this.game; T.copy(this.home).y += .6; g.gfx.parts.burst(T, 18, { speed: 5, size: .7, color: g.world.def.pal.sandA, life: .8, kind: 2, up: 3, grow: 1 }); g.gfx.parts.burst(T, 14, { speed: 4, size: .26, kind: 1, life: 1, up: 2 }); g.gfx.rings.spawn(T, .3, 2.6, .5, 0xff8a7a); }
  /** A small sound now and then, so you can hear what you can't see yet. Mines tick faster the closer you are. */
  voice(dt, d) { const n = SPEAK[this.kind]; if (!n || d > 26 || this.game.state !== 'play' || this.stun > 0 || this.frozen > 0) return; this.say = (this.say ?? Math.random() * n) - dt; if (this.say > 0) return; this.say = this.kind === 'mine' ? Math.max(.3, Math.min(n, d / 8)) : n * (.8 + Math.random() * .5); this.game.sound.play(this.kind, 1, this.pos); }
  stunFor(t) { if (this.alive) this.stun = Math.max(this.stun, t); }
  hit(d, from, o = {}) {
    if (!this.alive || (this.kind === 'razor' && this.k < .5)) return false; if (this.guarded(from, o)) { if (this.kind === 'hermit' && !o.quiet) { this.squash = .4; this.game.ui.hint('hermit'); } return 'clink'; } this.hp -= d; this.flash.value.set(1, 1, 1, .95); this.squash = 1; if (o.freeze) this.frozen = o.freeze; if (o.toxin) this.poison = 3; if (from && !o.quiet) { D.subVectors(this.pos, from).setY(0).normalize(); this.vel.addScaledVector(D, o.heavy ? 12 : 7); this.stun = Math.max(this.stun, o.heavy ? (this.kind === 'hermit' ? 1.8 : .7) : .3); } if (this.hp <= 0) this.die(); return 'hit';
  }
  die(quiet) { this.alive = false; this.g.visible = false; if (this.c) this.c.off = true; const g = this.game; if (quiet) return; g.sound.play('die', 1, this.pos); g.gfx.parts.burst(this.pos, 20, { speed: 6, size: .45, color: 0xffa0c0, life: .5 }); g.gfx.parts.burst(this.pos, 14, { speed: 4, size: .26, kind: 1, life: 1 }); g.gain(g.world.dropPearls(this.pos, this.pearls)); }
  /** Waits under the sand, trembles, then shoots up. Once it is out it is stuck there for a while: hit it, or climb on it. */
  razor(dt, d) {
    const g = this.game, p = g.player, c = this.c, fy = this.fy, held = this.stun > 0 || this.frozen > 0, x = this.home.x, z = this.home.z; if (!held) this.cd -= dt; let shake = 0;
    const puff = (n, v) => { for (let i = 0; i < n; i++) g.gfx.parts.emit(x + (Math.random() - .5) * .8, fy + .15, z + (Math.random() - .5) * .8, (Math.random() - .5) * v, v * (.4 + Math.random() * .6), (Math.random() - .5) * v, .3 + Math.random() * .3, g.world.def.pal.sandA, .6, 2, { grow: 1 }); };
    if (this.st === 'idle') { if (Math.random() < dt * 1.5 && d < 30) g.gfx.parts.emit(x, fy + .2, z, 0, 2, 0, .12, 0xffffff, 1, 1); if (this.cd <= 0 && d < 3.4 && Math.abs(p.pos.y - fy) < 3 && p.cloak <= 0 && g.state === 'play') { this.st = 'aim'; this.cd = .6; g.sound.play('warn', 1, this.pos); } }
    else if (this.st === 'aim') { shake = 1; if (Math.random() < dt * 30) puff(1, 2); if (this.cd <= 0) { this.st = 'up'; this.cd = 3; g.sound.play('swing', 1, this.pos); g.sound.play('clink', 1, this.pos); puff(12, 5); if (d < 1.15 && p.pos.y < fy + TALL && p.cloak <= 0 && p.hurt(1, this.home)) p.vel.y = 10; } }
    else if (this.st === 'up') { this.k = Math.min(1, this.k + dt * 9); if (this.cd < .5) shake = .5; if (this.cd <= 0) this.st = 'down'; }
    else if (!held) { this.k -= dt * 1.7; if (this.k <= 0) { this.k = 0; this.st = 'idle'; this.cd = 1.2; } }
    const k = this.k, q = this.squash, j = shake * .05 * Math.sin(this.t * 60); c.off = this.st === 'up' ? k < 1 : k < .2; c.y1 = fy + TALL * k; this.pos.set(x, fy + TALL * k - 1, z); this.g.visible = k > .02; this.g.position.set(x + j, fy - TALL * (1 - k), z); this.m.scale.set(1 + q * .3, 1 - q * .1, 1 + q * .3); this.holes.position.x = x + j; this.holes.visible = k < .3;
  }
  update(dt) {
    if (!this.alive || this.wait) { this.g.visible = false; return; } const g = this.game, W = g.world, p = g.player; this.t += dt; const dx = p.pos.x - this.pos.x, dz = p.pos.z - this.pos.z, dy = p.pos.y + .7 - this.pos.y, d = Math.hypot(dx, dz); if (d > 60) { this.g.visible = false; return; } this.g.visible = true;
    this.flash.value.w = damp(this.flash.value.w, this.frozen > 0 ? .5 : 0, 10, dt); if (this.frozen > 0) this.flash.value.set(.6, .9, 1, Math.max(.5, this.flash.value.w)); this.squash = damp(this.squash, 0, 9, dt); this.stun -= dt; this.frozen -= dt; if (this.poison > 0) { this.poison -= dt; this.hp -= dt * .7; if (Math.random() < dt * 8) g.gfx.parts.emit(this.pos.x, this.pos.y, this.pos.z, 0, 1, 0, .2, 0x9aff4a, .5); if (this.hp <= 0) return this.die(); }
    this.voice(dt, d); if (this.kind === 'razor') return this.razor(dt, d); if (this.kind === 'mimic') return this.mimic(dt, d);
    if (this.kind === 'glass') { this.m.material.opacity = damp(this.m.material.opacity, this.st !== 'idle' || this.stun > 0 || this.frozen > 0 || this.poison > 0 ? .9 : .07, 9, dt); if (Math.random() < dt * 5) g.gfx.parts.emit(this.pos.x, this.pos.y + .3, this.pos.z, 0, 1.6, 0, .13 + Math.random() * .1, 0xffffff, 1.3, 1); }
    const calm = this.stun > 0 || this.frozen > 0, see = p.cloak <= 0 && g.state === 'play' && Math.abs(dy) < (this.kind === 'gull' ? 7 : 5) ? d : 99; let mx = 0, mz = 0, ty = this.yaw;
    const goHome = v => { const hx = this.home.x - this.pos.x, hz = this.home.z - this.pos.z, h = Math.hypot(hx, hz); if (h > .6) { mx = hx / h * v; mz = hz / h * v; } };
    if (!calm) switch (this.kind) {
      case 'chimer': {
        ty = Math.atan2(dx, dz);
        this.cd -= dt;
        if (this.st === 'aim') {
          this.flash.value.set(1, .53, .14, .55 + Math.sin(this.t * 25) * .3);
          if (this.cd <= 0) {
            g.wave(this.pos.x, this.fy, this.pos.z, 7, 14);
            g.sound.play('crystal', 1, this.pos);
            this.st = 'idle'; this.cd = 3.6;
          }
        } else if (see < 10 && this.cd <= 0) {
          this.st = 'aim'; this.cd = .9;
          g.mark({ x: this.pos.x, y: this.fy, z: this.pos.z, r: 2, t: this.cd });
          g.sound.play('warn', 1, this.pos);
        } else goHome(1.6);
        break;
      }
      case 'skater': {
        // Circle across the player's line of sight, then fire along three fixed bearings.
        this.cd -= dt;
        ty = Math.atan2(dx, dz);
        if (this.st === 'aim') {
          ty = this.bearing;
          this.flash.value.set(.3, 1, 1, .6);
          if (this.cd <= 0) {
            for (const a of [ty - .36, ty, ty + .36]) g.shoot({ pos: this.pos, vel: V(Math.sin(a) * 10, 0, Math.cos(a) * 10), r: .32, dmg: 1, life: 1.55, color: 0x61ffea, spine: true, size: 1.1 });
            g.sound.play('skater', 1, this.pos);
            this.st = 'idle'; this.cd = 2.7;
          }
        } else if (see < 14 && this.home.distanceTo(this.pos) < 8) {
          const v = Math.sin(this.t * 2.2) * 5, forward = Math.max(-2, Math.min(3, d - 6));
          mx = Math.cos(ty) * v + Math.sin(ty) * forward;
          mz = -Math.sin(ty) * v + Math.cos(ty) * forward;
          this.m.rotation.z = v * .065;
          if (this.cd <= 0) {
            this.bearing = ty; this.st = 'aim'; this.cd = .74;
            g.sound.play('warn', 1, this.pos);
          }
        } else goHome(3);
        break;
      }
      case 'scuttler': if (see < 11) { mx = dx / d * 4.4; mz = dz / d * 4.4; } else { const a = this.t * .5; mx = Math.sin(a) * 1.4 + (this.home.x - this.pos.x) * .3; mz = Math.cos(a) * 1.4 + (this.home.z - this.pos.z) * .3; } break;
      case 'hermit': this.cd -= dt; ty = see < 13 ? Math.atan2(dx, dz) : this.yaw + dt * .4; if (this.st === 'idle') { if (see < 13) { mx = dx / d * 2.6; mz = dz / d * 2.6; if (d < 3.4 && this.cd <= 0) { this.st = 'aim'; this.cd = .5; g.sound.play('warn', 1, this.pos); } } else goHome(1.5); } else if (this.st === 'aim') { this.flash.value.set(1, .3, .2, .3 + Math.sin(this.t * 45) * .25); mx = -Math.sin(this.yaw); mz = -Math.cos(this.yaw); if (this.cd <= 0) { this.st = 'go'; this.cd = .4; g.sound.play('dash', 1, this.pos); } } else if (this.st === 'go') { ty = this.yaw; mx = Math.sin(ty) * 11; mz = Math.cos(ty) * 11; if (this.cd <= 0) { this.st = 'rest'; this.cd = 1.3; } } else { ty = this.yaw; if (this.cd <= 0) { this.st = 'idle'; this.cd = 1.2; } } break;
      case 'urchin': { const q = Math.sin(this.t * .75) * 5, tx = this.home.x + Math.cos(this.a) * q, tz = this.home.z + Math.sin(this.a) * q; mx = (tx - this.pos.x) * 2; mz = (tz - this.pos.z) * 2; break; }
      case 'jelly': if (see < 9) { mx = dx / d * 1.3; mz = dz / d * 1.3; } else goHome(1); break;
      case 'spitter': ty = see < 22 ? Math.atan2(dx, dz) : this.yaw + dt * .5; goHome(1.5); this.cd -= dt; if (see < 19 && this.cd < .45 && this.st === 'idle') { this.st = 'aim'; g.sound.play('warn', 1, this.pos); } if (this.st === 'aim') { this.flash.value.set(1, .5, .2, .4 + Math.sin(this.t * 40) * .3); if (this.cd <= 0) { this.st = 'idle'; this.cd = 2.5; D.set(dx, dy, dz).normalize().multiplyScalar(11.5); g.shoot({ pos: this.pos, vel: D, r: .38, dmg: 1, life: 3, color: 0x6ae8ff, size: .7 }); g.sound.play('shot', 1, this.pos); } } else if (this.cd < .45) this.cd = .45; break;
      case 'cuda': case 'piranha': case 'glass': case 'gull': this.cd -= dt; if (this.st === 'idle') { ty = see < 16 ? Math.atan2(dx, dz) : this.yaw + dt * .7; goHome(3); if (see < 13 && this.cd <= 0) { this.st = 'aim'; this.cd = .65; g.sound.play('warn', 1, this.pos); } } else if (this.st === 'aim') { ty = Math.atan2(dx, dz); this.flash.value.set(1, .3, .2, .35 + Math.sin(this.t * 45) * .3); mx = -dx / d * 1.2; mz = -dz / d * 1.2; if (this.cd <= 0) { this.st = 'go'; this.cd = .75; this.dir = V(dx / d, 0, dz / d); g.sound.play('dash', 1, this.pos); } } else { mx = this.dir.x * 18; mz = this.dir.z * 18; ty = Math.atan2(mx, mz); if (Math.random() < .6) g.gfx.parts.emit(this.pos.x, this.pos.y, this.pos.z, 0, 0, 0, .2, 0xffffff, .5, 1); if (this.cd <= 0) { this.st = 'idle'; this.cd = 1.7; } } break;
    }
    this.vel.x = damp(this.vel.x, mx, calm ? 5 : 8, dt); this.vel.z = damp(this.vel.z, mz, calm ? 5 : 8, dt); const nx = this.pos.x + this.vel.x * dt, nz = this.pos.z + this.vel.z * dt, gy = W.ground(nx, nz);
    if (Math.abs(gy - this.fy) < 1.7) { this.pos.x = nx; this.pos.z = nz; this.fy = gy; } else { this.vel.x *= -.5; this.vel.z *= -.5; if (this.st === 'go') this.cd = 0; }
    const hop = this.kind === 'jelly' ? Math.sin(this.t * 1.3) * .8 : this.kind === 'gull' ? (this.st === 'go' ? -2.25 : calm ? -2.3 : Math.sin(this.t * 2) * .25) : FISH.includes(this.kind) ? Math.sin(this.t * 2) * .15 : 0; this.pos.y = damp(this.pos.y, this.fy + this.yo + hop, 10, dt);
    if (this.kind === 'scuttler' && this.vel.lengthSq() > .3) ty = Math.atan2(this.vel.x, this.vel.z); if (this.kind === 'gull') { const f = this.st === 'go' ? .15 : Math.sin(this.t * 11) * .3; this.m.rotation.z = f * .4; this.m.position.y = f * .3; this.m.rotation.x = this.st === 'go' ? .25 : this.st === 'aim' ? -.35 : 0; } this.yaw += wrapAngle(ty - this.yaw) * Math.min(1, dt * (this.kind === 'hermit' ? 2.4 : 8)); const q = this.squash; this.g.position.copy(this.pos); this.g.rotation.y = this.kind === 'jelly' ? 0 : this.yaw; this.m.scale.set(this.sc * (1 + q * .35), this.sc * (1 - q * .4), this.sc * (1 + q * .35)); if (this.kind === 'urchin') { this.g.rotation.y = 0; this.m.rotation.z -= this.vel.x * dt; this.m.rotation.x += this.vel.z * dt; } if (this.kind === 'hermit') { this.m.position.y = -.8 + Math.abs(Math.sin(this.t * 9)) * .07 * Math.min(1, this.vel.length()); this.m.rotation.x = this.st === 'aim' ? -.2 : this.st === 'rest' ? .28 : calm ? -.5 : 0; } if (this.kind === 'scuttler') { this.m.position.y = -.4 + Math.abs(Math.sin(this.t * 14)) * .06 * Math.min(1, this.vel.length()); this.m.rotation.z = Math.sin(this.t * 14) * .05; } if (calm && this.stun > .4 && Math.random() < dt * 6) g.gfx.parts.emit(this.pos.x + Math.random() - .5, this.pos.y + .9, this.pos.z + Math.random() - .5, 0, .6, 0, .16, 0xffe97a, .5);
    // Touching the player: a stomp if they're above and falling, otherwise it hurts.
    if (g.state !== 'play') return; if (d < this.r + p.r * .8 && Math.abs(dy) < this.r + .75) { const above = p.pos.y > this.pos.y + this.r * .15 && p.vel.y < -1; if (above && this.kind !== 'urchin' && !p.slam) { p.vel.y = this.kind === 'jelly' ? 14 : 10.5; p.jumps = 1; p.adash = 1; p.cut = false; g.hitstop(.05); g.sound.play(this.kind === 'jelly' ? 'bounce' : 'hit', 1, this.pos); g.gfx.parts.burst(this.pos, 12, { speed: 5, size: .3, color: 0xffffff, life: .35 }); if (g.gift('mekong')) { p.tide = Math.min(100, p.tide + 15); this.hit(4, null); } else this.hit(2, null); } else if (!calm && p.cloak <= 0) p.hurt(1, this.pos); }
  }
}
