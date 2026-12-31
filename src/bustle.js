// What moves in the city: traffic that stops for the green man, people with somewhere to be, steam, and the machine that sweeps the quay.
import * as THREE from 'three';
import { aqua } from './gfx.js';
import { paint, merge, V } from './flora.js';
import { carShape, PAINT, sweeper, leg, torso } from './street.js';
import { vc, box } from './liner.js';
import { STREET, KERB, SEWER, SEA, END, LANES, LIGHTS, SIZES, FAR, STOP, CROSS, zone } from './town.js';
import { lume } from './city.js';
import { clamp, damp, lerp, wrapAngle } from './path.js';

const T = V(), ROAD = STREET - KERB, HP = Math.PI / 2, CYCLE = LIGHTS.go + LIGHTS.amber + LIGHTS.walk + 1.4;
/** What the lights on a road show at time t: 'go', 'amber', 'clear' (nobody moves) or 'walk', and how long that lasts. */
export const light = (road, t) => { if (road === 3) return { s: 'go', left: 9 }; /* that crossing is closed */ let k = (t + road * 5.3) % CYCLE; for (const [s, d] of [['go', LIGHTS.go], ['amber', LIGHTS.amber], ['clear', 1.4], ['walk', LIGHTS.walk]]) { if (k < d) return { s, left: d - k }; k -= d; } return { s: 'walk', left: 0 }; };
const gloss = {}; export const body = c => gloss[c] ||= aqua(new THREE.MeshPhysicalMaterial({ color: c, roughness: .38, metalness: .25, clearcoat: 1, clearcoatRoughness: .08, side: 2 }), { rim: .1, clear: 1 });

/** Knock a hero off its feet, away from something heavy. */
export const knock = (g, p, d, nx, nz, up = 9) => { if (p.inv > 0 || p.ride || p.dash > 0 && p.sly) return false; const hit = p.hurt(d, V(p.pos.x - nx, p.pos.y, p.pos.z - nz)); if (p.inv <= 0) return false; p.vel.set(nx * 13, up, nz * 13); p.grounded = false; p.on = null; p.punch = Math.max(p.punch || 0, .25); g.gfx.shake = Math.max(g.gfx.shake, .5); g.sound.play('heavy', 1, p.pos); return hit || true; };

