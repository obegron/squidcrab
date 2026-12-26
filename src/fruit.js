// Fruit season in the Drowned Forest. The trees drop it in the water, and there are fish that wait for that all year.
import * as THREE from 'three';
import { std } from './gfx.js';
import { make, merge, paint, tube, warp, V } from './flora.js';
import { ball } from './heroes.js';
import { fish, flat } from './reef.js';
import { clamp, damp, smooth, noise3, wrapAngle } from './path.js';

const C = c => new THREE.Color(c), T = V(), N = V(), UP = V(0, 1, 0), vc = (o = {}, a = {}) => std(0xffffff, { vertexColors: true, ...o }, a);
const leaf = (g, c = 0x5a9a2a) => paint(warp(new THREE.PlaneGeometry(.22, .5, 2, 5).translate(0, .25, 0), v => { v.x *= Math.sin(clamp(v.y * 2, 0, 1) * 3) + .05; v.z += v.y * v.y * .8; }).translate(0, g, 0), c, 0xb8d850);
Object.assign(make, {
  /** Tambaqui, a metre long, black below and olive above. It has teeth like yours, for nuts. */
  tambaqui: () => { const L = [fish({ n: 46, rad: 26, h: .34, w: .125, deep: .42, snout: .55, stem: .2, at: (z, y) => C(0x1a1a1c).lerp(C(0x8a8a3c), smooth(-.25, .25, y + noise3(z * 5, y * 2, 3) * .25)).lerp(C(0xd8c070), y > .1 && Math.sin(z * 60) * Math.sin(y * 24) > .5 ? .35 : 0), tail: [[[-.44, .1], [-.62, .2], [-.9, .32], [-.8, 0], [-.9, -.32], [-.62, -.2], [-.44, -.1]], (x, y, z) => C(0x4a4a34).lerp(C(0x1c1c1e), smooth(-.6, -.86, z))], fins: [[[[.06, .3], [-.02, .5], [-.22, .46], [-.24, .24]], 0x4a4a34], [[[-.12, -.28], [-.2, -.48], [-.42, -.2], [-.42, -.08]], 0x33332a], [[[.18, -.3], [.08, -.46], [.02, -.28]], 0x141416]], eye: 0 })]; for (const q of [-1, 1]) L.push(paint(ball(.045, 14, 10).scale(.55, 1, 1).translate(q * .088, .06, .42), 0xe8c050), paint(ball(.026, 10, 8).scale(.6, 1, 1).translate(q * .102, .06, .42), 0x080808), flat([[.24, -.05], [.08, .02], [.06, -.14]], 0x22221e).translate(q * .12, 0, 0)); for (let i = -2; i <= 2; i++) L.push(paint(new THREE.BoxGeometry(.02, .034, .014).translate(i * .021, -.012, .612 - Math.abs(i) * .008), 0xfff8e8)); L.push(paint(ball(.05, 14, 8).scale(1.1, .36, .5).translate(0, -.036, .592), 0x4a2a2a)); return merge(L); },
  /** Camu-camu: sour, and so full of vitamins that it cures nearly everything. */
  camu: () => { const L = [paint(ball(.42, 22, 16), (x, y) => C(0x8a1030).lerp(C(0xff4a4a), smooth(-.4, .4, y)))]; L.push(leaf(.36), leaf(.36).rotateY(2.4), paint(tube([V(0, .38, 0), V(.05, .62, 0)], .03, .02, 3, 5), 0x5a3a1c)); return merge(L); },
  /** Tucumã: a palm fruit, orange all through. */
  tucuma: () => { const g = ball(.42, 22, 16).scale(.88, 1.1, .88), L = [paint(g, (x, y) => C(0xff8a1c).lerp(C(0xc8c83a), smooth(.1, .5, y)))]; const cap = new THREE.CylinderGeometry(.2, .26, .1, 6); L.push(paint(cap.translate(0, .44, 0), 0x6a4a24)); return merge(L); },
  /** The pod of the Brazil nut tree: two kilos, and it falls forty metres. */
  nutpod: () => { const g = ball(.85, 30, 22); warp(g, v => { const k = 1 + noise3(v.x * 3, v.y * 3, v.z * 3) * .07; v.multiplyScalar(k); }); return merge([paint(g, (x, y, z) => C(0x4a2c18).lerp(C(0x9a6a3c), clamp(.5 + noise3(x * 5, y * 5, z * 5) * .9, 0, 1))), paint(new THREE.CylinderGeometry(.2, .24, .1, 16).translate(0, .84, 0), 0x2a180c)]); },
});
const SINK = 2.1, LIE = 11;

