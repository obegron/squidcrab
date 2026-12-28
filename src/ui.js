// HUD and menus. Plain DOM, driven by the same input as the game so a pad works everywhere.
import * as THREE from 'three';
import { KIND, HEROES, HERO_IDS, SKILLS, POWERS, HINTS, GIFTS, SKINS } from './data.js';
import { LEVELS, isOpen } from './levels.js';
const required = LEVELS.filter(l => !l.last && !l.optional);
const splinters = save => required.filter(l => save.cleared.includes(l.id)).length;
const byId = id => Math.max(0, LEVELS.findIndex(l => l.id === id));
import { TIERS } from './gfx.js';
import { LABEL, CAN_TURN, Input } from './input.js';
import { V } from './flora.js';
import { FRIENDS, SCENES } from './story.js';
import { party } from './friends.js';

const $ = id => document.getElementById(id), hex = c => '#' + c.toString(16).padStart(6, '0');
const SCREENS = ['title', 'pause', 'levels', 'skills', 'settings', 'controls', 'win', 'ending', 'log', 'clams', 'coop'];
const clock = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`, many = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const HEART = 'M15 27C5 20 1.5 14.5 2.6 9 3.7 3.5 11 2 15 8c4-6 11.3-4.5 12.4 1C28.5 14.5 25 20 15 27Z';
export class UI {
  constructor(game) {
    this.game = game; this.stack = []; this.faces = {}; this.tt = this.ht = this.bt = 0; this.rep = 0; this.hq = []; // tips waiting for the one on screen
    document.addEventListener('click', e => { const b = e.target.closest('button'); if (b) this.act(b); });
    $('scene').addEventListener('click', e => { if (e.target.closest('button') || !game.scene.on) return; if (game.input.device === 'key') game.input.lock(); game.scene.press(); });
    addEventListener('keydown', e => { if (this.top && (e.code === 'Enter' || e.code === 'Space') && e.target.tagName === 'BUTTON') e.preventDefault(); });
    document.addEventListener('mouseover', e => { const b = e.target.closest?.('button'); if (b && this.top && game.input.device === 'key') b.focus({ preventScroll: true }); });
    $('setlist').addEventListener('input', e => { const k = e.target.dataset.set; if (k) { game.save.s.set[k] = +e.target.value; if (k !== 'text') game.applySettings(); } }); // the text size waits until you let go, or the slider would move under the mouse
    $('setlist').addEventListener('change', () => { game.save.commit(s => { s.set = { ...game.save.s.set }; }); game.applySettings(); });
  }
  /** Real portraits, rendered once from the actual models. */
  portraits() {
    const g = this.game.gfx, r = g.r, P = this.game.player, sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .1, 50), sun = new THREE.DirectionalLight(0xffffff, 3.6); sun.position.set(2, 4, 4); sc.add(sun, new THREE.HemisphereLight(0xbfeaff, 0x3a5a60, 2.4)); r.setPixelRatio(1); r.setSize(384, 384, false);
    const bg = { crab: 0x0e5f6b, cuttle: 0x5a3f8a, mantis: 0x8a3f2e, puffer: 0x1c5f95 }; for (const id of HERO_IDS) { const m = P.models[id], seen = m.g.visible; g.scene.remove(m.g); sc.add(m.g); m.g.visible = true; m.g.position.set(0, 0, 0); m.g.rotation.y = 0; const s = { pos: V(), vel: V(), yaw: 0, speed: 0, vy: 0, grounded: true, turn: 0, atk: -1, combo: 0, charge: 0, dash: 0, under: () => 0 }; for (let i = 0; i < 30; i++) m.update(.03, s); const z = { crab: [.72, 5.1], cuttle: [.95, 4.5], mantis: [.86, 4], puffer: [.82, 3.5] }[id]; cam.position.set(1.5, z[0] + 1.1, z[1]); cam.lookAt(0, z[0], .15); r.setClearColor(bg[id], 1); r.render(sc, cam); this.faces[id] = r.domElement.toDataURL('image/png'); m.g.visible = seen; g.scene.add(m.g); if (m.legs) for (const l of m.legs) l.foot = null; } r.setClearColor(0, 1); g.resize();
  }
  /** The same for whoever lives in this dive. */
  friend(f) {
    const g = this.game.gfx, r = g.r, sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .1, 50), sun = new THREE.DirectionalLight(0xffffff, 3.6); sun.position.set(2, 4, 4); sc.add(sun, new THREE.HemisphereLight(0xbfeaff, 0x3a5a60, 2.4)); const m = f.g, [y, z, d] = { tove: [1.05, 1.3, 3], knut: [.85, 0, 4.4], bo: [1.05, 0, 4], rio: [0, 1.1, 4.2], pla: [0, .8, 4.6], hugo: [1.75, .2, 3.4], dipa: [.1, .1, 4.8], otto: [.95, 0, 4.2], eira: [.75, 0, 3.8], fia: [1.2, 0, 4], kare: [.8, .3, 4.6], sture: [.05, .5, 4.4], pontus: [1.2, 0, 4.6], polly: [.05, .1, 3.9], nestor: [.1, .1, 4.6], lyra: [.65, .6, 3.8], kleito: [1.2, 0, 4.2], hana: [.3, .4, 4.4], ebba: [1, .1, 4.4], pula: [1.1, .8, 4] }[f.def.id]; r.setPixelRatio(1); r.setSize(384, 384, false); sc.add(m); m.position.set(0, 0, 0); m.rotation.set(0, 0, 0); cam.position.set(d * .42, y + d * .16, z + d * .9); cam.lookAt(0, y, z); r.setClearColor(0x1c6a6e, 1); r.render(sc, cam); this.faces.friend = this.faces[f.def.id] = r.domElement.toDataURL('image/png'); this.faces.boss = ''; this.game.world.g.add(m); r.setClearColor(0, 1); g.resize();
  }
  /** The boss, cut out of the frame that was just drawn. */
  snap(cv) { const c = document.createElement('canvas'), n = Math.min(cv.width, cv.height) * .8; c.width = c.height = 384; c.getContext('2d').drawImage(cv, (cv.width - n) / 2, (cv.height - n) / 2, n, n, 0, 0, 384, 384); this.faces.boss = c.toDataURL('image/png'); }
  // ---- talking ----
  talk(on) { $('scene').hidden = !on; document.body.classList.toggle('scene', on); this.sk = null; if (on) { document.activeElement?.blur(); $('banner').className = ''; this.bt = 0; } }
  line(who, text) { const g = this.game, id = g.world.def.id, name = who === 'friend' ? g.friends.def.name : who === 'boss' ? SCENES[id].small : HEROES[who]?.name || '', f = this.faces[who]; $('sayname').textContent = name; $('sayname').hidden = !name; $('sayface').hidden = !f; if (f) $('sayface').src = f; $('said').classList.toggle('told', !who); $('saytext').innerHTML = '<span></span><i></i>'; this.words = text; this.spell(0); }
  spell(n) { const [a, b] = $('saytext').children; a.textContent = this.words.slice(0, n); b.textContent = this.words.slice(n); $('saynext').style.opacity = n < this.words.length ? 0 : 1; }
  offer(o) { const e = $('use'), I = o?.pad || this.game.input, t = o ? I.device + o.text : ''; if (t === this.lo) return; this.lo = t; e.hidden = !o; if (o) e.innerHTML = `<kbd>${I.label('attack')}</kbd> ${o.text}`; }
  /** The dive you are standing next to on the map. */
  place(o) {
    const e = $('place'), g = this.game, S = g.save.s; e.hidden = !o; if (!o) return; const d = o.def, m = (S.moons[d.id] || []).filter(Boolean).length, c = g.clam(o.i), q = S.quests[d.id];
    e.innerHTML = `<h2>${d.name}</h2><p>${o.open ? d.blurb : 'Closed. ' + (d.last ? `Beat the main bosses first. ${splinters(S)} of ${required.length} so far` : `Beat ${LEVELS[byId(d.after)].bossName.replace(/^The/, 'the')} in ${LEVELS[byId(d.after)].name} first`)}</p>` + (o.open ? `<p class="how">${[!d.boss ? (o.won ? 'You made it home' : 'No boss and no pearls, only a long way back') : o.won ? `${d.bossName} is beaten` : 'The boss is still down there', d.boss && `${m} of 3 moon shells`, q?.done ? `${FRIENDS[d.id].name} helped` : 'somebody down there needs help', c >= 0 ? `continues at clam ${c + 1}` : ''].filter(Boolean).join(', ')}</p>` : '');
  }
  /** Names over the places near you, and over the one to go to next however far away it is. */
  tags() {
    const g = this.game, W = g.world, e = $('tags'), on = !!W?.chart && !this.top && g.state === 'play'; if (e.hidden === on) e.hidden = !on; if (!on) { if (!W?.chart || g.state === 'load') $('place').hidden = true; return; }
    if (this.tw !== W) { this.tw = W; e.innerHTML = W.dives.map(o => `<span class="${o.next ? 'next' : o.open ? '' : 'shut'}">${o.def.name}</span>`).join(''); }
    const at = g.lead.at, T = this.tv ||= V(), w = innerWidth, h = innerHeight; const put = []; [...W.dives].sort((a, b) => b.next - a.next || a.at.distanceTo(at) - b.at.distanceTo(at)).forEach(o => { const s = e.children[o.i], d = Math.hypot(o.at.x - at.x, o.at.z - at.z); T.copy(o.at).y += 5.4; T.project(g.gfx.cam); let see = T.z < 1 && Math.abs(T.x) < .87 && Math.abs(T.y) < .9 && !(T.x < -.55 && T.y > .7) && d > 13 && (o.next || d < 52); if (see) { const X = T.x * w / 2, Y = T.y * h / 2; if (put.some(q => Math.abs(q[0] - X) < w * .13 && Math.abs(q[1] - Y) < h * .045)) see = false; else put.push([X, Y]); } s.style.opacity = see ? o.next ? 1 : Math.min(1, (52 - d) / 14) : 0; if (see) s.style.transform = `translate(${(T.x * .5 + .5) * w}px, ${(.5 - T.y * .5) * h}px) translate(-50%, -100%)`; });
  }
  /** How far down you are, in the dive that is all about that. */
  depth(d) { const e = $('depth'), n = d === null ? '' : Math.max(0, Math.round(d)); if (n === this.dn) return; this.dn = n; e.hidden = n === ''; e.innerHTML = `${n} <small>m</small>`; }
  quest(t) { $('quest').textContent = t; $('quest').hidden = !t; }
  /** Into a dive. The very first time, the story comes first. */
  dive(i, check) { const g = this.game, go = () => g.load(i, check); if (g.save.s.seen.start) return go(); g.save.commit(s => { s.seen.start = true; }); g.opening(go); }
  // ---- screens ----
  get top() { return this.stack[this.stack.length - 1]; }
  show() { this.game.input.grab = this.asking = null; for (const s of SCREENS) $(s).hidden = s !== this.top; const t = this.top; $('hud').hidden = !!t || this.game.state === 'load'; if (!t) { document.activeElement?.blur(); return; } this.fill(t); ($(t).querySelector('[data-first]') || $(t).querySelector('button, input'))?.focus({ preventScroll: true }); }
  open(s) { if (s !== this.top) this.stack.push(s); this.show(); }
  back() { if (this.stack.length > 1) { this.stack.pop(); this.game.sound.play('ui'); this.show(); } else if (this.top === 'pause') this.game.resume(); }
  title() {
    const sound = this.game.sound;
    sound.song('chart');
    sound.start();
    this.stack = ['title']; $('load').classList.add('out'); $('banner').className = ''; this.show(); }
  play() { this.stack = []; $('load').classList.add('out'); this.show(); }
  loading(def, p) { const l = $('load'); if (p < 1) l.classList.remove('out'); $('loadname').textContent = this.game.loadAs || 'Diving to ' + def.name; $('loadbar').style.transform = `scaleX(${p})`; $('hud').hidden = true; this.stack = []; for (const s of SCREENS) $(s).hidden = true; $('hint').hidden = true; }
  btn(a, t, x = '') { return `<button data-act="${a}" ${x}>${t}</button>`; }
  fill(t) {
    const g = this.game, S = g.save.s;
    if (t === 'title') { const L = LEVELS[byId(S.at.level)], go = Object.keys(S.clams).length || S.cleared.length; $('titlenav').innerHTML = (S.at.map ? this.btn('map', 'Continue on the map') : this.btn('play', go ? 'Continue in ' + L.name : 'Play') + (go ? this.btn('map', 'Open the map') : '')) + this.btn('levels', 'Choose a dive') + this.duo() + this.btn('skills', 'Skills') + this.btn('log', 'Logbook') + this.btn('controls', 'Controls') + this.btn('settings', 'Settings'); }
    if (t === 'coop') { this.picks = []; this.seats(); }
    if (t === 'log') this.log(); if (t === 'clams') this.clams();
    if (t === 'pause' && g.world.chart) $('pausenav').innerHTML = this.btn('resume', 'Keep going') + this.btn('levels', 'Choose a dive from a list') + this.duo() + this.btn('skills', 'Skills') + this.btn('log', 'Logbook') + this.btn('controls', 'Controls') + this.btn('settings', 'Settings') + this.btn('home', 'Title screen');
    else if (t === 'pause') $('pausenav').innerHTML = this.btn('resume', 'Keep going') + (g.bossDone ? this.btn('clams', 'Go back to a clam') + this.btn('finish', g.player.dry() ? 'Leave the beach' : 'Finish this dive') : '') + this.duo() + this.btn('skills', 'Skills') + this.btn('log', 'Logbook') + this.btn('controls', 'Controls') + this.btn('settings', 'Settings') + (g.bossDone ? '' : this.btn('check', 'Return to the last clam')) + (g.bossDone ? '' : g.check >= 0 ? this.btn('again', g.player.dry() ? 'Start this level over' : 'Start this dive over') : '') + (g.bossDone ? '' : this.btn('quit', 'Leave for the map'));
    if (t === 'levels') $('levelgrid').innerHTML = LEVELS.map((l, i) => { const open = isOpen(l, S), m = (S.moons[l.id] || []).filter(Boolean).length, p = l.pal; return `<button data-act="level" data-i="${i}" aria-disabled="${!open}" style="--g:linear-gradient(${hex(p.glow)}, ${hex(p.mid)} 45%, ${hex(p.deep)})">${l.name}${l.optional ? ' · Bonus dive' : ''}<span>${open ? l.blurb : 'Beat ' + (l.last ? `the main bosses first. ${splinters(S)} of ${required.length} so far` : LEVELS[byId(l.after)].bossName.replace(/^The/, 'the') + ' first')}</span><span>${l.boss ? `${m} of 3 moon shells` : S.cleared.includes(l.id) ? 'You made it home' : 'No boss and no pearls'}${S.quests[l.id]?.done ? `, ${FRIENDS[l.id].name} helped` : ''}${S.rough[l.id] ? ', beaten in rough water' : S.cleared.includes(l.id) ? ', boss beaten' : ''}${S.best[l.id] ? `. Best time ${clock(S.best[l.id].t)}, fewest hits ${S.best[l.id].hits}` : ''}${g.clam(i) >= 0 ? '. Continues at clam ' + (g.clam(i) + 1) : ''}</span></button>`; }).join('');
    if (t === 'levels') $('levelopts').innerHTML = S.cleared.length ? `<div class="row"><span>Rough water<small>For dives whose boss you have beaten. Everything is tougher, clams don’t heal, and pearls count double.</small></span><button data-act="rough">${S.set.rough ? 'On' : 'Off'}</button></div>` : '';
    if (t === 'skills') this.skills();
    if (t === 'settings') { const s = S.set, r = (k, n, a, b, st) => `<label class="row">${n}<input type="range" id="set-${k}" data-set="${k}" min="${a}" max="${b}" step="${st}" value="${s[k]}"></label>`, b = (k, n, v) => `<div class="row"><span>${n}</span><button data-act="toggle" data-k="${k}">${v}</button></div>`; $('setlist').innerHTML = r('music', 'Music', 0, 1, .1) + r('sfx', 'Effects', 0, 1, .1) + r('sens', 'Camera speed', .3, 2.5, .1) + r('text', 'Text and menu size', .8, 1.5, .1) + r('fov', 'Field of view', 50, 90, 2) + r('shake', 'Camera shake', 0, 1, .1) + (g.input.pad ? b('rumble', 'Gamepad vibration', s.rumble ? 'On' : 'Off') : '') + b('follow', 'Camera turns by itself', ['Off', 'A little', 'A lot'][g.follow]) + b('invert', 'Invert camera up and down', s.invert ? 'On' : 'Off') + b('flash', 'Impact flashes', s.flash ? 'On' : 'Off') + (CAN_TURN && g.input.device === 'touch' ? b('full', 'Play full screen, sideways', s.full ? 'On' : 'Off') : '') + b('tier', 'Graphics', s.tier === 'auto' ? 'Automatic' : TIERS[s.tier].name) + `<div class="row"><span>Erase all progress</span><button data-act="wipe">${this.sure ? 'Press again to erase' : 'Erase'}</button></div>`; }
    if (t === 'controls') this.controls();
  }
  /** Two can play wherever there is room for a second pair of hands. */
  duo() { const g = this.game; return g.pair ? this.btn('solo', 'Play alone') : g.input.device === 'touch' && !g.input.pad ? '' : this.btn('coop', 'Two players'); }
  /** Who holds what. Each player presses something, and that is what they play with. */
  seats() { const P = this.picks, name = s => s === 'key' ? 'Keyboard and mouse' : 'Gamepad ' + (s + 1); $('seats').innerHTML = ['Player one', 'Player two'].map((n, i) => `<li class="${i < P.length ? 'done' : i === P.length ? 'now' : ''}"><h3>${n}</h3>${i < P.length ? name(P[i]) : i > P.length ? 'Waiting' : 'Press ' + (P.includes('key') ? 'the bottom button (A or ✕) on a gamepad' : `Space on the keyboard, or the bottom button (A or ✕) on ${P.length ? 'another' : 'a'} gamepad`)}</li>`).join(''); }
  seating() {
    const g = this.game, inp = g.input; if (inp.hit('back')) return this.back(); for (const s of inp.joins) { if (this.picks.length > 1 || this.picks.includes(s)) continue; this.picks.push(s); g.sound.play('ok'); this.seats(); }
    if (this.picks.length < 2) return; g.join(this.picks); this.back(); if (this.top === 'pause') g.resume(); this.toast('Two players');
  }
  /** On a computer every key is a button: press it, then the key you want instead. */
  controls() {
    const g = this.game; $('resetkeys').hidden = true; { const T = g.input.device === 'touch', k = T ? LABEL.touch : LABEL.key, p = LABEL[g.input.device === 'ps' ? 'ps' : 'pad'], cap = s => s[0].toUpperCase() + s.slice(1), I = g.input, own = g.save.s.set.keys;
      const rows = T ? [['Move', 'move'], ['Look', 'look'], ['Jump, twice in a row', 'jump'], ['Attack', 'attack'], ['Special', 'special'], ['Dash', 'dash'], ['Change hero', 'swap'], ['Skills', 'skills'], ['Camera behind hero', 'Double-tap the right side', 'Press right stick'], ['Pause', 'Top right corner', 'Menu']].map(([n, a, b]) => [n, b ? a : cap(k[a]), b || cap(p[a])])
        : [['Look', 'Mouse', cap(p.look)], ...[['up', 'Forward', p.move], ['down', 'Back', p.move], ['left', 'Left', p.move], ['right', 'Right', p.move], ['jump', 'Jump, twice in a row', p.jump], ['attack', 'Attack', p.attack], ['special', 'Special', p.special], ['dash', 'Dash', p.dash], ['prev', 'Previous hero', p.swap.split(' / ')[0]], ['next', 'Next hero', p.swap.split(' / ')[1]], ['center', 'Camera behind hero', 'Press right stick'], ['skills', 'Skills', p.skills], ['pause', 'Pause', 'Menu']].map(([a, n, b]) => [n, `<button data-act="key" data-k="${a}" aria-label="${n}: ${I.names[a]}. Change">${this.asking === a ? 'Press a key…' : I.names[a]}</button>${I.also(a).length ? `<small>or ${I.also(a).join(', ')}</small>` : ''}`, b])];
      $('keys').innerHTML = `<tr><th></th><th>${T ? 'Touch' : 'Keyboard and mouse'}</th><th>Gamepad</th></tr>` + rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join(''); $('keynote').textContent = T ? '' : this.asking ? 'Press the key or mouse button you want, or Esc to leave it as it was.' : 'Choose a key to change it.'; $('resetkeys').hidden = T || !Object.keys(own).length; }
  }
  skills() {
    const g = this.game, S = g.save.s, foc = document.activeElement?.dataset?.k, by = {}; $('skillpearls').textContent = g.pearls; for (const k in SKILLS) (by[SKILLS[k].who || 'all'] ||= []).push(k); const from = { mantis: 'the Urchin Baron', puffer: 'Mudjaw' };
    const own = Object.keys(GIFTS).filter(k => S.cleared.includes(k)), sets = g.sets, next = SKINS.find(k => k.need > sets), extra = `<button data-act="skin"><em>${SKINS[S.set.skin].name}</em>Colours<span>${many(sets, 'full set')} of moon shells.${next ? ` ${next.name} at ${next.need}` : ''}</span></button>` + (own.length ? `<ul class="gifts">${own.map(k => `<li>${GIFTS[k].name}<small>${GIFTS[k].text}</small></li>`).join('')}</ul>` : '');
    $('skillgrid').innerHTML = ['all', ...HERO_IDS].map(w => { const H = HEROES[w], open = !H || S.heroes.includes(w), head = H ? `<h3><img src="${this.faces[w]}" alt="" style="${open ? '' : 'filter:brightness(.15)'}"><span>${open ? H.name : 'Unknown'}<small>${open ? H.kind : 'Beat ' + from[w]}</small></span></h3>` : '<h3>Everyone</h3>'; return `<div>${head}${by[w].map(k => { const s = SKILLS[k], n = S.skills[k] || 0, done = n >= s.max; return `<button data-act="buy" data-k="${k}" class="${done ? 'done' : ''}" aria-disabled="${!done && (!open || g.pearls < s.cost[n])}"><em>${done ? 'Learned' : s.cost[n]}</em>${s.name}${s.max > 1 ? ` ${n}/${s.max}` : ''}<span>${s.text}</span></button>`; }).join('')}${H ? '' : extra}</div>`; }).join(''); if (foc) $('skillgrid').querySelector(`[data-k=${foc}]`)?.focus({ preventScroll: true });
  }
  /** What you know so far: who the bosses were, and whom you have helped. */
  log() {
    const S = this.game.save.s, won = splinters(S), help = Object.keys(FRIENDS).filter(k => S.quests[k]?.done).length; $('logtop').textContent = `${won} of ${required.length} splinters found, ${help} of ${LEVELS.length} friends helped, and ${S.chart.length} of 4 treasures dug up on the map.` + (help < KIND ? ` Help ${KIND} friends for one more heart.` : '');
    $('loglist').innerHTML = (this.game.world?.pages || []).map(p => `<li class="page"><h3>${p.title}</h3>${p.text.map(t => `<p>${t}</p>`).join('')}</li>`).join('') + LEVELS.map(l => { const q = S.quests[l.id], F = FRIENDS[l.id], beat = S.cleared.includes(l.id); if (!isOpen(l, S)) return ''; return `<li><h3>${l.name}</h3><p>${beat ? SCENES[l.id].lore : l.blurb}</p><p class="pal">${q?.done ? `You helped ${F.name}.` : q?.met || q?.got?.some(Boolean) ? `${F.name}, ${F.kind[0].toLowerCase() + F.kind.slice(1)}, needs you. ${F.thing}: ${F.type === 'lead' ? (q.got?.[0] ? 'found' : 'still lost') : `${(q.got || []).filter(Boolean).length} of 3`}.` : 'Somebody here could use some help.'}</p></li>`; }).join(''); $('lognav').innerHTML = (this.stack[0] === 'title' ? this.btn('retell', 'Watch the beginning again') + (S.ended ? this.btn('reend', 'Watch the end again') : '') : '') + this.btn('back', 'Back');
  }
  clams() { const g = this.game, F = g.friends, n = { find: 'something for ' + F.def.name, free: 'somebody to free', lead: F.def.thing }[F.def.type]; $('clamlist').innerHTML = g.left().map((e, k) => { const L = [e.pearls && many(e.pearls, 'pearl'), e.moons && 'a moon shell', e.wants && n].filter(Boolean); return `<button data-act="travel" data-i="${e.i}">${e.i < 0 ? 'The start' : 'Clam ' + k}<span>${L.length ? L.join(', ') + ' left' : 'Nothing left'}</span></button>`; }).join(''); }
  refresh() { if (this.top) this.fill(this.top); }
  act(b) {
    const g = this.game, a = b.dataset.act; if (b.getAttribute('aria-disabled') === 'true') { g.sound.play('no'); return; } g.sound.play('ok'); if (a !== 'wipe') this.sure = false; if (['play', 'level', 'resume', 'next', 'again', 'travel', 'map'].includes(a)) g.input.full();
    ({
      reload: () => location.reload(), low: () => { g.save.commit(s => { s.set.tier = 0; }); location.reload(); },
      play: () => { g.input.lock(); const i = byId(g.save.s.at.level); this.dive(i, g.clam(i)); }, level: () => this.dive(+b.dataset.i, g.clam(+b.dataset.i)), skip: () => { if (g.scene.on) g.scene.stop(); g.input.lock(); }, finish: () => g.win(), travel: () => g.travel(+b.dataset.i), retell: () => g.opening(() => g.load(byId(g.save.s.at.level), -1, true).then(() => this.title())), reend: () => g.finale(() => this.title()), resume: () => g.resume(), solo: () => { g.part(); this.show(); }, back: () => this.back(), quit: () => g.chart(), map: () => { g.input.lock(); g.chart(); }, check: () => { g.respawn(); g.resume(); }, next: () => { const i = g.onward; g.load(i, g.clam(i)); }, ending: () => g.finale(() => this.ending()),
      rough: () => { g.save.commit(s => { s.set.rough = !s.set.rough; }); this.fill('levels'); $('levelopts').querySelector('button').focus(); },
      key: () => { const k = b.dataset.k, show = () => { this.controls(); $('keys').querySelector(`[data-k=${k}]`)?.focus({ preventScroll: true }); }; this.asking = k; show(); setTimeout(() => { if (this.asking !== k) return; g.input.grab = (c, n) => { this.asking = null; if (c) { g.save.commit(s => { s.set.keys = Input.moved(s.set.keys, k, c, n); }); g.applySettings(); g.sound.play('ok'); } this.hd = null; if (this.top === 'controls') show(); }; }, 0); },
      resetkeys: () => { g.save.commit(s => { s.set.keys = {}; }); g.applySettings(); this.hd = null; this.controls(); $('keys').querySelector('button')?.focus(); },
      skin: () => { const n = SKINS.filter(k => k.need <= g.sets).length; g.save.commit(s => { s.set.skin = (s.set.skin + 1) % n; }); g.applySettings(); this.portraits(); this.hero(); this.skills(); $('skillgrid').querySelector('[data-act=skin]').focus({ preventScroll: true }); }, again: () => g.load(g.level), surface: () => this.title(), home: () => g.load(byId(g.save.s.at.level), -1, true).then(() => this.title()),
      buy: () => { g.bank(); if (g.save.buy(b.dataset.k)) { g.sound.play('buy'); if (b.dataset.k === 'shell') { for (const p of g.heroes) if (p.hp > .001) p.hp++; this.hearts(); } this.skills(); if (!g.save.ok) this.toast('Learned, but this browser won’t keep it after you close the tab'); } else g.sound.play('no'); },
      toggle: () => { const k = b.dataset.k; const f = g.follow; g.save.commit(s => { if (k === 'follow') s.set.follow = (f + 1) % 3; else if (k === 'tier') { const o = ['auto', 0, 1, 2, 3]; s.set.tier = o[(o.indexOf(s.set.tier) + 1) % o.length]; } else s.set[k] = !s.set[k]; }); g.applySettings(); this.fill('settings'); $('setlist').querySelector(`[data-k=${k}]`).focus(); },
      wipe: () => { if (!this.sure) { this.sure = true; this.fill('settings'); $('setlist').querySelector('[data-act=wipe]').focus(); return; } this.sure = false; g.pending = 0; g.save.wipe(); g.load(0, -1, true).then(() => this.title()); },
    })[a]?.() ?? (['levels', 'coop', 'skills', 'settings', 'controls', 'log', 'clams'].includes(a) && this.open(a));
  }
  win(r) {
    const g = this.game, S = g.save.s, def = g.world.def, H = HEROES[r.hero], G = GIFTS[r.gift], m = (S.moons[def.id] || []).filter(Boolean).length, best = r.old && r.t !== null ? (r.t < r.old.t ? ' A new best.' : ` Your best is ${clock(r.old.t)}.`) : ''; $('wintitle').textContent = def.boss ? def.bossName + ' is beaten' : 'Back in the sea';
    const left = g.left().reduce((n, e) => n + e.pearls, 0); $('winbody').innerHTML = `<p>${r.t !== null ? `${clock(r.t)} from start to finish, hit ${many(r.hits, 'time')}.${best} ` : ''}${def.boss ? `${many(g.stats.pearls, 'pearl')} gathered, and ${m} of 3 moon shells found here.` : 'All the way through town, and nobody saw a thing.'}${S.quests[def.id]?.done ? ` You helped ${FRIENDS[def.id].name}.` : ` ${FRIENDS[def.id].name} still needs you.`}${left ? ` You left ${many(left, 'pearl')} behind.` : ''}</p>` + (H ? `<div class="new"><img src="${this.faces[r.hero]}" alt=""><div><h3>${H.name} joins you</h3><p>${H.kind}. ${H.text}</p></div></div>` : '') + (G ? `<div><h3>You take the prize: ${G.name}</h3><p>${G.text}</p></div>` : '');
    $('winnav').innerHTML = (r.over ? this.btn('ending', 'Swim home') : g.world.whirl && r.next >= 0 ? this.btn('next', 'Dive to ' + LEVELS[r.next].name) : '') + this.btn('map', 'Back to the map') + this.btn('skills', 'Spend pearls') + this.btn('levels', 'Choose a dive') + this.btn('home', 'Title screen') + this.btn('again', 'Play it again'); this.stack = ['win']; this.show();
  }
  /** Every boss beaten: the whole crew, back where it started. */
  ending() {
    const g = this.game; g.save.commit(s => { s.ended = true; }); const S = g.save.s, B = LEVELS.map(l => S.best[l.id]), timed = B.filter(Boolean), moons = LEVELS.reduce((n, l) => n + (S.moons[l.id] || []).filter(Boolean).length, 0), row = (a, b) => `<dt>${a}</dt><dd>${b}</dd>`; $('load').classList.add('out'); $('banner').className = '';
    $('endbody').innerHTML = `<p>The kelp is growing back, the lamp is lit in the trench again, and Skadi has decided that home can be anywhere the others are.</p><dl>${row('Bosses beaten', S.cleared.length)}${row('Moon shells', `${moons} of ${LEVELS.filter(l => l.boss).length * 3}`)}${row('Friends helped', `${Object.values(S.quests).filter(q => q.done).length} of ${LEVELS.length}`)}${row('Skills learned', Object.values(S.skills).reduce((a, b) => a + b, 0))}${timed.length ? row(timed.length === LEVELS.length ? 'Every dive, best times' : `Best times, ${many(timed.length, 'dive')}`, clock(timed.reduce((n, b) => n + b.t, 0))) : ''}</dl><p>${moons < LEVELS.filter(l => l.boss).length * 3 ? 'There are still moon shells down there. ' : ''}Rough water is waiting under “Choose a dive”.</p>`; party(g);
    $('endnav').innerHTML = this.btn('surface', 'Back to the title'); this.stack = ['ending']; g.sound.play('win'); this.show();
  }
  // ---- hud ----
  hearts() { const H = this.game.heroes; $('who2').hidden = H.length < 2; $('hud').classList.toggle('duo', H.length > 1); H.forEach((p, i) => { const k = i ? '2' : '', n = p.maxHp, h = Math.max(0, p.hp); $('who' + k).classList.toggle('out', h <= .001); $('hearts' + k).innerHTML = Array.from({ length: n }, (_, i) => { const f = Math.max(0, Math.min(1, h - i)); return `<svg viewBox="0 0 30 30"><path d="${HEART}" fill="#05222b" stroke="#f3f7ea" stroke-width="2"/><path d="${HEART}" fill="#ff5f6b" style="clip-path:inset(0 ${100 - f * 100}% 0 0)"/></svg>`; }).join(''); $('hearts' + k).classList.toggle('low', h <= 1.3); $('hearts' + k).setAttribute('aria-label', `${Math.ceil(h)} of ${n} hearts`); }); }
  hero() { this.game.heroes.forEach((p, i) => { const f = $(i ? 'face2' : 'face'); f.src = this.faces[p.id]; f.style.boxShadow = `0 0 0 4px ${p.hero.color}, 0 4px 14px rgb(0 20 28 / .5)`; }); }
  noTide(p) { const t = $(p === this.game.heroes[1] ? 'tide2' : 'tide'); t.classList.remove('no'); void t.offsetWidth; t.classList.add('no'); }
  boss(b) { const e = $('bossbar'); if (!b || b.dead) { e.hidden = true; return; } if (e.hidden) { e.hidden = false; e.firstElementChild.textContent = b.name || this.game.world.def.bossName; } for (const i of e.querySelectorAll('i')) i.style.transform = `scaleX(${Math.max(0, b.hp / b.max)})`; }
  toast(t, key) { if (key && this.tk === key && this.tt > 1.2) return; this.tk = key; $('toast').textContent = t; $('toast').className = 'on'; this.tt = 2.6; }
  hint(k, again) { const g = this.game; if ((g.save.s.hints[k] && !again) || this.hk === k || this.hq.includes(k)) return; if (this.hk) { this.hq.push(k); return; } g.save.commit(s => { s.hints[k] = true; }); this.hk = k; this.ht = 7; this.hd = null; }
  /** No longer worth saying. */
  drop(k) { this.hq = this.hq.filter(q => q !== k); if (this.hk === k) this.ht = 0; }
  /** Nothing said, nothing waiting to be said. */
  quiet() { this.hk = null; this.hq = []; $('hint').hidden = true; }
  banner(h, p, foe) { const b = $('banner'); b.querySelector('h2').textContent = h; b.querySelector('p').textContent = p; b.className = 'on' + (foe ? ' foe' : ''); this.bt = foe ? 3.4 : 3.8; }
  frame(dt) {
    const g = this.game, inp = g.input;
    this.tags(); if (this.tt > 0 && (this.tt -= dt) <= 0) $('toast').className = ''; if (this.bt > 0 && (this.bt -= dt) <= 0) $('banner').className = '';
    if (g.state === 'play' && g.player.dry()) this.drop('sea');
    if (this.hk) { if (!this.top) this.ht -= dt; if (this.hk === 'move' && g.state === 'play' && g.player.s > 13) this.ht = Math.min(this.ht, .6); if (this.hq.length) this.ht = Math.min(this.ht, 4.2); /* make way for the next */ if (this.hd !== inp.device) { this.hd = inp.device; $('hint').innerHTML = HINTS[this.hk].replace(/\{(\w+)\}/g, (_, a) => `<kbd>${inp.label(a)}</kbd>`); } $('hint').hidden = !!this.top || g.state === 'load'; if (this.ht <= 0) { this.hk = null; $('hint').hidden = true; if (this.hq.length) this.hint(this.hq.shift(), true); } }
    if (!this.top && g.world) { g.heroes.forEach((p, i) => { const k = i ? '2' : ''; $('tide' + k).firstElementChild.style.transform = `scaleX(${p.tide / 100})`; const w = Object.entries(p.power).map(([k, t]) => `<span style="--c:${hex(POWERS[k].color)}">${t > 1e6 ? POWERS[k].name : Math.ceil(t)}</span>`).join(''); this.lw ||= []; if (w !== this.lw[i]) $('powers' + k).innerHTML = this.lw[i] = w; }); if (this.lp !== g.pearls) $('pearls').textContent = this.lp = g.pearls; $('bossbar').classList.toggle('open', !!(g.boss?.vul || g.enemies?.some(e => e.alive && e.vul))); }
    if (this.top === 'title') {
      const touch = inp.device === 'touch', sound = g.sound;
      let t = inp.pad ? 'Gamepad connected.' : touch ? 'Plays with touch or a gamepad. Runs best on a recent high-end phone or tablet.' + (innerWidth < innerHeight ? ' Turn your phone sideways for a wider view.' : '') : 'Plays with a gamepad, or keyboard and mouse.';
      if (!sound.vol.music) t = 'Music is muted. Turn it up in Settings.';
      else if (sound.c && sound.c.state !== 'running') t = touch ? 'Tap the background for music.' : 'Click the background or press M for music.';
      if ($('mode').textContent !== t) $('mode').textContent = t;
    }
    if (g.state === 'scene' && this.sk !== inp.device) { this.sk = inp.device; $('skip').innerHTML = inp.device === 'touch' ? 'Skip' : `Skip <kbd>${inp.label('skills')}</kbd>`; $('saynext').innerHTML = inp.device === 'touch' ? 'Tap to go on' : `<kbd>${inp.label('jump')}</kbd>`; }
    if (this.top === 'pause') { const t = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); if ($('now').textContent !== t) $('now').textContent = t; }
    if (this.top) this.nav(dt);
  }
  nav(dt) {
    const g = this.game, inp = g.input; if (this.top === 'coop') return this.seating(); if (inp.hit('ok')) { const b = document.activeElement; if (b?.tagName === 'BUTTON' && $(this.top).contains(b)) { this.act(b); return; } } if (inp.hit('back') || (this.top === 'pause' && inp.hit('pause'))) { this.back(); return; }
    let x = 0, y = 0; if (inp.now.left || inp.x < -.5) x = -1; else if (inp.now.right || inp.x > .5) x = 1; if (inp.now.up || inp.y < -.5) y = -1; else if (inp.now.down || inp.y > .5) y = 1; if (!x && !y) { this.rep = 0; this.held = false; return; } if (this.rep > 0) { this.rep -= dt; return; } this.rep = this.held ? .13 : .42; this.held = true; const list = [...$(this.top).querySelectorAll('button, input')], c = document.activeElement; if (!list.includes(c)) { list[0]?.focus(); return; }
    if (c.type === 'range' && x) { c.value = +c.value + x * +c.step; c.dispatchEvent(new Event('input', { bubbles: true })); c.dispatchEvent(new Event('change', { bubbles: true })); return; }
    const r = c.getBoundingClientRect(), cx = r.x + r.width / 2, cy = r.y + r.height / 2; let best = null, bd = 1e9; for (const e of list) { if (e === c) continue; const q = e.getBoundingClientRect(), dx = q.x + q.width / 2 - cx, dy = q.y + q.height / 2 - cy, along = y ? dy * y : dx * x, gap = y ? Math.max(0, q.x - r.right, r.x - q.right) : Math.max(0, q.y - r.bottom, r.y - q.bottom); if (along < 6) continue; const d = along + gap * 4 + Math.abs(y ? dx : dy) * .12; if (d < bd) { bd = d; best = e; } } if (best) { best.focus({ preventScroll: false }); best.scrollIntoView({ block: 'nearest' }); g.sound.play('ui'); }
  }
}