/** Everybody on wheels. Cars keep their distance, brake for the lights and come round again from the far end. */
class Traffic {
  constructor(W) {
    this.W = W; this.lanes = LANES.map((l, i) => { const cars = l.kinds.slice(0, l.n).map((k, j) => this.car(l, k, i, j)); return { ...l, cars, stop: l.dir * CROSS[l.road] - STOP }; }); const m = lume(1.7); for (const l of this.lanes) for (const c of l.cars) c.glow.material = m;
    for (const l of this.lanes) { const n = l.cars.length; l.cars.forEach((c, i) => { c.q = FAR - (i + .5) * 2 * FAR / n; c.v = l.v; }); W.movers.push({ c: { x: 0, y1: 0, z: 0 }, step: (m, dt) => this.drive(l, dt) }); for (const c of l.cars) for (const b of c.solids) W.movers.push({ c: b, step: () => { b.x = l.dir * c.q + l.dir * b.off0; b.off = Math.abs(c.q) > FAR - 2; } }); }
  }
  car(l, kind, i, j) {
    const { W } = this, S = carShape(kind), [L, w, H] = SIZES[kind], cols = PAINT[kind], g = new THREE.Group(), me = new THREE.Mesh(S.body, body(cols[(i * 2 + j) % cols.length])), tr = new THREE.Mesh(S.trim, this.trim ||= vc({ side: 2, roughness: .35, metalness: .2 }, { clear: 1 })), gl = new THREE.Mesh(S.glow); g.add(me, tr, gl); me.castShadow = tr.castShadow = me.receiveShadow = true; g.position.set(0, ROAD, l.z); g.rotation.y = l.dir > 0 ? 0 : Math.PI; W.g.add(g);
    const tall = ['van', 'bus', 'tram', 'lorry'].includes(kind), a = L / 2, belt = kind === 'mini' ? 6 : 6.2, mk = (x0, x1, y0, y1, hz) => { const c = { x: 0, z: l.z, a: 0, hx: (x1 - x0) / 2, hz, y0: ROAD + y0, y1: ROAD + y1, mover: true, off0: (x0 + x1) / 2, off: true }; W.solid.push(c); return c; };
    const solids = tall ? [mk(-a + .3, a - .3, kind === 'tram' ? .3 : 1.75, H - (kind === 'tram' ? 1.4 : .4), w / 2 - .2)] : [mk(-a + .3, a - .3, 1.75, belt, w / 2 - .2), kind === 'mini' ? mk(-a + 2, 3, belt, H, w / 2 - 1.3) : mk(-a + (kind === 'taxi' ? 9 : 2), 4, belt, H, w / 2 - 1.4)];
    return { kind, L, w, H, g, glow: gl, solids, q: 0, v: 0 };
  }
  drive(l, dt) {
    if (l.off) { for (const c of l.cars) { c.q = -FAR - 200; c.v = 0; } return; }
    const s = light(l.road, this.W.t).s, L = l.cars; L.sort((a, b) => b.q - a.q); L.forEach((c, i) => {
      const nose = c.q + c.L / 2; let v = l.v; if (s !== 'go') { const d = l.stop - nose; if (d > -.5 && (d > c.v * c.v / 60 - 1 || c.v < 4)) v = Math.min(v, Math.sqrt(Math.max(0, 2 * 18 * (d - .4)))); }
      const f = L[i - 1]; if (f) v = Math.min(v, Math.sqrt(Math.max(0, 2 * 14 * (f.q - f.L / 2 - nose - 4)) + f.v * f.v * .8)); c.v = v > c.v ? Math.min(v, c.v + 11 * dt) : Math.max(v, c.v - 42 * dt); c.q += c.v * dt;
    });
    const c = L[0]; if (c.q > FAR + c.L / 2) { const back = Math.min(...L.slice(1).map(o => o.q - o.L / 2), 1e9); c.q = Math.min(-FAR - c.L / 2, back - c.L / 2 - 12 - Math.random() * 40); c.v = l.v * .8; c.told = false; }
  }
  reset() { for (const l of this.lanes) if (l.off) { l.off = false; const n = l.cars.length; l.cars.forEach((c, i) => { c.q = FAR - (i + .5) * 2 * FAR / n; c.v = l.v; }); } }
  step(g, dt) {
    const W = this.W, h = g.lead.pos; for (const b of W.bulbs) { const { s, left } = light(b.road, W.t); if (b.i === 9) { const go = s === 'walk' && (left > 2.4 || Math.sin(W.t * 16) > 0); if (go !== b.go) { b.go = go; paint(b.me.geometry, go ? 0x40ff90 : 0xff4030); b.me.geometry.attributes.color.needsUpdate = true; } b.me.material.k.value = 2; } else b.me.material.k.value = (b.i === 0 ? s === 'go' : b.i === 1 ? s === 'amber' : s === 'clear' || s === 'walk') ? 2.6 : .13; }
    for (const m of W.blink) m.material.k.value = Math.sin(W.t * 6 + m.position.x) > .2 ? 3 : .2;
    for (const l of this.lanes) { const near = !W.deepOn && Math.abs(h.z - l.z) < 175; for (const c of l.cars) {
      const x = l.dir * c.q; c.g.visible = near && Math.abs(c.q) < FAR + 14; if (!c.g.visible) continue; c.g.position.x = x; c.g.position.y = ROAD + Math.sin(W.t * 31 + c.L) * .02 * Math.min(1, c.v / 10);
      if (Math.abs(h.z - l.z) < 26 && c.v > 9) { const to = (h.x - x) * l.dir; if (to > 6 && to < 42 && Math.abs(h.z - l.z) < c.w / 2 && !(c.honk > W.t)) { c.honk = W.t + 3; g.sound.play(c.kind === 'tram' ? 'ding' : 'honk', 1, T.set(x, ROAD + 4, l.z)); } if (to < 4 && to > -4 && !(c.told > W.t)) { c.told = W.t + 4; g.sound.play('vroom', 1, T.set(x, ROAD + 3, l.z)); } }
      if (c.v < 3.5) continue; for (const p of g.up) { const dz = p.pos.z - l.z, dx = p.pos.x - x; if (p.ride || Math.abs(dz) > c.w / 2 + p.r * .7 || Math.abs(dx) > c.L / 2 + p.r + c.v * dt || p.pos.y > ROAD + (c.kind === 'mini' || c.L < 34 ? 5.6 : 9)) continue; if (c.kind !== 'tram' && p.pos.y < ROAD + .5 && Math.abs(dz) < c.w / 2 - 2.5) { if (!this.under) { this.under = true; g.ui.toast('Right between the wheels'); } g.gfx.shake = Math.max(g.gfx.shake, .12); continue; } knock(g, p, 1, l.dir * .35, Math.sign(dz) || 1, 10); }
    } }
  }
}
export const traffic = W => W.events.push(W.cars = new Traffic(W));

