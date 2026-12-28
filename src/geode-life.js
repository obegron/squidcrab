// The Singing Geode's shell beds, stranded cargo and living ferries.
import * as THREE from 'three';
import { merge, paint, V, tube, warp } from './flora.js';
import { std } from './gfx.js';
import { smooth, damp, clamp } from './path.js';
import { GEO, STAT } from './enemies.js';
import { KINDS, Local } from './locals.js';

const TAU = Math.PI * 2;
const oval = (c, x, y, z, w, h, d) => paint(new THREE.SphereGeometry(1, 16, 10).scale(w, h, d).translate(x, y, z), c);
const ring = (c, r, w, y) => paint(new THREE.TorusGeometry(r, w, 6, 32).rotateX(Math.PI / 2).translate(0, y, 0), c);
const metal = () => std(0xffffff, { vertexColors: true, roughness: .36, metalness: .52, side: 2 }, { rim: .32 });
function add(parent, shape, mat, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(shape, mat);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

export function geodeItem(W, it) {
  const [k, s, u] = it;
  if (k === 'rock') pillar(W, it);
  else if (k === 'move' || k === 'float') ferry(W, it);
  else if (k === 'swingBell') swingBell(W, s, u);
  else if (k === 'eelBed') eelBed(W, s, u);
  else if (k === 'otter') otter(W, s, u);
  else return false;
  return true;
}

// The same collision surface as the stone columns elsewhere. The cut faces sing on contact.
function pillar(W, [, s, u, y, r, pitch, key]) {
  const p = W.path, { x, z } = p.P(s, u);
  const height = y - (p.gap(s) ? p.low(s) - 18 : W.ground(x, z) - 2);
  const c = { x, z, r, y0: y - height, y1: y, still: true, block: true };
  W.solid.push(c);
  const body = new THREE.CylinderGeometry(r, r * .8, height, 9).translate(0, -height / 2, 0);
  const tint = key ? 0xffc33e : 0x7afff4;
  paint(body, (x, h) => new THREE.Color(0x302256).lerp(new THREE.Color(key ? 0xff9842 : 0x9264ef), smooth(-5, -.2, h)));
  // Thin veins run from the shaft up to a polished playing surface.
  const facets = [body];
  for (let i = 0; i < 9; i++) {
    const a = i * TAU / 9, length = Math.min(height - .15, r * (i % 3 + 1.4));
    const fin = new THREE.OctahedronGeometry(1).scale(.18 * r, length * .5, .15 * r);
    fin.translate(0, -.16 - length * .5, r * .93).rotateY(a);
    facets.push(paint(fin, (x, h) => new THREE.Color(key ? 0xaa4732 : 0x5228ab)
      .lerp(new THREE.Color(tint), smooth(-length, 0, h))));
  }
  facets.push(ring(tint, .92 * r, .05, -.68));
  const stone = W.mesh(merge(facets), std(0xffffff, { vertexColors: true, flatShading: true, roughness: .29 }), x, y, z);
  const trim = std(tint, { side: 2, emissive: tint, emissiveIntensity: .32, roughness: .25 });
  const rim = new THREE.CylinderGeometry(r * 1.01, r, .17, 9, 1, true).translate(0, -.07, 0);
  const inset = new THREE.RingGeometry(.56 * r, .62 * r, 9).rotateX(-Math.PI / 2).translate(0, .027, 0);
  add(stone, merge([rim, inset, new THREE.CircleGeometry(r * .26, 6).rotateX(-Math.PI / 2).translate(0, .03, 0)]), trim);
  let on = false;
  if (key) (W.keys ||= []).push(c);
  W.events.push({ step(g, dt) {
    trim.emissiveIntensity = damp(trim.emissiveIntensity, c.played ? 1.45 : .32, 4, dt);
    const held = g.up.some(p => p.on === c);
    if (held && !on && g.state === 'play') {
      c.played = true;
      trim.emissiveIntensity = 3;
      g.sound.play('crystal', 1, stone.position, pitch);
      g.gfx.rings.spawn(stone.position, .25, r + .9, .55, tint, { y: .12 });
    }
    on = held;
  } });
}

// A jelly waits for a rider. Once it leaves, the whole brood follows. Empty ferries return.
function jellyShape() {
  const cap = new THREE.SphereGeometry(1, 40, 14, 0, TAU, 0, 1.78);
  warp(cap, v => {
    const a = Math.atan2(v.x, v.z);
    v.y = (v.y - 1) * .54 + .045 * Math.cos(12 * a) * (1 - v.y);
  });
  const sea = new THREE.Color(0x287aeb), lime = new THREE.Color(0x7cfff0);
  paint(cap, (x, y, z) => sea.clone().lerp(lime, .55 + .38 * Math.cos(Math.atan2(x, z) * 12)));
  const strands = [];
  for (let i = 0; i < 12; i++) {
    const a = i * TAU / 12;
    const points = Array.from({ length: 7 }, (_, j) => {
      const t = j / 6, r = .8 - .55 * t + .13 * Math.sin(t * 7 + i);
      return V(Math.sin(a) * r, -.48 - t * (i % 2 ? 1.8 : 1.15), Math.cos(a) * r);
    });
    strands.push(paint(tube(points, .064, .009, 10, 5), i % 2 ? 0x81ffea : 0xffa4de));
  }
  return merge([cap, ...strands, ring(0xc0fff6, .7, .045, -.12), ring(0xffabd5, .98, .04, -.58)]);
}
function ferry(W, [kind, s, u, y, r, ds, du, dy, duration]) {
  const lift = kind === 'float', a = W.path.P(s, u), b = lift ? a : W.path.P(s + ds, u + du);
  const start = V(a.x, y, a.z), finish = V(b.x, y + (lift ? ds : dy), b.z);
  const c = { x: a.x, z: a.z, r, y1: y, y0: y - .7, mover: true };
  W.solid.push(c);
  const shape = W.jellyShape ||= jellyShape();
  const mat = std(0xffffff, { vertexColors: true, roughness: .22, side: 2, emissive: 0x29ffe5, emissiveIntensity: .38 }, { rim: .72 });
  const m = W.mesh(shape, mat, a.x, y, a.z, 0, r);
  const brood = Array.from({ length: 6 }, (_, i) => W.mesh(shape, mat, a.x, y - 2, a.z, i, .32 + i * .065));
  let t = 0, dir = 0, wait = 0, told = false;
  W.movers.push({ c, step(_, dt) {
    const riding = c.rider;
    c.rider = false;
    if (!dir) {
      if (!t && !riding) wait = 0;
      else if ((wait += dt) > (t ? (riding ? 3 : .9) : .24)) {
        dir = t ? -1 : 1; wait = 0;
        if (riding) W.game.sound.play('chimer', 1, m.position);
      }
    }
    t = clamp(t + dir * dt / (duration || 3.5), 0, 1);
    if (dir && (t === 1 || t === 0)) dir = 0;
    const k = smooth(0, 1, t), beat = Math.sin(W.t * (dir ? 6 : 3));
    m.position.lerpVectors(start, finish, k);
    m.position.y += .08 * beat;
    c.x = m.position.x; c.z = m.position.z; c.y1 = m.position.y; c.y0 = c.y1 - .7;
    m.scale.set(r * (1 + beat * .035), r * (1 - beat * .14), r * (1 + beat * .035));
    mat.emissiveIntensity = .35 + .16 * beat + (riding ? .46 : 0);
    brood.forEach((baby, i) => {
      const a = i * 2.4 + W.t * .5, d = r + .6 + .5 * Math.sin(a);
      baby.position.set(m.position.x + Math.cos(a) * d, m.position.y - 1.5 + Math.sin(W.t * 2 + i), m.position.z + Math.sin(a) * d);
      baby.rotation.z = Math.cos(a) * .28;
    });
  } });
  W.events.push({
    step(g) {
      if (!told && g.state === 'play' && g.lead.s > s - 19 && g.lead.s < s) {
        g.ui.toast(lift ? 'Stay on the jelly as it rises' : 'Hop onto the large jelly for a ride');
        told = true;
      }
    },
    reset() { t = dir = wait = 0; c.rider = false; },
  });
}

// Garden eels whistle to their neighbours and vanish down their holes in a ripple.
function eelBed(W, s, side) {
  const shape = W.eelShape ||= merge([
    paint(tube([V(0, -.2, 0), V(0, .68, 0), V(.21, 1.24, 0), V(.05, 1.81, .08), V(0, 1.96, .18)], .095, .14, 22, 8),
      (x, y) => y < 0 ? 0x412772 : Math.sin(y * 16) > .12 ? 0x17a599 : 0xfde5a4),
    oval(0xffbf60, 0, 2, .22, .21, .22, .3),
    ...[-1, 1].flatMap(k => [oval(0xfffce4, .14 * k, 2.08, .35, .105, .11, .13),
      oval(0x190b38, .14 * k, 2.08, .45, .05, .07, .04)]),
  ]);
  const count = 24, group = new THREE.InstancedMesh(shape, std(0xffffff, { vertexColors: true }, { rim: .52 }), count);
  const marker = new THREE.Object3D();
  const bed = Array.from({ length: count }, (_, i) => {
    const u = side * (2.6 + i % 4 * 1.35 + W.r()), q = W.path.P(s + i * .55, u);
    return { at: V(q.x, W.ground(q.x, q.z), q.z), size: .45 + W.r() * .8, up: 1 };
  });
  group.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  group.frustumCulled = false;
  group.visible = false;
  W.g.add(group);
  let voiced = false;
  W.events.push({ step(g, dt) {
    group.visible = Math.abs(g.lead.s - s) < 52;
    if (!group.visible) return;
    if (Math.abs(g.lead.s - s) > 24) voiced = false;
    const players = g.up;
    bed.forEach((v, i) => {
      const p = g.near(v.at), d = p.pos.distanceTo(v.at);
      const hide = players.some(h => h.pos.distanceToSquared(v.at) < 17);
      if (hide && !voiced && g.state === 'play') {
        voiced = true;
        g.sound.play('chimer', .72, v.at);
      }
      if (hide && v.up > .82) W.gfx.parts.emit(v.at.x, v.at.y + .2, v.at.z, 0, 1.8, 0, .17, 0x95fff6, .9, 1);
      v.up = damp(v.up, hide ? .005 : 1, hide ? 12 : 1.5, dt);
      marker.position.copy(v.at);
      marker.rotation.set(0, d < 14 ? Math.atan2(p.pos.x - v.at.x, p.pos.z - v.at.z) : i, Math.sin(W.t * 2 + i) * .14, 'YXZ');
      marker.scale.set(v.size, v.up * v.size, v.size);
      marker.updateMatrix();
      group.setMatrixAt(i, marker.matrix);
    });
    group.instanceMatrix.needsUpdate = true;
  } });
}

// An otter cracks a mussel on its belly, then swims across the path and up into the light.
function otter(W, s, u) {
  const q = W.path.P(s, u), floor = W.ground(q.x, q.z);
  const coat = 0x6a3622, cream = 0xffdfae, nose = 0x26171e, fur = std(0xffffff, { vertexColors: true }, { rim: .45 });
  const shells = [];
  for (let i = 0; i < 26; i++) {
    const a = i * 2.4, r = .55 * Math.sqrt(i), x = r * Math.cos(a), z = r * Math.sin(a);
    const mussel = oval(i % 3 ? 0x824e98 : 0xffc7ba, 0, 0, 0, .21, .12, .43);
    mussel.rotateY(a).translate(x, W.ground(q.x + x, q.z + z) - floor + .04, z);
    shells.push(mussel);
  }
  W.mesh(merge(shells), fur, q.x, floor, q.z);
  const torso = [oval(coat, 0, 0, 0, .72, .62, 1.63), oval(0xc17a44, 0, .28, 0, .59, .41, 1.26),
    paint(tube([V(0, 0, -1), V(.1, -.25, -2), V(-.4, -.1, -3.2)], .36, .06, 14, 8), coat)];
  const face = [oval(coat, 0, 0, 0, .81, .73, .7), oval(cream, 0, .02, .22, .72, .62, .55),
    oval(nose, 0, -.05, .92, .17, .11, .13)];
  for (const k of [-1, 1]) {
    torso.push(oval(coat, k * .44, .12, -1.52, .26, .24, .65));
    face.push(oval(coat, k * .69, .26, .04, .2, .22, .18), oval(nose, k * .3, .16, .69, .115, .135, .09),
      oval(0xffffff, k * .32, .2, .77, .035, .038, .025), oval(0xfff0ce, k * .17, -.14, .72, .25, .2, .2));
    for (let i = -1; i < 2; i++) face.push(paint(tube([V(k * .24, -.12, .87), V(k * .52, -.11 + i * .06, .91), V(k * .85, -.16 + i * .16, .98)], .016, .006, 5, 4), 0xffe6cc));
  }
  const m = W.mesh(merge(torso), fur, q.x, floor + 1.3, q.z);
  const head = add(m, merge(face), fur, 0, .4, 1.25);
  add(m, oval(0x536076, 0, .68, 0, .42, .22, .41), fur);
  const paws = new THREE.Group();
  m.add(paws);
  for (const k of [-1, 1]) add(paws, oval(coat, k * .49, -.48, .1, .2, .65, .25).rotateZ(k * .46), fur);
  const shell = add(paws, oval(0x433780, 0, 0, 0, .34, .18, .43), fur);
  const at = V(), across = -Math.sign(u);
  let time = -1, taps = 0;
  W.events.push({ step(g, dt) {
    const distance = Math.abs(g.lead.s - s);
    m.visible = distance < 50 && time < 8;
    if (!m.visible || g.state !== 'play') return;
    if (time < 0 && distance < 18) time = 0;
    if (time >= 0) time += dt;
    const dive = smooth(2.6, 7.8, time), bob = Math.sin(W.t * 2 + s);
    const offset = across * 12 * dive;
    m.position.set(q.x + Math.cos(q.a) * offset, floor + 1.5 + .18 * bob + dive * dive * 18, q.z + Math.sin(q.a) * offset);
    m.rotation.set(-.12 - Math.atan(3 * dive), -q.a + across * (1.16 + .41 * smooth(2, 3, time)), across * (.56 - dive * .42) + .12 * bob, 'YXZ');
    head.rotation.set(.1 + .26 * smooth(0, 1, time), .4 * Math.sin(W.t * 2), 0);
    const beat = clamp((time - .28) / .54, 0, 3);
    paws.position.y = 1.05 + .58 * Math.abs(Math.sin(beat * Math.PI));
    if (Math.floor(beat) > taps) {
      taps++;
      m.localToWorld(at.set(0, 1.05, 0));
      g.sound.play('clink', .8, at);
      g.gfx.parts.burst(at, 8, { speed: 3, size: .2, kind: 1, life: .65 });
      if (taps === 3) {
        shell.visible = false;
        g.sound.play('shatter', .55, at);
        g.gain(W.dropPearls(at, 6));
      }
    }
    if (dive && Math.random() < 24 * dt) W.gfx.parts.emit(m.position.x, m.position.y, m.position.z, 0, 2, 0, .35, 0xaaffff, 1.2, 1);
  } });
}

// A cargo of bronze bells, green under the lip. The final one has a tenant.
function bell() {
  const shape = [[.02, 2.45], [.58, 2.35], [.87, 2.07], [1, 1.65], [1.12, .72],
    [1.44, .29], [1.51, .1], [1.48, 0], [1.32, 0], [1, .6], [.72, 1.83], [.01, 2.13]];
  const shell = new THREE.LatheGeometry(shape.map(([x, y]) => new THREE.Vector2(x, y)), 40);
  const gold = 0xffc257;
  paint(shell, (x, y, z) => new THREE.Color(0x1a7d70).lerp(new THREE.Color(0xc87c27), smooth(0, 1, y + .24 * Math.sin(x * 12 + z * 8))));
  const parts = [shell, ring(gold, 1.47, .08, .14), ring(gold, 1.12, .06, .74), ring(gold, .94, .06, 1.9),
    paint(new THREE.TorusGeometry(.36, .12, 8, 24).translate(0, 2.66, 0), gold)];
  for (let i = 0; i < 12; i++) parts.push(paint(new THREE.OctahedronGeometry(.17).scale(1, 1.6, .6).translate(0, 1.32, 1.05).rotateY(i * TAU / 12), gold));
  return merge(parts);
}

function swingBell(W, s, side) {
  const q = W.path.P(s), ground = W.ground(q.x, q.z), pivot = new THREE.Group();
  pivot.position.set(q.x, ground + 11, q.z);
  pivot.rotation.order = 'YXZ';
  pivot.rotation.y = -q.a;
  W.g.add(pivot);
  const mat = metal();
  const links = Array.from({ length: 15 }, (_, i) => paint(new THREE.TorusGeometry(.18, .066, 6, 12)
    .scale(1, 1.8, 1).rotateY(i % 2 * 1.57).translate(0, -i * .5, 0), 0x7d8b99));
  add(pivot, merge(links), mat);
  const gong = add(pivot, bell(), mat, 0, -10.3, 0);
  add(gong, oval(0xff8243, 0, -.2, 0, .45, .45, .45), mat);
  const beam = paint(new THREE.CylinderGeometry(.24, .24, 31, 12).rotateZ(Math.PI / 2), 0x684436);
  const beamParts = [beam];
  for (const k of [-1, 1]) {
    const post = paint(new THREE.CylinderGeometry(.38, .52, 16, 10).translate(k * 12, -6.5, 0), 0x674033);
    const rope = [0, .18, .36].map(h => ring(0xc9a056, .44, .095, h).translate(k * 12, 0, 0));
    beamParts.push(post, ...rope);
  }
  W.mesh(merge(beamParts), mat, q.x, pivot.position.y, q.z, -q.a);
  const spot = W.mesh(new THREE.CircleGeometry(1.7, 32).rotateX(-Math.PI / 2),
    std(0xff7233, { emissive: 0xff4000, transparent: true, opacity: .46, depthWrite: false }), q.x, ground + .08, q.z);
  const at = V();
  let last = 0;
  W.events.push({ step(g) {
    if (Math.abs(g.lead.s - s) > 55) return;
    const angle = side * .83 * Math.sin(W.t * 1.7 + s * .13);
    pivot.rotation.z = angle;
    gong.getWorldPosition(at);
    spot.position.set(at.x, W.ground(at.x, at.z) + .09, at.z);
    const low = at.y - spot.position.y < 2;
    spot.material.opacity = low ? .65 : .16;
    if (angle * last < 0 && g.state === 'play') {
      g.sound.play('tin', .55, at);
      g.sound.play('crystal', .8, at, side > 0 ? 58 : 63);
      g.gfx.rings.spawn(at, .5, 2.6, .3, 0xffce68);
    }
    last = angle;
    if (g.state === 'play') for (const p of g.up) {
      if (p.pos.y < at.y + 2.2 && p.pos.y + 1.6 > at.y - .36 && Math.hypot(p.pos.x - at.x, p.pos.z - at.z) < 1.88) {
        if (p.hurt(1, at)) g.sound.play('clink', 1, at);
      }
    }
  } });
}

STAT.bellhop = { hp: 16, r: 2, y: 1.1, pearls: 25 };
GEO.bellhop = bell;
class Bellhop extends Local {
  build() {
    this.name = 'Bellhop';
    this.m.material.side = 2;
    this.m.material.metalness = .4;
    this.m.scale.setScalar(1.38);
    const mat = std(0xffffff, { vertexColors: true, roughness: .36 }, { flash: this.flash, rim: .42 });
    const lobster = 0xf04328;
    const body = [oval(lobster, 0, .62, 0, 1.5, .76, 1.25)];
    this.feet = [];
    for (const k of [-1, 1]) {
      body.push(oval(0xffedb5, k * .56, 1.05, 1.15, .41, .5, .41),
        oval(0x1b1031, k * .53, 1.01, 1.48, .24, .34, .18), oval(0xffffff, k * .51, 1.13, 1.62, .08, .1, .06));
      const leg = [];
      for (let i = 0; i < 3; i++) leg.push(paint(tube([V(k, .65, .3 - i * .48), V(k * 2.1, 1, .5 - i * .7),
        V(k * 2.65, 0, .8 - i * 1.1)], .21, .075, 8, 6), lobster));
      leg.push(oval(0xff6d31, k * 1.91, .81, 1.5, .78, .73, .84), oval(lobster, k * 1.61, .94, 2.23, .31, .55, .52));
      this.feet.push(add(this.g, merge(leg), mat));
    }
    this.crab = add(this.g, merge(body), mat);
    this.game.world.events.push({ step() {}, reset: () => this.reset() });
    this.reset();
  }
  reset() {
    if (!this.alive) return;
    if (this.on) this.end();
    this.hp = this.max;
    this.st = 'asleep';
    this.t = 0;
    this.pos.copy(this.home).y += this.yo;
    this.pose(0);
  }
  end() {
    this.on = this.vul = false;
    this.game.ui.boss(null);
    this.game.sound.song('geode');
  }
  pose(open) {
    this.g.position.copy(this.pos).y -= this.yo;
    this.g.rotation.y = this.yaw;
    this.m.position.y = open * 1.4;
    this.m.rotation.x = -open * .58;
    this.crab.visible = open > .1;
    this.crab.scale.setScalar(open);
    this.feet.forEach((f, i) => {
      f.visible = this.crab.visible;
      f.scale.setScalar(open);
      f.rotation.x = .18 * Math.sin(this.t * 10 + Math.PI * i);
    });
  }
  hit(d, from, o = {}) {
    if (!this.on || !this.alive || o.quiet) return false;
    if (!this.vul) return 'clink';
    this.flash.value.set(1, 1, 1, .95);
    this.hp -= d;
    this.game.ui.boss(this);
    if (this.hp <= 0) this.die();
    return 'hit';
  }
  die(quiet) {
    if (!this.alive) return;
    this.end();
    super.die(quiet);
    if (!quiet) {
      this.game.sound.play('shatter', 1, this.pos);
      this.game.ui.toast('The last bell is quiet.');
    }
  }
  update(dt) {
    if (!this.alive) return;
    const g = this.game, p = g.player, d = this.home.distanceTo(p.pos);
    this.g.visible = d < 65;
    if (g.state !== 'play') return;
    if (d > 30 && this.on) this.reset();
    if (!this.on) {
      if (d > 13 || !p.grounded) return;
      this.on = true;
      this.st = 'peek';
      this.t = 0;
      this.hops = 0;
      g.ui.banner(this.name, 'That bell has legs!', true);
      g.sound.song('geode', true);
      g.ui.boss(this);
      g.sound.play('tin', .6, this.pos);
    }
    this.t += dt;
    this.flash.value.w = damp(this.flash.value.w, 0, 9, dt);
    if (this.st === 'peek') {
      this.pose(smooth(0, .65, this.t));
      if (this.t < 1.1) return;
    } else if (this.st === 'aim') {
      this.pose(1 - smooth(0, .6, this.t));
      if (this.t < .72) return;
      this.st = 'leap'; this.t = 0;
      g.sound.play('dash', .8, this.pos);
      return;
    } else if (this.st === 'leap') {
      const t = Math.min(1, this.t / .64);
      this.pos.lerpVectors(this.from, this.to, t).y += 22 * t * (1 - t);
      this.pose(0);
      if (t < 1) return;
      g.sound.play('tin', .9, this.pos);
      g.sound.play('heavy', .8, this.pos);
      g.gfx.shake = .36;
      g.gfx.parts.burst(this.pos, 30, { speed: 6, color: 0xffc76a, size: .28, life: .65 });
      g.each(h => {
        if (Math.hypot(h.pos.x - this.pos.x, h.pos.z - this.pos.z) < 2.7 && h.pos.y < this.pos.y + 1.6) h.hurt(1, this.pos);
      });
      if (++this.hops >= (this.hp < this.max / 2 ? 3 : 2)) {
        this.st = 'dizzy'; this.vul = true; this.t = 0;
        g.wave(this.pos.x, this.pos.y - this.yo, this.pos.z, 7, 13);
        g.ui.toast('Hit the crab while the bell is up!', 'bellhop');
        return;
      }
    } else if (this.st === 'dizzy') {
      this.pose(smooth(0, .36, this.t));
      if (this.t < 4) return;
      this.vul = false; this.hops = 0;
    }
    this.st = 'aim'; this.t = 0;
    this.from = this.pos.clone();
    this.to = p.pos.clone().sub(this.home).setY(0).clampLength(0, 9).add(this.home);
    this.to.y = g.world.ground(this.to.x, this.to.z) + this.yo;
    this.yaw = Math.atan2(this.to.x - this.pos.x, this.to.z - this.pos.z);
    g.mark({ x: this.to.x, y: this.to.y - this.yo, z: this.to.z, r: 2.7, t: 1.36 });
    g.sound.play('warn', 1, this.pos);
  }
}
KINDS.bellhop = Bellhop;
