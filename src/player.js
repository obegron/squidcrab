// Movement, combat and specials for whichever hero is out front.
import * as THREE from 'three';
import { JUMP, BUOY, EAT, HEROES, HERO_IDS, KIND } from './data.js';
import { MODELS } from './heroes.js';
import { damp, clamp, wrapAngle, lerp } from './path.js';
import { V } from './flora.js';

const T = V(), F = V(), FULL = .8; // seconds until Fugu's spines are at their best
export class Player {
  constructor(game) {
    this.game = game; this.models = {}; for (const id of HERO_IDS) { const m = this.models[id] = new MODELS[id](); m.g.visible = false; game.gfx.scene.add(m.g); }
    this.pos = V(); this.prev = V(); this.vel = V(); this.at = V(); this.r = .62; this.h = 1.3; this.id = 'crab'; this.yaw = this.vyaw = 0; this.power = {}; this.reset(V(), 0);
  }
  get hero() { return HEROES[this.id]; }
  /** The controls this hero answers to. */
  get pad() { return this.seat || this.game.input; }
  /** Heroes you can change to: all of them, except the one the other player has. */
  get free() { const q = this.game.mate(this); return this.game.save.s.heroes.filter(k => k !== q?.id); }
  sk(k) { return this.game.save.s.skills[k] || 0; }
  get maxHp() { return 5 + this.sk('shell') + (this.game.gift('rig') ? 1 : 0) + (Object.values(this.game.save.s.quests).filter(q => q.done).length >= KIND ? 1 : 0); }
  reset(p, yaw) {
    this.ride?.off(this);
    this.pos.copy(p); this.prev.copy(p); this.vel.set(0, 0, 0); this.yaw = this.vyaw = yaw; this.on = null; this.grounded = false; this.coyote = this.buf = this.abuf = this.dash = this.dcd = this.inv = this.cloak = this.cloud = this.charge = this.punch = this.air = this.hoverT = 0;
    this.jumps = 1; this.adash = 1; this.atk = -1; this.combo = 0; this.comboT = 0; this.slam = 0; this.puff = false; this.hover = false; this.want = V(); this.turn = 0; this.landed = false; this.tide = 100; this.safe = p.clone(); this.safeT = 0; this.cut = false; this.mirror = false; this.lockSp = false; this.shocked = 0;
  }
  swap(id) {
    if (id === this.id && this.models[id].g.visible) return; const old = this.models[this.id]; old.g.visible = false; this.id = id; this.charge = 0; this.puff = false; this.slam = 0; this.atk = -1; this.combo = 0; this.lockSp = true;
    const m = this.models[id]; m.g.visible = true; m.cloak = old.cloak; if (m.legs) for (const l of m.legs) l.foot = null;
  }
  /** Is most of the hero out of the water? */
  dry() { const W = this.game.world; return !!W?.shore && !W.wild && this.pos.y > W.def.surface - .9; }
  /** Swimmers can't cross land. The walker you used last takes over, and your choice of hero for next time isn't touched. */
  ashore(quiet) { if (this.hero.land) { this.landId = this.id; return; } const was = this.hero.name, L = this.free.filter(k => HEROES[k].land); this.swap(L.includes(this.landId) ? this.landId : L[0] || 'crab'); this.game.ui.hero(); if (quiet) return; this.game.sound.play('swap', 1, this.pos); T.copy(this.pos).y += .8; this.game.gfx.parts.burst(T, 16, { speed: 5, size: .3, color: this.hero.color, life: .5 }); this.game.ui.toast(`${was} can’t leave the water. ${this.hero.name} takes over`); }
  /** Caught by a big wave. */
  /** The live wire: one shock per target, and then it has to charge up again. */
  wired(o) { const t = this.game.world.t, m = this.shocks ||= new WeakMap(), was = m.get(o); if (t >= was && t - was < .8) return true; m.set(o, t); return false; }
  /** Nobody gets to stand inside a boss. Dashing through one is fine, and so is dropping on it. */
  outside(dt) {
    const b = this.game.boss; if (!b?.on || b.dead || this.dash > 0 || this.slam || this.ride) return; let x = 0, z = 0;
    for (const s of b.spheres) { const dy = s.pos.y - this.pos.y - .7, q = s.r * s.r - dy * dy; if (q <= 0) continue; const r = Math.sqrt(q) + .3, dx = this.pos.x - s.pos.x, dz = this.pos.z - s.pos.z, d = Math.hypot(dx, dz), k = r - d; if (k <= 0) continue; if (d < .05) { x -= Math.sin(this.yaw) * k; z -= Math.cos(this.yaw) * k; } else { x += dx / d * k; z += dz / d * k; } }
    const l = Math.hypot(x, z); if (l) { const v = Math.min(l, 14 * dt) / l; this.pos.x += x * v; this.pos.z += z * v; }
  }
  washed(nx, nz) { if (this.inv > 0 || this.dash > 0 || this.game.state !== 'play') return; this.hurt(.5, T.set(this.pos.x - nx, this.pos.y, this.pos.z - nz).clone()); this.vel.x = nx * 11; this.vel.z = nz * 11; }
  cycle(d) { let L = this.free; if (this.dry()) { L = L.filter(k => HEROES[k].land); if (L.length < 2) { this.game.sound.play('no'); if (this.game.pair) this.game.ui.toast('Nobody else can walk on land'); else this.game.ui.hint('land', true); return; } } if (L.length < 2) return void (this.game.pair && (this.game.sound.play('no'), this.game.ui.toast('Nobody else is free yet'))); this.swap(L[(Math.max(0, L.indexOf(this.id)) + d + L.length) % L.length]); this.game.sound.play('swap', 1, this.pos); T.copy(this.pos).y += .8; this.game.gfx.parts.burst(T, 16, { speed: 5, size: .3, color: this.hero.color, life: .5 }); this.game.gfx.parts.burst(T, 10, { speed: 3, size: .22, kind: 1, life: .8 }); if (this === this.game.heroes[0]) this.game.save.s.hero = this.id; this.pick = this.id; this.game.ui.hero(); }

