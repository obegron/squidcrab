// Places off the straight line: boulders to break open, and ledges only a floater can reach.
import * as THREE from 'three';
import { std, U } from './gfx.js';
import { paint, rock, V } from './flora.js';
import { HEROES } from './data.js';

const T = V();
/** GLSL: distance to the nearest crack in a volume broken into cells. */
export const CELLS = `vec3 h33(vec3 c){ return fract(sin(vec3(dot(c, vec3(127.1, 311.7, 74.7)), dot(c, vec3(269.5, 183.3, 246.1)), dot(c, vec3(113.5, 271.9, 124.6)))) * 43758.5453); }
  float cells(vec3 q){ vec3 i = floor(q), f = fract(q); float a = 9., b = 9.; for (int x = -1; x < 2; x++) for (int y = -1; y < 2; y++) for (int z = -1; z < 2; z++) { vec3 g = vec3(x, y, z), d = g + h33(i + g) - f; float l = length(d); if (l < a) { b = a; a = l; } else if (l < b) b = l; } return b - a; }`;
/** A cracked boulder with a moon shell inside. A slam or a full punch opens it, nothing else does. */
export class Crack {
  constructor(W, s, u) {
    const q = W.path.P(s, u), y = W.ground(q.x, q.z), P = W.def.pal; this.W = W; this.on = true; this.s = s; this.at = V(q.x, y, q.z); this.jolt = 0; this.g = new THREE.Group(); this.g.position.copy(this.at); W.g.add(this.g);
    // One lump of rock, and the same lump a finger's width larger that shows nothing but the cracks.
    const C = new THREE.Color(P.rock).lerp(new THREE.Color(0x9a9088), .35), D = C.clone().multiplyScalar(.55), form = r => { const g = rock(r, s + 3, .13, 1.02, 5); g.translate(0, 1.35, 0); return g; };
    this.shell = new THREE.Mesh(paint(form(1.9), (x, yy) => D.clone().lerp(C, Math.min(1, Math.max(0, yy / 2.2)))), std(0xffffff, { vertexColors: true, roughness: .9 }, { bump: 1.2, rim: .15 })); this.shell.castShadow = this.shell.receiveShadow = true; this.g.add(this.shell);
    this.seam = new THREE.Mesh(form(1.925), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uTime: U.uTime }, vertexShader: 'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `uniform float uTime; varying vec3 p;
      ${CELLS}
      void main(){ float e = cells(p * .78 + sin(p.yzx * 5.) * .05), k = smoothstep(.055, .025, e), w = smoothstep(.2, .0, e) * .4, t = .8 + .3 * sin(uTime * 2.2 + p.y * 2.); if (k + w < .02) discard; gl_FragColor = vec4(mix(vec3(.45, .6, 1.), vec3(1.1, 1.2, 1.5), k) * t, max(k, w)); }` })); this.shell.add(this.seam);
    this.col = { x: q.x, z: q.z, r: 1.95, y0: y - 1, y1: y + 3.1 }; W.solid.push(this.col); this.target = { pos: V(q.x, y + 1.3, q.z), r: 1.9, owner: this };
  }
  get alive() { return this.on; }
  hit(d, from, o = {}) {
    if (!this.on || o.quiet) return false; const g = this.game; this.jolt = 1; if (!o.smash) { g?.ui.hint('crack', true); return 'clink'; }
    this.open(); g.sound.play('heavy', 1, this.at); g.sound.play('gate', 1, this.at); g.gfx.shake = .5; T.copy(this.at).y += 1.4; g.gfx.parts.burst(T, 44, { speed: 9, size: .8, color: this.W.def.pal.rock, life: .9, kind: 2, up: 3, grow: 1 }); g.gfx.parts.burst(T, 24, { speed: 7, size: .3, color: 0xd8e4ff, life: .8 }); g.gfx.rings.spawn(T, .5, 5, .5, 0xd8e4ff); g.gain(this.W.dropPearls(T, 8)); g.ui.drop('crack'); return 'hit';
  }
  open() { this.on = false; this.g.visible = false; this.col.off = true; if (this.moon) this.moon.shut = false; }
  step(g, dt) { this.game = g; if (!this.on) return; if (this.moon && !this.moon.on) return this.open(); this.jolt = Math.max(0, this.jolt - dt * 4); this.shell.rotation.z = Math.sin(this.jolt * 30) * this.jolt * .03; if (g.player.pos.distanceTo(this.at) < 9) g.ui.hint('crack'); }
}
/** A post of rising bubbles in a hero's own colour: this way up, for them. */
export class Sign {
  constructor(W, s, u, id) { const q = W.path.P(s, u), y = W.ground(q.x, q.z), a = W.path.at(s).a, d = -Math.sign(u) || 1; this.at = V(q.x + Math.cos(a) * d * 3, y, q.z + Math.sin(a) * d * 3); this.top = V(q.x, y, q.z); this.id = id; this.c = new THREE.Color(HEROES[id].color).getHex(); }
  step(g, dt) { const p = g.player.pos, d = p.distanceTo(this.at); if (d > 40) return; if (Math.random() < dt * 16) { const a = Math.random() * 6.28; g.gfx.parts.emit(this.at.x + Math.cos(a) * .7, this.at.y + .2, this.at.z + Math.sin(a) * .7, 0, 3 + Math.random() * 1.4, 0, .3, this.c, 1.9, 1); } if (d < 9) g.ui.hint('ledge'); }
}
