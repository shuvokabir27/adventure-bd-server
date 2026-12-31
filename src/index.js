// Adventure BD: the server of the rooms. One room is one Durable Object; it passes on
// what each player's phone says about itself and keeps the list, the clock and the race.
import { DurableObject } from 'cloudflare:workers';
import { Player, PRICE, pidOf, sha, CODE } from './player.js';
import { Admin, admin, shop, shopReply, cost, live, hit, seen, forget } from './admin.js';
import { privacy, terms, erase } from './legal.js';
export { Player, Admin };

const MAX = 4;                 // players in a room
const KEEP = 60_000;           // a place is kept this long when the net is gone
const EMPTY = 10 * 60_000;     // an empty room is forgotten after this
const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const WHO = ['man', 'arif', 'sari', 'woman'];
const num = (v, a, b) => typeof v === 'number' && isFinite(v) && v >= a && v <= b;
const clean = s => String(s ?? '').normalize('NFC').replace(/[\p{Cc}\p{Cs}<>&"'`\u202a-\u202e\u2066-\u2069]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 16) || 'খেলোয়াড়';
const code4 = () => { const a = crypto.getRandomValues(new Uint32Array(4)); return [...a].map(v => ABC[v % ABC.length]).join(''); };

export default {
  async fetch(req, env, ctx) {
    const u = new URL(req.url);
    if (u.pathname === '/ok') return new Response('Adventure BD server: OK\n', { headers: { 'content-type': 'text/plain; charset=utf-8' } });
    if (u.pathname === '/api') return api(req, env, ctx);
    if (u.pathname === '/privacy') return privacy(); if (u.pathname === '/terms') return terms(); if (u.pathname === '/delete-account') return erase();
    if (u.pathname === '/shop') return shopReply(env);
    if (u.pathname === '/live') return live(req, env);
    if (u.pathname === '/admin' || u.pathname.startsWith('/admin/')) return admin(req, env, u);
    if (u.pathname !== '/ws') return new Response('not found', { status: 404 });
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('websocket only', { status: 426 });
    if (env.LIMIT) { const { success } = await env.LIMIT.limit({ key: req.headers.get('CF-Connecting-IP') || 'x' }); if (!success) return new Response('slow down', { status: 429 }); }
    let code = (u.searchParams.get('room') || '').toUpperCase();
    if (u.searchParams.get('new') === '1') {
      code = '';
      for (let i = 0; i < 6 && !code; i++) { const c = code4(); if (await env.ROOM.get(env.ROOM.idFromName(c)).open(c)) code = c; }
      if (!code) return new Response('busy', { status: 503 });
    } else if (!/^[A-Z]{4}$/.test(code)) return refuse(4004, 'no room');
    return env.ROOM.get(env.ROOM.idFromName(code)).fetch(req);
  },
};

// profiles: every call carries the secret code of the player; the public number of the profile is worked out from it
const HEAD = { 'content-type': 'application/json; charset=utf-8', 'access-control-allow-origin': '*', 'access-control-allow-headers': 'content-type', 'access-control-allow-methods': 'POST', 'access-control-max-age': '86400', 'cache-control': 'no-store' };
async function api(req, env, ctx) {
  const out = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: HEAD });
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: HEAD }); if (req.method !== 'POST') return out({ e: 'post' }, 405);
  if (env.APILIMIT) { const { success } = await env.APILIMIT.limit({ key: req.headers.get('CF-Connecting-IP') || 'x' }); if (!success) return out({ e: 'slow' }, 429); }
  const t = await req.text(); if (t.length > 2000) return out({ e: 'long' }, 413); let d; try { d = JSON.parse(t); } catch { return out({ e: 'json' }, 400); }
  if (!d || typeof d !== 'object' || !CODE.test(d.code || '')) return out({ e: 'code' }, 400);
  if (d.op === 'new' && env.LIMIT) { const { success } = await env.LIMIT.limit({ key: 'new' + (req.headers.get('CF-Connecting-IP') || 'x') }); if (!success) return out({ e: 'slow' }, 429); }
  const pid = await pidOf(d.code), key = await sha('adventure-bd:key:' + d.code); 
  /* a car is sold at the price of this very moment, and never dearer than the buyer has seen */
  let c; const s = await shop(env, d.op === 'buy').catch(() => null); if (d.op === 'buy') { if (!s) return out({ e: 'net' }); c = cost(s, d.k); if (c !== undefined && c > (Number.isFinite(d.pr) ? d.pr : PRICE[d.k])) return out({ e: 'price', shop: s }); }
  const r = await env.PLAYER.get(env.PLAYER.idFromName(pid)).op(pid, key, d, c); if (r.nw) ctx.waitUntil(hit(env, 'n')); else if (!r.e && d.op === 'buy') ctx.waitUntil(hit(env, 'b', d.k, c));
  if (d.op === 'del' && (r.ok || r.e === 'none')) { await forget(env, pid); return out(r); }
  if (r.p && !r.e) seen(env, ctx, pid, r.p, d); if (d.op === 'hb' && !r.e) return out({ ok: 1, sv: s?.v });
  return out({ ...r, sv: s?.v });
}

