// The Singing Geode. Each bank of crystals answers from the other side of the gallery.
import * as THREE from 'three';
import { merge, paint, V, tube } from './flora.js';
import { std } from './gfx.js';

export function cluster(foot = 0x362575, top = 0xf4ffff) {
  const shards = [];
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4, h = i ? 1.4 + (i % 3) * .68 : 4.5, r = i ? .38 : .68;
    const prism = new THREE.CylinderGeometry(r, r, h, 6, 1, true).translate(0, h / 2, 0);
    const tip = new THREE.ConeGeometry(r, r * 1.6, 6).translate(0, h + r * .8, 0);
    const g = merge([prism, tip]);
    paint(g, (x, y) => new THREE.Color(foot).lerp(new THREE.Color(top), y / (h + r)));
    if (i) g.rotateZ(.24 + i * .085).translate(-.48, 0, 0).rotateY(a);
    shards.push(g);
  }
  return merge(shards);
}

export function geode(W) {
  const p = W.path, shape = cluster(), amber = cluster(0xb04a08, 0xffd070); // the ones that send a wave must not look like any other
  const material = c => std(0xffffff, { vertexColors: true, flatShading: true, roughness: .18, emissive: c, emissiveIntensity: .28 }, { rim: .65 });
  for (const c of [0x904aff, 0x30ddff, 0xff64bc]) {
    W.scatter(shape, material(c), 82, { u: [1, 16], size: [.45, 1.85], steep: .3, y: -.22 });
  }
  W.lamps = [];
  for (const [, s, side, live] of W.def.items.filter(it => it[0] === 'chord')) {
    const notes = [0, 1, 2].map(i => {
      const along = s + i * 3, q = p.P(along, side * (i === 1 ? -1 : 1) * (p.width(along) - .8));
      const m = material(live ? 0xff8a10 : 0x31ffda), y = W.ground(q.x, q.z);
      const me = W.mesh(live ? amber : shape, m, q.x, y - .2, q.z, i, 1.1 - i * .15);
      const tip = V(q.x, y + 5.4 - i * .75, q.z);
      W.lamps.push(tip);
      return { me, m, tip };
    });
    W.events.push({
      reset() { this.time = undefined; this.done = false; },
      step(g, dt) {
        if (g.state !== 'play') return;
        const d = g.lead.s - s;
        if (this.time === undefined && !this.done && d > -12 && d < 6) this.time = 0;
        for (const [i, { me, m, tip }] of notes.entries()) {
          m.emissiveIntensity += (.24 + .11 * Math.sin(W.t * 2 + i) - m.emissiveIntensity) * Math.min(1, dt * 3);
          if (Math.abs(d) < 26 && Math.random() < dt * 4) W.gfx.parts.emit(tip.x, tip.y, tip.z, Math.sin(W.t), .7, .2, .14, 0xcaffff, 1.4);
          if (this.time === undefined) continue;
          const t = this.time - i * (30 / 88), pos = me.position;
          if (t <= 0 && t + dt > 0) {
            m.emissiveIntensity = 2.5;
            g.sound.play('crystal', 1, tip, [75, 78, 82][i]);
            W.gfx.rings.spawn(tip, .25, 2.8, .58, live ? 0xff9239 : 0x7affef);
            W.gfx.parts.burst(tip, 18, { color: live ? 0xffaa44 : 0x89ffed, size: .22, speed: 4, life: 1.25 });
            if (live && i === 2) {
              g.mark({ x: pos.x, y: pos.y, z: pos.z, r: 2.8, t: .85 });
              g.sound.play('warn', 1, pos);
            }
          }
          if (live && i === 2 && t < .85 && t + dt >= .85) {
            g.wave(pos.x, pos.y + .2, pos.z, 17, 18);
            g.sound.play('heavy', .75, pos);
          }
        }
        if (this.time !== undefined && (this.time += dt) > 2) { this.done = true; this.time = undefined; }
      },
    });
  }
}

const orb = (x, y, z, w, h, d, c) => paint(new THREE.SphereGeometry(1, 18, 12).scale(w, h, d).translate(x, y, z), c);
export function chimer() {
  const parts = [orb(0, 0, 0, .74, .6, .7, 0x512467)];
  for (let i = 0; i < 9; i++) {
    const a = i * Math.PI * 2 / 9;
    parts.push(paint(new THREE.OctahedronGeometry(.27).scale(1, i % 2 ? 3 : 2, 1).rotateX(.48).translate(0, .36, .61).rotateY(a), i % 2 ? 0xff8e48 : 0xfdd982));
  }
  for (const k of [-1, 1]) {
    parts.push(orb(k * .28, 0, .64, .19, .23, .15, 0xfff8b1), orb(k * .28, 0, .77, .08, .14, .06, 0x240e48));
    for (let j = 0; j < 3; j++) parts.push(paint(tube([V(k * .36, -.1, 0), V(k * .92, .03, j * .45 - .5), V(k * 1.12, -.65, j * .65 - .65)], .115, .055, 6, 5), 0xff5066));
  }
  return merge(parts);
}

export function skater() {
  const parts = [orb(0, 0, 0, .56, .34, 1, 0x11608a), paint(tube([V(0, 0, -.7), V(0, .18, -1.5), V(0, .52, -2.25)], .135, .02, 10, 6), 0xff6ba5)];
  for (const k of [-1, 1]) {
    parts.push(paint(new THREE.OctahedronGeometry(1).scale(.84, .19, .73).rotateY(-k * .35).translate(k * .7, 0, -.1), 0x43f4eb));
    parts.push(orb(k * .26, .21, .5, .15, .16, .15, 0xffcc48), orb(k * .26, .22, .62, .08, .08, .07, 0x180827));
  }
  return merge(parts);
}