// ---- people --------------------------------------------------------------------
const STRIDE = 4.5, HIP = 6.3;
/** Somebody to walk about in this town, seen from below: two legs, a coat, and the shadows of two shoes. */
const DISC = new THREE.CircleGeometry(1, 24).rotateX(-HP);
export const person = (W, i, size = 1, top = torso(i * 3 + 2)) => { const g = new THREE.Group(), t = new THREE.Mesh(top, W.mats.soft), legs = [1, -1].map(q => { const m = new THREE.Mesh(leg(i + 11), W.mats.soft); m.castShadow = true; g.add(m); return { m, q, was: 0, shade: null }; }); t.castShadow = true; g.add(t); g.scale.setScalar(size); W.g.add(g); for (const l of legs) { l.shade = new THREE.Mesh(DISC, new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0, depthWrite: false })); l.shade.renderOrder = 1; W.g.add(l.shade); } return { g, t, legs, size, k: 0, now: 0 }; };
export const hide = (w, on) => { w.g.visible = on; for (const l of w.legs) l.shade.visible = on; };
/** One step after another, at x, z. `w.k` is how far they have walked and `w.now` how fast they go. */
export const tread = (W, g, dt, w, x, z) => {
    const S = w.size || 1, SD = STRIDE * S, HI = HIP * S, h = g.lead.pos, far = Math.hypot(x - h.x, z - h.z), c = Math.cos(w.yaw), s = Math.sin(w.yaw), walk = Math.min(1, w.now / 3);
      const ph = w.k / SD, bob = Math.abs(Math.sin(ph * Math.PI)) * .28 * S * walk; w.g.position.set(x, w.y, z); w.g.rotation.y = w.yaw; w.t.position.y = (HI + bob) / S - .25; w.t.rotation.set(.05, Math.sin(ph * Math.PI) * .09 * walk, 0);
      w.legs.forEach((l, i) => {
        const f = (((ph - i) / 2) % 1 + 1) % 1, air = f > .5, k = air ? (f - .5) * 2 : 0, off = (air ? lerp(-.5, .5, k * k * (3 - 2 * k)) : .5 - f * 2) * SD * walk, lift = air ? Math.sin(k * Math.PI) * 1.7 * S * walk : 0, hy = HI + bob - .1 * S, fy = hy - lift; l.m.position.set(l.q * .72, hy / S, 0); l.m.rotation.x = -Math.atan2(off, fy); l.m.scale.y = Math.hypot(off, fy) / HI;
        const ahead = SD * .5 * walk + (air ? (1 - k) * SD * .5 : 0), sx = x + s * (air ? ahead : off) + c * l.q * .72 * S, sz = z + c * (air ? ahead : off) - s * l.q * .72 * S; l.shade.position.set(sx, w.y + .06, sz); l.shade.rotation.y = w.yaw; l.shade.scale.set(.75 * S, 1, 1.5 * S); l.shade.material.opacity = air ? k * .55 : .3; // the shadow of the shoe is there before the shoe
        if (l.was > .8 && f < .2 && walk > .5) { if (far < 9) g.gfx.shake = Math.max(g.gfx.shake, .1 * (1 - far / 9)); if (far < 30) { g.sound.play('tread', 1, T.set(sx, w.y, sz)); if (far < 22) g.gfx.parts.burst(T, 5, { speed: 2.4, size: .5, color: 0xa89a88, life: .5, kind: 2, grow: 1 }); } for (const p of g.up) { const dx = p.pos.x - sx, dz = p.pos.z - sz, a = dx * c - dz * s, b = dx * s + dz * c; if (!p.ride && Math.abs(a) < .55 * S + p.r && Math.abs(b) < 1.3 * S + p.r && p.pos.y < w.y + 1.3 && p.pos.y > w.y - 1) { knock(g, p, 1, dx / (Math.hypot(dx, dz) || 1), dz / (Math.hypot(dx, dz) || 1), 7); g.ui.hint('giants'); } } } l.was = f;
      });
};
/** People, walking. They look at shop windows and telephones and never at their feet, and that is where you are. */
export class Walkers {
  constructor(W) {
    this.W = W; this.all = [
      { a: [-150, -131.6], b: [150, -131.6], v: 7.2 }, { a: [130, -128.8], b: [-150, -128.8], v: 6.4 }, { a: [-150, -273.4], b: [150, -273.4], v: 7 }, { a: [150, -276], b: [-150, -276], v: 6.2 }, { a: [21, -139], b: [21, -209], v: 5.8 }, { a: [-13.6, -208], b: [-13.6, -140], v: 5.4 },
      { a: [-6, -82.4], b: [-6, -133], v: 7.6, road: 1, wait: [7.8], back: [5.4] }, { a: [-3.4, -134], b: [-3.4, -205], v: 6 }, { a: [-10, -209.4], b: [-10, -276.5], v: 8.2, road: 2, wait: [1.2, 25], back: [5, 38.8] }, { a: [-4.4, -355], b: [-4.4, -402], v: 5.2 },
      { a: [-40, -374], b: [36, -374], v: 5 }, { a: [5, 36], b: [3, -74], v: 6 },
    ].map((w, i) => { const dx = w.b[0] - w.a[0], dz = w.b[1] - w.a[1], len = Math.hypot(dx, dz); return { ...w, ...person(W, i), len, dx: dx / len, dz: dz / len, d: (i * 37 % 100) / 100 * len, dir: 1, k: 0, turn: 0, yaw: Math.atan2(dx, dz) }; });
  }
  reset() { }
  step(g, dt) {
    const W = this.W, h = g.lead.pos; for (const w of this.all) {
      let go = w.v; if (w.road) { const at = w.dir > 0 ? w.d : w.len - w.d, stops = w.dir > 0 ? w.wait : w.back; const { s, left } = light(w.road, W.t); for (const q of stops) if (at < q && at > q - 1 && !(s === 'walk' && left > 5)) go = 0; }
      w.now = damp(w.now ?? go, go, 5, dt); w.d += w.now * w.dir * dt; w.k += w.now * dt; if (w.d > w.len || w.d < 0) { w.d = clamp(w.d, 0, w.len); w.dir *= -1; }
      const x = w.a[0] + w.dx * w.d, z = w.a[1] + w.dz * w.d, far = Math.hypot(x - h.x, z - h.z), on = !W.deepOn && far < 150 && Math.abs(x) < 145; w.g.visible = on; for (const l of w.legs) l.shade.visible = on && far < 40; if (!on) continue; const y = /road/.test(zone(z).id) && !(z < -229.6 && z > -236) ? ROAD : STREET; w.y = damp(w.y ?? y, y, 9, dt); const to = Math.atan2(w.dx * w.dir, w.dz * w.dir); w.yaw += wrapAngle(to - w.yaw) * Math.min(1, dt * 4); tread(W, g, dt, w, x, z);
    }
  }
}

