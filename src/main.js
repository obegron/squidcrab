// Ties it together: the loop, the camera, hits, hazards and level flow.
import { Sights } from './sights.js';
import { struck } from './events.js';
import * as THREE from 'three';
import { Gfx, U, aqua } from './gfx.js';
import { World } from './world.js';
import { Player } from './player.js';
import { spawn } from './locals.js';
import { BOSSES } from './bosses.js';
import { MORE } from './bosses2.js';
import { COLD } from './bosses4.js';
import { IRON } from './bosses5.js';
import { DEEP } from './bosses3.js';
import { jets } from './rig.js';
import { spikes, caveins, resetFalls } from './caves.js';
import { crossed } from './lake.js';
import { LEVELS, isOpen } from './levels.js';
import { HEROES, EAT, HINTS, POWERS, SKILLS, SKINS } from './data.js';
import { Input, Seat, HANDHELD } from './input.js';
import { Bubble, Pair, prey, zoom } from './coop.js';
import { Touch } from './touch.js';
import { Sound } from './audio.js';
import { Save } from './save.js';
import { UI } from './ui.js';
import { Friends } from './friends.js';
import { Scene } from './scene.js';
import { SCENES, TALES } from './story.js';
import { V } from './flora.js';
import { damp, clamp, wrapAngle, lerp, caveK } from './path.js';

