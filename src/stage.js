// The scenes no player takes part in: how the lamp was lost, how it was mended, and how one small urchin became a baron.
// They play in the arena of whichever dive is loaded, with its own boss as an actor. Local +Z looks back towards the way in.
import * as THREE from 'three';
import { std } from './gfx.js';
import { merge, V } from './flora.js';
import { crabby, body } from './friends.js';
import { clamp, damp, lerp, smooth } from './path.js';

export const STAGED = new Set(['lamp', 'swallow', 'splinters', 'skadi', 'whole', 'home', 'small', 'baron']);
const T = V(), L = V(), GOLD = 0xffe0a0, ease = (a, b, t) => smooth(a, b, t);
const halo = () => new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { a: { value: 1 } }, vertexShader: 'varying vec2 v; void main(){ v = uv - .5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform float a; varying vec2 v; void main(){ float k = clamp(1. - length(v) * 2., 0., 1.); gl_FragColor = vec4(vec3(1., .8, .45) * (k * k * .5 + k * k * k * k * .5) * a, 1.); }' }));
export class Stage {
  constructor(game) {
    const W = game.world, at = W.path.at(W.path.len), g = this.g = new THREE.Group(); this.game = game; this.c = V(at.x, W.path.floor(W.path.len), at.z); this.yaw = Math.PI - at.a + Math.PI; g.position.copy(this.c); g.rotation.y = this.yaw; W.g.add(g); this.t = 0; this.name = '';
    const crab = (a, b, s) => { const m = new THREE.Mesh(merge(crabby(a, b)), std(0xffffff, { vertexColors: true, roughness: .45, side: 2 }, { rim: .5 })); m.castShadow = true; m.scale.setScalar(s); g.add(m); return m; }, r = i => Math.abs(Math.sin(i * 12.9898) * 43758.5) % 1;
    this.lamp = new THREE.Mesh(new THREE.SphereGeometry(1.15, 40, 28), new THREE.MeshBasicMaterial()); this.halo = halo(); g.add(this.lamp, this.halo); this.power = 1;
    this.crabs = Array.from({ length: 8 }, (_, i) => { const a = i / 8 * 6.28 + r(i) * .5, d = 3 + r(i + 9) * 2.6; return { m: crab([0x7ab8e8, 0x9a8ad0, 0x6ac0b0, 0xd08a9a][i % 4], 0xeaf4ff, .34 + r(i + 3) * .26), a, d, h: r(i + 5) * 6 }; });
    this.skadi = crab(0xe8602f, 0xffa368, .5); this.eira = crab(0x7ab8e8, 0xe8f6ff, .5); const sg = new THREE.OctahedronGeometry(.36); sg.scale(.6, 1.6, .6); this.shards = Array.from({ length: 8 }, () => { const m = new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ color: new THREE.Color(0xfff2c0).multiplyScalar(1.9) })), h = halo(); h.scale.setScalar(2.6); const q = new THREE.Group(); q.add(m, h); q.halo = h; g.add(q); return q; });
    if (W.def.id === 'kelp') { this.tove = body('tove'); g.add(this.tove); }
  }
  ground(x, z) { this.g.updateMatrixWorld(); T.set(x, 0, z).applyMatrix4(this.g.matrixWorld); return this.game.world.ground(T.x, T.z) - this.c.y; }
  world(x, y, z, o = T) { return o.set(x, y, z).applyMatrix4(this.g.matrixWorld); }
  /** Stand something on the sand, looking at a point. */
  put(m, x, z, tx, tz, hop = 0) { m.visible = true; m.position.set(x, this.ground(x, z) + hop, z); m.rotation.set(0, Math.atan2(tx - x, tz - z), 0); }
  boss(show, x = 0, z = 0) { const b = this.game.boss; b.g.visible = show && !b.gone; b.seg?.forEach(s => { s.m.visible = false; }); if (show) { this.world(x, 0, z); b.pos.x = T.x; b.pos.z = T.z; b.yaw = this.yaw; } return b; }
  crowd(t, look = 1, flee = 0) { for (const c of this.crabs) { const d = c.d + flee * (7 + c.d), x = Math.sin(c.a) * d, z = Math.cos(c.a) * d * .8 + 1.2; this.put(c.m, x, z, flee > .02 ? x * 2 : 0, flee > .02 ? z * 2 : 0, Math.abs(Math.sin(t * (flee ? 9 : 2.4) + c.h)) * (flee ? .22 : .1)); c.m.rotation.x = -.22 * look; } }
  light(x, y, z, k, size = 1) { this.lamp.visible = this.halo.visible = size > .02; this.lamp.position.set(x, y, z); this.lamp.scale.setScalar(size); this.lamp.material.color.set(0xffe9b0).multiplyScalar(.5 + k * 1.5); this.halo.position.copy(this.lamp.position); this.halo.scale.setScalar(12 * size); this.halo.material.uniforms.a.value = k; const l = this.game.bossLight; l.color.set(GOLD); l.intensity = 210 * k * Math.max(size, .2); this.world(x, y, z, l.position); }
  spark(x, y, z, n = 1) { this.world(x, y, z); for (let i = 0; i < n; i++) this.game.gfx.parts.emit(T.x + (Math.random() - .5) * .3, T.y, T.z + (Math.random() - .5) * .3, 0, .4, 0, .2, 0xffe08a, 1.1); }
  once(k, f) { if (this.did.has(k)) return; this.did.add(k); f(); }
  /** Pose everyone for this moment of the shot, then point the camera. */
  frame(name, t, dt, cam) {
    const g = this.game, snd = g.sound; if (name !== this.name) { this.name = name; this.did = new Set(); g.world.tick = 0; } for (const o of [this.lamp, this.halo, this.skadi, this.eira, ...this.shards, ...this.crabs.map(c => c.m)]) o.visible = false; if (this.tove) this.tove.visible = false; const b = this.boss(false), eye = (x, y, z, tx, ty, tz) => { this.world(x, Math.max(y, this.ground(x, z) + .5), z, cam.position); this.world(tx, ty, tz, L); }; let fov = 48;
    if (name === 'lamp') { this.light(0, 4.6 + Math.sin(t) * .15, 0, .9 + Math.sin(t * 1.7) * .08); this.crowd(t); eye(-3 + t * .3, 1.7 + t * .06, 12.5 - t * .4, 0, 2.6, 0); }
    else if (name === 'swallow') {
      const near = ease(0, 2.6, t), gulp = ease(2.3, 3, t), z = lerp(-19, -5.4, near); this.boss(true, 0, z); b.alt = 3.1; b.jawTo = t > .7 && t < 2.95 ? 1.15 : .12; b.glow = 0; this.light(0, lerp(4.4, 3, gulp), lerp(0, z + 1, gulp), 1 - gulp * .75, 1 - gulp * .97); this.crowd(t, 1, ease(1.8, 4, t)); if (t > .5) this.once('roar', () => { snd.play('roar'); g.gfx.shake = .3; }); if (t > 2.9) this.once('gulp', () => { snd.play('heavy'); snd.play('gate'); g.gfx.shake = .6; }); eye(8.5 - t * .15, 2.2, 7.5, 0, 3, lerp(-1, -3.4, near)); fov = 54;
    } else if (name === 'splinters') {
      this.boss(true, 0, -5.4); b.alt = 3.1; b.jawTo = t < 3 && Math.sin(t * 11) > 0 ? .8 : .15; this.light(0, 3, -4.6, .5 - ease(1, 4, t) * .35, .03); let top = 0; this.shards.forEach((s, i) => { const q = t - .35 - i * .32; if (q < 0) return; this.once('s' + i, () => { snd.play('want'); g.gfx.shake = .16; }); const a = i * 2.4 + q * .35, r = Math.min(7, q * 2.2), y = 3.4 + q * 1.9; s.visible = y < 26; s.position.set(Math.sin(a) * r, y, -4.6 + Math.cos(a) * r * .7); s.rotation.y = q * 2; if (Math.random() < dt * 20) this.spark(s.position.x, s.position.y - .5, s.position.z); top = Math.max(top, y); }); eye(3.5, 1.2, 12, 0, clamp(top * .62, 3, 9), -3); fov = 58;
    } else if (name === 'skadi') {
      const up = ease(4, 7, t), s = lerp(.42, 1.25, up), y = 1.05 + ease(0, 7, t) * 1.7; this.shards[0].visible = true; this.shards[0].position.set(1.8, y, -1.6); this.shards[0].rotation.y = t * 1.6; if (Math.random() < dt * 14) this.spark(1.8, y - .5, -1.6); this.light(1.8, y, -1.6, .5, .02); g.bossLight.intensity = 90; this.world(1.6, y + .6, 2.6, g.bossLight.position); this.put(this.skadi, 0, 0, 1.4, 2.6, Math.abs(Math.sin(t * 5)) * .08); this.skadi.scale.setScalar(s); this.skadi.rotation.x = -.2; if (t > 4) this.once('grow', () => snd.play('power')); eye(1.9 + t * .1, .75 + up * .5, lerp(3.4, 5.6, up), .5, lerp(.75, 1.5, up), 0);
    } else if (name === 'whole') {
      const q = ease(.3, 3.8, t), done = t > 3.8, k = ease(3.7, 4.6, t), y = lerp(1.6, 4.6, q); this.light(0, y, 0, .22 + k * .78, .8 + k * .2); this.crowd(t, 1, 1 - ease(2, 6, t)); this.shards.forEach((s, i) => { if (done) return; const a = i / 8 * 6.283 + t * (1 + q * 2.5), r = lerp(6, .7, q); s.visible = true; s.position.set(Math.sin(a) * r, y + Math.sin(a * 2 + t) * .5 * (1 - q), Math.cos(a) * r); s.rotation.y = a; if (Math.random() < dt * 12) this.spark(s.position.x, s.position.y, s.position.z); }); if (done) this.once('lit', () => { snd.play('win'); snd.play('moon'); g.gfx.shake = .3; this.world(0, y, 0); g.gfx.parts.burst(T, 80, { speed: 11, size: .5, color: 0xffe9b0, life: 1.6 }); g.gfx.rings.spawn(T, 1, 13, 1.1, 0xffe9b0); }); eye(-3.4 + t * .3, 2, 12, 0, 3, 0); fov = 52;
    } else if (name === 'home') { this.light(0, 5, -3.5, 1); g.bossLight.intensity = 150; this.world(.5, 4.2, 7.5, g.bossLight.position); this.crowd(t); this.put(this.skadi, -.75, 3, -1.4, 9); this.put(this.eira, .85, 3.1, 0, 9, Math.abs(Math.sin(t * 4)) * .08); this.skadi.scale.setScalar(1.1); this.eira.scale.setScalar(.7); eye(1.4 - t * .18, 1, 8.4 + t * .12, 0, 1.9, 0); }
    else if (name === 'small') { this.boss(true, -.9, 0); b.g.scale.setScalar(.3); b.g.position.y = this.c.y + .7 + Math.abs(Math.sin(t * 2.6)) * .1; this.put(this.tove, 1.9, -.7, -1.5, 1.2); this.shards.length && (g.bossLight.intensity = 0); eye(.3 + t * .12, 1.15, 6.6, .3, 1, 0); if (Math.random() < dt * 3) this.spark(-.9, .4, .9); }
    else if (name === 'baron') {
      const k = ease(2.2, 4.4, t), s = lerp(.24, 1, k), fall = ease(0, 2.1, t); this.boss(true); b.g.scale.setScalar(s); b.g.position.y = this.c.y + 2.25 * s; b.jit = k > 0 && k < 1 ? 1 : 0; const h = this.shards[0]; h.visible = t < 2.2; h.position.set(0, lerp(5, .8, fall), .35); h.rotation.y = t * 2; if (t < 2.2 && Math.random() < dt * 30) this.spark(0, h.position.y + .5, .35); if (t > 2.1) this.once('hit', () => { snd.play('moon'); this.world(0, .8, 0); g.gfx.parts.burst(T, 40, { speed: 6, size: .4, color: 0xffe9b0, life: 1 }); }); if (t > 3.4) this.once('roar', () => { snd.play('roar'); g.gfx.shake = .5; }); eye(1.2 + k * 1.5, .9 + k * 1.2, lerp(4.4, 10.5, k), 0, lerp(1.6, 2.4, k), 0); fov = 56;
    }
    for (const h of [this.halo, ...this.shards.map(s => s.halo)]) { h.quaternion.copy(cam.quaternion); T.setFromMatrixPosition(h.parent.matrixWorld); const q = h.parent === this.g ? this.g.quaternion : this.g.quaternion.clone().multiply(h.parent.quaternion); h.quaternion.premultiply(q.clone().invert()); }
    L.y -= .5; return { look: L, fov };
  }
  end() { const b = this.game.boss; b.g.scale.setScalar(1); if (!b.gone) { b.g.visible = true; b.seg?.forEach(s => { s.m.visible = true; }); } b.jit = 0; this.game.bossLight.intensity = 0; this.game.world.g.remove(this.g); this.g.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); this.game.world.tick = 0; }
}