// ---- under the street -------------------------------------------------------------
/** Steam strong enough to carry a crab up to the street. The lid lies beside it, still warm. */
export class Steam {
  constructor(W, a, y) { const x = (a[0] + a[1]) / 2, z = (a[2] + a[3]) / 2; Object.assign(this, { W, x, z, y }); this.v = { x, z, y, r: 2.5, h: STREET + 2.4 - y, own: true }; W.vents.push(this.v); const L = [paint(new THREE.CylinderGeometry(2.6, 2.8, .5, 30, 1, true).translate(0, .25, 0), 0x4a4e50)]; for (let i = -3; i <= 3; i++) L.push(paint(box(Math.sqrt(6.4 - i * i * .6) * 1.7, .14, .3, 0, .42, i * .7), 0x6a6e70)); W.mesh(merge(L), W.mats.iron, x, y, z); }
  reset() { }
  step(g, dt) {
    const { x, z, y } = this, h = g.lead.pos, d = Math.hypot(h.x - x, h.z - z); if (d > 70) return; const P = g.gfx.parts; for (let i = 0; i < 2; i++) if (Math.random() < dt * 55) { const a = Math.random() * 6.28, q = Math.random() * 1.7; P.emit(x + Math.cos(a) * q, y + .5 + Math.random() * 3, z + Math.sin(a) * q, Math.cos(a) * .5, 15 + Math.random() * 7, Math.sin(a) * .5, 1.1 + Math.random(), 0xc8ccc4, 1.5, 2, { grow: 1.4, g: 2 }); } if ((this.s = (this.s || 0) - dt) < 0 && d < 30) { this.s = 1.1; g.sound.play('hiss', .35, T.set(x, y, z)); }
    for (const p of g.up) if (!p.ride && Math.hypot(p.pos.x - x, p.pos.z - z) < 2.2 && p.grounded && p.pos.y < y + 1) { p.vel.y = 8; p.pos.y += .2; p.grounded = false; p.on = null; p.coyote = 0; }
  }
}
/** Pipes that let off steam across the tunnel. They rattle first. */
export class Scald {
  constructor(W) { this.W = W; this.L = [[-214, 1, 0], [-229, -1, 1.1], [-243, 1, 2.1], [-256, -1, .4], [-269, 1, 1.6]].map(([z, q, o]) => { const x = q > 0 ? 4.3 : 13.7, g = new THREE.Group(), L = [paint(new THREE.CylinderGeometry(.75, .9, 1.2, 18).rotateZ(q * -HP).translate(q * .3, 0, 0), 0x8a5a3c, 0xa87048), paint(new THREE.TorusGeometry(.8, .16, 8, 22).rotateY(HP).translate(q * .9, 0, 0), 0xb8883c), paint(new THREE.CylinderGeometry(.42, .42, 5, 14).translate(-q * .1, 3, 0), 0x6a5a4c)]; const wh = new THREE.Mesh(merge([paint(new THREE.TorusGeometry(.62, .1, 8, 22), 0xc83a2a), paint(box(1.2, .12, .12), 0xc83a2a), paint(box(.12, 1.2, .12), 0xc83a2a)]), W.mats.iron); wh.position.set(q * .55, 2.1, 0); wh.rotation.y = HP; const me = new THREE.Mesh(merge(L), W.mats.iron); g.add(me, wh); g.position.set(x, SEWER + 1.5, z); W.g.add(g); return { z, q, o, x, g, wh }; }); }
  reset() { }
  step(g, dt) { const h = g.lead.pos; for (const j of this.L) { if (Math.abs(h.z - j.z) > 46 || h.y > 20) continue; const k = (this.W.t + j.o) % 3.4, warn = k > 1.2 && k < 1.9, on = k >= 1.9; j.g.position.x = j.x + (warn ? Math.sin(k * 90) * .07 : 0); if (warn) { j.wh.rotation.z += dt * 9; if (Math.random() < dt * 20) g.gfx.parts.emit(j.x + j.q, SEWER + 1.5, j.z, j.q * 3, 1, 0, .4, 0xd8dcd4, .5, 2, { grow: 1 }); } if (on !== j.on && on && Math.abs(h.z - j.z) < 26) g.sound.play('hiss', .8, T.set(j.x, SEWER + 1.5, j.z)); j.on = on; if (!on) continue; for (let i = 0; i < 3; i++) if (Math.random() < dt * 60) g.gfx.parts.emit(j.x + j.q, SEWER + 1.5, j.z, j.q * (24 + Math.random() * 6), (Math.random() - .5) * 2, (Math.random() - .5) * 2, .5 + Math.random() * .4, 0xe4e8e0, .6, 2, { grow: 1.8 }); for (const p of g.up) if (!p.ride && Math.abs(p.pos.z - j.z) < .7 + p.r && p.pos.y < SEWER + 2.3 && p.pos.y > SEWER - 1) { p.hurt(.5, T.set(j.x, SEWER + 1, j.z)); p.vel.x = damp(p.vel.x, j.q * 12, 9, dt); } } }
}
/** The water in the gutter is on its way to the sea, and takes along whatever is standing in it. Paper boats, for instance. */
export class Drift {
  constructor(W) {
    W.belts.push({ push: (p, dt) => { const { x, z } = p.pos; if (p.pos.y > SEWER + .6 || z > -78 || z < -288) return; const v = z > -193 ? Math.abs(x - 9) < 4 ? 2.6 : 0 : 4.6; p.pos.z -= v * dt; } }); this.W = W;
    const F = (P, c) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P.flat(), 3)); g.computeVertexNormals(); return paint(g, c); }, boat = [], n = [0, .2, 1.9], s = [0, .2, -1.9]; for (const q of [-1, 1]) boat.push(F([[0, -.1, .9], [q * .75, .85, 0], n.map((v, i) => i === 1 ? 1.1 : v)], 0xf4f0e4), F([[0, -.1, -.9], s.map((v, i) => i === 1 ? 1.1 : v), [q * .75, .85, 0]], 0xf4f0e4), F([[0, -.1, .9], [0, -.1, -.9], [q * .75, .85, 0]], 0xe4dece), F([[q * .1, .2, .8], [q * .1, .2, -.8], [0, 1.9, 0]], 0xfffcf0)); const m = vc({ side: 2, roughness: .9 }); this.boats = [0, 1, 2, 3, 4].map(i => { const me = W.mesh(merge(boat.map(g => g.clone())), m, 9, SEA, -90, 0, 1.2); return { me, z: -84 - i * 42, x: 9 + Math.sin(i * 5) * 2 }; });
  }
  reset() { }
  step(g, dt) { if (this.W.deepOn && g.state === 'play') g.ui.hint('drain'); const t = this.W.t; for (const b of this.boats) { b.z -= (b.z > -193 ? 2.6 : 4.6) * dt; if (b.z < -340) b.z = -80; b.me.visible = this.W.deepOn; b.me.position.set(b.x + Math.sin(t * .5 + b.x) * .8, SEA + .1 + Math.sin(t * 2 + b.x) * .07, b.z); b.me.rotation.set(Math.sin(t * 1.7 + b.x) * .06, Math.sin(t * .4 + b.x) * .5, Math.sin(t * 1.3) * .08); } }
}