  /** Once per frame: turn buttons into intentions the fixed step can use whenever it's ready. */
  input(inp, camYaw, dt) {
    const g = this.game; this.ix = inp.x; this.iy = inp.y; this.want.set(Math.sin(camYaw) * -inp.y - Math.cos(camYaw) * inp.x, 0, Math.cos(camYaw) * -inp.y + Math.sin(camYaw) * inp.x);
    if (inp.hit('jump')) this.buf = JUMP.buffer; if (inp.hit('attack')) this.abuf = .18; if (inp.hit('dash')) this.dbuf = .12; if (inp.hit('next')) this.cycle(1); if (inp.hit('prev')) this.cycle(-1);
    this.jumpHeld = inp.held('jump'); if (this.ride) return; const sp = inp.held('special'); if (!sp) this.lockSp = false; this.special(sp && !this.lockSp, inp.hit('special') && !this.lockSp, dt);
  }
  special(held, hit, dt) {
    const g = this.game, H = this.hero, no = () => { if (hit) { g.sound.play('no'); g.ui.noTide(this); } };
    if (this.id === 'crab') { this.slamCd = Math.max(0, (this.slamCd || 0) - dt); this.slamAsk = hit ? .3 : Math.max(0, (this.slamAsk || 0) - dt); /* she has to haul the anchor in before she can drop it again */ if (this.slamAsk && !this.slam && !this.slamCd) { this.slamAsk = 0; if (this.tide < H.cost) return no(); this.tide -= H.cost; this.slam = this.grounded ? .2 : .001; if (this.grounded) { this.vel.y = 9.5; this.grounded = false; this.on = null; } else this.vel.y = 3; this.vel.x *= .3; this.vel.z *= .3; } }
    else if (this.id === 'cuttle') { if (hit) { if (this.tide < H.cost) return no(); this.tide -= H.cost; this.ink(); } }
    else if (this.id === 'mantis') {
      if (held && (this.charge > 0 || hit)) { if (this.tide < H.cost) return no(); if (!this.charge) g.sound.play('charge', 1, this.pos); const was = this.charge; this.charge = Math.min(1, this.charge + dt / (this.sk('coil') ? .5 : .85)); if (was < 1 && this.charge >= 1) { g.sound.play('ui'); this.pad.rumble(.2, .6, 90); } T.copy(this.pos).addScaledVector(F.set(Math.sin(this.yaw), 0, Math.cos(this.yaw)), .7).y += .7; if (Math.random() < this.charge) g.gfx.parts.burst(T, 1, { speed: -2.5, spread: 1.6, size: .16, color: 0xff8a5a, life: .25 }); }
      else if (this.charge > 0) { const c = this.charge; this.charge = 0; if (c < .22) return; this.tide -= H.cost; this.cavitate(c); }
    } else if (this.id === 'puffer') {
      this.puffCd = Math.max(0, (this.puffCd || 0) - dt); if (hit) this.puffAsk = true; if (!held) this.puffAsk = false; // pressed a moment too early: it starts as soon as he has his breath back
      if (held && (this.puff || (this.puffAsk && !this.puffCd)) && this.tide > 0 && (this.puff || this.tide > 12)) { const was = this.puffT; this.puffT = this.puff ? was + dt : 0; if (was < FULL && this.puffT >= FULL) { g.sound.play('ui'); this.pad.rumble(.2, .6, 90); g.gfx.rings.spawn(T.copy(this.pos).setY(this.pos.y + .9), .8, 2.1, .3, 0xfff2c0); }
        if (!this.puff) { this.puffAsk = false; this.puff = true; this.puffY = this.pos.y; g.sound.play('puff', 1, this.pos); if (this.grounded) { this.vel.y = 4; this.grounded = false; this.on = null; } } this.tide -= dt * (this.sk('breath') ? 17 : 28); }
      else if (this.puff) this.unpuff(); else if (hit && this.tide <= 12) no();
    }
  }
  ink() {
    const g = this.game, big = this.sk('cloud'); T.copy(this.pos).y += .9; g.sound.play('ink', 1, this.pos); for (let i = 0; i < 46; i++) { const a = Math.random() * 6.28, q = Math.random() * 5; g.gfx.parts.emit(T.x, T.y, T.z, Math.cos(a) * q, Math.random() * 2.4, Math.sin(a) * q, 1.5 + Math.random() * 1.7, 0x07040f, big ? 3.6 : 2.2, 2, { grow: 1.1, g: .3 }); }
    this.cloak = this.sk('mirror') ? 5.5 : 3.6; this.mirror = !!this.sk('mirror'); this.cloud = big ? 3.6 : 0; this.cloudAt = T.clone(); this.cloudT = 0; for (const t of g.targets()) if (t.pos.distanceTo(T) < 6.5 + t.r) t.owner.stunFor?.(2.8);
  }
  cavitate(c) {
    const g = this.game, full = c >= 1; this.aim(6); this.punch = .2; F.set(Math.sin(this.yaw), 0, Math.cos(this.yaw)); this.vel.x = F.x * 17; this.vel.z = F.z * 17; if (!this.grounded) this.vel.y = Math.max(this.vel.y, 2); this.inv = Math.max(this.inv, .25); T.copy(this.pos).addScaledVector(F, 2.1).y += .8;
    g.gfx.parts.burst(T, 26, { speed: 9, size: .28, kind: 1, life: .7 }); g.gfx.parts.burst(T, 18, { speed: 7, size: .5, color: 0xffc08a, life: .3 }); g.gfx.rings.spawn(T, .3, full ? 4.2 : 2.5, .32, 0xffe0b0, { y: 0, tilt: Math.PI / 2, yaw: this.yaw }); const n = g.strike(T, full ? 2.7 : 2.1, 2 + c * 5, { heavy: true, smash: full, from: this.pos }); if (full) { g.sound.play('heavy', 1, this.pos); g.gfx.shake = .5; g.gfx.impactFrame(T, n ? .07 : .045); this.pad.rumble(1, .7, 180); } else g.sound.play('hit', 1, this.pos);
    if (full && this.sk('sono')) g.shoot({ pos: T, vel: F.clone().multiplyScalar(24), r: 1.2, dmg: 3, mine: true, life: .9, color: 0xffe2b0, pierce: true, size: 2.2 });
  }
  /** The spines are only as good as the breath behind them: none for a quick tap, all of them after FULL seconds. They cost tide too, so floating stays cheaper than shooting. */
  unpuff() {
    this.puff = false; this.puffCd = .3; const g = this.game, c = clamp((this.puffT - .25) / (FULL - .25), 0, 1); if (c <= 0) { g.gfx.parts.burst(T.copy(this.pos).setY(this.pos.y + .9), 6, { speed: 3, size: .2, kind: 1, life: .5 }); return; }
    const n = Math.round((this.sk('quills') ? 24 : 12) * (.34 + .66 * c)); this.tide = Math.max(0, this.tide - 15 * c); g.sound.play('spines', 1, this.pos); g.gfx.shake = Math.max(g.gfx.shake, .15); T.copy(this.pos).y += .9; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + this.yaw, up = (i % 3) * .1 - .06; g.shoot({ pos: T, vel: V(Math.sin(a), up, Math.cos(a)).multiplyScalar(17), r: .4, dmg: .6 + .8 * c, mine: true, life: .75, color: 0xfff2c0, spine: true, toxin: this.sk('toxin') }); } g.gfx.parts.burst(T, 14, { speed: 5, size: .25, kind: 1, life: .7 }); this.inv = Math.max(this.inv, .2);
  }
  /** Turn towards whatever the player was probably aiming at. */
  aim(range) { let best = range, a = null; for (const t of this.game.targets()) { const dx = t.pos.x - this.pos.x, dz = t.pos.z - this.pos.z, d = Math.hypot(dx, dz) - t.r, y = Math.atan2(dx, dz), w = this.want.lengthSq() > .1 ? Math.atan2(this.want.x, this.want.z) : this.yaw; if (d < best && Math.abs(wrapAngle(y - w)) < 1.5 && Math.abs(t.pos.y - this.pos.y) < 4) { best = d; a = y; } } if (a !== null) this.yaw = a; else if (this.want.lengthSq() > .1) this.yaw = Math.atan2(this.want.x, this.want.z); }

  step(dt) {
    if (this.ride) return this.ride.slide(this, dt);
    const g = this.game, W = g.world; this.prev.copy(this.pos); this.landed = false; for (const k of ['coyote', 'buf', 'abuf', 'dbuf', 'dcd', 'inv', 'cloak', 'comboT', 'punch', 'cloud']) this[k] = Math.max(0, (this[k] || 0) - dt); for (const k in this.power) { this.power[k] -= dt; if (this.power[k] <= 0) delete this.power[k]; }
    if (!this.puff && !this.hover) this.tide = Math.min(100, this.tide + dt * 10 * (1 + .35 * this.sk('tide')) * (g.gift('hole') && this.tide < 35 ? 2 : 1)); this.tide = Math.max(0, this.tide);
    const sink = !this.grounded ? W.term?.(this) ?? undefined : undefined;
    // Ride whatever we are standing on.
    if (this.on) { this.pos.x += this.on.dx || 0; this.pos.y += this.on.dy || 0; this.pos.z += this.on.dz || 0; this.on.rider = true; }
    for (const c of W.streams) if (this.s > c.s0 && this.s < c.s1 && this.dash <= 0) { const a = W.path.at(this.s).a, k = c.v * W.lee(this.s, this.u, this.pos.y) * Math.min(1, (this.s - c.s0) / 3, (c.s1 - this.s) / 3) * (this.on ? .3 : 1) * dt; /* a foothold breaks the current */ this.pos.x += (c.side ? Math.cos(a) : Math.sin(a)) * k; this.pos.z += (c.side ? Math.sin(a) : -Math.cos(a)) * k; }
    if (this.grounded && !this.on) for (const b of W.belts) b.push(this, dt); const slip = this.grounded && !this.on && W.ices.some(([a, b]) => this.s > a && this.s < b);
    for (const j of W.jets) if (j.on && this.dash <= 0) { const x = this.pos.x - j.x, z = this.pos.z - j.z, f = x * j.dx + z * j.dz, q = Math.abs(-x * j.dz + z * j.dx); if (f > 0 && f < j.len && q < 1.15 && Math.abs(this.pos.y + .6 - j.y) < 1.5) { const k = 1 - f / j.len * .5; this.vel.x = damp(this.vel.x, j.dx * 19 * k, 22, dt); this.vel.z = damp(this.vel.z, j.dz * 19 * k, 22, dt); this.charge = 0; } }
    this.outside(dt);
    const rush = this.power.rush ? 1.35 : 1, sp = this.hero.speed * rush * (W.brisk || 1) * (this.puff ? .8 : 1) * (this.charge ? .4 : 1) * (this.atk >= 0 && this.grounded ? .55 : 1);
    if (this.dbuf > 0 && this.dcd <= 0 && !this.slam && (this.grounded || this.adash > 0 || this.power.rush)) {
      const jet = this.id === 'cuttle' && this.sk('jet'); this.dbuf = 0; this.dash = jet ? .27 : .19; this.dcd = this.power.rush ? .22 : [.75, .52, .32][this.sk('current')] * (g.gift('trawler') ? .65 : 1); if (!this.grounded) this.adash--; if (this.want.lengthSq() > .04) this.yaw = Math.atan2(this.want.x, this.want.z); this.rekick = 1.05; this.sly = !(W.t - this.dashed < .55 && W.t >= this.dashed); this.dashed = W.t; /* one dash straight after another moves you, but only the first one protects */ this.vel.set(Math.sin(this.yaw) * 21, 0, Math.cos(this.yaw) * 21); if (this.sly) this.inv = Math.max(this.inv, g.gift('lake') ? this.dash * 2 + .1 : this.dash + .06); this.zap = 0; this.atk = -1; if (this.puff) this.unpuff(); g.sound.play('dash', 1, this.pos); T.copy(this.pos).y += .7; g.gfx.parts.burst(T, 12, { speed: 3, size: .22, kind: 1, life: .7 }); this.pad.rumble(.1, .4, 70); g.stats.dash = true;
    }
    if (this.dash > 0 && g.gift('river') && (this.zap -= dt) <= 0) { this.zap = .09; T.copy(this.pos).y += .8; if (g.strike(T, 1.3, 1, { from: this.pos, spare: o => this.wired(o) })) { g.sound.play('zap', 1, this.pos); g.gfx.parts.burst(T, 10, { speed: 7, size: .3, color: 0x8af4ff, life: .3 }); } }
    if (this.dash > 0) { this.dash -= dt; this.vel.y = 0; if (this.dash <= 0) { this.vel.x *= .5; this.vel.z *= .5; } T.copy(this.pos).y += .5 + Math.random() * .5; if (Math.random() < .5) g.gfx.parts.emit(T.x, T.y, T.z, 0, 0, 0, .32, this.hero.color, .28); }
    else {
      const k = this.punch ? 2 : slip ? 2.6 : this.grounded ? 14 : 6.5; if (!this.slam) { this.vel.x = damp(this.vel.x, this.want.x * sp, k, dt); this.vel.z = damp(this.vel.z, this.want.z * sp, k, dt); }
      if (this.want.lengthSq() > .02 && this.atk < 0 && !this.punch) { const ty = Math.atan2(this.want.x, this.want.z), d = wrapAngle(ty - this.yaw); this.yaw += d * (1 - Math.exp(-16 * dt)); this.turn = damp(this.turn, d * 5, 10, dt); } else this.turn = damp(this.turn, 0, 10, dt);
      if (this.buf > 0 && !this.slam && !this.puff) {
        if (this.grounded || this.coyote > 0) { this.vel.y = JUMP.first; this.jumped('jump'); T.copy(this.pos); g.gfx.parts.burst(T, 6, { speed: 2.4, size: .5, color: g.world.def.pal.sandA, life: .5, kind: 2, grow: 1 }); }
        else if (this.jumps > 0 && this.vel.y < JUMP.second) { /* a bounce already lifts faster than a kick would: keep the kick for later */ this.jumps--; this.vel.y = sink !== undefined ? 6.4 : JUMP.second; this.rekick = 1.05; this.jumped('kick'); if (sink !== undefined) this.cut = false; T.copy(this.pos); g.gfx.parts.burst(T, 14, { speed: 3.4, size: .24, kind: 1, life: .8, up: -2 }); g.gfx.rings.spawn(T, .3, 1.7, .35, 0xbff4ff); this.kickT = .25; }
      }
      if (!this.jumpHeld && this.vel.y > 3.5 && this.cut) { this.vel.y *= .52; this.cut = false; }
      this.hover = false; if (this.slam) { this.slam += dt; if (this.slam > .42) { this.vel.y = -27; if (sink !== undefined) { W.plow(g, this); this.zap = (this.zap || 0) - dt; if (this.zap <= 0) { this.zap = .1; T.copy(this.pos).y += .2; g.strike(T, 2.2, 3 * this.hero.dmg, { heavy: true, smash: true, from: this.pos, spare: o => this.wired(o) }); } if (this.slam > 1.35) { this.slam = 0; this.vel.y = -10; } } } else if (this.vel.y < 0) this.vel.y = -1; }
      else if (this.puff) { this.vel.y = damp(this.vel.y, this.pos.y > this.puffY + 5.2 ? 0 : 2.9, 5, dt); }
      else if (sink !== undefined) { // sinking: hold jump to spread out and go slower
        const wide = this.jumpHeld && this.air > .35, hang = wide && this.id === 'cuttle' && this.tide > 0; if (hang) { this.hover = true; this.tide -= dt * 16; } const to = -sink * (hang ? .12 : wide ? .45 : 1); this.vel.y = this.vel.y > to ? Math.max(to, this.vel.y - 15 * dt) : damp(this.vel.y, to, 5, dt); this.rekick = Math.max(0, (this.rekick || 0) - dt); if (!this.rekick) { if (this.jumps < 1) this.jumps = 1; if (this.adash < 1) this.adash = 1; }
      } else { if (this.id === 'cuttle' && this.jumpHeld && !(W.shore && !W.wild && this.pos.y > W.def.surface - .6) && this.vel.y < 0 && !this.grounded && this.tide > 0 && this.air > .3) { this.hover = true; this.tide -= dt * 26; this.vel.y = damp(this.vel.y, -.9, 14, dt); if (Math.random() < .2) g.gfx.parts.emit(this.pos.x, this.pos.y + .5, this.pos.z, 0, -2, 0, .16, 0xffffff, .6, 1); } else this.vel.y = Math.max(g.gift('city') && this.jumpHeld && this.air > .3 ? Math.min(-6.5, this.vel.y + 60 * dt) : -19, this.vel.y - JUMP.gravity * (this.pos.y < W.salt ? BUOY : 1) * (this.vel.y < 0 ? 1.12 : 1) * dt); }
      for (const v of W.vents) if (Math.hypot(v.x - this.pos.x, v.z - this.pos.z) < v.r && this.pos.y > v.y - .5 && this.pos.y < v.y + v.h) { if (!this.grounded || this.jumpHeld) { this.vel.y = damp(this.vel.y, 8.5, 9, dt); this.jumps = 1; this.adash = 1; } }
    }
    this.pos.addScaledVector(this.vel, dt); const was = this.grounded, vy = this.vel.y; let on = W.resolve(this), floor = false; const gy = W.ground(this.pos.x, this.pos.z);
    if (this.pos.y <= gy + (was && !this.on && this.vel.y <= 0 ? .38 : 0)) { const n = W.normal(this.pos.x, this.pos.z, T); if (n.y > .62) { if (this.vel.y <= 0 || this.pos.y < gy) { this.pos.y = gy; if (this.vel.y <= 0) floor = true; } } else if (this.pos.y < gy) { const k = (gy - this.pos.y) * n.y; this.pos.addScaledVector(n, k); const vn = this.vel.dot(n); if (vn < 0) this.vel.addScaledVector(n, -vn); this.side = { nx: n.x, nz: n.z, top: W.ground(this.pos.x - n.x * 1.3, this.pos.z - n.z * 1.3), flat: W.normal(this.pos.x - n.x * 1.6, this.pos.z - n.z * 1.6, F).y > .62 }; } }
    if (W.river?.in(this.s, this.pos.y)) { const y = W.river.y(this.s) - 1.6; if (this.pos.y > y) { this.pos.y = y; this.vel.y = Math.min(0, this.vel.y); } }
    if (W.shore) { // through the surface, one way or the other
      const up = this.pos.y > W.def.surface - .5; if (up !== this.wasUp && this.wasUp !== undefined && Math.abs(this.vel.y) > 3) { g.sound.play('splash', 1, this.pos); T.copy(this.pos).setY(W.def.surface + .15); g.gfx.parts.burst(T, 26, { speed: 5, size: .3, kind: 1, life: .9, up: 3, spread: .8 }); g.gfx.rings.spawn(T, .3, 2.6, .6, 0xdff6ff, { y: 0 }); } if (W.wild && !up && this.wasUp) this.vel.y *= .45; this.wasUp = up;
      if (up && this.puff && !W.wild) this.unpuff(); if (this.grounded && !this.hero.land && this.dry()) this.ashore(); else if (this.grounded && this.hero.land && this.dry()) this.landId = this.id;
    } else if (this.pos.y > W.def.surface - 1.6) { this.pos.y = W.def.surface - 1.6; this.vel.y = Math.min(0, this.vel.y); }
    if (W.lid) { const y = W.roof(this.pos.x, this.pos.z) - 1.7; if (this.pos.y > y) { this.pos.y = y; this.vel.y = Math.min(0, this.vel.y); } }
    // Ledge forgiveness: if you just missed the lip and are still pushing, you get the lip.
    if (this.side && !floor && !on && this.vel.y < 3 && !this.slam && this.want.lengthSq() > .1 && this.want.x * this.side.nx + this.want.z * this.side.nz < -.3) { const top = this.side.c ? this.side.y1 : this.side.flat ? this.side.top : 1e9, up = top - this.pos.y; if (up > 0 && up < 1.05 && (this.side.c || this.side.flat)) { this.vel.y = Math.sqrt(2 * JUMP.gravity * (up + .35)); this.cut = false; } }
    this.on = on; this.grounded = !!on || floor;
    if (floor && !(W.shore && this.dry())) { const v = Math.hypot(this.vel.x, this.vel.z); this.silt = (this.silt || 0) + v * dt; if (this.silt > 1.5) { this.silt = 0; const c = g.world.def.pal.sandA; for (let i = 0; i < 2; i++) g.gfx.parts.emit(this.pos.x + (Math.random() - .5) * 1.3, this.pos.y + .1, this.pos.z + (Math.random() - .5) * 1.3, this.vel.x * .12, .5 + Math.random() * .4, this.vel.z * .12, .42 + Math.random() * .3, c, .8, 2, { grow: 1.4 }); } } // walking stirs up the bottom
    if (this.grounded) { if (this.vel.y < 0) this.vel.y = 0; this.coyote = JUMP.coyote; this.jumps = 1; this.adash = this.id === 'cuttle' && this.sk('jet') ? 2 : 1; this.cut = false; if (!was) this.land(vy); this.air = 0; } else this.air += dt;
    for (const b of W.bounces) if (this.vel.y <= .1 && Math.hypot(b.x - this.pos.x, b.z - this.pos.z) < b.r && this.pos.y < b.y + .5 && this.pos.y > b.y - 1.6) { this.vel.y = b.v; this.grounded = false; this.on = null; this.coyote = 0; this.jumps = 1; this.adash = 1; this.slam = 0; this.cut = false; b.sq = 1; g.sound.play('bounce', 1, this.pos); g.gfx.parts.burst(T.set(b.x, b.y, b.z), 16, { speed: 5, size: .26, kind: 1, life: 1, up: 3 }); }
    this.attack(dt); if (this.puff) { this.shocked -= dt; if (this.shocked <= 0) { T.copy(this.pos).y += 1; if (g.strike(T, 1.7, 1, { from: this.pos })) this.shocked = .4; } }
    if (this.cloud > 0) { this.cloudT -= dt; if (this.cloudT <= 0) { this.cloudT = .5; g.strike(this.cloudAt, 5, .8, { quiet: true, from: this.cloudAt }); } }
    this.bounds(dt);
  }
  jumped(s) { this.buf = 0; this.coyote = 0; this.grounded = false; this.on = null; this.cut = true; this.air = 0; this.game.sound.play(s, 1, this.pos); }
  land(vy) {
    const g = this.game; this.landed = vy < -3; if (this.slam) { this.slam = 0; this.slamCd = .8; const R = this.sk('wake') ? 6.6 : 4.4; T.copy(this.pos).y += .4; const n = g.strike(T, R, 3.2 * this.hero.dmg, { heavy: true, smash: true, fade: .4, from: this.pos, freeze: this.sk('frost') ? 3 : 0 }); g.sound.play('heavy', 1, this.pos); g.gfx.shake = .55; g.gfx.impactFrame(T, n ? .07 : .04); this.pad.rumble(1, .6, 200); g.gfx.rings.spawn(this.pos, .5, R, .45, this.sk('frost') ? 0x9fe8ff : 0xffc9a0); g.gfx.rings.spawn(this.pos, .3, R * .7, .55, 0xffffff); g.gfx.parts.burst(T, 26, { speed: 8, size: .8, color: g.world.def.pal.sandB, life: .8, kind: 2, up: 2, grow: 1 }); if (this.sk('frost')) g.gfx.parts.burst(T, 24, { speed: 8, size: .22, color: 0xbff0ff, life: .9 }); this.inv = Math.max(this.inv, .2); }
    else if (vy < -7) { g.sound.play('land', clamp(-vy / 14, .4, 1.2), this.pos); g.gfx.parts.burst(this.pos, 8, { speed: 3, size: .55, color: g.world.def.pal.sandA, life: .6, kind: 2, grow: 1 }); }
  }
  attack(dt) {
    const g = this.game; if (this.abuf > 0 && this.atk < 0 && !this.slam && !this.puff && !this.charge && this.dash <= 0) { this.abuf = 0; if (this.comboT <= 0) this.combo = 0; this.atk = 0; this.done = 0; this.aim(this.id === 'cuttle' ? 5 : 3.6); const f = this.grounded ? 5 : 3; this.vel.x += Math.sin(this.yaw) * f; this.vel.z += Math.cos(this.yaw) * f; if (!this.grounded && this.vel.y < 1.5) this.vel.y = 1.5; g.sound.play('swing', 1, this.pos); }
    if (this.atk < 0) return; const last = this.combo === 2, L = last ? .38 : this.id === 'mantis' ? .2 : .27; this.atk += dt / L;
    const reach = this.id === 'cuttle' ? 2.3 : 1.45, hits = this.id === 'mantis' && this.sk('tap') ? 2 : 1;
    while (this.done < hits && this.atk > .22 + this.done * .3) {
      F.set(Math.sin(this.yaw), 0, Math.cos(this.yaw)); T.copy(this.pos).addScaledVector(F, reach).y += .75; let d = this.hero.dmg * (last ? 1.7 : 1); if (last && this.id === 'crab' && this.sk('pincer')) d *= 2; if (this.mirror && this.cloak > 0) d *= 3;
      if (!this.done) g.gfx.rings.spawn(this.pos, .7, last ? 2.9 : 2.2, .2, this.hero.color, { arc: true, y: .75, yaw: this.yaw, roll: last ? 0 : this.combo ? .5 : -.5 }); if (g.strike(T, last ? 2.1 : 1.65, d, { from: this.pos, heavy: last && (this.id !== 'mantis' || g.gift('fjord')), smash: last && g.gift('fjord'), toxin: last && g.gift('reef'), freeze: last && g.gift('arctic') ? 1.4 : 0 }) && this.cloak > 0) { this.cloak = 0; this.mirror = false; } this.done++;
    }
    if (this.atk >= 1) { this.atk = -1; this.combo = (this.combo + 1) % 3; this.comboT = .4; if (last) this.comboT = 0; }
  }
  bounds(dt) {
    const g = this.game, W = g.world, n = W.path.nearest(this.pos.x, this.pos.z, undefined, this.pos.y); this.s = n.s; this.u = n.u; const w = W.path.width(n.s) + W.path.edge;
    if (Math.abs(n.u) > w) { const c = W.path.at(n.s), k = w / Math.abs(n.u); this.pos.x = c.x + (this.pos.x - c.x) * k; this.pos.z = c.z + (this.pos.z - c.z) * k; const q = Math.sign(n.u), nx = Math.cos(c.a) * q, nz = Math.sin(c.a) * q, out = this.vel.x * nx + this.vel.z * nz; if (out > 0) { this.vel.x -= nx * out; this.vel.z -= nz * out; if (!this.grounded && out > 2 && Math.random() < .5) g.gfx.parts.emit(this.pos.x + nx * .8, this.pos.y + Math.random() * 1.4, this.pos.z + nz * .8, -nx * 3, .6, -nz * 3, .16, 0xffffff, .6, 1); } }
    this.safeT -= dt; if (this.grounded && this.safeT <= 0 && (!this.on || this.on.still)) { this.safeT = .15; const s0 = W.path.gapMask(n.s - .8) + W.path.gapMask(n.s + .8); if (this.on?.seg || this.on?.flat) this.safe.copy(this.pos).y += .1; else if (this.on) this.safe.set(this.on.x, this.on.y1 + .1, this.on.z); else if (!s0 && Math.abs(n.u) < W.path.width(n.s)) this.safe.copy(this.pos).y += .1; }
    if ((W.path.gap(n.s) && this.pos.y < W.brineY(n.s) + .2) || this.pos.y < W.path.low(n.s) - 14) g.fell(this);
  }
  /** Sepia only. The pearl still counts towards skills, so eating never costs you anything. */
  eat(n) { this.gulp = 1; this.tide = Math.min(100, this.tide + EAT.tide * n); if (this.hp > 0 && this.hp < this.maxHp) { this.hp = Math.min(this.maxHp, this.hp + EAT.hp * n); this.game.ui.hearts(); } this.game.sound.play('eat', 1, this.pos); this.game.ui.hint('eat'); }
  hurt(d, from, o = {}) {
    const g = this.game; if (this.inv > 0 || (this.dash > 0 && this.sly) || (this.slam > .42) || g.state !== 'play' || g.cut > 0) return false; T.copy(this.pos).y += .8;
    if (this.power.shield && !o.sure) { delete this.power.shield; this.inv = 1.1; g.sound.play('bounce', 1, this.pos); g.gfx.parts.burst(T, 30, { speed: 7, size: .3, kind: 1, life: .9 }); g.hitstop(.06); return false; }
    if (this.puff && !o.sure) { this.inv = .3; g.sound.play('clink', 1, this.pos); return false; }
    if (g.gift('ghost') && from && g.world.t - (this.hand ?? -9) > 1) { this.hand = g.world.t; const at = from.clone(); g.after(.12, () => { g.gfx.rings.spawn(at, .4, 3, .4, 0x7affe0); g.gfx.parts.burst(at, 18, { speed: 6, size: .5, color: 0x7affe0, life: .5 }); if (g.strike(at, 2, 3, { from: this.pos })) g.sound.play('swing', 1, at); }); } if (g.gift('atlantis') && !o.sure && !(g.world.t - this.plated < 30 && g.world.t >= this.plated)) { this.plated = g.world.t; this.inv = 1.25; g.sound.play('clink', 1, this.pos); g.ui.toast('Orichalcum'); g.gfx.rings.spawn(T, .4, 3, .4, 0xffc85a); g.gfx.parts.burst(T, 16, { speed: 6, size: .3, color: 0xffc85a, life: .5 }); return false; } if (g.rough) d *= 1.5; g.stats.hits++; this.hp -= d * (1 - (this.hero.armor || 0)); if (this.hp <= .001 && this.sk('wind') && !this.winded) { this.winded = true; this.hp = .5; g.sound.play('power', 1, this.pos); g.ui.toast('Second wind'); g.gfx.rings.spawn(T, .4, 4, .6, 0x9ff0ff); } if (this.hp <= .001 && g.gift('koi') && g.world.daruma !== true) { g.world.daruma = true; this.hp = Math.min(2, this.maxHp); this.winded = true; g.sound.play('power', 1, this.pos); g.ui.toast('Daruma! Up again'); g.gfx.rings.spawn(T, .4, 5, .7, 0xff5a3a); } this.inv = this.hp === .5 && this.winded ? 2 : g.gift('delta') ? 2.5 : 1.25; this.charge = 0; this.cloak = 0; g.gfx.hurt = 1; g.gfx.shake = .4; g.hitstop(.09); g.sound.play('hurt', 1, from || this.pos); this.pad.rumble(.8, .8, 220); g.gfx.parts.burst(T, 16, { speed: 6, size: .35, color: 0xff5a6a, life: .5 }); if (from && !o.sure) { F.subVectors(this.pos, from).setY(0).normalize(); this.vel.set(F.x * 9, 6, F.z * 9); this.grounded = false; this.on = null; } this.models[this.id].flash.value.set(1, .3, .3, .8); g.ui.hearts(); if (this.hp <= .001) g.die(this); return true;
  }
  draw(dt, alpha) {
    this.at.lerpVectors(this.prev, this.pos, alpha); this.vyaw += wrapAngle(this.yaw - this.vyaw) * (1 - Math.exp(-22 * dt)); const m = this.models[this.id], W = this.game.world; this.kickT = Math.max(0, (this.kickT || 0) - dt);
    m.g.position.copy(this.at); m.g.rotation.y = this.vyaw; m.g.visible = !(this.inv > 0 && this.inv < 1.2 && this.dash <= 0 && this.game.state === 'play' && this.punch <= 0 && Math.sin(this.inv * 38) > .35 && this.hp > 0 && this.inv > .3); const f = m.flash.value; f.w = damp(f.w, 0, 9, dt);
    if (this.ride) this.ride.pose(m, alpha);
    m.update(dt, { pos: this.at, vel: this.vel, yaw: this.vyaw, speed: Math.hypot(this.vel.x, this.vel.z), vy: this.vel.y, grounded: this.grounded, landed: this.landed, turn: this.turn, atk: this.atk, combo: this.combo, slam: this.slam > 0, dash: this.dash, hover: this.hover, charge: this.charge, punch: this.punch > .06, puff: this.puff, gulp: this.gulp = Math.max(0, (this.gulp || 0) - dt * 4.5), cloak: this.cloak > 0, under: (x, y, z) => this.ride ? this.at.y : W.under(x, y, z) });
  }
}
