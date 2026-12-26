// Keyboard, mouse, gamepad and touch folded into one set of actions.
const BASE = { jump: ['Space'], attack: ['Mouse0', 'KeyJ'], special: ['Mouse2', 'KeyK'], dash: ['ShiftLeft', 'ShiftRight', 'KeyL'], next: ['KeyE'], prev: ['KeyQ'], center: ['KeyR', 'Mouse1'], pause: ['KeyP', 'Escape'], skills: ['Tab'], up: ['KeyW', 'ArrowUp'], down: ['KeyS', 'ArrowDown'], left: ['KeyA', 'ArrowLeft'], right: ['KeyD', 'ArrowRight'], ok: ['Enter', 'Space'], back: ['Escape'] };
const KEYS = { ...BASE };
/** Actions a player may move to another key. The first key of each is the one shown and the one that moves. */
export const MOVABLE = ['up', 'down', 'left', 'right', 'jump', 'attack', 'special', 'dash', 'prev', 'next', 'center', 'skills', 'pause'];
const NAMES = { Mouse0: 'Click', Mouse1: 'Middle-click', Mouse2: 'Right-click', Escape: 'Esc', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', ShiftLeft: 'Shift', ShiftRight: 'Right Shift', ControlLeft: 'Ctrl', ControlRight: 'Right Ctrl', AltLeft: 'Alt', AltRight: 'Right Alt' };
const nice = c => NAMES[c] || (c.startsWith('Mouse') ? 'Mouse ' + (+c.slice(5) + 1) : c.replace(/^Key|^Digit/, '').replace(/([a-z])([A-Z0-9])/g, '$1 $2'));
const PAD = { jump: [0], attack: [2], special: [1, 7], dash: [3, 6], next: [5], prev: [4], center: [11], pause: [9], skills: [8], up: [12], down: [13], left: [14], right: [15], ok: [0], back: [1] };
export const LABEL = {
  key: { move: 'W A S D', look: 'mouse', jump: 'Space', attack: 'Click', special: 'Right-click', dash: 'Shift', swap: 'Q / E', skills: 'Tab' },
  pad: { move: 'Left stick', look: 'right stick', jump: 'A', attack: 'X', special: 'B', dash: 'Y', swap: 'LB / RB', skills: 'View' },
  ps: { move: 'Left stick', look: 'right stick', jump: '✕', attack: '□', special: '○', dash: '△', swap: 'L1 / R1', skills: 'Share' },
  touch: { move: 'Left thumb', look: 'right thumb', jump: 'Jump', attack: 'Attack', special: 'Special', dash: 'Dash', swap: 'Swap', skills: 'Pause, then Skills' },
};
/** A phone or tablet with nothing but a finger to point with. */
export const HANDHELD = !!globalThis.matchMedia?.('(hover: none) and (pointer: coarse)').matches;
const dz = (x, y, d = .16) => { const l = Math.hypot(x, y); if (l < d) return [0, 0]; const k = Math.min(1, (l - d) / (.95 - d)) / l; return [x * k, y * k]; }, c2 = v => v * Math.abs(v);
/** What the buttons and sticks say right now, written into `o`. `keys` is whether the keyboard, mouse and touch count too. */
function sense(o, I, p, keys, dt) {
  const btn = i => p?.buttons[i]?.value > .35; o.was = o.now; const n = o.now = {}; for (const k in KEYS) n[k] = PAD[k].some(btn) || keys && (KEYS[k].some(c => I.keys.has(c) || I.taps.has(c)) || I.keys.has('touch-' + k) || I.taps.has('touch-' + k));
  let [ax, ay] = p ? dz(p.axes[0] || 0, p.axes[1] || 0) : [0, 0]; const [cx, cy] = p ? dz(p.axes[2] || 0, p.axes[3] || 0) : [0, 0]; if (keys && !ax && !ay && (I.tx || I.ty)) [ax, ay] = dz(I.tx, I.ty, .14);
  if (!ax && !ay) { ax = (n.right ? 1 : 0) - (n.left ? 1 : 0); ay = (n.down ? 1 : 0) - (n.up ? 1 : 0); const l = Math.hypot(ax, ay); if (l > 1) { ax /= l; ay /= l; } }
  o.x = ax; o.y = ay; o.lookX = (keys ? I.mx * .0024 : 0) * I.sens + c2(cx) * 3.3 * dt * I.sens; o.lookY = ((keys ? I.my * .0021 : 0) * I.sens + c2(cy) * 2.2 * dt * I.sens) * (I.invert ? -1 : 1);
  if (o.bot) { const b = o.bot; o.x = b.x || 0; o.y = b.y || 0; for (const k of ['jump', 'attack', 'special', 'dash', 'next', 'prev']) if (k in b || !['next', 'prev'].includes(k)) n[k] = !!b[k]; }
}
const shake = (p, s, w, ms) => { try { p?.vibrationActuator?.playEffect('dual-rumble', { duration: ms, strongMagnitude: s, weakMagnitude: w }).catch(() => { }); } catch { } }, PS = /054c|playstation|dualsense|dualshock/i;
/** One player's own controls when two are playing: 'key', or the number of a gamepad. */
export class Seat {
  constructor(input, on) { this.input = input; this.on = on; this.now = {}; this.was = {}; this.x = this.y = this.lookX = this.lookY = 0; this.bot = null; this.here = true; this.read(0, input.pads); /* what is already held down doesn't count as pressed */ }
  read(dt, pads) { const p = this.pad = this.on === 'key' ? null : pads.find(q => q.index === this.on) || null; this.here = this.on === 'key' || !!p || !!this.bot; sense(this, this.input, p, this.on === 'key', dt); }
  get device() { return this.on === 'key' ? 'key' : PS.test(this.pad?.id) ? 'ps' : 'pad'; }
  hit(k) { return this.now[k] && !this.was[k]; }
  held(k) { return !!this.now[k]; }
  label(k) { return LABEL[this.device][k] || k; }
  rumble(s, w, ms) { if (this.input.buzz !== false) shake(this.pad, s, w, ms); }
}
export class Input {
  constructor(el) {
    this.el = el; this.keys = new Set(); this.now = {}; this.was = {}; this.mx = this.my = this.tx = this.ty = 0; this.device = HANDHELD ? 'touch' : 'key'; this.touched = -1e9; this.wide = true; this.pad = null; this.sens = 1; this.invert = false; this.drag = false; this.taps = new Set(); this.playing = false; this.bot = null; this.seats = null; this.joins = []; this.down = {}; this.start = {}; this.used = new Map(); this.clock = 0; this.newcomer = null; this.pads = [];
    addEventListener('keydown', e => { if (this.grab) { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) this.take(e.code, e.key?.length === 1 && e.key.trim() ? e.key.toUpperCase() : null); return; } if ([...(this.mine || []),'Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code) && !((e.ctrlKey || e.metaKey || e.altKey) && /^(Key|Digit)/.test(e.code)) && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement)) e.preventDefault(); if (!e.repeat) { this.keys.add(e.code); this.taps.add(e.code); } this.device = 'key'; });
    addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') { this.device = 'touch'; this.touched = performance.now(); } }, true);
    addEventListener('keyup', e => this.keys.delete(e.code)); addEventListener('blur', () => this.keys.clear());
    el.addEventListener('mousedown', e => { if (performance.now() - this.touched < 1000) return; /* browsers follow a tap with a pretend click */ this.keys.add('Mouse' + e.button); this.taps.add('Mouse' + e.button); this.drag = true; this.device = 'key'; this.lock(); });
    addEventListener('mouseup', e => { this.keys.delete('Mouse' + e.button); this.drag = false; }); el.addEventListener('contextmenu', e => e.preventDefault());
    addEventListener('mousemove', e => { if (document.pointerLockElement === el || this.drag) { this.mx += clampMove(e.movementX); this.my += clampMove(e.movementY); } });
    addEventListener('mousedown', e => { if (!this.grab) return; e.preventDefault(); e.stopImmediatePropagation(); this.swallow = performance.now(); this.take('Mouse' + e.button); }, true);
    for (const k of ['click', 'contextmenu', 'auxclick']) addEventListener(k, e => { if (performance.now() - this.swallow < 600) { e.preventDefault(); e.stopImmediatePropagation(); } }, true); // the click that chose a mouse button shouldn't press anything
    addEventListener('gamepadconnected', () => { this.device = 'pad'; });
  }
  /** Put the player's own keys in place. `own` is { action: { c: code, n: name } }. */
  bind(own = {}) {
    const first = {}, name = {}; for (const a of MOVABLE) { first[a] = own[a]?.c || BASE[a][0]; name[a] = own[a]?.n || nice(first[a]); } const used = new Set(Object.values(first));
    for (const a of MOVABLE) KEYS[a] = [first[a], ...BASE[a].slice(1).filter(c => !used.has(c))]; this.mine = [...used]; this.names = name; const L = LABEL.key, m = ['up', 'left', 'down', 'right'].map(a => name[a]); for (const a of ['jump', 'attack', 'special', 'dash', 'skills']) L[a] = name[a]; L.move = m.join(' '); L.swap = name.prev + ' / ' + name.next;
  }
  /** The other keys that also do this. */
  also(a) { return KEYS[a].slice(1).map(nice).filter(n => n !== 'Right Shift'); }
  /** Give `a` a new first key. If another action had it, the two trade places. Returns the new set. */
  static moved(own, a, c, n) { const o = { ...own }, at = k => o[k]?.c || BASE[k][0], was = o[a] || { c: BASE[a][0] }, other = MOVABLE.find(k => k !== a && at(k) === c); if (other) o[other] = was; o[a] = n ? { c, n } : { c }; return o; }
  take(c, n) { const f = this.grab; this.grab = null; f(c === 'Escape' ? null : c, n); }
  /** Mouse look wants pointer lock. Where the browser refuses it, holding a button and dragging still works. Never for touch: a locked pointer freezes where the thumbs are. */
  lock() { if (this.playing && this.device !== 'touch' && document.pointerLockElement !== this.el) try { this.el.requestPointerLock?.()?.catch?.(() => { }); } catch { } }
  /** Phones play best full screen and sideways. Only where the turn can be asked for: on an iPad, full screen would end at the first downward swipe. */
  full() { const el = document.documentElement; if (this.device === 'touch' && this.wide && CAN_TURN && !document.fullscreenElement) el.requestFullscreen({ navigationUI: 'hide' }).then(() => screen.orientation.lock('landscape')).catch(() => { }); }
  unlock() { if (document.pointerLockElement) document.exitPointerLock(); }
  poll(dt) {
    let pads = []; try { pads = [...navigator.getGamepads()].filter(Boolean); } catch { } const p = this.pad = pads.find(p => p.buttons.some(b => b.pressed) || p.axes.some(a => Math.abs(a) > .4)) || pads.find(q => q.index === this.pad?.index) || pads[0] || null;
    if (p && (p.buttons.some(b => b.pressed) || p.axes.slice(0, 4).some(a => Math.abs(a) > .4))) this.device = PS.test(p.id) ? 'ps' : 'pad';
    // Start on a controller nobody has been playing with means somebody new. Solo players who change over to a controller have used it for a while before they reach for Start.
    this.pads = pads; this.clock += dt; this.newcomer = null; if (this.keys.size || this.taps.size) this.used.set('key', this.clock);
    for (const q of pads) { const s = !!q.buttons[9]?.pressed; if (s && !this.start[q.index] && this.playing && !this.seats) { const o = this.others(q.index), k = o[0]; if (k !== undefined && (!this.used.has(q.index) || this.clock - this.used.get(k) < 8)) this.newcomer = [k, q.index]; } this.start[q.index] = s; if (q.buttons.some((b, i) => i !== 9 && b.pressed) || q.axes.slice(0, 4).some(a => Math.abs(a) > .4)) this.used.set(q.index, this.clock); }
    this.joins = this.taps.has('Space') || this.taps.has('Enter') ? ['key'] : []; for (const q of pads) { const a = !!q.buttons[0]?.pressed; if (a && !this.down[q.index]) this.joins.push(q.index); this.down[q.index] = a; }
    sense(this, this, p, true, dt); if (this.seats) { for (const s of this.seats) s.read(dt, pads); if (this.playing) { this.device = this.seats[0].device; for (const k of ['lookX', 'lookY']) this[k] = this.seats[0][k] + this.seats[1][k]; } } this.taps.clear(); this.mx = this.my = 0;
  }
  hit(k) { return this.now[k] && !this.was[k]; }
  held(k) { return !!this.now[k]; }
  rumble(s, w, ms) { if (this.buzz !== false) for (const p of this.seats ? this.seats.map(q => q.pad) : [this.pad]) shake(p, s, w, ms); }
  /** What else has been played with, latest first. */
  others(i) { return [...this.used].filter(([k]) => k !== i && (k === 'key' || this.pads.some(p => p.index === k))).sort((a, b) => b[1] - a[1]).map(e => e[0]); }
  /** Did anybody press it? */
  any(k) { return this.seats ? this.seats.some(s => s.hit(k)) : this.hit(k); }
  label(k) { return LABEL[this.device][k] || k; }
}
export const CAN_TURN = !!(globalThis.screen?.orientation?.lock && document.documentElement.requestFullscreen);
const clampMove = v => Math.abs(v) > 250 ? 0 : v; // some browsers report a huge jump on lock