// ---- the quay -------------------------------------------------------------------
/** Somebody has switched on the street sweeper. It is a little slower than you, as long as you don't stop. */
export class Sweep {
  constructor(W) {
    this.W = W; const S = sweeper(), g = this.g = new THREE.Group(), o = new THREE.Group(); for (const [k, m] of [['body', body(0xe8882a)], ['trim', this.m = vc({ side: 2, roughness: .5 }, { clear: 1 })], ['glow', lume(1.8)]]) { const e = new THREE.Mesh(S[k], m); e.castShadow = k !== 'glow'; o.add(e); } this.br = [-1, 1].map(q => { const b = new THREE.Mesh(S.brush, this.m); b.position.set(15, 0, q * 7.2); o.add(b); return { b, q }; }); o.rotation.y = HP; g.add(o); W.g.add(g); g.visible = false; this.c = { x: 0, z: 0, a: 0, hx: 7.6, hz: 11.6, y0: STREET - 1, y1: STREET + 9.4, mover: true, off: true }; W.solid.push(this.c); W.movers.push({ c: this.c, step: (m, dt) => this.drive(dt) }); this.reset();
  }
  /** First a look over the shoulder at what is coming. After that the camera keeps ahead of the brushes, and climbs when there is no room left. */
  lens(cam, look, p, dt) {
    if (this.st === 'off') return; if (this.peek > 0) { this.peek -= dt; const q = clamp(Math.min(this.peek * 2.4, (2.1 - this.peek) * 3), 0, 1), e = q * q * (3 - 2 * q); T.set(look.x + 3.5, look.y + 1.7, look.z - 8.5); cam.position.lerp(T, e); T.set(lerp(look.x, this.x, .4 * e), look.y + 1.6 * e, look.z + 5 * e); cam.lookAt(T); return; }
    const over = cam.position.z - Math.max(this.z - 20, look.z + 1.6); if (over > 0 && look.z < this.z && Math.abs(cam.position.x - this.x) < 13) { cam.position.z -= over; cam.position.y += over * .7; cam.lookAt(look); }
  }
  reset() { this.peek = 0; this.st = 'off'; this.z = -424; this.x = 0; this.v = 0; this.t = 0; this.c.off = true; this.g.visible = false; for (const o of this.W.obst) { o.gone = false; o.v = null; o.c.off = false; o.me.visible = true; o.me.position.copy(o.at); o.me.rotation.set(0, o.a, 0); } }
  drive(dt) {
    if (this.st !== 'on') return; const g = this.W.game, h = g.lead.pos, gap = this.z - 16 - h.z; const v = h.z < this.z ? clamp(7.4 + (gap - 9) * .24, 5.6, 13) : 7; this.v = damp(this.v, this.z < END + 34 ? 0 : v, 2.5, dt); this.z -= this.v * dt; if (h.z < this.z - 16) this.x = damp(this.x, clamp(h.x, -10, 9), .5, dt); this.c.x = this.x; this.c.z = this.z; this.c.off = false; if (this.z < END + 36 && this.v < .3) this.st = 'done';
  }
  step(g, dt) {
    const W = this.W, h = g.lead; if (this.st === 'off' && g.state === 'play' && !h.ride && h.pos.z < -463 && h.pos.x < 60 && h.pos.y > STREET - 2) { this.st = 'on'; this.z = -434; this.v = 9; this.peek = 2.1; this.g.visible = true; g.sound.play('honk', 1, T.set(0, STREET + 8, -440)); g.sound.play('warn', 1, h.pos); g.ui.toast('Run!'); g.gfx.shake = .4; }
    if (this.st === 'off') return; const go = this.v / 7; this.t += dt; this.g.position.set(this.x, STREET + Math.sin(this.t * 24) * .05 * go, this.z); for (const { b, q } of this.br) b.rotation.y -= q * dt * 11 * go;
    if (go > .2) { if ((this.s = (this.s || 0) - dt) < 0) { this.s = .42; g.sound.play('brush', 1, T.set(this.x, STREET + 2, this.z - 12)); } const P = g.gfx.parts; for (const q of [-1, 1]) if (Math.random() < dt * 40) P.emit(this.x + q * (6 + Math.random() * 4), STREET + .3, this.z - 16, q * 4, 3 + Math.random() * 3, -3, .5, Math.random() < .5 ? 0xc8d8e0 : 0xa89a80, .7, Math.random() < .5 ? 1 : 2, { grow: 1 }); if (this.z - h.pos.z < 34) g.gfx.shake = Math.max(g.gfx.shake, .07); }
    for (const o of W.obst) { if (o.v) { o.v.y -= 24 * dt; o.me.position.addScaledVector(o.v, dt); o.me.rotation.x += dt * 5; o.me.rotation.z += dt * 4; if (o.me.position.y < STREET - 30) o.me.visible = false; } else if (!o.gone && Math.abs(o.at.x - this.x) < 11 && o.at.z > this.z - 17.5) { o.gone = true; o.c.off = true; o.v = V((o.at.x < this.x ? -1 : 1) * (12 + Math.random() * 8), 13 + Math.random() * 6, -6); g.sound.play('land', 1, o.at); g.gfx.parts.burst(o.at, 14, { speed: 7, size: .5, color: 0xb08a58, life: .7, kind: 2 }); } }
    if (this.st === 'on' && this.v > 2) for (const p of g.up) if (!p.ride && Math.abs(p.pos.x - this.x) < 9.6 && p.pos.z < this.z - 9 && p.pos.z > this.z - 18.4 && p.pos.y < STREET + 3.4 && p.pos.y > STREET - 1) { if (knock(g, p, 1, 0, -1.15, 9)) g.ui.toast('It sweeps very thoroughly'); }
  }
}