// a refusal the game can read: the socket opens and closes at once with a number
function refuse(n, why) { const p = new WebSocketPair(); p[1].accept(); p[1].close(n, why); return new Response(null, { status: 101, webSocket: p[0] }); }

export class Room extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.last = {}; this.rate = new Map();
    ctx.blockConcurrencyWhile(async () => { this.R = (await ctx.storage.get('R')) || null; });
  }
  save() { return this.ctx.storage.put('R', this.R); }
  async open(code) {
    if (this.R) return false;
    this.R = { code, n: 0, ps: {}, host: 0, clk: { h: 9, t: Date.now() }, race: null, bad: [], th: {}, im: {} };
    await this.save(); await this.ctx.storage.setAlarm(Date.now() + KEEP); return true;
  }
  view(p) { return { id: p.id, name: p.name, who: p.who, col: p.col, vs: p.vs || {}, pid: p.pid || '', gone: p.gone ? 1 : 0, s: this.last[p.id] || null }; }
  socks(id) { return this.ctx.getWebSockets('p' + id); }
  all(m, but) { const s = JSON.stringify(m); for (const w of this.ctx.getWebSockets()) { const a = w.deserializeAttachment(); if (!a || a.id === but || a.out) continue; try { w.send(s); } catch { } } }

  async fetch(req) {
    const q = new URL(req.url).searchParams, R = this.R;
    if (!R) return refuse(4004, 'no room');
    const tok = String(q.get('tok') || '').slice(0, 40);
    if (q.get('pv') !== '2') return refuse(4006, 'old game');
    if (!/^[a-z0-9]{12,40}$/i.test(tok)) return refuse(4000, 'bad');
    if (R.bad.includes(tok)) return refuse(4005, 'removed');
    let p = Object.values(R.ps).find(p => p.tok === tok), back = !!p;
    if (!p) {
      if (Object.keys(R.ps).length >= MAX) { // the oldest of those who are away gives his place
        const g = Object.values(R.ps).filter(p => p.gone && Date.now() - p.gone > 15_000).sort((a, b) => a.gone - b.gone)[0];
        if (!g) return refuse(4003, 'full'); this.drop(g.id);
      }
      const used = Object.values(R.ps).map(p => p.col); let col = 0; while (used.includes(col)) col++;
      p = R.ps[++R.n] = { id: R.n, tok, col };
    }
    p.name = clean(q.get('name')); p.who = WHO.includes(q.get('who')) ? q.get('who') : 'man'; p.gone = 0; p.pid = /^[0-9a-f]{16}$/.test(q.get('pid') || '') ? q.get('pid') : '';
    if (!R.ps[R.host] || R.ps[R.host].gone) R.host = p.id;
    for (const w of this.socks(p.id)) { try { w.serializeAttachment({ id: p.id, out: 1 }); w.close(4001, 'other'); } catch { } }
    const pair = new WebSocketPair(); this.ctx.acceptWebSocket(pair[1], ['p' + p.id]); pair[1].serializeAttachment({ id: p.id });
    await this.save();
    pair[1].send(JSON.stringify(['w', { id: p.id, code: R.code, host: R.host, now: Date.now(), clk: R.clk, race: R.race, nt: R.nt ? 1 : 0, th: Object.entries(R.th || {}).filter(([, q]) => q.end).map(([i, q]) => [+i, q.of, q.k, q.end, q.t]), max: MAX, ps: Object.values(R.ps).filter(o => o.id !== p.id).map(o => this.view(o)) }]));
    this.all([back ? 'b' : 'j', this.view(p), R.host], p.id);
    return new Response(null, { status: 101, webSocket: pair[0] });
  }

  async webSocketMessage(ws, m) {
    const a = ws.deserializeAttachment(), R = this.R; if (!a || a.out || !R) return;
    const id = a.id, p = R.ps[id]; if (!p || typeof m !== 'string' || m.length > (m.startsWith('["z"') ? 16000 : 900)) return;
    // no more than thirty a second from one phone
    const now = Date.now(), k = this.rate.get(id) || { t: now, n: 0 }; if (now - k.t > 1000) { k.t = now; k.n = 0; } if (++k.n > 30) return; this.rate.set(id, k);
    let d; try { d = JSON.parse(m); } catch { return; } if (!Array.isArray(d)) return;
    const [t, x] = d;
    if (t === 's') { // where he is
      if (d.length > 24 || !d.slice(1).every(v => v === null || typeof v === 'number' && isFinite(v) || typeof v === 'string' && v.length < 40 || Array.isArray(v) && v.length < 12 && v.every(q => typeof q === 'number' && isFinite(q)))) return;
      const o = ['s', id, ...d.slice(1)]; this.last[id] = o.slice(2); { const r = R.th?.[id]; if (r && r.end && !r.fr) { const q = this.pos(id), g = GARAGE[q.tw]; if (g && Math.hypot(q.x - g[0], q.z - g[1]) > 780) { r.fr = 1; this.ctx.waitUntil(this.save()); } } } return this.all(o, id);
    }
    if (t === 'p') return ws.send(JSON.stringify(['p', x, now]));
    if (t === 'z') return x && typeof x === 'object' ? this.all(['z', id, x], id) : undefined; // the scene round an accident
    if (t === 'v') { // one of his cars, by its number: what it is and where it stands; three at most
      const v = d[2]; if (!num(x, 1, 1e6) || v !== null && (typeof v !== 'object' || JSON.stringify(v).length > 700)) return;
      const n = x | 0, vs = p.vs = p.vs || {}; if ((v === null || v.gh) && this.br) for (const [q, b] of this.br) if (b.of === id && b.n === n) { this.br.delete(q); this.all(['h', 'x', q]); } if (v === null) delete vs[n]; else { vs[n] = v; const k = Object.keys(vs).map(Number).sort((a, b) => a - b); while (k.length > 3) { const o = k.shift(); delete vs[o]; this.all(['v', id, o, null], id); } }
      await this.save(); return this.all(['v', id, n, v], id);
    }
    if (t === 't') { // taking a friend's car that stands there unlocked: the first to ask gets it
      const o = R.ps[x], n = d[2] | 0, v = o && x !== id && o.vs && o.vs[n]; if (!v || !v.at || v.lk || v.dd || v.tb || v.th || v.gh) return;
      delete o.vs[n]; await this.save(); return this.all(['t', id, x, n]);
    }
    if (t === 'n') { if (WHO.includes(x)) { p.who = x; await this.save(); this.all(['n', id, x], id); } return; }
    if (t === 'e') { if (num(x, 0, 20)) this.all(['e', id, x | 0], id); return; }
    if (t === 'g') { if (x && num(x.x, -1e6, 1e6) && num(x.z, -1e6, 1e6)) this.all(['g', id, { x: x.x, z: x.z, k: String(x.k || '').slice(0, 24), n: clean4(x.n), tw: String(x.tw || '').slice(0, 20), w: x.w ? 1 : undefined }], id); return; }
    if (t === 'c') { if (num(x, 0, 24)) { R.clk = { h: x, t: now }; await this.save(); this.all(['c', R.clk, id]); } return; }
    if (t === 'r') { // a race: everyone starts by the same clock
      if (x === null) { if (R.race && (id === R.race.by || id === R.host)) { R.race = null; await this.save(); this.all(['r', null, id]); } return; }
      if (R.race && now < R.race.end) return;
      if (!x || ![x.x, x.z, x.sx, x.sz, x.sh].every(v => num(v, -1e6, 1e6))) return;
      const on = Object.values(R.ps).filter(o => !o.gone).map(o => o.id).sort((a, b) => a === id ? -1 : b === id ? 1 : a - b);
      R.race = { by: id, x: x.x, z: x.z, sx: x.sx, sz: x.sz, sh: x.sh, tw: String(x.tw || '').slice(0, 20), n: clean4(x.n), t0: now + 9000, end: now + 15 * 60_000, on, f: [] };
      await this.save(); return this.all(['r', R.race, id]);
    }
    if (t === 'f') { const r = R.race; if (r && now > r.t0 + 3000 && r.on.includes(id) && !r.f.some(q => q[0] === id)) { r.f.push([id, now - r.t0]); this.over(); await this.save(); this.all(['f', r.f, r.end]); await this.prize(r, p, ws, now); } return; }
    if (t === 'k') { if (id === R.host && x !== id && R.ps[x]) { R.bad.push(R.ps[x].tok); for (const w of this.socks(x)) { try { w.serializeAttachment({ id: x, out: 1 }); w.close(4005, 'removed'); } catch { } } this.drop(x); await this.save(); } return; }
    if (t === 'y') { const o = R.ps[x]; if (o) for (const w of this.socks(x)) { try { w.send(JSON.stringify(['y', id])); } catch { } } return; } // look into your profile, there is something for you
    if (t === 'h') return this.theft(id, p, d, now);
    if (t === 'q') { ws.serializeAttachment({ id, out: 1 }); this.drop(id); await this.save(); try { ws.close(1000, 'bye'); } catch { } await this.tidy(); }
  }
  /* the race is over when all who are still here have arrived; the rest get a minute after the first */
  over() { const r = this.R.race; if (!r) return; const left = r.on.filter(i => this.R.ps[i] && !r.f.some(q => q[0] === i)); if (!left.length) r.end = Date.now(); else if (r.f.length) r.end = Math.min(r.end, Date.now() + 90_000); }
  /* the prize: by the length of the way and the place; only against others with a profile, and only if the way was really driven */
  async prize(r, p, ws, now) {
    const d = Math.hypot(r.x - r.sx, r.z - r.sz), n = r.f.length, of = new Set(r.on.map(i => this.R.ps[i]?.pid).filter(Boolean)).size;
    if (!p.pid || of < 2 || d < 400 || (now - r.t0) / 1000 < d / 75) return; const sum = Math.round((300 + 200 * Math.min(8, d / 1000)) * [1, .5, .3, .2][n - 1] / 10) * 1000;
    try { const a = await this.env.PLAYER.get(this.env.PLAYER.idFromName(p.pid)).race(n, of, sum); if (a) ws.send(JSON.stringify(['m', a, n])); } catch { }
  }
  /* ---- cars that are stolen: the room says who may, how long it takes and how it ends ---- */
  pl(pid) { return this.env.PLAYER.get(this.env.PLAYER.idFromName(pid)); }
  pos(id) { const s = this.last[id]; return s ? { tw: s[2], x: s[3], z: s[5], m: s[1] } : null; }
  /* the stolen car itself: under its thief, or where he left it */
  loot(by) { const p = this.pos(by), v = Object.values(this.R.ps[by]?.vs || {}).find(v => v && v.th); if (v && Array.isArray(v.at)) return { tw: p?.tw, x: v.at[0], z: v.at[2] }; return p; }
  one(id, m) { const s = JSON.stringify(m); for (const w of this.socks(id)) { try { w.send(s); } catch { } } }
  async theft(id, p, d, now) {
    const R = this.R, [, a, of, n0] = d; R.th = R.th || {}; R.im = R.im || {}; this.br = this.br || new Map();
    if (a === 'o') { if (id === R.host) { R.nt = of ? 0 : 1; await this.save(); this.all(['h', 'o', R.nt]); } return; }
    if (a === 'x') { if (this.br.delete(id)) this.all(['h', 'x', id]); return; }
    if (a === 'b' || a === 's') {
      const o = R.ps[of], n = n0 | 0, v = o && of !== id && o.vs && o.vs[n], no = e => this.one(id, ['h', 'n', e]); if (!v || !v.at || v.dd || v.tb || v.gh || o.gone) return no('gone');
      if (R.nt) return no('off'); if (!p.pid || !o.pid || p.pid === o.pid) return no('pid'); if (v.th || v.bo || v.k === 'wjeep') return no('car'); if (R.th[id]) return no('one'); if ((R.im[o.pid + v.k] || 0) > now) return no('im');
      const me = this.pos(id); if (!me || !this.pos(of) || me.tw !== this.pos(of).tw || Math.hypot(me.x - v.at[0], me.z - v.at[2]) > 12) return no('far');
      if (a === 'b') { if (!v.lk) return; this.br.set(id, { of, n, t: now }); return this.all(['h', 'b', id, of, n]); }
      if (v.lk) { const b = this.br.get(id); if (!b || b.of !== of || b.n !== n || now - b.t < 10_000) return no('lk'); } this.br.delete(id);
      R.th[id] = { of, k: v.k, t: now }; let r = { e: 'net' }; try { r = await this.pl(p.pid).may() ? await this.pl(o.pid).hold(v.k) : { e: 'much' }; } catch { }
      if (r.e || !o.vs[n]) { if (!r.e) await this.pl(o.pid).free(v.k); delete R.th[id]; return no(r.e || 'gone'); }
      delete o.vs[n]; R.th[id] = { of, k: v.k, t: now, end: now + 600_000, op: o.pid, bp: p.pid }; await this.save(); await this.tidy(); return this.all(['h', 's', id, of, n, v.k, now + 600_000, now]);
    }
    if (a === 'g') { const r = R.th[id], q = this.loot(id), g = q && GARAGE[q.tw]; if (r && r.end && r.fr && now < r.end && now - r.t >= 60_000 && g && Math.hypot(q.x - g[0], q.z - g[1]) < 60) await this.settle(id, 'won'); return; }
    if (a === 'c') { const r = R.th[of], q = this.pos(id), c = this.loot(of); if (r && r.of === id && r.end && now - r.t > 4000 && q && c && q.tw === c.tw && Math.hypot(q.x - c.x, q.z - c.z) < 32) await this.settle(of, 'caught'); return; }
    if (a === 'w') { const r = R.th[id]; if (r && r.end) await this.settle(id, 'wreck'); }
  }
  async settle(by, how) {
    const R = this.R, r = R.th && R.th[by]; if (!r || !r.end) return; delete R.th[by]; R.im[r.op + r.k] = Date.now() + 600_000; let x = 0, y = 0;
    try {
      if (how === 'won') { const l = await this.pl(r.op).lose(r.k); if (l.e) how = 'none'; else { y = l.tk; x = (await this.pl(r.bp).loot(r.k, l.look)).tk; } }
      else { await this.pl(r.op).free(r.k); if (how === 'caught') { x = await this.pl(r.bp).fine(50_000); await this.pl(r.op).pay(x); } }
    } catch { }
    await this.save(); this.all(['h', 'e', by, r.of, r.k, how, x, y]);
  }
  drop(id) { const R = this.R; if (!R.ps[id]) return; this.br?.delete(id); for (const [b, r] of Object.entries(R.th || {})) if (+b === id || r.of === id) this.ctx.waitUntil(this.settle(+b, 'left')); delete R.ps[id]; delete this.last[id]; this.rate.delete(id); if (R.host === id) R.host = this.heir(); if (R.race) { const n = R.race.end; this.over(); if (R.race.end !== n) this.all(['f', R.race.f, R.race.end]); } this.all(['l', id, R.host], id); }
  heir() { const L = Object.values(this.R.ps); return (L.filter(p => !p.gone).sort((a, b) => a.id - b.id)[0] || L[0] || { id: 0 }).id; }
  async tidy() { if (!this.R) return; const L = Object.values(this.R.ps), T = Object.values(this.R.th || {}).map(r => r.end + 200).filter(Boolean); if (!L.length) T.push(Date.now() + EMPTY); else if (L.some(p => p.gone)) T.push(Date.now() + KEEP + 500); if (T.length) await this.ctx.storage.setAlarm(Math.max(Date.now() + 200, Math.min(...T))); }
  async webSocketClose(ws, code) { try { ws.close(code >= 3000 || code === 1000 ? code : 1000); } catch { } await this.away(ws); }
  async webSocketError(ws) { await this.away(ws); }
  async away(ws) {
    const a = ws.deserializeAttachment(), R = this.R; if (!a || a.out || !R || !R.ps[a.id]) return;
    if (this.socks(a.id).some(w => w !== ws && !w.deserializeAttachment()?.out && w.readyState === 1)) return;
    R.ps[a.id].gone = Date.now(); if (R.host === a.id) R.host = this.heir(); await this.save(); this.all(['a', a.id, R.host], a.id); await this.tidy();
  }
  async alarm() {
    if (!this.R) return; const now = Date.now(); let ch = false; for (const [b, r] of Object.entries(this.R.th || {})) if (!r.end || now >= r.end) { if (r.end) await this.settle(+b, 'time'); else delete this.R.th[b]; }
    for (const p of Object.values(this.R.ps)) if (p.gone && now - p.gone >= KEEP) { this.drop(p.id); ch = true; }
    const L = Object.values(this.R.ps);
    if (!L.length) { if (ch) { await this.save(); await this.ctx.storage.setAlarm(now + EMPTY); } else { this.R = null; await this.ctx.storage.deleteAll(); } return; }
    if (ch) await this.save(); await this.tidy();
  }
}
// where the garages are, by the name of the map
const GARAGE = { now: [50, -179.5], mod: [50, -179.5], kalapara: [-1874.31, -3666.98] };
const clean4 = s => String(s ?? '').replace(/[\p{Cc}\p{Cs}<>&"'`]/gu, '').slice(0, 40);