const levelOf = id => Math.max(0, LEVELS.findIndex(l => l.id === id));
const STEP = 1 / 120, T = V(), D = V(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), UP = V(0, 1, 0), S = V(), C = new THREE.Color();
class Game {
  constructor() {
    this.save = new Save(); this.resettle(); this.state = 'load'; this.cv = document.getElementById('view'); this.cv.addEventListener('webglcontextlost', () => this.lost()); this.gfx = new Gfx(this.cv); this.input = new Input(this.cv); this.touch = new Touch(document.getElementById('touch'), this.input); if (HANDHELD) this.gfx.setTier(1); this.sound = new Sound(); this.stats = {}; this.enemies = []; this.shots = []; this.timers = []; this.cut = 0; this.stop = 0; this.slow = 0; this.acc = 0; this.pending = 0; this.cam = { yaw: 0, pitch: .3, dist: 8, idle: 9, at: V(), look: V() }; this.dark = this.darkTo = 0;
    const s = this.gfx.scene; this.heroLight = new THREE.PointLight(0xa8d8ff, 0, 22, 1.6); this.bossLight = new THREE.PointLight(0x6affea, 0, 46, 1.7); s.add(this.heroLight, this.bossLight); this.lamps = [0, 1].map(() => { const l = new THREE.PointLight(0xffa040, 0, 46, 1.7); l.visible = false; s.add(l); return l; });
    const orb = this.orbs = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 16, 12), new THREE.MeshBasicMaterial(), 160), sp = this.spines = new THREE.InstancedMesh(new THREE.ConeGeometry(.11, 1, 6), new THREE.MeshBasicMaterial(), 220); for (const m of [orb, sp]) { m.frustumCulled = false; m.count = 0; for (let i = 0; i < m.instanceMatrix.count; i++) m.setColorAt(i, C.set(1, 1, 1)); s.add(m); }
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, uniforms: { a: { value: 1 } }, vertexShader: 'varying vec2 v; void main(){ v = uv - .5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform float a; varying vec2 v; void main(){ float d = length(v) * 2.; float k = smoothstep(1., .2, d) * .5 + smoothstep(.1, .0, abs(d - .86)) * .35 * a; gl_FragColor = vec4(vec3(0.), k * min(1., .35 + a)); }' })); s.add(this.blob);
    this.marks = Array.from({ length: 10 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, uniforms: { k: { value: 0 }, line: { value: 0 }, asp: { value: 1 } }, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `uniform float k, line, asp; varying vec2 v; void main(){ float a; if (line > .5) { float e = min(v.x, 1. - v.x); float along = 1. - v.y; float ch = step(.5, fract(along * asp * .55 - k * 2.5 + abs(v.x - .5) * 1.0)); a = (smoothstep(.07, .0, e) * .8 + ch * .22 + .1) * step(along, k * 1.35); } else { float d = length(v - .5) * 2.; if (d > 1.) discard; a = smoothstep(.93, .99, d) + .16 + step(d, k) * .3; } gl_FragColor = vec4(vec3(1., .16, .1) * a * 1.4, 1.); }` })); m.visible = false; m.renderOrder = 4; s.add(m); return { m, t: 0 }; });
    this.waves = Array.from({ length: 8 }, () => { const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 72, 1, true).translate(0, .5, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: 2, blending: THREE.AdditiveBlending, uniforms: { a: { value: 1 }, uTime: U.uTime, uNoise: U.uNoise }, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform float a, uTime; uniform sampler2D uNoise; varying vec2 v; void main(){ float n = texture2D(uNoise, vec2(v.x * 5., v.y * .3 - uTime * .6)).r; float t = clamp(1. - v.y, 0., 1.); /* antialiased edges can land just outside the mesh, and pow() of a negative is NaN */ float k = pow(t, 1.4) * smoothstep(.25, .6, n + t * .5); gl_FragColor = vec4(mix(vec3(1., .35, .2), vec3(1., .95, .8), k) * k * a * 1.7, 1.); }' })); m.visible = false; m.renderOrder = 6; s.add(m); return { m, on: false }; });
    this.player = new Player(this); this.heroes = [this.player]; this.pair = null; this.quarry = this.player; this.prey = prey(this); this.ui = new UI(this); this.scene = new Scene(this); this.applySettings(); for (const k of ['pointerdown', 'pointerup', 'click', 'keydown']) addEventListener(k, () => this.sound.start()); /* a finger only counts as permission once it lifts */
    document.addEventListener('visibilitychange', () => { if (document.hidden && this.state === 'play') this.pause(); }); document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement && this.state === 'play' && (this.input.device === 'key' || this.pair) && this.locked) this.pause(); if (!document.pointerLockElement && this.state === 'scene' && this.locked) this.scene.stop(); /* Esc */ this.locked = !!document.pointerLockElement; }); addEventListener('pagehide', () => this.bank()); this.save.onchange = () => this.ui.refresh(); addEventListener('gamepadconnected', e => { if (this.state === 'play' && !this.pair && this.input.others(e.gamepad.index).length) this.ui.toast('Press Start on the new controller to join as player two'); });
  }
  /** The browser took the graphics away, usually because the device couldn't keep up. Say so, instead of leaving a blank page behind the menu. */
  lost() {
    if (this.manual) return; this.manual = true; this.bank(); this.input.unlock(); this.touch.show(false); this.ui.stack = []; const f = document.getElementById('fail'), low = this.save.s.set.tier === 0;
    f.innerHTML = `<h2>The graphics stopped</h2><p>${HANDHELD ? 'The game was probably too heavy for this device. Low graphics may still run.' : 'Your browser shut them down, which can happen when the graphics card is busy or its driver restarts.'} Your progress is saved.</p><nav>${low ? '' : '<button data-act="low">Try again with low graphics</button>'}<button data-act="reload">Reload</button></nav>`; f.hidden = false;
  }
  applySettings() { const s = this.save.s.set; this.sound.vol = { music: s.music, sfx: s.sfx }; this.sound.volume(); this.input.sens = s.sens; this.input.invert = s.invert; this.input.wide = s.full; if (!s.full && document.fullscreenElement) document.exitFullscreen().catch(() => { }); this.gfx.flashes = s.flash; this.gfx.sway = s.shake; this.input.buzz = s.rumble; this.input.bind(s.keys); const k = SKINS[s.skin]; C.set(k.color); U.uSkin.value.set(C.r, C.g, C.b, k.need && this.sets >= k.need ? .82 : 0); this.gfx.auto = s.tier === 'auto'; if (s.tier !== 'auto' && this.gfx.tier !== +s.tier) this.gfx.setTier(+s.tier); }
  // ---- two players ------------------------------------------------------------
  /** Heroes on their feet: everybody who isn't in a bubble. Playing alone, that is always just the one. */
  get up() { return this.pair ? this.heroes.filter(p => !p.ride?.bubble) : this.heroes; }
  /** Whoever is furthest along, or on some ride. The level goes by this one. */
  get lead() { if (!this.pair) return this.heroes[0]; const U = this.up; return U.find(p => p.ride) || U.reduce((a, b) => b.s > a.s ? b : a, U[0] || this.heroes[0]); }
  mate(p) { return this.pair ? this.heroes[p === this.heroes[0] ? 1 : 0] : null; }
  /** The hero closest to something, or the other one if that one can't be seen. */
  near(q) { if (!this.pair) return this.heroes[0]; let best = null, d = 1e9; for (const p of this.up) { const e = Math.hypot(p.pos.x - q.x, p.pos.z - q.z) + (p.cloak > 0 ? 50 : 0); if (e < d) { d = e; best = p; } } return best || this.heroes[0]; }
  /** Carry somebody who fell behind to the other one. */
  scoop(p) { if (!p.ride && this.mate(p) && !this.mate(p).ride) new Bubble(p, 'far'); }
  each(f) { for (const p of this.up) f(p); }
  /** Do something with `p` as the player it is about. */
  as(p, f) { const was = this.player; this.player = p; try { return f(); } finally { this.player = was; } }
  /** Start playing with two. `seats` is what each of them holds: 'key', or the number of a gamepad. */
  join(seats, drop = this.state === 'pause') {
    if (this.pair) this.part(); const a = this.heroes[0], b = this.second ||= new Player(this); this.input.seats = seats.map(s => new Seat(this.input, s)); this.heroes = [a, b]; a.seat = this.input.seats[0]; b.seat = this.input.seats[1]; this.pair = new Pair(this); this.stats.part = true;
    if (!this.light2) { this.light2 = this.heroLight.clone(); this.blob2 = this.blob.clone(); this.blob2.material = this.blob.material.clone(); this.gfx.scene.add(this.light2, this.blob2); } this.light2.visible = true; const L = b.free; b.swap(L.includes(b.pick) ? b.pick : L[0]); b.reset(a.pos, a.yaw); b.hp = b.maxHp; b.power = this.gift('shore') ? { shield: 1e9 } : {}; b.winded = false; b.s = a.s; b.u = a.u; b.at.copy(a.at);
    if (this.boss && !this.boss.on && !this.boss.waiting && !this.bossDone) this.makeBoss(); if (drop) new Bubble(b, 'far'); this.camSnap(); this.ui.hearts(); this.ui.hero();
  }
  /** Back to one. Whoever holds the first controls carries on. */
  part() {
    if (!this.pair) return; const [a, b] = this.heroes, at = b.pos.clone(); if (a.ride?.bubble) { a.ride.off(a); a.hp = Math.max(a.hp, 1); a.pos.copy(b.ride ? a.safe : at); a.prev.copy(a.pos); a.inv = 1.6; } b.ride?.off(b); for (const k in b.models) b.models[k].g.visible = false; this.heroes = [a]; this.pair = null; this.player = this.quarry = a; a.seat = null; this.input.seats = null; this.light2.visible = this.blob2.visible = false; this.camSnap(); this.ui.hearts(); this.ui.hero();
  }
  get pearls() { return this.save.s.pearls + this.pending; }
  /** Pearls count the moment you touch them; they reach the save at checkpoints. */
  bank(f) { if (!this.pending && !f) return; const n = this.pending; this.pending = 0; this.save.commit(s => { s.pearls += n; f?.(s); }); }

  // ---- level flow -----------------------------------------------------------
  async load(i, check = -1, title = false, name = null) {
    const from = this.save.s.clams[LEVELS[i].id];
    this.state = 'load'; this.loadAs = name; this.ui.loading(LEVELS[i], 0); this.gfx.fadeTo = 1; await new Promise(r => setTimeout(r, this.world ? 260 : 30)); this.clear(); this.world?.dispose(); this.level = i; const def = LEVELS[i], w = this.world = new World(def, this.gfx);
    await w.build(p => this.ui.loading(def, p * .85)); const got = this.save.s.moons[def.id] || []; w.moons.forEach((m, k) => { m.on = !got[k]; }); this.enemies = w.enemies.map(e => spawn(this, e)); this.boss = null; this.bossDone = false; this.friends = new Friends(this); this.sights = new Sights(this); this.ui.friend(this.friends); for (const c of w.checks) c.on = false; check = Math.min(check, w.checks.length - 1); this.check = check; for (let k = 0; k <= check; k++) w.checks[k].on = true; this.levelT = check >= 0 && from?.t || 0; this.rough = check >= 0 && from ? !!from.rough : this.save.s.set.rough && this.gift(def.id); if (this.rough) for (const e of this.enemies) e.max = e.hp *= 1.5; this.lamps.forEach((l, k) => { l.visible = !!w.lamps && k <= +(this.gfx.tier > 1); l.intensity = 0; l.at = null; }); this.heroLight.distance = w.trench ? 32 : 22; this.heroLight.decay = w.trench ? 1.35 : 1.6; this.makeBoss(); this.stats = { pearls: check >= 0 && from?.pearls || 0, hits: check >= 0 && from?.hits || 0, part: !!this.pair || check >= 0 && from?.t === undefined }; this.ui.quiet();
    this.respawn(true); this.camSnap(); await new Promise(r => setTimeout(r)); try { await this.gfx.r.compileAsync(this.gfx.scene, this.gfx.cam); } catch { } this.ui.loading(def, 1); this.sound.song(def.id); this.gfx.fadeTo = 0; this.state = title ? 'title' : 'play'; this.input.playing = !title; if (title) this.showcase(true); else { this.ui.play(); const name = () => { this.ui.banner(def.name, this.rough ? 'Rough water. Hits hurt more, and clams don’t heal.' : def.blurb); if (this.input.device === 'key') this.input.lock(); }; if (check < 0 && !this.save.s.seen[def.id]) { this.save.commit(s => { s.seen[def.id] = true; }); this.scene.play(SCENES[def.id].intro, name, { crew: true }); } else name(); this.bank(s => { s.at = { level: def.id }; if (check < 0) delete s.clams[def.id]; }); }
  }
  /** An empty dive with only the cast in it, then the lines, then `end`. */
  async stage(id, lines, end, name) { if (this.world.def.id !== id) await this.load(levelOf(id), -1, true, name); this.ui.play(); this.lone(); this.friends.exit.visible = false; this.input.playing = true; if (this.input.device === 'key') this.input.lock(); this.scene.play(lines, end); }
  opening(end) { return this.stage('trench', TALES.start, end, 'Long ago'); }
  finale(end) { return this.stage('trench', TALES.end, () => this.stage('kelp', TALES.after, () => { this.state = 'title'; this.input.playing = false; this.input.unlock(); this.showcase(true); end(); }, 'Up above')); }
  /** Has this boss been beaten, so that what it left behind works? */
  gift(id) { return this.save.s.cleared.includes(id); }
  /** Dives with all three moon shells found. */
  get sets() { return LEVELS.filter(l => (this.save.s.moons[l.id] || []).filter(Boolean).length === 3).length; }
  /** The next dive that is open with its boss still in it, or -1 when the sea is quiet. */
  get onward() { const S = this.save.s, n = LEVELS.length; for (let k = 1; k <= n; k++) { const i = (this.level + k) % n; if (!S.cleared.includes(LEVELS[i].id) && isOpen(LEVELS[i], S)) return i; } return -1; }
  /** Dives get rebuilt now and then. A clam saved in an older layout becomes the one about as far along in the new one, never further. */
  resettle() {
    const OLD = { kelp: 9, shore: 9, mangrove: 8, river: 9, mekong: 10, reef: 9, lake: 11, rig: 7, trench: 9 }, C = this.save.s.clams, now = id => LEVELS.find(l => l.id === id)?.items.filter(i => i[0] === 'check' || i[0] === 'chamber').length;
    const off = Object.keys(C).filter(id => now(id) && (C[id].n || OLD[id]) !== now(id)); if (off.length) this.save.commit(s => { for (const id of off) { const c = s.clams[id]; c.check = Math.floor((c.check + 1) * now(id) / (c.n || OLD[id])) - 1; c.n = now(id); if (c.check < 0) delete s.clams[id]; } });
  }
  /** The last clam opened in a dive, or -1 to start from the top. Every dive keeps its own. */
  clam(i) { return this.save.s.clams[LEVELS[i].id]?.check ?? -1; }
  gain(n) { this.pending += n; this.stats.pearls += n; }
  clear() { this.shots.length = 0; this.timers.length = 0; this.slow = 0; this.stop = 0; this.cut = 0; this.darkTo = 0; for (const w of this.waves) { w.on = false; w.m.visible = false; } for (const m of this.marks) { m.t = 0; m.m.visible = false; } this.bossLight.intensity = 0; }
  makeBoss() { if (this.boss) { this.world.g.remove(this.boss.g); this.boss.seg?.forEach(s => s.m && this.world.g.remove(s.m)); } this.boss = new (BOSSES[this.world.def.boss] || MORE[this.world.def.boss] || DEEP[this.world.def.boss] || COLD[this.world.def.boss] || IRON[this.world.def.boss])(this); if (this.rough) this.boss.max = this.boss.hp *= 1.35; if (this.pair) this.boss.max = this.boss.hp *= 1.5; this.quarry = this.heroes[0]; this.boss.update(.016); }
  respawn(first) {
    const w = this.world, p = this.player, c = this.check >= 0 ? w.checks[this.check] : null, s = c ? c.s : 2, q = w.path.P(s), y = w.ground(q.x, q.z); this.showcase(false); p.reset(V(q.x, y + (first ? .2 : 1), q.z), Math.PI - q.a); const L = this.save.s.heroes; for (const k in p.models) p.models[k].g.visible = false; p.swap(L.includes(this.save.s.hero) ? this.save.s.hero : 'crab'); if (p.dry()) p.ashore(true); p.lockSp = false; p.hp = p.maxHp; p.power = this.gift('shore') ? { shield: 1e9 } : {}; p.winded = false; p.s = s; p.u = 0; const b = this.mate(p); if (b) { const at = w.path.P(s, 1.7), L = b.free; b.reset(V(at.x, w.ground(at.x, at.z) + (first ? .2 : 1), at.z), Math.PI - at.a); for (const k in b.models) b.models[k].g.visible = false; b.swap(L.includes(b.pick) ? b.pick : L[0]); if (b.dry()) b.ashore(true); b.lockSp = false; b.hp = b.maxHp; b.power = { ...p.power }; b.winded = false; b.s = s; b.u = 1.7; b.at.copy(b.pos); } p.at.copy(p.pos); this.cam.yaw = p.yaw; this.cam.pitch = w.def.pitch ?? .3; resetFalls(w); for (const e of w.events) e.reset?.(); if (!first) { this.clear(); if (!this.bossDone && (this.boss.on || this.boss.waiting || this.boss.hp < this.boss.max)) this.makeBoss(); w.bossGate.set(false); this.sound.song(w.def.id); this.ui.boss(null); this.camSnap(); }
    this.ui.hearts(); this.ui.hero(); this.ui.boss(null);
  }
  die(p = this.player) { if (this.state !== 'play') return; const q = this.mate(p); if (q && q.hp > .001) { p.ride?.off(p); new Bubble(p, 'down'); this.ui.toast(`${p.hero.name} is out. Hit the bubble to bring them back`); return; } this.state = 'dead'; this.slow = .9; this.bank(); if (!p.ride) p.vel.set(0, 3, 0); this.gfx.parts.burst(T.copy(p.pos).setY(p.pos.y + .8), 40, { speed: 6, size: .4, kind: 1, life: 1.4, up: 2 }); this.ui.toast(this.player.dry() ? 'Back to the last clam' : 'Washed back to the last clam'); this.deadT = 1.5; }
  fell(p = this.player) { if (this.state !== 'play') return; p.inv = p.dash = 0; const pw = p.power; p.slam = 0; p.hurt(1, null, { sure: true }); if (this.state !== 'play' || p.ride) return; if (!this.pair) this.gfx.fade = 1; p.pos.copy(p.safe); p.prev.copy(p.safe); p.vel.set(0, 0, 0); p.puff = false; p.on = null; p.inv = 1.6; if (!this.pair) this.camSnap(); }
  bossDown(b) { this.slow = 1.5; this.stop = .16; this.clearFoe(); this.gfx.impactFrame(b.pos, .1); this.gfx.shake = 1; this.sound.play('heavy'); this.sound.play('roar'); this.darkTo = 0; for (const p of this.heroes) p.inv = 99; for (let i = 0; i < 7; i++) this.after(.15 + i * .16, () => { T.set(b.pos.x + (Math.random() - .5) * 4, b.pos.y + Math.random() * 2.5, b.pos.z + (Math.random() - .5) * 4); this.gfx.parts.burst(T, 22, { speed: 8, size: .8, color: [0xffd07a, 0xff7a5a, 0xffffff][i % 3], life: .7 }); this.gfx.rings.spawn(T, .5, 5, .5, 0xffe0b0); this.sound.play('hit'); }); this.after(1.35, () => { b.gone = true; b.g.visible = false; b.seg?.forEach(s => { s.m.visible = false; }); this.bossLight.intensity = 0; this.gfx.parts.burst(b.pos, 90, { speed: 13, size: .7, color: 0xffe9b0, life: 1.1, spread: 2 }); this.gfx.parts.burst(b.pos, 60, { speed: 9, size: .5, kind: 1, life: 1.8, spread: 3 }); this.gfx.shake = .8; this.sound.play('heavy'); this.gain(this.world.dropPearls(b.pos, 40)); this.ui.boss(null); this.sound.song(this.world.def.id); this.sound.play('win'); }); this.after(3, () => this.beaten(b)); }
  clearFoe() { this.shots = this.shots.filter(s => s.mine); for (const w of this.waves) { w.on = false; w.m.visible = false; } for (const m of this.marks) { m.t = 0; m.m.visible = false; } }
  /** The boss is done with, and that is saved at once. Leaving is up to the player: there may be pearls left. */
  beaten(b) {
    const d = this.world.def, S = this.save.s, first = !S.cleared.includes(d.id), news = d.unlock && !S.heroes.includes(d.unlock) ? d.unlock : null, old = S.best[d.id], r = { t: this.levelT, hits: this.stats.hits };
    this.bank(s => { if (!s.cleared.includes(d.id)) s.cleared.push(d.id); if (d.unlock && !s.heroes.includes(d.unlock)) s.heroes.push(d.unlock); delete s.clams[d.id]; if (this.rough) s.rough[d.id] = true; if (!this.stats.part) { const b = s.best[d.id] ||= { ...r }; b.t = Math.min(b.t, r.t); b.hits = Math.min(b.hits, r.hits); } });
    const next = this.onward, over = next < 0 && !this.save.s.ended; this.save.commit(s => { s.at = { level: LEVELS[next < 0 ? this.level : next].id }; });
    this.result = { hero: news, gift: first && d.id, next, over, old, t: this.stats.part ? null : r.t, hits: r.hits }; this.bossDone = true; for (const p of this.heroes) p.inv = 1.5; this.world.bossGate.set(false); this.friends.open(b); const after = () => this.ui.hint(this.world.ship ? 'overboard' : this.world.shore && !this.world.wild ? 'beach' : 'exit', true);
    if (!this.save.s.seen[d.id + '+']) { this.save.commit(s => { s.seen[d.id + '+'] = true; }); this.scene.play(SCENES[d.id].outro, after); } else after();
  }
  win() { for (const q of this.world.pearls) if (q.on && q.loose) { q.on = false; this.gain(1); } this.bank(); this.state = 'win'; this.input.playing = false; this.input.unlock(); this.ui.win(this.result); }
  /** Once the boss is beaten you can go straight to any clam, or to the start (-1). */
  travel(i) { this.check = i; this.ui.play(); this.gfx.fade = 1; const hp = this.player.hp, inv = this.player.power; this.respawn(); this.player.hp = hp; this.player.power = inv; this.ui.hearts(); this.resume(); }
  /** What is still lying about between one clam and the next. */
  left() {
    const W = this.world, L = [{ i: -1, s: 0 }, ...W.checks.map((c, i) => ({ i, s: c.s })).sort((a, b) => a.s - b.s)].map(e => ({ ...e, pearls: 0, moons: 0, wants: 0 })), at = s => L.findLast(e => e.s <= s + .1) || L[0], of = q => at(q.tube && !q.loose ? q.s : W.path.nearest(q.x, q.z).s);
    for (const q of W.pearls) if (q.on) of(q).pearls++; for (const m of W.moons) if (m.on) of(m.at).moons++; for (const o of this.friends.wants) if (o.on) at(o.s).wants++; return L;
  }
  /** One hero on screen again, after the whole crew has been standing there. */
  lone() { this.showcase(false); const p = this.player; for (const k in p.models) p.models[k].g.visible = false; p.models[p.id].g.visible = true; for (const q of this.heroes) for (const l of q.models[q.id].legs || []) l.foot = null; }
  pause() { if (this.state !== 'play') return; this.state = 'pause'; this.input.playing = false; this.input.unlock(); this.bank(); this.ui.open('pause'); }
  resume() { this.state = 'play'; this.input.playing = true; this.ui.play(); if (this.input.device === 'key') this.input.lock(); }
  showcase(on) { const p = this.player; this.crew = on ? this.save.s.heroes.slice() : null; if (!on) return; const w = this.world, L = this.crew; this.crewAt = L.map((id, i) => { const u = (i - (L.length - 1) / 2) * 2.5, q = w.path.P(9 - Math.abs(u) * .3, u); const m = p.models[id]; m.g.visible = true; if (m.legs) for (const l of m.legs) l.foot = null; return { id, m, pos: V(q.x, w.ground(q.x, q.z), q.z), yaw: -q.a - u * .1 }; }); this.blob.visible = false; }

  // ---- things that happen -----------------------------------------------------
  after(t, f) { this.timers.push({ t, f }); }
  get might() { return (this.player.power.fury ? 2 : 1) * (1 + .12 * this.player.sk('edge')); }
  hitstop(t) { this.stop = Math.max(this.stop, t); }
  *targets() { for (const e of this.enemies) if (e.alive && e.g.visible) yield e; for (const t of this.friends.targets) if (t.owner.alive) yield t; for (const n of this.world.nooks) if (n.on && n.target) yield n.target; yield* struck(this.world); if (this.sights?.target?.owner.alive) yield this.sights.target; if (this.pair) { const b = this.mate(this.player).ride, t = b?.bubble && b.target(this.player); if (t) yield t; } if (this.boss?.on && !this.boss.dead) yield* this.boss.spheres; }
  strike(at, r, dmg, o = {}) {
    let n = 0, seen = new Set(); const d = dmg * this.might; for (const t of this.targets()) {
      if (seen.has(t.owner)) continue; if (at.distanceTo(t.pos) > r + t.r) continue; seen.add(t.owner); const res = t.owner.hit(d, o.from, o); if (!res) continue; n++; D.lerpVectors(at, t.pos, .5); if (o.quiet) continue;
      const clink = res === 'clink'; this.sound.play(clink ? 'clink' : 'hit'); this.hitstop(clink ? .035 : o.heavy ? .11 : .055); this.gfx.shake = Math.max(this.gfx.shake, o.heavy ? .35 : .13); this.gfx.parts.burst(D, clink ? 7 : 14, { speed: clink ? 5 : 8, size: clink ? .2 : .42, color: clink ? 0xcfe8ff : 0xffe6a8, life: .28 }); this.player.pad.rumble(.3, .5, 80); this.player.tide = Math.min(100, this.player.tide + (clink ? 2 : 6)); if (o.heavy && !clink && t.owner === this.boss) this.gfx.impactFrame(D, .05); if (clink && t.owner === this.boss) this.ui.hint('slam');
    }
    for (const s of this.shots) if (!s.mine && s.pos.distanceTo(at) < r + s.r) { s.life = 0; this.gfx.parts.burst(s.pos, 6, { speed: 4, size: .3, color: s.color, life: .3 }); } return n;
  }
  shoot(o) { if (this.shots.length > 200) this.shots.shift(); this.shots.push({ by: this.player, life: 2, size: 1, r: .4, ...o, pos: o.pos.clone(), vel: o.vel.clone(), t: 0, hits: new Set() }); }
  wave(x, y, z, max, v) { const w = this.waves.find(w => !w.on); if (w) { Object.assign(w, { x, y, z, r: 1, max: max + 6, v, on: true }); w.m.visible = true; } }
  mark(o) { const e = this.marks.reduce((a, b) => a.t < b.t ? a : b), y = this.world.path.floor(this.world.path.len) + .28; e.t = e.max = o.t; const u = e.m.material.uniforms; u.line.value = o.line || 0; u.asp.value = o.len || 1; if (o.line) { e.m.position.set(o.x + Math.sin(o.yaw) * o.len / 2, y, o.z + Math.cos(o.yaw) * o.len / 2); e.m.rotation.y = o.yaw; e.m.scale.set(o.w, 1, o.len); } else { e.m.position.set(o.x, y, o.z); e.m.scale.set(o.r * 2, 1, o.r * 2); } e.m.visible = true; }
  power(k) { const p = this.player; this.sound.play('power'); T.copy(p.pos).y += .8; this.gfx.parts.burst(T, 30, { speed: 6, size: .4, color: POWERS[k].color, life: .7 }); this.gfx.rings.spawn(p.pos, .4, 3.4, .5, POWERS[k].color); if (k === 'heart') { p.hp = Math.min(p.maxHp, p.hp + 1); this.ui.hearts(); } else p.power[k] = POWERS[k].time || 1e9; this.ui.toast(POWERS[k].name + '. ' + POWERS[k].text); }
  hazards(dt) {
    const W = this.world, up = this.up; let no = 0, ns = 0;
    for (const s of this.shots) {
      s.life -= dt; s.t += dt; if (s.life <= 0) continue; if (s.stop && s.t > s.stop) s.vel.set(0, 0, 0); if (s.home && s.t > .35 && s.t < 3.4) { D.copy(this.near(s.pos).pos).setY(D.y + .7).sub(s.pos).normalize().multiplyScalar(6.6); s.vel.lerp(D, 1 - Math.exp(-s.home * dt)); } s.pos.addScaledVector(s.vel, dt);
      if (!s.stop && s.pos.y < W.ground(s.pos.x, s.pos.z) - .1) { s.life = 0; continue; }
      if (s.mine) this.as(s.by, () => { const p = s.by; for (const t of this.targets()) if (!s.hits.has(t.owner) && s.pos.distanceTo(t.pos) < s.r + t.r) { s.hits.add(t.owner); const r = t.owner.hit(s.dmg * this.might, p.pos, { toxin: s.toxin }); this.sound.play(r === 'clink' ? 'clink' : 'hit'); this.gfx.parts.burst(s.pos, 6, { speed: 5, size: .3, color: s.color, life: .25 }); if (!s.pierce) { s.life = 0; break; } } });
      else if (this.state === 'play') for (const p of up) if (T.copy(p.pos).setY(p.pos.y + .7).distanceTo(s.pos) < s.r + .6 && p.hurt(s.dmg, s.pos)) { s.life = 0; break; }
      const im = s.spine ? this.spines : this.orbs, i = s.spine ? ns++ : no++; if (i >= im.instanceMatrix.count) continue; if (s.spine) { Q.setFromUnitVectors(UP, D.copy(s.vel).normalize()); S.set(s.size, s.size, s.size); } else { Q.identity(); S.setScalar((s.stop ? .45 : .3) * s.size * (1 + Math.sin(s.t * 14) * .1) * Math.min(1, s.life * 4)); } im.setMatrixAt(i, M.compose(s.pos, Q, S)); im.setColorAt(i, C.set(s.color).multiplyScalar(2)); if (Math.random() < dt * 14) this.gfx.parts.emit(s.pos.x, s.pos.y, s.pos.z, 0, 0, 0, .3 * s.size, s.color, .3);
    }
    this.orbs.count = no; this.spines.count = ns; for (const m of [this.orbs, this.spines]) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; } this.shots = this.shots.filter(s => s.life > 0);
    for (const w of this.waves) if (w.on) { w.r += w.v * dt * .62; const k = w.r / w.max; if (k >= 1) { w.on = false; w.m.visible = false; continue; } const h = 1.15 * (1 - k * .4); w.m.position.set(w.x, w.y - .05, w.z); w.m.scale.set(w.r, h, w.r); w.m.material.uniforms.a.value = Math.min(1, (1 - k) * 2.5); for (const p of up) { const d = Math.hypot(p.pos.x - w.x, p.pos.z - w.z); if (Math.abs(d - w.r) < .55 && p.pos.y < w.y + .75) p.hurt(1, D.set(w.x, w.y, w.z)); } }
    for (const m of this.marks) if (m.t > 0) { m.t -= dt; m.m.material.uniforms.k.value = 1 - m.t / m.max; if (m.t <= 0) m.m.visible = false; }
  }
  /** How far off pearls start coming to this hero. */
  pull(p) { const W = this.world; return p.power.magnet ? 13 : p.ride ? 1.3 : W.river && !p.grounded && p.s > W.river.end && p.s < W.river.end + 24 ? 9 /* nobody can steer in a waterfall */ : (p.sk('sense') ? 4.6 : 2.1) + (p.id === 'cuttle' ? EAT.reach : 0); }
  triggers(dt) {
    const p = this.player, W = this.world, up = this.up; for (const q of up) q.mag = this.pull(q); W.update(dt, p.pos, p.mag, up); W.heroS = p.s; W.sea?.update(W.t, dt, p, this.sound); for (const c of W.chambers) c.step(dt, this); for (const n of W.nooks) n.step(this, dt); this.sights?.step(dt); for (const e of W.events) e.step(this, dt); if (W.slides.length) for (const h of up) if (!up.some(k => k.ride)) this.as(h, () => { for (const q of W.slides) q.step(this); }); if (W.jets.length) jets(W, dt, p, this); if (W.spikes.length) spikes(W, dt, p, this); if (W.falls.length) caveins(W, dt, p, this); if (W.def.salt !== undefined) for (const h of up) crossed(this, h); W.pearlMesh.visible = true;
    for (const q of W.pearls) if (q.on && q.d < 1.15 && !(q.wait > 0)) { q.on = false; const p = q.by, n = (p.power.magnet ? 2 : 1) * (this.gift('trench') ? 2 : 1) * (this.rough ? 2 : 1); this.gain(n); this.sound.play('pearl'); if (p.id === 'cuttle') p.eat(n); T.set(q.x, q.y, q.z); this.gfx.parts.burst(T, 5, { speed: 3, size: .24, color: 0xffe8d8, life: .35 }); }
    for (const h of up) this.as(h, () => this.reach(h));
    if (!this.friends.met && p.s > 3) this.ui.hint('friend'); if (this.friends.wants.some(o => o.on && o.home.distanceTo(this.near(o.home).pos) < 16)) this.ui.hint('want');
    if (!p.ride) for (const h of W.hints) if (p.s >= h.s && p.s < h.s + 12 && !(h.key === 'sea' && p.dry())) this.ui.hint(h.key);
    // A gate opens once nobody guarding it is left. An empty guard list also opens: "all of none" is true, and it can't strand anyone.
    for (const g of W.gates) if (!g.open) { g.list ||= this.enemies.filter(e => e.s >= g.a && e.s <= g.b && !['razor', 'mimic', 'mine', 'moray'].includes(e.kind)); const left = g.list.filter(e => e.alive).length; if (left && g.list.every(e => !e.alive || e.wait)) { g.list.forEach(e => e.wait && e.wake()); this.sound.play('roar'); this.gfx.shake = .3; this.ui.toast('More of them'); } if (!left) { g.set(false); this.sound.play('gate'); this.gfx.shake = .3; this.ui.toast(W.ship && g.s > W.ship ? 'The shutter opens' : 'The thorns let go'); } else if (p.s > g.s - 7 && p.s < g.s) this.ui.toast(left === 1 ? 'One guard left' : left + ' guards left', 'gate'); else if (g.list.some(e => e.alive && e.pos.y < W.brineY(e.s))) g.list.forEach(e => e.pos.y < W.brineY(e.s) && e.die(true)); }
    this.sound.mood(Math.min(1, this.enemies.filter(e => e.alive && !e.wait && !['razor', 'mimic', 'mine', 'moray', 'urchin'].includes(e.kind) && up.some(q => q.pos.distanceToSquared(e.pos) < 170)).length * .5), !!this.boss?.on && this.boss.hp < this.boss.max * .35);
    const b = this.boss; if (b && !b.on && !b.waiting && !b.dead && up.some(q => q.s > W.path.len - W.path.R + 4 && q.grounded)) { W.bossGate.set(true); this.cut = 2.4; this.sound.song(W.def.id, true); this.sound.play('gate'); this.after(.5, () => { this.sound.play('roar'); this.gfx.shake = .5; }); this.ui.banner(W.def.bossName, SCENES[W.def.id].taunt, true); this.after(1.2, () => { this.snap = true; }); this.after(2.3, () => { b.start(); this.ui.boss(b); }); b.waiting = true; }
  }
  /** Everything a hero picks up or sets off by being there. */
  reach(p) {
    const W = this.world;
    T.copy(p.pos).y += .8; for (const q of W.powers) if (q.on && q.g.position.distanceTo(T) < 1.6) { q.on = false; q.back = 25; this.power(q.kind); }
    W.moons.forEach((m, i) => { if (m.on && !m.shut && m.at.distanceTo(T) < 1.7) { m.on = false; this.gain(10); this.sound.play('moon'); this.gfx.parts.burst(m.at, 40, { speed: 7, size: .4, color: 0xc8d4ff, life: 1 }); this.gfx.rings.spawn(m.at, .3, 4, .6, 0xc8d4ff); this.bank(s => { (s.moons[W.def.id] ||= [])[i] = true; }); const n = (this.save.s.moons[W.def.id] || []).filter(Boolean).length; this.ui.toast(`Moon shell ${n} of 3. Ten pearls inside`); } });
    if (p.grounded && !W.path.gap(p.s)) W.checks.forEach((c, i) => { if (i > this.check && p.s >= c.s - 1.2) { this.check = i; for (let k = 0; k <= i; k++) W.checks[k].on = true; for (const q of this.heroes) if (q.ride?.why === 'down') q.ride.free(2); this.sound.play('check'); this.gfx.parts.burst(T.copy(c.at).setY(c.at.y + .8), 24, { speed: 5, size: .35, color: 0x9ff0ff, life: .8 }); for (const p of this.heroes) { if (!this.rough) p.hp = Math.min(p.maxHp, p.hp + 2); if (this.gift('shore')) p.power.shield = 1e9; p.winded = false; } this.ui.hearts(); this.bank(s => { if (this.bossDone) return; s.at = { level: W.def.id }; s.clams[W.def.id] = { check: i, n: W.checks.length, pearls: this.stats.pearls, hits: this.stats.hits, rough: this.rough, ...(this.stats.part ? {} : { t: this.levelT }) }; }); this.ui.toast('Checkpoint'); if (Object.keys(SKILLS).some(k => { const S = SKILLS[k], n = this.save.s.skills[k] || 0; return n < S.max && S.cost[n] <= this.pearls && (!S.who || this.save.s.heroes.includes(S.who)); })) this.after(2.5, () => this.ui.hint('skills')); } });
  }

  // ---- camera ---------------------------------------------------------------
  /** On the shore the lens stays on the hero's side of the surface: under it while they are under, clear of it once they climb out. */
  waterline(c, p, dt) { const S = this.world.def.surface, under = p.at.y < S - 1.15 ? 1 : 0; c.sub = c.snap ? under : damp(c.sub ?? under, under, 7, dt); return c.sub > .97 ? S - .45 : c.sub < .03 ? 1e9 : S + (1 - c.sub) ** 2 * 6 - .45; }
  /** How much the camera turns by itself: 0 off, 1 gentle, 2 full. A mouse is always in hand, so there it holds back unless told otherwise. */
  get follow() { return this.save.s.set.follow ?? ((this.pair ? this.input.seats.some(s => s.on === 'key') : this.input.device === 'key') ? 1 : 2); }
  /** Real light at the nearest lamps in a cave. Each light fades out before it moves to another lamp, so none slides along the wall. */
  lamplight(dt) {
    const h = U.uHero.value, on = this.lamps.filter(l => l.visible), near = this.world.lamps.filter(q => q.distanceTo(h) < 34).sort((a, b) => a.distanceToSquared(h) - b.distanceToSquared(h)).slice(0, on.length);
    for (const l of on) { const stay = near.includes(l.at); l.intensity = damp(l.intensity, stay ? this.world.ship ? 70 : 95 : 0, stay ? 4 : 9, dt); if (!stay && l.intensity < 3) { l.color.set(this.world.ship ? 0xd8f0ff : 0xffa040); l.at = near.find(q => !on.some(o => o.at === q)) || null; if (l.at) { l.intensity = 0; l.position.copy(l.at); } } }
  }
  camSnap() { if (this.pair) { for (const p of this.heroes) p.at.copy(p.pos); this.pair.update(0, true); } this.cam.look.copy(this.pair ? this.pair.at : this.player.pos).y += 1.4; this.cam.snap = true; }
  camera(dt) {
    const c = this.cam, cam = this.gfx.cam, two = this.pair, p = two || this.player, inp = this.input, W = this.world; if (this.state === 'scene') return this.scene.camera(dt); const rider = this.heroes.find(q => q.ride?.camera); if (rider) return this.as(rider, () => rider.ride.camera(this, clamp(this.acc / STEP, 0, 1), dt)); const gap = two ? zoom(two.gap) + two.more : 0;
    if (this.state === 'title' || this.crew) { const q = W.path.P(9), f = -q.a, t = U.uTime.value, a = f + Math.sin(t * .13) * .22; const wide = cam.aspect > 1.1, end = this.ui.top === 'ending', dist = wide ? (end ? 9.6 : 7.2) : 11; T.set(q.x, W.ground(q.x, q.z) + 1.5, q.z); cam.position.set(T.x + Math.sin(a) * dist, T.y + .1, T.z + Math.cos(a) * dist); const r = wide ? (end ? 3.9 : 2.5) : 0; T.x += Math.cos(a) * -r; T.z += Math.sin(a) * r; T.y += wide ? .95 : 2.2; cam.position.y = Math.max(cam.position.y, W.ground(cam.position.x, cam.position.z) + .5); cam.lookAt(T); return; }
    if (this.state === 'play') { c.yaw -= inp.lookX; c.pitch = clamp(c.pitch + inp.lookY, -.35, 1.15); } if (Math.abs(inp.lookX) + Math.abs(inp.lookY) > .0008) c.idle = 0; else c.idle += dt;
    const follow = this.follow, sp = Math.hypot(p.vel.x, p.vel.z), boss = this.boss?.on && !this.boss.dead || this.cut > 0; if (inp.any?.('center')) c.to = p.yaw; if (c.to !== undefined) { const d = wrapAngle(c.to - c.yaw); c.yaw += d * (1 - Math.exp(-12 * dt)); c.pitch = damp(c.pitch, W.def.pitch ?? .3, 8, dt); if (Math.abs(d) < .03) c.to = undefined; }
    else if (boss && this.boss && follow && c.idle > (follow > 1 ? .7 : 1.8)) { const a = Math.atan2(this.boss.pos.x - p.pos.x, this.boss.pos.z - p.pos.z), d = Math.hypot(this.boss.pos.x - p.pos.x, this.boss.pos.z - p.pos.z); if (d > 3) c.yaw += wrapAngle(a - c.yaw) * (1 - Math.exp(-(follow > 1 ? 2.6 : 1.3) * dt)); c.pitch = damp(c.pitch, (W.def.pitch ?? .3) + .06, 2, dt); }
    else if (follow && c.idle > .9 && sp > 2) { const d = wrapAngle(Math.atan2(p.vel.x, p.vel.z) - c.yaw); if (Math.abs(d) < (follow > 1 ? 2.3 : 1.2)) c.yaw += d * (1 - Math.exp(-(follow > 1 ? 1.25 : .55 * Math.cos(d)) * dt)) * Math.min(1, Math.abs(Math.sin(d)) * 1.3 + .1); /* gentle: it follows a bend in the path, but strafing leaves it alone */ c.pitch = damp(c.pitch, W.def.pitch ?? .31, .8, dt); }
    if (p.grounded || c.snap) c.top = p.at.y; const drop = !p.grounded && p.vel.y < 0 && p.at.y < c.top - .9; /* below the ledge we left */ T.copy(p.at).y += 1.45; if (two) { const [a, b] = this.heroes, X = Math.sin(c.yaw), Z = Math.cos(c.yaw), e = Math.min(6, Math.abs((a.at.x - b.at.x) * X + (a.at.z - b.at.z) * Z) * .2) * Math.min(1, two.gap / 6); T.x -= X * e; T.z -= Z * e; } /* lean towards the one nearest the lens */ const k = c.snap ? 1 : 1 - Math.exp(-13 * dt), ky = c.snap ? 1 : 1 - Math.exp(-(drop ? 16 : p.grounded ? 8 : Math.abs(T.y - c.look.y) > 2.6 ? 11 : 4.5) * dt); c.look.x += (T.x - c.look.x) * k; c.look.z += (T.z - c.look.z) * k; c.look.y += (T.y - c.look.y) * ky;
    const want = (boss ? 11.5 : 8.2 + sp * .09) + gap; const aim = e => { const q = Math.min(1.42, c.pitch + e); return D.set(-Math.sin(c.yaw) * Math.cos(q), Math.sin(q), -Math.cos(c.yaw) * Math.cos(q)); };
    let up = drop && !boss && !(W.river && p.at.y > W.def.surface && p.s > W.river.end) ? .75 : Math.min(.24, gap * .018) + (two ? two.more * .035 : 0), room = W.sight(c.look, aim(up), want); const enough = gap ? want - 1 : 5.5; if (room < enough) for (let e = up + .2; e < 1.5; e += .2) { const f = W.sight(c.look, aim(e), want); if (f > room + .4) { room = f; up = e; } if (f >= enough) break; } // a cliff right behind you: swing up and look down over your shoulder rather than into the rock
    c.lift = c.snap ? up : damp(c.lift || 0, up, up > (c.lift || 0) ? (drop ? 14 : 9) : 2.5, dt); const free = W.sight(c.look, aim(c.lift), want); c.dist = c.snap ? free : free < c.dist ? damp(c.dist, free, 22, dt) : damp(c.dist, free, 3, dt); cam.position.copy(c.look).addScaledVector(D, c.dist); cam.position.y = Math.min(Math.max(cam.position.y, c.look.y - 1.25, W.ground(cam.position.x, cam.position.z) + .45), W.shore ? W.river?.cap(cam.position) ?? Math.min(this.waterline(c, p, dt), W.ship ? W.roof(cam.position.x, cam.position.z) - .1 : 1e9) : Math.min(W.def.surface, W.roof(cam.position.x, cam.position.z)) - .5); c.snap = false;
    const bg = W.bossGate; if (!bg.open) { const a = W.path.at(bg.s).a; if ((cam.position.x - bg.box.x) * Math.sin(a) - (cam.position.z - bg.box.z) * Math.cos(a) < 1.6) bg.me.visible = false; } // don't film the fight through the thorns
    if (this.cut > 0) { const b = this.boss.pos, q = clamp(Math.min(this.cut * 2.2, (2.4 - this.cut) * 2.2), 0, 1), e = q * q * (3 - 2 * q); S.set(b.x + Math.sin(this.boss.yaw + .45) * 9.5, b.y + 1.4, b.z + Math.cos(this.boss.yaw + .45) * 9.5); cam.position.lerp(S, e); T.copy(c.look).lerp(D.copy(b).setY(b.y + .8), e); cam.lookAt(T); } else cam.lookAt(c.look); const fov = (cam.aspect < 1 ? 78 : 62) + this.save.s.set.fov - 62 + (p.dash > 0 ? 7 : 0) + (p.power.rush ? 5 : 0); if (Math.abs(cam.fov - fov) > .05) { cam.fov = damp(cam.fov, fov, 9, dt); cam.updateProjectionMatrix(); }
  }

  /** Whom the boss is after: the other one after each opening, and never somebody in a bubble. */
  hunt() { if (!this.pair) { this.quarry = this.heroes[0]; return; } const U = this.up, b = this.boss; if (b?.on && this.vul && !b.vul && U.length > 1) this.quarry = this.mate(this.quarry); this.vul = b?.vul; if (U.length && !U.includes(this.quarry)) this.quarry = U[0]; }

  // ---- loop -----------------------------------------------------------------
  frame(raw) {
    const inp = this.input; inp.poll(raw); this.touch.show(inp.device === 'touch' && !this.ui.top && (this.state === 'play' || this.state === 'dead')); this.ui.frame(raw); this.sound.update(); const p = this.player; if (!this.world || this.state === 'load') { this.gfx.render(0, raw); return; }
    if (this.state === 'play') { if (this.pair && inp.seats.some(s => !s.here)) { this.pause(); this.ui.toast('A gamepad went missing'); } else if (inp.newcomer) { this.join(inp.newcomer, true); this.sound.play('ok'); this.ui.toast(`Player two joins as ${this.heroes[1].hero.name}`); } else if (inp.any('pause')) this.pause(); else if (inp.any('skills')) { this.pause(); this.ui.open('skills'); } } else if (this.state === 'scene') this.scene.update(raw);
    let shown = null; for (const h of this.up) { const o = this.as(h, () => this.friends.offer()); if (!o) continue; if (!shown) { shown = o; o.pad = h.pad; } if (h.pad.hit('attack')) { this.as(h, () => o.go()); break; } } this.ui.offer(shown);
    this.slow -= raw; let dt = raw * (this.slow > 0 ? .28 : 1); if (this.stop > 0) { this.stop -= raw; dt = 0; } if (this.state === 'pause') dt = 0; const live = this.state === 'play' || this.state === 'dead';
    if (dt > 0) {
      for (const t of this.timers.slice()) if ((t.t -= dt) <= 0) { this.timers.splice(this.timers.indexOf(t), 1); t.f(); }
      if (live) {
        this.levelT += dt; this.cut -= dt; for (const h of this.heroes) if (this.state === 'play' && this.cut <= 0) this.as(h, () => h.input(h.pad, this.cam.yaw, dt)); else { h.want.set(0, 0, 0); h.jumpHeld = false; } this.acc = Math.min(this.acc + dt, .1); while (this.acc >= STEP) { this.acc -= STEP; this.world.step(STEP); for (const h of this.heroes) this.as(h, () => h.step(STEP)); if (this.state !== 'play' && this.state !== 'dead') break; }
        for (const e of this.enemies) this.as(this.near(e.pos), () => e.update(this.rough ? dt * 1.15 : dt)); this.hunt(); this.as(this.quarry, () => this.boss?.update(dt)); this.as(this.lead, () => this.triggers(dt)); this.hazards(dt); if (this.state === 'dead') { this.deadT -= raw; if (this.deadT < .4) this.gfx.fadeTo = 1; if (this.deadT <= 0) { this.gfx.fadeTo = 0; this.state = 'play'; this.respawn(); } }
      } else { this.world.step(dt); this.world.update(dt, this.scene.focus || (this.crew ? this.crewAt[0].pos : p.pos), 0); this.world.sea?.update(this.world.t, dt, p, this.sound); this.world.pearlMesh.visible = !this.crew; this.boss?.update(this.state === 'title' || (this.state === 'scene' && !this.bossDone) ? dt : 0); if (this.state === 'scene' && !this.bossDone) for (const e of this.enemies) e.update(dt); }
      this.as(this.near(this.friends.pos), () => this.friends.update(dt));
      this.gfx.parts.update(dt); this.gfx.rings.update(dt);
    } else if (this.state === 'play' && this.stop > 0) { for (const h of this.heroes) { if (h.pad.hit('jump')) h.buf = .14; if (h.pad.hit('attack')) h.abuf = .2; if (h.pad.hit('dash')) h.dbuf = .14; } } // inputs during hitstop still count
    const away = this.scene.focus, two = this.pair; if (two && (away || this.crew)) { const q = this.heroes[1]; q.models[q.id].g.visible = this.blob2.visible = false; if (q.ride?.m) q.ride.m.visible = false; } if (away) { for (const k in p.models) p.models[k].g.visible = false; this.blob.visible = false; U.uHero.value.copy(away); }
    else if (this.crew) { for (const m of this.crewAt) { m.m.g.position.copy(m.pos); m.m.g.rotation.y = m.yaw; m.m.update(raw, { pos: m.pos, vel: V(), yaw: m.yaw, speed: 0, vy: 0, grounded: true, turn: 0, atk: -1, combo: 0, charge: 0, dash: 0, under: (x, y, z) => this.world.under(x, y, z) }); } U.uHero.value.copy(this.crewAt[0].pos); }
    else {
      this.heroes.forEach((p, i) => { p.draw(this.state === 'pause' ? 0 : dt || (this.stop > 0 ? 0 : raw), clamp(this.acc / STEP, 0, 1)); const e = i ? this.blob2 : this.blob, y = this.world.under(p.at.x, p.at.y + .1, p.at.z), h = p.at.y - y; e.visible = p.models[p.id].g.visible && h < 14 && !p.ride; e.position.set(p.at.x, y + .05, p.at.z); e.scale.setScalar(p.r * 2.7 * (1 + h * .03)); e.material.uniforms.a.value = clamp(h * .5, 0, 1); });
      if (two) { two.update(raw); two.watch(raw); U.uHero.value.copy(two.at); } else U.uHero.value.copy(p.at);
    }
    this.dark = damp(this.dark, this.darkTo, 3, raw); const g = this.gfx, hs = away ? this.world.path.len : this.crew ? 9 : this.lead.s, cave = this.cave = this.world.lid ? damp(this.cave || 0, caveK(this.world.path, hs) * (this.world.ship ? .72 : 1), 3, raw) : 0, dk = 1 - (1 - this.dark) * (1 - cave * .8), line = this.world.salt; g.sun.intensity = g.sunI * (1 - dk * .85); g.hemi.intensity = g.hemiI * (1 - dk * .8); g.scene.environmentIntensity = .55 * (1 - dk * .8); g.mood(cave, clamp((line - g.cam.position.y) * 1.5 + .5, 0, 1), clamp(1 - Math.abs(line - g.cam.position.y) / 1.4, 0, 1)); this.heroLight.position.copy(U.uHero.value).y += 2.6; if (this.crew) this.heroLight.position.lerp(g.cam.position, .35); else if (two && !away) { this.heroLight.position.copy(p.at).y += 2.6; this.light2.position.copy(this.heroes[1].at).y += 2.6; } if (this.world.lamps) this.lamplight(raw);
    this.heroLight.intensity = this.world.trench ? 48 * (1 - this.dark * .5) : this.crew ? 16 : 9 + cave * (this.world.ship ? -2 : 15); this.heroLight.color.set(this.world.trench ? 0xa8d8ff : 0xfff0dc); if (two) { const l = this.light2; l.color.copy(this.heroLight.color); l.distance = this.heroLight.distance; l.decay = this.heroLight.decay; l.intensity = away || this.crew ? 0 : this.heroLight.intensity * Math.min(1, two.gap / 5); } g.rush = damp(g.rush, !two && (p.dash > 0 || p.power.rush) || this.lead.ride?.vd > 17 ? 1 : 0, 9, raw);
    this.camera(raw); this.sound.listen(two ? two.at : p.pos, g.cam.matrixWorld.elements); this.world.river?.lens(g); this.sound.place(g.lens(), cave, line > -1e8 && g.cam.position.y < line ? 1 : 0); g.render(dt, raw); if (this.snap) { this.snap = false; this.ui.snap(this.cv); }
  }
  run() { let last = performance.now(); const f = t => { requestAnimationFrame(f); const raw = clamp((t - last) / 1000, 0, .1); last = t; if (!this.manual) this.frame(raw); }; requestAnimationFrame(f); }
}

try {
  const g = new Game(); if (location.hash === '#dev') window.sc = g; g.ui.portraits(); g.run(); const at = g.save.s.at; await g.load(levelOf(at.level), -1, true); g.ui.title();
} catch (e) { console.error(e); const f = document.getElementById('fail'); if (HANDHELD && f.hidden) f.querySelector('p').textContent = 'The browser would not give the game 3D graphics (WebGL 2). If they crashed a moment ago, it may be blocking them for now: close the browser completely, open it again and choose low graphics in Settings. If that does not help, restart the device or update the browser.'; f.hidden = false; /* keeps the message from lost(), if that came first */ document.getElementById('load').hidden = true; }
