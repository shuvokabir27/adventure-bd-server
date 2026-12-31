// Adventure BD: one player's profile. His money, his cars and his record live here, not on the phone.
import { DurableObject } from 'cloudflare:workers';

export const PRICE = {"erick": 180000, "nosimon": 160000, "cng": 550000, "tractor": 1300000, "trolley": 1650000, "jeep": 1400000, "buggy": 900000, "pickup": 4600000, "offr": 7500000, "mili": 14500000, "monst": 18000000, "sport": 25000000, "olorry": 2400000, "truck": 3800000, "truckc": 4500000, "tipper": 6200000, "army6": 8500000, "inbus": 4200000, "bdbus": 5500000, "jonaki": 12000000, "baluka": 16000000, "probal": 19000000, "megh": 22000000, "jhor": 530000, "raja": 480000, "ghurni": 2800000, "hatch": 2200000, "ecar": 9000000, "muscle": 17000000, "lux": 32000000, "king": 38000000, "sup": 90000000, "hyper": 250000000};
// garages: one to each player, everybody begins with that of Kalapara; the old one is taken back at seven tenths of its price. The same table is in the game (GRG in kuakata.js)
export const GARS = { kalapara: 800000, balia: 900000, pakhi: 1000000, chapli: 1100000, hajip: 1200000, mohi: 2200000, alip: 2500000, town: 3500000, payra: 4000000, kua: 6000000, dashmina: 1100000, betagi: 1200000, mirzaganj: 1200000, amtali: 1400000, dumki: 1500000, nalchity: 1600000, galachipa: 1800000, bakerganj: 2000000, bauphal: 2000000, barguna: 3500000, patuakhali: 4500000, barishal: 9000000 };
const GBACK = .7;
const START = 'wjeep';               // everybody's first car; it can be neither sold nor given away
const WHO = ['man', 'arif', 'sari', 'woman'];
const RATE = 600, BUCKET = 1_500_000;     // taka that can be earned: six hundred a second on the average, saved up to fifteen lakh
const TOP = 999_999_999;
const clean = s => String(s ?? '').normalize('NFC').replace(/[\p{Cc}\p{Cs}<>&"'`\u202a-\u202e\u2066-\u2069]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 16);
const hex = b => [...new Uint8Array(b)].map(v => v.toString(16).padStart(2, '0')).join('');
export const sha = async s => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
export const pidOf = async code => (await sha('adventure-bd:id:' + code)).slice(0, 16);
export const CODE = /^[A-HJ-NP-Z2-9]{16}$/;
const rgb = a => Array.isArray(a) && a.length === 3 && a.every(v => Number.isFinite(v) && v >= 0 && v < 256) ? a.map(v => v | 0) : undefined;
// how a car is dressed; only what the game knows
function look(v) {
  if (!v || typeof v !== 'object') return {}; const o = {}; const a = rgb(v.a), b = rgb(v.b2); if (a) o.a = a; if (b) o.b2 = b;
  if (Number.isInteger(v.nm) && v.nm >= 0 && v.nm < 14) o.nm = v.nm; if (typeof v.tx === 'string') o.tx = v.tx.replace(/[<>&"'`]/g, '').slice(0, 26);
  if (v.cz && typeof v.cz === 'object') { const z = {}; for (const k of Object.keys(v.cz).slice(0, 14)) if (/^[a-z]{1,3}$/.test(k) && Number.isFinite(v.cz[k])) z[k] = v.cz[k]; o.cz = z; } return o;
}

export class Player extends DurableObject {
  constructor(ctx, env) { super(ctx, env); ctx.blockConcurrencyWhile(async () => { this.P = (await ctx.storage.get('P')) || null; }); }
  save() { return this.ctx.storage.put('P', this.P); }
  // for the owner's list: what stands on the profile, without its secrets
  card() { return this.P ? { ...this.view(), at: Math.max(this.P.bt || 0, this.P.t0 || 0) } : null; }
  view() { const { key, bk, bt, sq, ds, hold, ls, sw, ...p } = this.P; return p; }
  async op(pid, key, d, cost) {
    const now = Date.now(); let P = this.P;
    if (d.op === 'new') {
      if (P) return P.key === key ? { p: this.view() } : { e: 'code' };
      const tk = 50_000 + 20 * Math.max(0, Math.min(3000, d.tk | 0));
      this.P = { pid, key, name: clean(d.name) || 'খেলোয়াড়', who: WHO.includes(d.who) ? d.who : 'man', tk, xp: 0, t0: now, cars: { [START]: {} }, sel: START, st: { win: 0, race: 0, km: 0, hit: 0, crash: 0 }, news: [], bk: 200_000, bt: now, sq: 0 };
      await this.save(); return { p: this.view(), nw: 1 };
    }
    if (!P) return { e: 'none' }; if (P.key !== key) return { e: 'code' };
    if (d.op === 'del') { this.P = null; await this.ctx.storage.deleteAll(); return { ok: 1 }; }   // he wants it gone: nothing stays behind
    if (d.op === 'hb') return { p: this.view() };   // still at play, nothing to write
    if (d.op === 'get') { const r = { p: this.view() }; if (P.news.length) { r.p = { ...r.p, news: P.news }; P.news = []; await this.save(); } return r; }
    if (d.op === 'set') { if (d.name !== undefined) P.name = clean(d.name) || P.name; if (WHO.includes(d.who)) P.who = d.who; if (P.cars[d.sel]) P.sel = d.sel; await this.save(); return { p: this.view() }; }
    if (d.op === 'sum') { // what came in and went out on the road since the last time; q counts up, so nothing is counted twice
      const q = d.q | 0; if (q <= P.sq && q > 0) return { p: this.view() }; P.sq = q;
      P.bk = Math.min(BUCKET, P.bk + (now - P.bt) / 1000 * RATE); P.bt = now; const up = Math.floor(Math.max(0, Math.min(P.bk, d.up | 0))), dn = Math.max(0, Math.min(1e8, d.dn | 0)); P.bk -= up;
      P.tk = Math.max(0, Math.min(TOP, P.tk + up - dn)); P.xp += Math.round(up / 100); const s = d.st || {}; P.st.km = Math.round((P.st.km + Math.max(0, Math.min(200, +s.km || 0))) * 100) / 100; P.st.hit += Math.max(0, Math.min(50, s.hit | 0)); P.st.crash += Math.max(0, Math.min(200, s.crash | 0));
      await this.save(); return { p: this.view(), up };
    }
    if (d.op === 'buy') { const c = cost; if (c === undefined || !Object.hasOwn(PRICE, d.k)) return { e: 'car' }; if (P.cars[d.k]) return { e: 'have', p: this.view() }; if (P.tk < c) return { e: 'money', p: this.view() }; P.tk -= c; P.cars[d.k] = { ...look(d.look), pd: c }; P.sel = d.k; await this.save(); return { p: this.view() }; }
    if (d.op === 'gar') { // another garage in exchange for the one he has; pr is the difference he was shown, below nought when he gets money back
      const now_ = Object.hasOwn(GARS, P.gar || '') ? P.gar : 'kalapara'; if (typeof d.id !== 'string' || !Object.hasOwn(GARS, d.id)) return { e: 'op' }; if (d.id === now_) return { e: 'have', p: this.view() };
      const c = GARS[d.id] - Math.floor(GARS[now_] * GBACK); if (d.pr !== c) return { e: 'price', p: this.view() }; if (P.tk < c) return { e: 'money', p: this.view() };
      P.tk = Math.min(TOP, P.tk - c); P.gar = d.id; await this.save(); return { p: this.view() };
    }
    if (d.op === 'look') { if (!P.cars[d.k]) return { e: 'car' }; { const o = P.cars[d.k]; P.cars[d.k] = look(d.look); if (o.pd !== undefined) P.cars[d.k].pd = o.pd; } await this.save(); return { p: this.view() }; }
    if (d.op === 'sell') { if (d.k === START || !P.cars[d.k] || !PRICE[d.k]) return { e: 'car' }; if (this.held(d.k)) return { e: 'hot' }; { const w = this.worth(d.k, P.cars[d.k]); delete P.cars[d.k]; P.tk = Math.min(TOP, P.tk + w); } if (P.sel === d.k) P.sel = START; await this.save(); return { p: this.view() }; }
    if (d.op === 'give') { // money or a car for a friend: first out of here, then in there; back again if it cannot be taken
      const to = String(d.to || ''); if (!/^[0-9a-f]{16}$/.test(to) || to === pid) return { e: 'who' }; const g = {};
      const day = Math.floor((now + 6 * 36e5) / 864e5); if (!P.ds || P.ds.d !== day) P.ds = { d: day, tk: 0 };
      if (d.k) { if (d.k === START || !P.cars[d.k]) return { e: 'car' }; if (this.held(d.k)) return { e: 'hot' }; g.k = d.k; g.look = P.cars[d.k]; delete P.cars[d.k]; if (P.sel === d.k) P.sel = START; }
      else { const n = d.tk | 0; if (n < 100 || n > P.tk) return { e: 'money', p: this.view() }; if (P.ds.tk + n > 1_000_000) return { e: 'day' }; g.tk = n; P.tk -= n; P.ds.tk += n; }
      await this.save(); let r; try { r = await this.env.PLAYER.get(this.env.PLAYER.idFromName(to)).take(P.name, g); } catch { r = { e: 'net' }; }
      if (r.e) { if (g.k) P.cars[g.k] = g.look; else { P.tk += g.tk; P.ds.tk -= g.tk; } await this.save(); return { e: r.e, p: this.view() }; } return { p: this.view(), ok: 1 };
    }
    return { e: 'op' };
  }
  note(n) { this.P.news.push(n); while (this.P.news.length > 12) this.P.news.shift(); }
  async take(from, g) { const P = this.P; if (!P) return { e: 'who' }; if (g.k) { if (P.cars[g.k]) return { e: 'has' }; P.cars[g.k] = g.look || {}; } else P.tk = Math.min(TOP, P.tk + g.tk); this.note({ f: from, k: g.k, tk: g.tk }); await this.save(); return { ok: 1 }; }
  // ---- theft, told by the room alone. While a car is being stolen it can be neither sold nor given away
  // half of what was paid for it: a car that came free or cheap brings no more than that
  worth(k, c) { return Math.floor((Number.isFinite(c?.pd) ? c.pd : PRICE[k]) / 2); }
  held(k) { return (this.P.hold?.[k] || 0) > Date.now(); }
  day() { return Math.floor((Date.now() + 6 * 36e5) / 864e5); }
  tally(f) { const d = this.day(); if (!this.P[f] || this.P[f].d !== d) this.P[f] = { d, n: 0, tk: 0 }; return this.P[f]; }
  async hold(k) { const P = this.P; if (!P) return { e: 'who' }; if (k === START || !P.cars[k] || !Object.hasOwn(PRICE, k)) return { e: 'car' }; if (this.held(k)) return { e: 'hot' }; if (this.tally('ls').n >= 2) return { e: 'safe' }; P.hold = { ...(P.hold || {}), [k]: Date.now() + 12 * 60_000 }; await this.save(); return { ok: 1, look: P.cars[k] }; }
  async free(k) { if (this.P?.hold) { delete this.P.hold[k]; await this.save(); } }
  async may() { return !!this.P && this.tally('sw').n < 3; } // three stolen cars a day at the most
  // the thief got home with it: the car goes, the insurance pays half of its price, twenty lakh a day at the most
  async lose(k) { const P = this.P; if (!P || !P.cars[k] || k === START) return { e: 'car' }; const look = P.cars[k], t = this.tally('ls'), tk = Math.max(0, Math.min(this.worth(k, look), 2_000_000 - t.tk)); delete P.cars[k]; if (P.hold) delete P.hold[k]; if (P.sel === k) P.sel = START; t.n++; t.tk += tk; P.tk = Math.min(TOP, P.tk + tk); await this.save(); return { look, tk }; }
  // he has such a car already: then it brings half its price, ten lakh at the most
  async loot(k, look) { const P = this.P; if (!P) return { e: 'who' }; this.tally('sw').n++; let tk = 0; if (P.cars[k]) { tk = Math.min(this.worth(k, look), 1_000_000); P.tk = Math.min(TOP, P.tk + tk); } else P.cars[k] = look || {}; P.xp += 50; await this.save(); return { tk }; }
  async fine(n) { const P = this.P; if (!P) return 0; const a = Math.min(P.tk, n); P.tk -= a; await this.save(); return a; }
  async pay(n) { const P = this.P; if (!P || !n) return; P.tk = Math.min(TOP, P.tk + n); await this.save(); }
  // the end of a race, told by the room itself; thirty a day bring money
  async race(place, of, sum) { const P = this.P; if (!P) return 0; const day = Math.floor((Date.now() + 6 * 36e5) / 864e5); if (!P.rd || P.rd.d !== day) P.rd = { d: day, n: 0 }; P.st.race++; if (place === 1) P.st.win++; const a = P.rd.n++ < 30 ? sum : 0; P.tk = Math.min(TOP, P.tk + a); P.xp += Math.round(a / 100); await this.save(); return a; }
}