/** A stretch under fruiting trees. Soft fruit fills your tide and, now and then, a bit of heart. The pods hurt on the way down, and have pearls in them. */
export class Fruits {
  constructor(W, s0, s1, geo) {
    Object.assign(this, { W, s0, s1, next: 1, n: 0, eaten: 0 }); const soft = vc({ roughness: .3, side: 2 }, { rim: .4 }), hard = vc({ roughness: .9 }, { bump: 1.6 });
    this.balls = Array.from({ length: 9 }, (_, i) => {
      const nut = i > 5, me = new THREE.Mesh(geo(nut ? 'nutpod' : i % 2 ? 'tucuma' : 'camu'), nut ? hard : soft); me.visible = false; me.castShadow = true; W.g.add(me); const b = { nut, me, live: false, st: 'gone', t: 0, pos: V(), at: V(), hp: 0 };
      if (nut) { b.mark = new THREE.Mesh(new THREE.CircleGeometry(1.35, 36).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { k: { value: 0 } }, vertexShader: 'varying vec2 v; void main(){ v = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform float k; varying vec2 v; void main(){ float r = length(v), e = smoothstep(.1, 0., abs(r - .9)), d = smoothstep(k, k - .12, r) * .5; gl_FragColor = vec4(mix(vec3(.05, .02, .0), vec3(1., .5, .16), e), max(e * .9, d) * smoothstep(0., .1, k)); }' })); b.mark.visible = false; W.g.add(b.mark); }
      b.target = { pos: b.pos, r: 1.05, owner: { get alive() { return b.live && nut; }, hit: (d, from, o = {}) => { if (!b.live || !nut || o.quiet) return false; b.hp -= o.smash || o.heavy ? 9 : d; b.jolt = 1; if (b.hp > 0) return 'clink'; this.crack(b); return 'hit'; } } }; return b;
    });
    const mid = W.path.P((s0 + s1) / 2); this.fish = [0, 1, 2].map(i => { const me = new THREE.Mesh(geo('tambaqui'), vc({ roughness: .4, side: 2 }, { sway: 'fish', rim: .4, clear: 1 })); me.castShadow = true; me.scale.setScalar(2.4 - i * .3); W.g.add(me); return { me, i, pos: V(mid.x, W.path.floor((s0 + s1) / 2) + 4, mid.z), vel: V(), yaw: i * 2, eye: null, chew: 0 }; });
  }
  gone(b) { b.live = false; b.st = 'gone'; b.me.visible = false; if (b.mark) b.mark.visible = false; }
  reset() { this.next = 1; for (const b of this.balls) this.gone(b); for (const f of this.fish) { f.eye = null; f.chew = 0; } }
  /** Whoever opens it, the pearls are for the one who gets there first. */
  crack(b) { const g = this.game; this.gone(b); g.sound.play('heavy', .7, b.pos); g.sound.play('clink', 1, b.pos); g.gfx.parts.burst(b.pos, 22, { speed: 7, size: .4, color: 0x9a6a3c, life: .8, kind: 2, up: 3 }); g.gain(this.W.dropPearls(b.pos, 4)); }
  drop(p) {
    const nut = this.n % 3 === 2, L = this.balls.filter(b => b.nut === nut && !b.live), b = L[this.n % (L.length || 1)]; this.n++; if (!b) return; const W = this.W, s = clamp(p.s + 3 + Math.random() * 9, this.s0, this.s1), w = W.path.width(s) - 1.8, u = clamp((Math.random() * 2 - 1) * w, -w, w), q = W.path.P(s, u); if (W.path.gap(s) || W.stuck?.(q.x, W.ground(q.x, q.z) + .6, q.z)) return;
    b.at.set(q.x, W.ground(q.x, q.z) + (nut ? .62 : .4), q.z); b.top = Math.min(W.def.surface - .4, b.at.y + 21); b.pos.set(q.x, b.top, q.z); b.live = true; b.st = 'sink'; b.t = 0; b.hp = 3.2; b.turn = Math.random() * 6; b.me.visible = true; this.game.sound.play('splash', .4, b.pos); this.game.gfx.parts.burst(b.pos, 14, { speed: 4, size: .4, color: 0xffffff, life: 1, kind: 1, up: -4 }); if (nut) { b.mark.visible = true; b.mark.position.copy(b.at).y += -.5; b.mark.quaternion.setFromUnitVectors(UP, W.normal(q.x, q.z, N)); }
  }
  step(g, dt) {
    this.game = g; const p = g.lead, W = this.W, far = p.s < this.s0 - 45 || p.s > this.s1 + 45; for (const f of this.fish) f.me.visible = !far; if (far) { if (this.n) this.reset(), this.n = 0; return; }
    if (g.state === 'play' && p.s > this.s0 - 8 && p.s < this.s1 && (this.next -= dt) <= 0) { this.next = .95 + Math.random() * .5; this.drop(p); g.ui.hint('fruit'); }
    for (const b of this.balls) if (b.live) {
      b.t += dt; const T1 = b.nut ? SINK * .72 : SINK * 1.5; b.jolt = damp(b.jolt || 0, 0, 9, dt);
      if (b.st === 'sink') { const k = Math.min(1, b.t / T1); b.pos.set(b.at.x + (b.nut ? 0 : Math.sin(b.t * 3 + b.turn) * .5 * (1 - k)), b.top + (b.at.y - b.top) * (b.nut ? k * k * .5 + k * .5 : k), b.at.z); if (b.mark) b.mark.material.uniforms.k.value = k; if (Math.random() < dt * 20) g.gfx.parts.emit(b.pos.x, b.pos.y + .4, b.pos.z, 0, 1.2, 0, .16, 0xffffff, .9, 1);
        if (b.nut) { for (const h of g.up) if (Math.hypot(h.pos.x - b.pos.x, h.pos.z - b.pos.z) < 1.2 && h.pos.y < b.pos.y + .8 && h.pos.y + 1.4 > b.pos.y && h.hurt(1, b.pos)) { this.crack(b); break; } for (const e of g.enemies) if (b.live && e.alive && !e.wait && e.g.visible && Math.hypot(e.pos.x - b.pos.x, e.pos.z - b.pos.z) < 1.5 && Math.abs(e.pos.y - b.pos.y) < 1.2) { e.hit(5, b.pos, { heavy: true }); this.crack(b); } if (!b.live) continue; }
        if (k >= 1) { b.st = 'lie'; b.t = 0; if (b.mark) { b.mark.visible = false; g.sound.play('land', 1, b.pos); g.gfx.parts.burst(b.pos, 12, { speed: 4, size: .7, color: W.def.pal.sandA, life: .8, kind: 2, grow: 1 }); } } }
      else if (b.t > LIE) { this.gone(b); continue; }
      if (!b.nut && g.state === 'play') { const h = g.up.find(h => Math.hypot(h.pos.x - b.pos.x, h.pos.y + .7 - b.pos.y, h.pos.z - b.pos.z) < 1.6); if (h) { this.gone(b); h.tide = Math.min(100, h.tide + 25); if (++this.eaten % 3 === 0 && h.hp < h.maxHp) { h.hp = Math.min(h.maxHp, h.hp + .5); g.ui.hearts(); } g.sound.play('eat', 1, b.pos); g.sound.play('ok', .5); g.gfx.parts.burst(b.pos, 14, { speed: 4, size: .3, color: 0xff7a4a, life: .6 }); continue; } }
      b.me.position.copy(b.pos); b.me.position.x += Math.sin(b.t * 50) * .1 * b.jolt; b.me.rotation.set(b.turn + (b.st === 'sink' ? b.t * 1.4 : 0), b.turn, b.jolt * .2); if (b.st === 'lie' && b.t > LIE - .6) b.me.scale.setScalar(Math.max(.01, (LIE - b.t) / .6)); else b.me.scale.setScalar(1);
    }
    for (const f of this.fish) {
      if (f.eye && !f.eye.live) f.eye = null; if (!f.eye && f.chew <= 0) { let best = 26; for (const b of this.balls) if (b.live && b.st === 'lie' && b.t > (b.nut ? 5 : 2.5) && !this.fish.some(o => o.eye === b)) { const d = b.pos.distanceTo(f.pos); if (d < best) { best = d; f.eye = b; } } }
      f.chew -= dt; const e = f.eye, s = clamp(p.s + Math.sin(W.t * .23 + f.i * 2.1) * 11, this.s0, this.s1), q = W.path.P(s, Math.sin(W.t * .31 + f.i * 2) * 6), ty = W.ground(q.x, q.z) + 3.4 + f.i; T.set(q.x, ty, q.z); if (e) { T.copy(e.pos); T.y += .35; N.subVectors(f.pos, T).setY(0); if (N.lengthSq() > .01) T.addScaledVector(N.normalize(), 1.5); } T.sub(f.pos); const d = T.length(), v = Math.min(e ? 7.5 : 3.4, d * 2.4); T.multiplyScalar(v / (d || 1)); f.vel.x = damp(f.vel.x, T.x, 3, dt); f.vel.y = damp(f.vel.y, T.y, 3, dt); f.vel.z = damp(f.vel.z, T.z, 3, dt); f.pos.addScaledVector(f.vel, dt); f.pos.y = Math.max(f.pos.y, W.ground(f.pos.x, f.pos.z) + .85);
      const go = Math.hypot(f.vel.x, f.vel.z), look = e && d < 1.4 ? Math.atan2(e.pos.x - f.pos.x, e.pos.z - f.pos.z) : go > .4 ? Math.atan2(f.vel.x, f.vel.z) : f.yaw; f.yaw += wrapAngle(look - f.yaw) * Math.min(1, dt * 4); if (e && d < .7) { f.chew = 1.4; f.eye = null; if (e.nut) this.crack(e); else { this.gone(e); g.sound.play('eat', 1, f.pos); } } const bite = f.chew > 0 ? Math.sin(f.chew * 24) * .05 : 0; f.me.position.copy(f.pos); f.me.rotation.set(e && d < 2.4 ? .35 + bite : bite, f.yaw, 0, 'YXZ');
    }
  }
}
