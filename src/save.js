// One key, one snapshot. Every change re-reads the latest save, applies itself and writes
// the whole thing back in a single synchronous step, so two open tabs can't lose pearls.
import { SKILLS } from './data.js';
const KEY = 'squidcrab.save';
const fresh = () => ({ v: 1, rev: 0, pearls: 0, skills: {}, moons: {}, heroes: ['crab', 'cuttle'], cleared: [], hints: {}, hero: 'crab', at: { level: 'kelp' }, clams: {}, best: {}, rough: {}, ended: false, seen: {}, quests: {}, chart: [], set: { music: .6, sfx: .8, sens: 1, invert: false, follow: null, rough: false, skin: 0, fov: 62, shake: 1, rumble: true, text: 1, keys: {}, flash: !globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches, tier: 'auto', full: true } });
export class Save {
  constructor() { this.s = fresh(); this.ok = true; const r = this.read(); if (r) this.s = r; globalThis.addEventListener?.('storage', e => { if (e.key === KEY) { const n = this.read(); if (n && n.rev > this.s.rev) { this.s = n; this.onchange?.(); } } }); }
  read() { try { const d = JSON.parse(localStorage.getItem(KEY)); if (d?.v !== 1) return null; const f = fresh(); if (typeof d.at?.level === 'number') d.at.level = ['kelp', 'mangrove', 'reef', 'trench'][d.at.level] || 'kelp'; /* older saves counted levels by number */ if (!d.clams) d.clams = d.at?.check >= 0 ? { [d.at.level]: { check: d.at.check, pearls: 0 } } : {}; /* and kept one checkpoint for the whole sea */ return { ...f, ...d, set: { ...f.set, ...d.set } }; } catch { return null; } }
  /** Apply `fn` to the newest save. Return false from `fn` to back out. */
  commit(fn) { const cur = this.read(), base = structuredClone(cur && cur.rev > this.s.rev ? cur : this.s); if (fn(base) === false) return false; base.rev++; this.s = base; try { localStorage.setItem(KEY, JSON.stringify(base)); this.ok = true; } catch { this.ok = false; } return true; }
  cost(k) { return SKILLS[k].cost[this.s.skills[k] || 0]; }
  buy(k) { return this.commit(s => { const n = s.skills[k] || 0, c = SKILLS[k].cost[n]; if (n >= SKILLS[k].max || s.pearls < c || (SKILLS[k].who && !s.heroes.includes(SKILLS[k].who))) return false; s.pearls -= c; s.skills[k] = n + 1; }); }
  wipe() { const set = this.s.set; this.commit(s => { const f = fresh(); for (const k in f) if (k !== 'rev') s[k] = f[k]; s.set = set; }); }
}
