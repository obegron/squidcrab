// The lamp in the trench, out looking. It hangs at the far end of a stretch and sweeps the way in; rocks throw real shadows, and in a shadow you aren't there.
import * as THREE from 'three';
import { std } from './gfx.js';
import { tube, V } from './flora.js';
import { clamp, damp } from './path.js';

const T = V(), A = V(), COOL = new THREE.Color(0x9fe6ff), RED = new THREE.Color(0xff3a30), C = new THREE.Color(), HALF = .15, LONG = 60;
export class Search {
  constructor(W, s0, s1) {
    Object.assign(this, { W, s0, s1, t: 0, e: 0, k: 0, mode: 'sweep', left: 0, seen: false, tick: 0 }); const q = W.path.P(s1 + 7, 0), y = W.path.floor(s1) + 12; this.home = V(q.x, y, q.z); this.at = this.home.clone(); this.aim = V(q.x, y - 11, q.z);
    this.bulb = new THREE.Mesh(new THREE.SphereGeometry(.85, 28, 20), new THREE.MeshBasicMaterial({ color: 0xffffff })); const b = W.path.P(s1 + 24, 5), L = [V(0, .6, 0), V((b.x - q.x) * .15, 4.5, (b.z - q.z) * .15), V((b.x - q.x) * .55, 7, (b.z - q.z) * .55), V(b.x - q.x, 5, b.z - q.z)]; this.stalk = new THREE.Mesh(tube(L, .2, .75, 30, 10), std(0x1c2438, { roughness: .6 }, { rim: .5, bump: 1 })); this.bulb.add(this.stalk); W.g.add(this.bulb);
    const l = this.light = new THREE.SpotLight(0xffffff, 0, 0, HALF * 1.12, .35, 0); l.castShadow = W.gfx.sun.castShadow; l.shadow.mapSize.set(1024, 1024); l.shadow.camera.near = 2; l.shadow.camera.far = 70; l.shadow.bias = -.002; l.shadow.autoUpdate = false; l.shadow.needsUpdate = true; W.g.add(l, l.target);
    const g = new THREE.CylinderGeometry(LONG * Math.tan(HALF), .3, LONG, 48, 1, true); g.translate(0, LONG / 2, 0); g.rotateX(Math.PI / 2); this.u = { c: { value: new THREE.Color() }, a: { value: 0 } };
    this.cone = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: 2, blending: THREE.AdditiveBlending, uniforms: this.u, vertexShader: 'varying float d; varying vec3 n, e; void main(){ d = position.z; n = normalMatrix * normal; vec4 m = modelViewMatrix * vec4(position, 1.); e = -m.xyz; gl_Position = projectionMatrix * m; }', fragmentShader: 'uniform vec3 c; uniform float a; varying float d; varying vec3 n, e; void main(){ float f = abs(dot(normalize(n), normalize(e))); gl_FragColor = vec4(c * a * f * (.25 + f) * (exp(-d * .035) + .06) * smoothstep(0., 3., length(e)), 1.); }' })); this.cone.renderOrder = 5; this.cone.frustumCulled = false; W.g.add(this.cone);
  }
  reset() { this.mode = 'sweep'; this.e = 0; this.t = 0; }
  finish() {}
  /** In the light, with nothing in between? */
  sees(p) { if (p.cloak > 0) return false; T.copy(p.pos).y += .8; A.subVectors(this.at, T); const d = A.length(); A.divideScalar(d); const b = this.beam || V(); if (-A.dot(b) < Math.cos(HALF * .92)) return false; return this.W.sight(T, A, d - 2) >= d - 2.01; }
  step(g, dt) {
    const p = this.mode !== 'sweep' && g.up.includes(this.prey) ? this.prey : g.player, on = p.s > this.s0 - 14 && p.s < this.s1 + 3 && g.state === 'play', near = Math.abs(p.s - this.s1) < 90; this.k = damp(this.k, on ? this.mode === 'blink' ? .12 : 1 : 0, 5, dt); this.bulb.visible = near; this.cone.visible = this.k > .01; const l = this.light; if (!near) { l.intensity = 0; return; }
    this.t += dt; const t = this.t, W = this.W; this.at.copy(this.home); this.at.y += Math.sin(t * .8) * .5; this.at.x += Math.sin(t * .5) * .8;
    // Where it looks: up and down the lane around you, and from side to side. Once it has you it stays on you.
    if (this.mode === 'lock') { T.copy(p.pos).y += .6; this.aim.lerp(T, 1 - Math.exp(-7 * dt)); } else { const s = clamp(p.s + 2 + 3.6 * Math.sin(t * 1.1), this.s0 - 5, this.s1), q = W.path.P(s, p.u * .7 + 4.6 * Math.sin(t * 1.37 + .8)); T.set(q.x, W.path.floor(s) + .5, q.z); this.aim.lerp(T, 1 - Math.exp(-7 * dt)); }
    this.beam = (this.beam || V()).subVectors(this.aim, this.at).normalize(); if (on && this.tick++ % 3 === 0) { if (this.mode === 'sweep') { const q = g.up.find(q => this.sees(q)); this.seen = !!q; this.prey = q || g.player; } else this.seen = this.sees(p); l.shadow.needsUpdate = true; }
    if (on) {
      if (p.s > this.s0 - 6) g.ui.hint('search');
      if (this.mode === 'sweep') { this.e = clamp(this.e + (this.seen ? dt / .28 : -dt * 1.1), 0, 1); if (this.e >= 1) { this.mode = 'lock'; this.left = .45; g.sound.play('warn', 1, p.pos); g.ui.toast('It sees you'); } }
      else if (this.mode === 'lock') { this.left -= dt; this.e = this.seen ? 1 : Math.max(0, this.e - dt * 2.2); if (this.e <= 0) this.mode = 'sweep'; else if (this.left <= 0 && this.seen) this.strike(g, p); }
      else if ((this.left -= dt) <= 0) this.mode = 'sweep';
    } else this.reset();
    C.copy(COOL).lerp(RED, this.e); this.bulb.position.copy(this.at); this.bulb.material.color.copy(C).multiplyScalar(1.6 + this.k * 2.4); l.position.copy(this.at); l.target.position.copy(this.aim); l.color.copy(C); l.intensity = this.k * (22 + this.e * 12); this.cone.position.copy(this.at); this.cone.lookAt(this.aim); this.u.c.value.copy(C); this.u.a.value = this.k * (.8 + this.e * .6);
  }
  strike(g, p) {
    this.mode = 'blink'; this.left = 1.4; this.e = 0; g.sound.play('zap', 1, p.pos); T.copy(p.pos).y += .7; for (let i = 0; i < 26; i++) { const f = i / 26; g.gfx.parts.emit(this.at.x + (T.x - this.at.x) * f + (Math.random() - .5) * .8, this.at.y + (T.y - this.at.y) * f + (Math.random() - .5) * .8, this.at.z + (T.z - this.at.z) * f + (Math.random() - .5) * .8, 0, 0, 0, .8, 0xff6a5a, .45); }
    g.gfx.rings.spawn(T, .3, 4, .4, 0xff8a7a); p.hurt(1, this.at);
  }
}
