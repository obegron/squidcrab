// Cutscenes and conversations: a list of lines, a camera for each, and a way to skip. Everything is played by the real models in the real dive.
import * as THREE from 'three';
import { HEROES } from './data.js';
import { V } from './flora.js';
import { Stage, STAGED } from './stage.js';

const T = V(), L = V(), D = V(), VOICE = { crab: 330, cuttle: 520, mantis: 440, puffer: 620, boss: 150, friend: 390 };
export class Scene {
  constructor(game) { this.game = game; this.on = false; }
  /** Where the action is, when it isn't around the hero. */
  get focus() { return this.on && STAGED.has(this.shot) ? this.stage.c : null; }
  /** Each line is [who, text, shot]. `end` runs when it is over, however it got there. */
  play(lines, end, o = {}) {
    const g = this.game, p = this.p = this.first = g.player; for (const h of g.heroes) { h.vel.set(0, 0, 0); h.want.set(0, 0, 0); h.prev.copy(h.pos); h.charge = 0; h.puff = false; h.atk = -1; h.dash = 0; } this.lines = lines; this.end = end; this.crew = !!o.crew; this.i = -1; this.fly = 0; this.was = p.id; this.on = true; g.state = 'scene'; p.vel.set(0, 0, 0); p.want.set(0, 0, 0); p.prev.copy(p.pos); p.charge = 0; p.puff = false; p.atk = -1; p.dash = 0; this.fov = g.gfx.cam.fov;
    if (!this.crew) { const F = g.friends, q = lines.some(l => l[0] === 'friend') ? F.pos : g.friends.light.position; p.yaw = p.vyaw = Math.atan2(q.x - p.pos.x, q.z - p.pos.z); } g.ui.talk(true); this.next();
  }
  next() {
    const g = this.game; if (++this.i >= this.lines.length) return this.stop(); const [who, text, shot] = this.lines[this.i]; this.who = who; this.text = text; this.shot = shot || (this.crew ? 'crew' : 'face'); this.n = 0; this.t = 0; const staged = STAGED.has(this.shot); if (staged) this.stage ||= new Stage(g);
    if (this.crew) { const crew = this.shot !== 'fly' && !staged; if (crew !== !!g.crew) crew ? g.showcase(true) : g.lone(); } else if (HEROES[who] && this.p.id !== who) { const o = g.heroes.find(h => h.id === who && !h.ride); if (o) this.p = o; else { this.p = this.first; this.p.swap(who); } }
    g.ui.line(who, text);
  }
  stop() {
    const g = this.game, p = this.first; if (!this.on) return; this.on = false; this.stage?.end(); this.stage = null; if (g.crew) g.lone(); if (p.id !== this.was) p.swap(this.was); p.lockSp = true; g.gfx.cam.fov = this.fov; g.gfx.cam.updateProjectionMatrix(); g.ui.talk(false); g.ui.hero(); g.state = 'play'; g.camSnap(); this.end?.();
  }
  /** Finish the sentence first, then move on. */
  press() { if (this.t < .12) return; if (this.n < this.text.length) { this.n = this.text.length; this.game.ui.spell(this.n); } else { this.game.sound.play('ui'); this.next(); } }
  update(dt) {
    const g = this.game, inp = g.input; this.t += dt; if (this.n < this.text.length) { const a = Math.floor(this.n); this.n = Math.min(this.text.length, this.n + dt * 46); const b = Math.floor(this.n); if (b > a) { g.ui.spell(b); if (Math.floor(b / 3) > Math.floor(a / 3) && this.who && this.text[b - 1] !== ' ') g.sound.say(VOICE[this.who] || 400); } }
    if (inp.any('skills') || inp.any('pause') || inp.hit('back')) return this.stop(); if (inp.any('jump') || inp.any('attack') || inp.hit('ok')) this.press();
  }
  camera(dt) {
    const g = this.game, W = g.world, cam = g.gfx.cam, p = this.p, wide = cam.aspect > 1; if (this.focus) { const q = this.stage.frame(this.shot, this.t, dt, cam), f = q.fov * (wide ? 1 : 1.45); W.pearlMesh.visible = false; cam.lookAt(q.look); g.gfx.focus(cam.position.distanceTo(q.look), .8); if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); } return; } let fov = wide ? 50 : 72; const near = (from, dir, d) => { D.copy(dir).normalize(); cam.position.copy(from).addScaledVector(D, Math.max(2.4, W.sight(from, D, d))); };
    W.pearlMesh.visible = this.shot === 'fly' || this.shot === 'light';
    if (this.shot === 'fly' && W.fly) { this.fly += dt; W.fly(this.fly, cam, L); fov += 14; }
    else if (this.shot === 'fly') { this.fly += dt; const s = 5 + this.fly * 3.4, a = W.path.P(s, Math.sin(s * .07) * 2), b = W.path.P(s + 17, 0); cam.position.set(a.x, W.path.floor(s) + 5.4, a.z); L.set(b.x, W.path.floor(s + 17) + 2.6, b.z); fov += 10; }
    else if (this.shot === 'crew') { const m = g.crewAt.find(m => m.id === this.who) || g.crewAt[0]; L.copy(m.pos).y += 1; const y = m.yaw + .38 - this.t * .02; near(L, T.set(Math.sin(y), .16, Math.cos(y)), wide ? 5.7 : 7); }
    else if (this.shot === 'light') { const q = g.friends.light.position, a = p.yaw + Math.PI + .7 + this.t * .1; L.copy(q); near(L, T.set(Math.sin(a), .22, Math.cos(a)), 6.2); }
    else { const F = g.friends, mine = !!HEROES[this.who], to = F.pos, y = Math.atan2(p.pos.x - to.x, p.pos.z - to.z); if (this.lines.some(l => l[0] === 'friend')) { if (mine) { L.copy(p.pos).y += 1.05; near(L, T.set(-Math.sin(y + .85), .14, -Math.cos(y + .85)), wide ? 4.6 : 6); } else { L.copy(to).y += (F.lift || .9) + (F.def.id === 'hugo' ? .6 : .1); near(L, T.set(Math.sin(y + .85), .12, Math.cos(y + .85)), F.def.id === 'pla' ? 7.4 : wide ? 5.4 : 7); } } else { L.copy(p.pos).y += 1.05; const a = p.yaw + .5 + this.t * .03; near(L, T.set(Math.sin(a), .14, Math.cos(a)), wide ? 4.8 : 6.2); } }
    cam.position.y = Math.max(cam.position.y, W.ground(cam.position.x, cam.position.z) + .5); const top = W.def.city && this.shot === 'fly' ? 1e9 : W.river?.cap(cam.position) ?? (W.shore && this.shot !== 'fly' && p.at.y > W.def.surface - 1 ? 1e9 : Math.min(W.def.surface, W.roof(cam.position.x, cam.position.z)) - .6); cam.position.y = Math.min(cam.position.y, top); L.y -= wide ? .35 : .9; // leave room for the words
    cam.lookAt(L); if (this.shot !== 'fly') g.gfx.focus(cam.position.distanceTo(L)); if (Math.abs(cam.fov - fov) > .05) { cam.fov = fov; cam.updateProjectionMatrix(); }
  }
}
