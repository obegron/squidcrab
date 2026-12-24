// Thumbs on glass: a stick under the left one, looking and buttons under the right. Feeds Input like any other device.
const REACH = 52, SLOP = 14, LOOK = 2.4; // px to full tilt, px a thumb may roll on a button before it turns the camera, drag against mouse travel
export class Touch {
  constructor(el, input) {
    this.el = el; this.input = input; this.on = new Map(); this.stick = el.querySelector('#stick'); this.nub = this.stick.firstElementChild; this.tap = 0; this.shown = false;
    el.addEventListener('touchstart', e => e.preventDefault(), { passive: false }); // no scrolling, zooming or made-up mouse clicks
    el.addEventListener('contextmenu', e => e.preventDefault());
    el.addEventListener('pointerdown', e => this.down(e)); addEventListener('pointermove', e => this.move(e)); for (const k of ['pointerup', 'pointercancel']) addEventListener(k, e => this.up(e));
  }
  /** The overlay only exists while it is the thing being played with. Hiding it lets go of everything. */
  show(on) { if (on === this.shown) return; this.shown = on; this.el.hidden = !on; document.body.classList.toggle('touch', on); if (!on) for (const id of [...this.on.keys()]) this.up({ pointerId: id, type: 'pointercancel' }); }
  down(e) {
    if (e.pointerType === 'mouse') { this.input.device = 'key'; return; } // a laptop with both: hand over to the mouse
    const b = e.target.closest('[data-k]'), p = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now() };
    if (b) { p.b = b; p.k = 'touch-' + b.dataset.k; b.classList.add('on'); this.input.keys.add(p.k); this.input.taps.add(p.k); }
    else if (e.clientX < innerWidth * .45 && ![...this.on.values()].some(q => q.stick)) { p.stick = true; this.stick.classList.add('on'); this.stick.style.left = p.x + 'px'; this.stick.style.top = p.y + 'px'; }
    this.on.set(e.pointerId, p);
  }
  move(e) {
    const p = this.on.get(e.pointerId), inp = this.input; if (!p) return;
    if (p.stick) {
      let dx = e.clientX - p.x0, dy = e.clientY - p.y0; const l = Math.hypot(dx, dy);
      if (l > REACH) { const k = 1 - REACH / l; p.x0 += dx * k; p.y0 += dy * k; dx -= dx * k; dy -= dy * k; this.stick.style.left = p.x0 + 'px'; this.stick.style.top = p.y0 + 'px'; } // the stick trails the thumb, so turning back answers at once
      this.nub.style.transform = `translate(${dx}px, ${dy}px)`; inp.tx = dx / REACH; inp.ty = dy / REACH; return;
    }
    if (!p.far && Math.hypot(e.clientX - p.x0, e.clientY - p.y0) > (p.b ? SLOP : 4)) { p.far = true; p.x = e.clientX; p.y = e.clientY; }
    if (p.far) { inp.mx += (e.clientX - p.x) * LOOK; inp.my += (e.clientY - p.y) * LOOK; p.x = e.clientX; p.y = e.clientY; }
  }
  up(e) {
    const p = this.on.get(e.pointerId), inp = this.input; if (!p) return; this.on.delete(e.pointerId);
    if (p.stick) { inp.tx = inp.ty = 0; this.stick.classList.remove('on'); this.stick.style.left = this.stick.style.top = this.nub.style.transform = ''; }
    else if (p.b) { if (![...this.on.values()].some(q => q.b === p.b)) { inp.keys.delete(p.k); p.b.classList.remove('on'); } }
    else if (e.type === 'pointerup' && !p.far && performance.now() - p.t < 220) { const now = performance.now(); if (now - this.tap < 350) { inp.taps.add('touch-center'); this.tap = 0; } else this.tap = now; }
  }
}
