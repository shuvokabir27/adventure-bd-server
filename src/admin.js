// Adventure BD: the owner's desk. Prices, offers and free cars for everybody; one password, kept only as a slow hash.
import { DurableObject } from 'cloudflare:workers';
import { PRICE, sha } from './player.js';
import PAGE from './admin.html';

// The first password is chosen on the page itself, with a code that works once. Only its fingerprint stands here.
// Forgotten password: put the fingerprint of a new code here and deploy.
const SETUP = '7b272f7de7dba7c477d40fe707663f39cd53b3bfb02a10b7bad57a3143ad23f3';
const DAY = 864e5, SESS = 30 * DAY, MAXP = 990_000_000;
const eq = (a, b) => { if (a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; };
const hex = b => [...new Uint8Array(b)].map(v => v.toString(16).padStart(2, '0')).join('');
const rnd = n => hex(crypto.getRandomValues(new Uint8Array(n)));
const slow = async (pw, salt) => hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(salt), iterations: 100_000 }, await crypto.subtle.importKey('raw', new TextEncoder().encode(pw.normalize('NFC')), 'PBKDF2', false, ['deriveBits']), 256));
const words = (s, n) => String(s ?? '').normalize('NFC').replace(/[\p{Cc}\p{Cs}<>\u202a-\u202e\u2066-\u2069]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const GAP = 150_000, ON = 110_000, dayOf = t => new Date(t + 216e5).toISOString().slice(0, 10);
const okp = v => typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= MAXP;
const col = c => Number.isInteger(c) && c >= 0 && c <= 5;
const has = k => typeof k === 'string' && Object.hasOwn(PRICE, k);

export class Admin extends DurableObject {
  constructor(ctx, env) { super(ctx, env); ctx.blockConcurrencyWhile(async () => {
    // who has a profile, when he played and for how long. The secret code of a profile never comes here
    const q = ctx.storage.sql; q.exec('CREATE TABLE IF NOT EXISTS pl (pid TEXT PRIMARY KEY, n TEXT, who TEXT, t0 INTEGER, ls INTEGER, pt INTEGER, sid INTEGER, st TEXT)'); q.exec('CREATE INDEX IF NOT EXISTS pl_ls ON pl (ls)');
    q.exec('CREATE TABLE IF NOT EXISTS ses (id INTEGER PRIMARY KEY AUTOINCREMENT, pid TEXT, s INTEGER, e INTEGER)'); q.exec('CREATE INDEX IF NOT EXISTS ses_p ON ses (pid)'); q.exec('CREATE TABLE IF NOT EXISTS dy (d TEXT, pid TEXT, sec INTEGER, PRIMARY KEY (d, pid)) WITHOUT ROWID');
    this.N = (await ctx.storage.get('N')) || { t0: Date.now(), d: {}, k: {}, n: 0, b: 0, m: 0, last: [] }; this.S = (await ctx.storage.get('S')) || { v: 1, base: {}, off: {}, msg: null, log: [] }; this.A = (await ctx.storage.get('A')) || { pw: null, salt: '', used: '', ss: {}, bad: {} }; }); }
  // what the game may know
  shop() {
    const now = Date.now(), S = this.S, o = {}; for (const [k, f] of Object.entries(S.off)) if (!f.until || f.until > now) o[k] = { t: f.t, p: f.p, b: f.b, u: f.until || 0 };
    return { v: S.v, now, p: S.base, o, c: S.c || 0, j: S.job && (!S.job.u || S.job.u > now) ? S.job : null, /* words that came with an offer end with it; only real news stands alone */ m: S.msg && (!S.msg.until || S.msg.until > now) && (S.msg.n || Object.keys(o).length) ? { id: S.msg.id, t: S.msg.t } : null };
  }
  async keep() { this.S.v++; await this.ctx.storage.put('S', this.S); const t = JSON.stringify(this.shop()); for (const w of this.ctx.getWebSockets()) try { w.send(t); } catch { } }
  /* the open games listen here: a new price is told to them the moment it is set. They sleep on the line and cost nothing */
  async fetch() { const p = new WebSocketPair(); this.ctx.acceptWebSocket(p[1]); this.ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('p', 'q')); p[1].send(JSON.stringify(this.shop())); return new Response(null, { status: 101, webSocket: p[0] }); }
  webSocketMessage(w) { try { w.close(1008, 'only listening'); } catch { } }
  webSocketClose(w) { try { w.close(); } catch { } }
  webSocketError() { }
  /* a sign of life from one who plays. Signs less than two and a half minutes apart belong to one sitting */
  seen(pid, a) {
    const q = this.ctx.storage.sql, now = Date.now(), day = dayOf(now), o = q.exec('SELECT ls, pt, sid FROM pl WHERE pid = ?', pid).toArray()[0], st = JSON.stringify(a.st); let sid = o?.sid || 0, add = 0;
    if (o && sid && now - o.ls < GAP) { add = Math.max(0, Math.round((now - o.ls) / 1000)); q.exec('UPDATE ses SET e = ? WHERE id = ?', now, sid); }
    else if (a.new) sid = 0; else { q.exec('INSERT INTO ses (pid, s, e) VALUES (?, ?, ?)', pid, now, now); sid = q.exec('SELECT last_insert_rowid() AS i').one().i; q.exec('DELETE FROM ses WHERE pid = ? AND id NOT IN (SELECT id FROM ses WHERE pid = ? ORDER BY id DESC LIMIT 60)', pid, pid); q.exec('DELETE FROM dy WHERE d < ?', dayOf(now - 60 * DAY)); }
    q.exec('INSERT INTO pl (pid, n, who, t0, ls, pt, sid, st) VALUES (?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT (pid) DO UPDATE SET n = excluded.n, who = excluded.who, t0 = excluded.t0, ls = excluded.ls, pt = pt + ?, sid = excluded.sid, st = excluded.st', pid, a.n, a.who, a.t0, now, 0, sid, st, add);
    if (!a.new) q.exec('INSERT INTO dy (d, pid, sec) VALUES (?, ?, ?) ON CONFLICT (d, pid) DO UPDATE SET sec = sec + ?', day, pid, add, add);
  }
  /* a player had himself erased */
  forget(pid) { const q = this.ctx.storage.sql; for (const t of ['pl', 'ses', 'dy']) q.exec(`DELETE FROM ${t} WHERE pid = ?`, pid); }
  /* profiles made before this list was kept. The machine itself cannot tell which there are, so the owner's own key asks Cloudflare for their numbers; the key is used for this one call and is kept nowhere */
  async old(d) {
    const key = String(d.key || '').trim(), API = this.env.CF_API || 'https://api.cloudflare.com/client/v4'; if (!/^[A-Za-z0-9_.-]{30,220}$/.test(key)) return { e: 'key' };
    const ask = async p => { const r = await fetch(API + p, { headers: { authorization: 'Bearer ' + key } }), j = await r.json().catch(() => ({})); if (!r.ok || !j.success) throw r.status === 401 || r.status === 400 ? 'key' : r.status === 403 ? 'perm' : 'cf'; return j; };
    try {
      let ns = /^[0-9a-f]{32}$/.test(d.ns || '') ? d.ns : '', ac = /^[0-9a-f]{32}$/.test(d.ac || '') ? d.ac : '';
      if (!ns || !ac) { ns = ''; const L = (await ask('/accounts?per_page=20')).result || []; if (!L.length) throw 'perm'; for (const a of L) { const N = ((await ask(`/accounts/${a.id}/workers/durable_objects/namespaces?per_page=100`).catch(e => { if (e === 'key') throw e; return {}; })).result || []).filter(n => n.class === 'Player'), n = N.find(n => /adventure-bd-server/.test(n.script || n.name || '')) || N[0]; if (n) { ns = n.id; ac = a.id; break; } } if (!ns) throw 'perm'; }
      const r = await ask(`/accounts/${ac}/workers/durable_objects/namespaces/${ns}/objects?limit=100` + (d.cur ? '&cursor=' + encodeURIComponent(String(d.cur).slice(0, 600)) : '')), I = (r.result || []).filter(o => o.hasStoredData !== false).map(o => o.id), q = this.ctx.storage.sql; let add = 0, bad = 0;
      for (let i = 0; i < I.length; i += 10) for (const p of await Promise.all(I.slice(i, i + 10).map(async id => { try { return await this.env.PLAYER.get(this.env.PLAYER.idFromString(id)).card(); } catch { bad++; return null; } }))) {
        if (!p || !p.pid) continue; const a = face(p, {}); a.st.old = 1; add += q.exec('INSERT INTO pl (pid, n, who, t0, ls, pt, sid, st) VALUES (?, ?, ?, ?, ?, 0, 0, ?) ON CONFLICT (pid) DO NOTHING RETURNING pid', p.pid, a.n, a.who, a.t0, Math.min(int(p.at), Date.now() - ON - 1000), JSON.stringify(a.st)).toArray().length;
      }
      const cur = r.result_info?.cursor || ''; if (!cur || !I.length) { this.S.old = Date.now(); this.log('আগের খেলোয়াড়দের তালিকা আনা হয়েছে'); await this.ctx.storage.put('S', this.S); }
      return { add, bad, ns, ac, cur: I.length ? cur : '' };
    } catch (e) { return { e: typeof e === 'string' ? e : 'cf' }; }
  }
  players(d) {
    const q = this.ctx.storage.sql, now = Date.now(), day = dayOf(now), W = [], A = [], f = words(d.q, 16), one = (s, ...a) => q.exec(s, ...a).one();
    if (f) { W.push('instr(lower(n), lower(?)) > 0'); A.push(f); } if (d.f === 'on') { W.push('ls > ?'); A.push(now - ON); } if (d.f === 'day') { W.push('EXISTS (SELECT 1 FROM dy WHERE dy.pid = pl.pid AND dy.d = ?)'); A.push(day); }
    const w = W.length ? ' WHERE ' + W.join(' AND ') : '', by = { time: 'pt DESC', new: 't0 DESC' }[d.by] || 'ls DESC', at = Math.max(0, Math.min(1e6, d.at | 0));
    const L = q.exec('SELECT pid, n, who, t0, ls, pt, st, (SELECT sec FROM dy WHERE dy.pid = pl.pid AND dy.d = ?) AS td, (SELECT s FROM ses WHERE ses.id = pl.sid) AS ss FROM pl' + w + ' ORDER BY ' + by + ', pid LIMIT 41 OFFSET ?', day, ...A, at).toArray().map(r => ({ ...r, st: JSON.parse(r.st || '{}'), on: r.ls > now - ON ? 1 : 0 }));
    const D = one('SELECT COUNT(*) AS c, COALESCE(SUM(sec), 0) AS s FROM dy WHERE d = ?', day);
    return { got: this.S.old ? 1 : 0, L: L.slice(0, 40), more: L.length > 40 ? 1 : 0, now, n: one('SELECT COUNT(*) AS c FROM pl').c, on: one('SELECT COUNT(*) AS c FROM pl WHERE ls > ?', now - ON).c, dn: D.c, ds: D.s, open: this.ctx.getWebSockets().length, m: one('SELECT COUNT(*) AS c FROM pl' + w, ...A).c };
  }
  player(pid) {
    const q = this.ctx.storage.sql, now = Date.now(), r = q.exec('SELECT pid, n, who, t0, ls, pt, st FROM pl WHERE pid = ?', String(pid || '')).toArray()[0]; if (!r) return { e: 'bad' };
    return { o: { ...r, st: JSON.parse(r.st || '{}'), on: r.ls > now - ON ? 1 : 0 }, now, ses: q.exec('SELECT s, e FROM ses WHERE pid = ? ORDER BY id DESC LIMIT 30', r.pid).toArray(), dy: Object.fromEntries(q.exec('SELECT d, sec FROM dy WHERE pid = ? AND d >= ?', r.pid, dayOf(now - 6 * DAY)).toArray().map(x => [x.d, x.sec])) };
  }
  /* the day's count: new players, cars sold and what was paid in the money of the game */
  async hit(t, k, p) { const N = this.N, day = new Date(Date.now() + 216e5).toISOString().slice(0, 10), D = N.d[day] || (N.d[day] = { n: 0, b: 0, m: 0 }); if (t === 'n') { D.n++; N.n++; } else if (has(k)) { D.b++; D.m += p; N.b++; N.m += p; N.k[k] = (N.k[k] || 0) + 1; N.last.unshift({ t: Date.now(), k, p }); N.last.length = Math.min(N.last.length, 20); } for (const q of Object.keys(N.d).sort().slice(0, -30)) delete N.d[q]; await this.ctx.storage.put('N', N); }
  auth() { return this.ctx.storage.put('A', this.A); }
  log(t) { this.S.log.unshift({ t: Date.now(), w: t }); this.S.log.length = Math.min(this.S.log.length, 40); }
  /* too many wrong tries: this address waits a quarter of an hour, and after very many everybody does */
  wait(ip) { const now = Date.now(), B = this.A.bad; for (const k of Object.keys(B)) if (B[k].t < now - 9e5) delete B[k]; return (B[ip]?.n || 0) >= 6 || (B['*']?.n || 0) >= 60; }
  async miss(ip) { const B = this.A.bad, now = Date.now(); for (const k of [ip, '*']) { const b = B[k] || (B[k] = { n: 0, t: now }); b.n++; b.t = k === '*' ? b.t : now; } await this.auth(); }
  async enter() { const t = rnd(32), now = Date.now(), L = this.A.ss; for (const k of Object.keys(L)) if (L[k] < now) delete L[k]; const ks = Object.keys(L); if (ks.length > 9) delete L[ks.sort((a, b) => L[a] - L[b])[0]]; L[await sha(t)] = now + SESS; await this.auth(); return t; }
  async known(t) { return !!t && /^[0-9a-f]{64}$/.test(t) && (this.A.ss[await sha(t)] || 0) > Date.now(); }
  full() { const now = Date.now(); for (const [k, f] of Object.entries(this.S.off)) if (f.until && f.until <= now) delete this.S.off[k]; return { ...this.shop(), price: PRICE, log: this.S.log, n: { ...this.N, on: this.ctx.getWebSockets().length } }; }

  async op(d, tok, ip) {
    const A = this.A, S = this.S, now = Date.now();
    if (d.op === 'state') return { set: !!A.pw, open: A.used !== SETUP, in: await this.known(tok) };
    if (d.op === 'setup') { // the code opens once
      if (this.wait(ip)) return { e: 'wait' }; if (A.used === SETUP) return { e: 'used' }; const c = String(d.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (!eq(await sha('adventure-bd:setup:' + c), SETUP)) { await this.miss(ip); return { e: 'code' }; } const pw = String(d.pw || ''); if (pw.length < 8 || pw.length > 100) return { e: 'short' };
      A.salt = rnd(16); A.pw = await slow(pw, A.salt); A.used = SETUP; A.ss = {}; A.bad = {}; this.log('পাসওয়ার্ড বসানো হয়েছে'); await this.ctx.storage.put('S', S); return { ok: 1, tok: await this.enter() };
    }
    if (d.op === 'login') { if (!A.pw) return { e: 'none' }; if (this.wait(ip)) return { e: 'wait' }; if (!eq(await slow(String(d.pw || '').slice(0, 100), A.salt), A.pw)) { await this.miss(ip); return { e: 'pw' }; } delete A.bad[ip]; return { ok: 1, tok: await this.enter() }; }
    if (!(await this.known(tok))) return { e: 'in' };
    if (d.op === 'logout') { delete A.ss[await sha(tok)]; await this.auth(); return { ok: 1, tok: '' }; }
    if (d.op === 'pw') { if (this.wait(ip)) return { e: 'wait' }; if (!eq(await slow(String(d.old || '').slice(0, 100), A.salt), A.pw)) { await this.miss(ip); return { e: 'pw' }; } const pw = String(d.pw || ''); if (pw.length < 8 || pw.length > 100) return { e: 'short' }; A.salt = rnd(16); A.pw = await slow(pw, A.salt); A.ss = {}; return { ok: 1, tok: await this.enter() }; }
    if (d.op === 'get') return { s: this.full() };
    if (d.op === 'ppl') return this.players(d); if (d.op === 'old') return this.old(d); if (d.op === 'one') return this.player(d.pid);
    const ks = Array.isArray(d.ks) ? [...new Set(d.ks)].filter(has) : [], base = k => S.base[k] ?? PRICE[k], say = t => { t = words(t, 160); if (t) S.msg = { id: (S.msg?.id || 0) + 1 || 1, t, until: d.until && Number.isFinite(d.until) ? d.until : now + 7 * DAY, n: d.op === 'say' ? 1 : 0 }; };
    if (d.op === 'offer') { // cut: percent off, price: a price for now, free: take it for good, use: drive it while it lasts
      if (!ks.length || !['cut', 'price', 'free', 'use'].includes(d.t)) return { e: 'bad' }; const until = d.until ? Math.floor(+d.until) : 0; if (d.until && !(until > now + 60_000 && until < now + 400 * DAY)) return { e: 'time' };
      const pc = +d.pc; if (d.t === 'cut' && !(pc >= 1 && pc <= 99)) return { e: 'pc' }; if (d.t === 'price' && (!okp(d.p) || !d.p)) return { e: 'price' }; if (d.t === 'price' && ks.some(k => d.p >= base(k))) return { e: 'high' };
      for (const k of ks) { const b = base(k); S.off[k] = { t: d.t === 'cut' ? 'price' : d.t, p: d.t === 'cut' ? Math.max(0, Math.round(b * (1 - pc / 100) / 1000) * 1000) : d.t === 'price' ? d.p : 0, b, until }; }
      if (col(d.c)) S.c = d.c; if (d.say) say(d.say); this.log(words(d.w, 120) || 'অফার'); await this.keep(); return { s: this.full() };
    }
    if (d.op === 'stop') { for (const k of ks) delete S.off[k]; this.log(words(d.w, 120) || 'অফার বন্ধ'); await this.keep(); return { s: this.full() }; }
    if (d.op === 'base') { // the everyday price: a sum, so many percent up or down, or the first one again
      if (!ks.length) return { e: 'bad' }; const pc = +d.pc; if (d.p !== undefined ? !okp(d.p) || d.p < 1000 : !d.re && !(pc >= -99 && pc <= 1000 && pc)) return { e: 'price' };
      for (const k of ks) { if (d.re) delete S.base[k]; else S.base[k] = Math.max(1000, Math.min(MAXP, d.p !== undefined ? d.p : Math.round(base(k) * (1 + pc / 100) / 1000) * 1000)); if (S.base[k] === PRICE[k]) delete S.base[k]; const f = S.off[k]; if (f) { if (f.t === 'price' && f.p >= base(k)) delete S.off[k]; else f.b = base(k); } }
      this.log(words(d.w, 120) || 'দাম বদল'); await this.keep(); return { s: this.full() };
    }
    if (d.op === 'job') { // what work brings today: once, one and a half times, twice
      if (![1, 1.5, 2].includes(d.x)) return { e: 'bad' }; const u = d.until ? Math.floor(+d.until) : 0; if (d.until && !(u > now + 60_000 && u < now + 400 * DAY)) return { e: 'time' };
      S.job = d.x === 1 ? null : { x: d.x, u }; this.log(words(d.w, 120) || 'কাজের টাকা'); await this.keep(); return { s: this.full() };
    }
    if (d.op === 'look') { if (!col(d.c)) return { e: 'bad' }; S.c = d.c; await this.keep(); return { s: this.full() }; }
    if (d.op === 'say') { if (!words(d.say, 160)) return { e: 'bad' }; if (col(d.c)) S.c = d.c; say(d.say); this.log('সবাইকে: ' + S.msg.t.slice(0, 60)); await this.keep(); return { s: this.full() }; }
    if (d.op === 'hush') { if (S.msg) S.msg.until = 1; await this.keep(); return { s: this.full() }; }
    return { e: 'op' };
  }
}

const desk = env => env.ADMIN.get(env.ADMIN.idFromName('desk'));
/* the list of prices; each machine remembers it for a few seconds. A sale always asks anew */
let mem = null, at = 0;
export async function shop(env, fresh) { if (fresh || !mem || Date.now() - at > 3_000) { mem = await desk(env).shop(); at = Date.now(); } return mem; }
export const cost = (s, k) => { if (!has(k)) return undefined; const o = s.o[k]; if (o && (!o.u || o.u > Date.now()) && o.t !== 'use') return o.t === 'free' ? 0 : o.p; return s.p[k] ?? PRICE[k]; };
export async function live(req, env) {
  if (req.headers.get('upgrade') !== 'websocket') return new Response('websocket only', { status: 426 });
  if (env.APILIMIT) { const { success } = await env.APILIMIT.limit({ key: 'live' + (req.headers.get('CF-Connecting-IP') || 'x') }); if (!success) return new Response('slow down', { status: 429 }); }
  return desk(env).fetch(req);
}
export const forget = async (env, pid) => { told.delete(pid); await desk(env).forget(pid); };
export const hit = (env, t, k, p) => desk(env).hit(t, k, p).catch(() => { });
/* told by the profile's own calls, which carry the secret code; at most once in half a minute for each */
const told = new Map(), PF = ['web', 'apk', 'pc'], int = v => Number.isFinite(+v) ? Math.round(+v) : 0;
export function seen(env, ctx, pid, p, d) {
  const now = Date.now(), nw = d.op === 'new'; if (!nw && d.op !== 'set' && now - (told.get(pid) || 0) < 27_000) return; if (told.size > 5000) told.clear(); told.set(pid, now);
  const a = { ...face(p, d), new: nw ? 1 : 0 }; ctx.waitUntil(desk(env).seen(pid, a).catch(() => { }));
}
function face(p, d) {
  const i = d.i && typeof d.i === 'object' ? d.i : {}, s = p.st || {};
  return { n: words(p.name, 16), who: p.who, t0: int(p.t0), st: { tk: int(p.tk), xp: int(p.xp), km: Math.round((+s.km || 0) * 10) / 10, hit: int(s.hit), crash: int(s.crash), race: int(s.race), win: int(s.win), cars: Object.keys(p.cars || {}).slice(0, 60), at: words(i.at, 24), v: /^[a-z0-9]{2,8}$/.test(i.v || '') ? i.v : '', pf: PF.includes(i.pf) ? i.pf : '', rm: /^[A-Z]{4}$/.test(i.rm || '') ? 1 : 0 } };
}
export async function shopReply(env) { return new Response(JSON.stringify(await shop(env)), { headers: { 'content-type': 'application/json; charset=utf-8', 'access-control-allow-origin': '*', 'cache-control': 'no-store' } }); }

export async function admin(req, env, u) {
  const H = { 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer', 'x-frame-options': 'DENY' };
  if (u.pathname === '/admin' || u.pathname === '/admin/') {
    const n = rnd(16); return new Response(PAGE.replaceAll('@NONCE@', n), { headers: { ...H, 'content-type': 'text/html; charset=utf-8', 'x-robots-tag': 'noindex', 'content-security-policy': `default-src 'none'; script-src 'nonce-${n}'; style-src 'unsafe-inline'; img-src 'self' data:; manifest-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'` } });
  }
  const out = (o, s = 200, h = {}) => new Response(JSON.stringify(o), { status: s, headers: { ...H, 'content-type': 'application/json; charset=utf-8', ...h } });
  if (u.pathname === '/admin/app.webmanifest') return new Response(JSON.stringify({ name: 'Adventure BD অ্যাডমিন', short_name: 'BD অ্যাডমিন', lang: 'bn', id: '/admin', start_url: '/admin', scope: '/admin', display: 'standalone', background_color: '#0f2a22', theme_color: '#0f2a22', icons: [{ src: '/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/icon-512.png', sizes: '512x512', type: 'image/png' }, { src: '/icon-mask.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }] }), { headers: { ...H, 'content-type': 'application/manifest+json; charset=utf-8' } });
  if (u.pathname !== '/admin/api') return new Response('not found', { status: 404, headers: H });
  if (req.method !== 'POST' || req.headers.get('origin') !== u.origin || !(req.headers.get('content-type') || '').startsWith('application/json')) return out({ e: 'from' }, 403);
  const ip = req.headers.get('CF-Connecting-IP') || 'x'; if (env.APILIMIT) { const { success } = await env.APILIMIT.limit({ key: 'adm' + ip }); if (!success) return out({ e: 'wait' }, 429); }
  const t = await req.text(); if (t.length > 6000) return out({ e: 'long' }, 413); let d; try { d = JSON.parse(t); } catch { return out({ e: 'json' }, 400); } if (!d || typeof d !== 'object') return out({ e: 'json' }, 400);
  const tok = /(?:^|;\s*)__Host-adm=([0-9a-f]{64})/.exec(req.headers.get('cookie') || '')?.[1] || '', r = await desk(env).op(d, tok, ip); at = 0; const h = {};
  if (r.tok !== undefined) { h['set-cookie'] = `__Host-adm=${r.tok}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${r.tok ? SESS / 1000 : 0}`; delete r.tok; } return out(r, 200, h);
}
