// Two players on one screen. The camera pulls back to fit both. Whoever drops out of the picture, or runs out of hearts, floats to the other in a bubble.
import * as THREE from 'three';
import { V } from './flora.js';
import { clamp, damp } from './path.js';

const T = V(), FAR = 25, AWAY = 1.6, DOWN = 4, KIND = 12;
/** A ride like any other (see slide.js), only this one goes to the other player. `why` is 'far', which ends on arrival, or 'down', which ends when they pop it. */
export class Bubble {
  constructor(p, why) {
    this.why = why; this.bubble = true; this.vd = 0; this.t = 0; this.p = p; this.mate = p.game.mate(p); p.ride = this; p.slam = p.dash = p.charge = p.cloak = 0; p.puff = p.hover = false; p.on = null; p.atk = -1; p.vel.set(0, 0, 0);
    this.m = new THREE.Mesh(new THREE.SphereGeometry(1.15, 28, 20), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, r: { value: 0 }, c: { value: new THREE.Color(p.hero.color) } }, vertexShader: 'uniform float t; varying vec3 n, e; varying float y; void main(){ vec3 q = position * (1. + sin(position.y * 3. + t * 4.) * .03); vec4 v = modelViewMatrix * vec4(q, 1.); n = normalMatrix * normal; e = v.xyz; y = normal.y; gl_Position = projectionMatrix * v; }', fragmentShader: 'uniform vec3 c; uniform float r, t; varying vec3 n, e; varying float y; void main(){ float f = pow(1. - abs(dot(normalize(n), normalize(-e))), 2.2), g = smoothstep(.86, .93, dot(normalize(n), normalize(vec3(-.4, .7, .6)))); vec3 k = mix(vec3(.75, .95, 1.), c * 1.6, .45); gl_FragColor = vec4(k * (1. + r * (.5 + .5 * sin(t * 9.))) + g, clamp(f * .85 + .07 + g * .7, 0., 1.)); }' })); this.m.renderOrder = 6; p.game.gfx.scene.add(this.m);
    this.hit = { pos: V(), r: 1.25, owner: { alive: true, hit: (d, from, o = {}) => { if (o.quiet) return false; this.free(2); return 'hit'; } } }; p.game.sound.play('ink', .5, p.pos); T.copy(p.pos).y += .8; p.game.gfx.parts.burst(T, 24, { speed: 4, size: .3, kind: 1, life: 1 });
  }
  /** Down, and long enough for it to matter. */
  get ready() { return this.why === 'down' && this.t > DOWN; }
  /** Something this player can pop. */
  target(by) { if (!this.ready || by !== this.mate) return null; this.hit.pos.copy(this.p.pos).y += .8; return this.hit; }
  slide(p, dt) {
    const q = this.mate, g = p.game; this.t += dt; p.prev.copy(p.pos); p.inv = 1; p.grounded = false; p.vel.set(0, 0, 0); for (const k of ['buf', 'abuf', 'dbuf']) p[k] = 0; p.tide = Math.min(100, p.tide + dt * 10);
    if (q.ride && !q.ride.bubble) { p.pos.copy(q.pos); p.prev.copy(p.pos); p.s = q.s; p.u = q.u; this.hide = true; return; } if (this.hide) { this.hide = false; p.pos.copy(q.pos).y += 1.5; p.prev.copy(p.pos); }
    const lost = q.ride?.bubble, to = lost ? q.safe : q.pos, down = this.why === 'down', a = q.yaw + 2.2; T.copy(to); if (down) { T.x += Math.sin(a) * 1.9; T.z += Math.cos(a) * 1.9; } T.y += (down ? .7 : 1.9) + Math.sin(this.t * 2) * .15; const d = T.distanceTo(p.pos); p.pos.lerp(T, 1 - Math.exp(-(2 + this.t * 1.5) * dt)); const n = g.world.path.nearest(p.pos.x, p.pos.z, undefined, p.pos.y); p.s = n.s; p.u = n.u;
    if (down ? this.t > KIND && q.grounded : this.t > .6 && d < 1.6 && (lost || q.grounded)) this.free(down ? 2 : 0);
  }
  /** Out again, next to the other one. `hp` is what a hero who was down gets back. */
  free(hp = 0) {
    const p = this.p, q = this.mate, g = p.game; if (p.ride !== this) return; if (this.hide) p.pos.copy(q.pos); this.off(p); if (p.hp <= .001) { p.hp = Math.min(p.maxHp, hp || 1); p.winded = false; } p.safe.copy(q.safe); if (!q.ride && Math.hypot(p.pos.x - q.pos.x, p.pos.z - q.pos.z) < 4) { const w = g.world, y = w.under(p.pos.x, p.pos.y + 1, p.pos.z); if (w.pit || w.path.gap(p.s) || Math.abs(y - q.pos.y) > 2) p.pos.copy(q.pos).y += 1.2; else p.pos.y = Math.max(p.pos.y, y + .3); } else p.pos.copy(q.safe); p.prev.copy(p.pos); p.vel.set(0, 5, 0); p.jumps = p.adash = 1; p.inv = 1.6; p.lockSp = true;
    g.sound.play('kick', 1, p.pos); T.copy(p.pos).y += .8; g.gfx.parts.burst(T, 34, { speed: 6, size: .3, kind: 1, life: .9 }); g.gfx.rings.spawn(T, .4, 2.6, .35, 0xdff8ff); g.ui.hearts();
  }
  off(p) { if (p.ride === this) p.ride = null; this.m.removeFromParent(); this.m.geometry.dispose(); this.m.material.dispose(); for (const k in p.models) p.models[k].g.rotation.set(0, p.yaw, 0); }
  pose(m) { const u = this.m.material.uniforms; this.m.visible = !this.hide; if (this.hide) m.g.visible = false; this.m.position.copy(this.p.at).y += .75; u.t.value = this.t; u.r.value = this.ready ? 1 : 0; m.g.rotation.z = Math.sin(this.t * 1.7) * .3; m.g.rotation.x = Math.sin(this.t * 1.3) * .22; }
}
/** What the camera follows while two are playing: a body half way between them that behaves like one hero. */
export class Pair {
  constructor(g) { this.g = g; this.at = V(); this.pos = this.at; this.vel = V(); this.w = [1, 1]; this.power = {}; this.dash = 0; this.gap = 0; this.more = 0; this.lost = [0, 0]; }
  /** Once per frame, after both have been placed. */
  update(dt, snap) {
    const g = this.g, H = g.heroes, W = this.w; let sum = 0; H.forEach((p, i) => { const on = p.ride?.bubble ? 0 : 1; W[i] = snap ? on : damp(W[i], on, 3.2, dt); sum += W[i]; }); if (sum < .02) { W[0] = W[1] = sum = 1; sum = 2; }
    this.at.set(0, 0, 0); this.vel.set(0, 0, 0); H.forEach((p, i) => { this.at.addScaledVector(p.at, W[i] / sum); if (!p.ride?.bubble) this.vel.addScaledVector(p.vel, W[i] / sum); }); const p = this.lead = g.lead; this.s = p.s; this.yaw = p.yaw; this.grounded = g.up.some(q => q.grounded); this.gap = H[0].at.distanceTo(H[1].at) * Math.min(1, 2 * Math.min(...W) / sum);
  }
  /** Out of the picture for too long, too far away, or shut out of the boss's den: into a bubble. */
  watch(dt) {
    const g = this.g, H = g.heroes, W = g.world, see = on => { this.more = damp(this.more, on ? 16 : 0, on ? 1.6 : .5, dt); }; if (g.state !== 'play') return; const rider = H.find(p => p.ride && !p.ride.bubble); if (rider) { const q = g.mate(rider); if (!q.ride) new Bubble(q, 'far'); return; } if (H.some(p => p.ride)) { this.lost = [0, 0]; see(false); return; }
    const back = H[0].s < H[1].s ? H[0] : H[1]; if (!W.bossGate.open && back.s < W.bossGate.s + 1) return void new Bubble(back, 'far'); if (g.cut > 0) { this.lost = [0, 0]; return; } if (H[0].pos.distanceTo(H[1].pos) > (g.boss?.on ? 42 : FAR)) return void new Bubble(back, 'far');
    H.forEach((p, i) => { T.copy(p.at).y += .8; T.project(g.gfx.cam); const out = T.z > 1 || Math.abs(T.x) > 1.03 || Math.abs(T.y) > 1.06; this.lost[i] = out ? this.lost[i] + dt : 0; }); see(Math.max(...this.lost) > 0); /* step back and look down before giving up on anybody */ if (Math.max(...this.lost) > AWAY) { this.lost = [0, 0]; new Bubble(back, 'far'); }
  }
}
/** Bosses take turns: `quarry` changes after every opening, or when the one they were after is in a bubble. */
export const prey = g => { const q = {}; for (const k of ['pos', 'vel', 'hp', 'cloak', 'dash', 'grounded', 's', 'u', 'yaw', 'r', 'prev']) Object.defineProperty(q, k, { get: () => g.quarry[k], set: v => { g.quarry[k] = v; } }); q.hurt = (...a) => g.quarry.hurt(...a); return q; };
export const zoom = gap => clamp(gap - 3, 0, 40) * .72;
