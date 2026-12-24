// Keyboard, mouse, gamepad and touch folded into one set of actions.
const KEYS = { jump: ['Space'], attack: ['KeyJ', 'Mouse0'], special: ['KeyK', 'Mouse2'], dash: ['ShiftLeft', 'ShiftRight', 'KeyL'], next: ['KeyE'], prev: ['KeyQ'], center: ['KeyR', 'Mouse1'], pause: ['Escape', 'KeyP'], skills: ['Tab'], up: ['KeyW', 'ArrowUp'], down: ['KeyS', 'ArrowDown'], left: ['KeyA', 'ArrowLeft'], right: ['KeyD', 'ArrowRight'], ok: ['Enter', 'Space'], back: ['Escape'] };
const PAD = { jump: [0], attack: [2], special: [1, 7], dash: [3, 6], next: [5], prev: [4], center: [11], pause: [9], skills: [8], up: [12], down: [13], left: [14], right: [15], ok: [0], back: [1] };
export const LABEL = {
  key: { move: 'W A S D', look: 'mouse', jump: 'Space', attack: 'Click', special: 'Right-click', dash: 'Shift', swap: 'Q / E', skills: 'Tab' },
  pad: { move: 'Left stick', look: 'right stick', jump: 'A', attack: 'X', special: 'B', dash: 'Y', swap: 'LB / RB', skills: 'View' },
  ps: { move: 'Left stick', look: 'right stick', jump: '✕', attack: '□', special: '○', dash: '△', swap: 'L1 / R1', skills: 'Share' },
  touch: { move: 'Left thumb', look: 'right thumb', jump: 'Jump', attack: 'Attack', special: 'Special', dash: 'Dash', swap: 'Swap', skills: 'Pause, then Skills' },
};
/** A phone or tablet with nothing but a finger to point with. */
export const HANDHELD = !!globalThis.matchMedia?.('(hover: none) and (pointer: coarse)').matches;
export class Input {
  constructor(el) {
    this.el = el; this.keys = new Set(); this.now = {}; this.was = {}; this.mx = this.my = this.tx = this.ty = 0; this.device = HANDHELD ? 'touch' : 'key'; this.touched = -1e9; this.wide = true; this.pad = null; this.sens = 1; this.invert = false; this.drag = false; this.taps = new Set(); this.playing = false; this.bot = null;
    addEventListener('keydown', e => { if (['Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code) && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement)) e.preventDefault(); if (!e.repeat) { this.keys.add(e.code); this.taps.add(e.code); } this.device = 'key'; });
    addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') { this.device = 'touch'; this.touched = performance.now(); } }, true);
    addEventListener('keyup', e => this.keys.delete(e.code)); addEventListener('blur', () => this.keys.clear());
    el.addEventListener('mousedown', e => { if (performance.now() - this.touched < 1000) return; /* browsers follow a tap with a pretend click */ this.keys.add('Mouse' + e.button); this.taps.add('Mouse' + e.button); this.drag = true; this.device = 'key'; this.lock(); });
    addEventListener('mouseup', e => { this.keys.delete('Mouse' + e.button); this.drag = false; }); el.addEventListener('contextmenu', e => e.preventDefault());
    addEventListener('mousemove', e => { if (document.pointerLockElement === el || this.drag) { this.mx += clampMove(e.movementX); this.my += clampMove(e.movementY); } });
    addEventListener('gamepadconnected', () => { this.device = 'pad'; });
  }
  /** Mouse look wants pointer lock. Where the browser refuses it, holding a button and dragging still works. */
  lock() { if (this.playing && document.pointerLockElement !== this.el) try { this.el.requestPointerLock?.()?.catch?.(() => { }); } catch { } }
  /** Phones play best full screen and sideways. Only where the turn can be asked for: on an iPad, full screen would end at the first downward swipe. */
  full() { const el = document.documentElement; if (this.device === 'touch' && this.wide && CAN_TURN && !document.fullscreenElement) el.requestFullscreen({ navigationUI: 'hide' }).then(() => screen.orientation.lock('landscape')).catch(() => { }); }
  unlock() { if (document.pointerLockElement) document.exitPointerLock(); }
  poll(dt) {
    let pads = []; try { pads = [...navigator.getGamepads()].filter(Boolean); } catch { } const p = this.pad = pads.find(p => p.buttons.some(b => b.pressed) || p.axes.some(a => Math.abs(a) > .4)) || pads.find(q => q.index === this.pad?.index) || pads[0] || null;
    const btn = i => p?.buttons[i]?.value > .35; if (p && (p.buttons.some(b => b.pressed) || p.axes.slice(0, 4).some(a => Math.abs(a) > .4))) this.device = /054c|playstation|dualsense|dualshock/i.test(p.id) ? 'ps' : 'pad';
    this.was = this.now; const n = this.now = {}; for (const k in KEYS) n[k] = KEYS[k].some(c => this.keys.has(c) || this.taps.has(c)) || PAD[k].some(btn) || this.keys.has('touch-' + k) || this.taps.has('touch-' + k); this.taps.clear();
    const dz = (x, y, d = .16) => { const l = Math.hypot(x, y); if (l < d) return [0, 0]; const k = Math.min(1, (l - d) / (.95 - d)) / l; return [x * k, y * k]; };
    let [ax, ay] = p ? dz(p.axes[0] || 0, p.axes[1] || 0) : [0, 0]; const [cx, cy] = p ? dz(p.axes[2] || 0, p.axes[3] || 0) : [0, 0];
    if (!ax && !ay && (this.tx || this.ty)) [ax, ay] = dz(this.tx, this.ty, .14);
    if (!ax && !ay) { ax = (n.right ? 1 : 0) - (n.left ? 1 : 0); ay = (n.down ? 1 : 0) - (n.up ? 1 : 0); const l = Math.hypot(ax, ay); if (l > 1) { ax /= l; ay /= l; } }
    this.x = ax; this.y = ay; const c = v => v * Math.abs(v); this.lookX = this.mx * .0024 * this.sens + c(cx) * 3.3 * dt * this.sens; this.lookY = (this.my * .0021 * this.sens + c(cy) * 2.2 * dt * this.sens) * (this.invert ? -1 : 1); this.mx = this.my = 0;
    if (this.bot) { const b = this.bot; this.x = b.x || 0; this.y = b.y || 0; for (const k of ['jump', 'attack', 'special', 'dash']) n[k] = !!b[k]; }
  }
  hit(k) { return this.now[k] && !this.was[k]; }
  held(k) { return !!this.now[k]; }
  rumble(s, w, ms) { try { this.pad?.vibrationActuator?.playEffect('dual-rumble', { duration: ms, strongMagnitude: s, weakMagnitude: w }).catch(() => { }); } catch { } }
  label(k) { return LABEL[this.device][k] || k; }
}
export const CAN_TURN = !!(globalThis.screen?.orientation?.lock && document.documentElement.requestFullscreen);
const clampMove = v => Math.abs(v) > 250 ? 0 : v; // some browsers report a huge jump on lock
