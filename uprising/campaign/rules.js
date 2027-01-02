// The rules. No drawing in here: the page, the test players and every player's computer run exactly this, so the same plan always gives the same round.
(function (G) {
'use strict';
const node = typeof module !== 'undefined', P = node ? require('./props.js') : G.PROPS, { HEROES, ORDER, C, DECK, BOTS } = node ? require('./cards.js') : G.Cards;
const HX = 1.52, HY = HX * Math.sqrt(3) / 2; // one hex across, and from row to row, in meters
const WALK = 5, RUN = 6, FREE = 5, SIGHT = 13, WAKE = 9, HAND = 5, PTS = 2;
// ---- hexes: x, y; every second row sits half a hex to the right ----
const qOf = (x, y) => x - (y - (y & 1)) / 2;
const dist = (a, b) => { const q = qOf(a.x, a.y) - qOf(b.x, b.y), r = a.y - b.y; return Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r)); };
const DIR = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]]; // q, r: east, then clockwise as seen on screen
const go = (p, d, n) => { const y = p.y + DIR[d][1] * n, q = qOf(p.x, p.y) + DIR[d][0] * n; return { x: q + (y - (y & 1)) / 2, y }; };
const mid = (x, y) => [(x + (y & 1) / 2) * HX, y * HY]; // where a hex is, in meters
const hexAt = (px, pz) => { const r = pz / HY; let b = null, bd = 1e9; for (let y = Math.floor(r); y <= Math.floor(r) + 1; y++) { const x = Math.round(px / HX - (y & 1) / 2), m = mid(x, y), d = (m[0] - px) ** 2 + (m[1] - pz) ** 2; if (d < bd) { bd = d; b = { x, y }; } } return b; };
const ang = (a, b) => { const A = mid(a.x, a.y), B = mid(b.x, b.y); return Math.atan2(B[1] - A[1], B[0] - A[0]); };
const turnOf = (a, b) => { let d = Math.abs(a - b) % (2 * Math.PI); return d > Math.PI ? 2 * Math.PI - d : d; };
const dirTo = (a, b) => { const w = ang(a, b); let m = 0, md = 9; for (let d = 0; d < 6; d++) { const t = turnOf(w, d * Math.PI / 3); if (t < md - 1e-6) { md = t; m = d; } } return m; };
// ---- chance (only for dealing cards and which robots turn up) ----
function rnd(S) { let t = S.seed = (S.seed + 0x6D2B79F5) | 0; t = Math.imul(t ^ t >>> 15, 1 | t); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
function shuffle(S, a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(S) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
// ---- the board ----
const inb = (S, x, y) => x >= 0 && y >= 0 && x < S.W && y < S.H, ix = (S, p) => p.y * S.W + p.x;
const at = (S, x, y) => { for (const u of S.units) if (u.x === x && u.y === y && !u.gone) return u; return null; };
const get = (S, id) => S.units.find(u => u.id === id);
const heroes = S => S.units.filter(u => u.hero), up = S => S.units.filter(u => u.hero && !u.down && !u.out);
const bots = S => S.units.filter(u => !u.hero && !u.gone), awake = S => S.units.filter(u => !u.hero && !u.gone && !u.asleep && !u.still);
const foes = (S, u) => u.hero || u.ours ? S.units.filter(v => !v.hero && !v.gone && !v.ours) : S.units.filter(v => v.hero && !v.down && !v.out);
const open = (S, x, y) => inb(S, x, y) && S.c[y * S.W + x] === 0;
const free = (S, x, y) => open(S, x, y) && !at(S, x, y);
function boxCells(S, x, y, w, d, rot, grow) { // x, y in hex widths and rows
  const px = x * HX, pz = y * HY, c = Math.cos(rot), s = Math.sin(rot), out = [], R = Math.hypot(w, d) / 2 + 1, g = grow === undefined ? .28 : grow;
  for (let j = Math.max(0, Math.floor((pz - R) / HY)); j <= Math.min(S.H - 1, Math.ceil((pz + R) / HY)); j++) for (let i = Math.max(0, Math.floor((px - R) / HX) - 1); i <= Math.min(S.W - 1, Math.ceil((px + R) / HX)); i++) { const m = mid(i, j), dx = m[0] - px, dz = m[1] - pz, a = dx * c - dz * s, b = dx * s + dz * c; if (Math.abs(a) <= w / 2 + g && Math.abs(b) <= d / 2 + g) out.push({ x: i, y: j }); }
  if (!out.length) { const h = hexAt(px, pz); if (inb(S, h.x, h.y)) out.push(h); } return out;
}
function start(level, run) { // run: { seed, hp: {dave: 40, ...}, ups: {dave: ['swing']} }
  const S = { level: level.id, W: level.w, H: level.h, round: 0, seed: run.seed | 0, n: 0, units: [], props: [], drones: [], zones: [], coming: [], over: null, stats: { dealt: {}, taken: {}, wrecked: 0, broken: 0 }, hard: run.hard || 1, hit: run.hit || 1, mem: {} };
  S.c = new Uint8Array(S.W * S.H); S.o = new Int16Array(S.W * S.H).fill(-1); S.slick = level.slick ? level.slick : null;
  const put = (kind, cells, x, y, rot, hp, opt) => { const i = S.props.length, t = kind.h === 'tall' ? 2 : 1; cells = cells.filter(p => S.c[p.y * S.W + p.x] === 0); S.props.push(Object.assign({ i, k: kind.id, x, y, rot, hp, max: hp, cells }, opt)); for (const p of cells) { S.c[p.y * S.W + p.x] = t; S.o[p.y * S.W + p.x] = i; } };
  for (const [x1, y1, x2, y2, h] of level.walls || []) { const A = [x1 * HX, y1 * HY], B = [x2 * HX, y2 * HY], L = Math.hypot(B[0] - A[0], B[1] - A[1]); put(h === 'low' ? P.lowwall : P.wall, boxCells(S, (x1 + x2) / 2, (y1 + y2) / 2, L, .3, -Math.atan2(B[1] - A[1], B[0] - A[0]), .4), (x1 + x2) / 2, (y1 + y2) / 2, 0, 0); }
  for (const [k, x, y, r, o] of level.props) { const K = P[k]; if (!K) throw Error('no prop ' + k); const rot = (r || 0) * Math.PI / 180; if (K.h === 'none') { S.props.push({ i: S.props.length, k, x, y, rot, hp: 0, max: 0, cells: [], deco: 1 }); continue; } put(K, boxCells(S, x + (K.cz || 0) * Math.sin(rot) / HX, y + (K.cz || 0) * Math.cos(rot) / HY, K.w, K.d, rot), x, y, rot, K.hp); if (o) Object.assign(S.props[S.props.length - 1], o); }
  for (const p of level.water || []) for (const q of p) { const i = q[1] * S.W + q[0]; if (S.c[i] === 0) S.c[i] = 3; }
  ORDER.forEach((id, i) => { const H = HEROES[id], [x, y] = level.starts[i], deck = []; for (const c of DECK[id]) for (let k = 0; k < c.n; k++) deck.push({ u: id[0] + c.id + k, c: c.id, kept: 0 }); S.units.push({ id, hero: 1, x, y, hp: Math.min(H.hp, run.hp ? run.hp[id] : H.hp), max: H.hp, block: 0, pts: 0, falls: 0, face: 4, rage: 0, spirit: 0, own: 0, ups: (run.ups && run.ups[id]) || [], draw: shuffle(S, deck), used: [], hand: [], heat: 0 }); });
  for (const b of level.bots) spawn(S, b[0], b[1], b[2], { group: b[3], asleep: b[3] !== 0, face: b[4] === undefined ? 1 : b[4] });
  for (const m of level.machines || []) { const r = m[3] || 0; const u = spawn(S, 'machine', m[1], m[2], { still: 1, asleep: false, name: m[4].name, prop: m[0], rot: r * Math.PI / 180, about: m[4].about || '', tag: m[4].tag }); u.hp = u.max = Math.round(m[4].hp * S.hard); }
  S.items = (level.items || []).map(a => ({ k: a[0], x: a[1], y: a[2] })); S.goal = level.goal; if (level.init) level.init(S, K); return S;
}
function clone(S) { const D = Object.assign({}, S); D.c = S.c.slice(); D.o = S.o.slice(); D.units = S.units.map(u => Object.assign({}, u)); D.props = S.props.map(p => p.hp || p.max ? Object.assign({}, p) : p); D.drones = S.drones.map(d => Object.assign({}, d)); D.zones = S.zones.map(z => Object.assign({}, z)); D.items = S.items.slice(); D.coming = S.coming.slice(); D.mem = Object.assign({}, S.mem); D.stats = { dealt: Object.assign({}, S.stats.dealt), taken: Object.assign({}, S.stats.taken), wrecked: S.stats.wrecked, broken: S.stats.broken }; return D; }
function spawn(S, type, x, y, o) { const B = BOTS[type]; if (at(S, x, y) || S.c[y * S.W + x]) { const q = nearFree(S, { x, y }); if (!q) return null; x = q.x; y = q.y; } const hp = Math.round(B.hp * (type === 'machine' ? 1 : S.hard)), u = Object.assign({ id: 'r' + S.n++, type, name: B.name, x, y, hp, max: hp, block: 0, face: 1, step: 0, asleep: false }, o || {}); S.units.push(u); return u; }
function nearFree(S, p, ok) { let b = null, bd = 99; for (let y = Math.max(0, p.y - 5); y < Math.min(S.H, p.y + 6); y++) for (let x = Math.max(0, p.x - 5); x < Math.min(S.W, p.x + 6); x++) { const d = dist(p, { x, y }); if (d < bd && free(S, x, y) && (!ok || ok({ x, y }))) { bd = d; b = { x, y }; } } return b; }
// ---- seeing and cover ----
function clear(S, a, b) { // can a see b? Only tall things are in the way
  const A = mid(a.x, a.y), B = mid(b.x, b.y), dx = B[0] - A[0], dz = B[1] - A[1], n = Math.ceil(Math.hypot(dx, dz) / HX * 3), ax = ix(S, a), bx = ix(S, b); let last = -1;
  for (let s = -1; s <= 1; s += 2) { let ok = true; const ox = -dz / (Math.hypot(dx, dz) || 1) * .16 * s, oz = dx / (Math.hypot(dx, dz) || 1) * .16 * s; for (let i = 1; i < n; i++) { const t = i / n, h = hexAt(A[0] + dx * t + ox, A[1] + dz * t + oz); if (!inb(S, h.x, h.y)) continue; const k = h.y * S.W + h.x; if (k === ax || k === bx || k === last) continue; last = k; if (S.c[k] === 2) { ok = false; break; } } if (ok) return true; last = -1; } return false;
}
function coverOf(S, t, from) { // the thing t hides behind when shot at from there, or -1
  const d = dist(t, from); if (d < 2) return -1; const w = ang(t, from); let best = -1, bt = .62; // within about 35 degrees of the line
  for (let k = 0; k < 6; k++) { const q = go(t, k, 1); if (!inb(S, q.x, q.y)) continue; const i = ix(S, q), c = S.c[i]; if (c !== 1 && c !== 2) continue; if (q.x === from.x && q.y === from.y) continue; const a = turnOf(w, k * Math.PI / 3); if (a < bt) { bt = a; best = S.o[i]; } } return best;
}
const shields = (S, x, y) => { const out = []; for (let k = 0; k < 6; k++) { const q = go({ x, y }, k, 1); if (!inb(S, q.x, q.y)) continue; const c = S.c[ix(S, q)]; if (c === 1 || c === 2) out.push({ d: k, tall: c === 2, prop: S.o[ix(S, q)] }); } return out; };
const sees = (S, a, b, r) => dist(a, b) <= (r || SIGHT) && clear(S, a, b);
function seen(S) { const v = new Uint8Array(S.W * S.H); for (const h of up(S).concat(S.drones)) for (let y = Math.max(0, h.y - SIGHT); y <= Math.min(S.H - 1, h.y + SIGHT); y++) for (let x = Math.max(0, h.x - SIGHT); x <= Math.min(S.W - 1, h.x + SIGHT); x++) { const i = y * S.W + x; if (!v[i] && dist(h, { x, y }) <= SIGHT && clear(S, h, { x, y })) v[i] = 1; } return v; }
// ---- walking ----
function reach(S, u, n, smash) { // every hex within n steps: { d, prev }
  const N = S.W * S.H, d = new Int8Array(N).fill(-1), prev = new Int16Array(N).fill(-1), q = [ix(S, u)]; d[q[0]] = 0; const occ = new Map(); for (const v of S.units) if (!v.gone && v !== u) occ.set(ix(S, v), v);
  for (let h = 0; h < q.length; h++) { const i = q[h], k = d[i]; if (k >= n) continue; const p = { x: i % S.W, y: i / S.W | 0 }; for (let w = 0; w < 6; w++) { const m = go(p, w, 1); if (!inb(S, m.x, m.y)) continue; const j = ix(S, m); if (d[j] >= 0) continue; const c = S.c[j]; if (c && !(smash && c === 1 && S.props[S.o[j]].max)) continue; const o = occ.get(j); if (o && (o.still || !!o.hero !== !!u.hero && !(o.ours && u.hero))) continue; d[j] = k + 1; prev[j] = i; q.push(j); } }
  return { d, prev, q, ok: j => d[j] >= 0 && !occ.has(j) && S.c[j] === 0 || d[j] >= 0 && !occ.has(j) && smash };
}
function pathTo(S, R, p) { const out = []; for (let i = ix(S, p); i >= 0; i = R.prev[i]) out.unshift([i % S.W, i / S.W | 0]); return out; }
function spots(S, u, n) { const R = reach(S, u, n), out = []; for (const i of R.q) if (R.ok(i) && R.d[i] > 0) out.push({ x: i % S.W, y: i / S.W | 0, d: R.d[i] }); return out; }
function flood(S, goals, smash) { const d = new Int16Array(S.W * S.H).fill(999), q = []; for (const g of goals) { d[ix(S, g)] = 0; q.push(ix(S, g)); } for (let h = 0; h < q.length; h++) { const i = q[h], p = { x: i % S.W, y: i / S.W | 0 }; for (let w = 0; w < 6; w++) { const m = go(p, w, 1); if (!inb(S, m.x, m.y)) continue; const j = ix(S, m); if (d[j] < 999 || S.c[j] && !(smash && S.c[j] === 1)) continue; d[j] = d[i] + 1; q.push(j); } } return d; }
const stride = S => awake(S).some(r => !r.ours) ? WALK : WALK * 2; // nobody after you: a walk goes twice as far
// Robots on their way: shown on the map a round before they arrive.
function later(S, type, x, y, o) { const p = free(S, x, y) ? { x, y } : nearFree(S, { x, y }); if (p) S.coming = S.coming.concat(Object.assign({ type, x: p.x, y: p.y }, o)); }
function arrive(S, log) { const L = S.coming; S.coming = []; for (const c of L) { const u = spawn(S, c.type, c.x, c.y, { fresh: 1, group: 0 }); if (u) log.push({ t: 'spawn', id: u.id, x: u.x, y: u.y, how: c.how }); } }
// ---- things happening. Each one leaves a line in the log, which the page plays back ----
function face(u, p) { if (p.x !== u.x || p.y !== u.y) u.face = dirTo(u, p); }
function wake(S, u, log) { if (!u.asleep) return; const ids = [], near = bots(S).filter(b => b.asleep && dist(b, u) <= 4).map(b => b.group); for (const b of bots(S)) if (b.asleep && (b === u || u.group && b.group === u.group || near.includes(b.group))) { b.asleep = false; b.fresh = 1; ids.push(b.id); } /* the noise reaches guards close by */ if (ids.length) log.push({ t: 'wake', ids }); }
function look(S, log) { for (const b of bots(S)) if (b.asleep) { for (const h of up(S)) if (dist(h, b) <= WAKE && clear(S, h, b)) { wake(S, b, log); break; } } }
function hurt(S, u, n, log, src) { // src: { from, by, shot, pierce, cover, push }
  if (!u || u.gone || u.down || u.out || n <= 0) return 0; src = src || {}; let half = false, shield = false;
  if (src.shot && !src.pierce) { const c = coverOf(S, u, src.from); if (c >= 0) { const was = n; n = Math.ceil(n / 2); half = true; hitProp(S, c, (was - n) * (src.cover || 1), log, src.from); } }
  if (u.type === 'barricade' && src.from && !src.pierce && turnOf(ang(u, src.from), u.face * Math.PI / 3) < 1.1) { n = Math.ceil(n / 2); shield = true; }
  if (u.safe) { log.push({ t: 'note', id: u.id, s: 'Shielded' }); n = 0; }
  const b = Math.min(u.block, n); u.block -= b; n -= b; const was = u.hp; u.hp = Math.max(0, u.hp - n); const did = was - u.hp;
  log.push({ t: 'hurt', id: u.id, n: did, block: b, half, shield, hp: u.hp, by: src.by, from: src.from && [src.from.x, src.from.y] });
  if (u.hero) { S.stats.taken[u.id] = (S.stats.taken[u.id] || 0) + did; if (u.id === 'dave' && src.by) { u.rage = Math.min(5, u.rage + 1); } }
  else { if (src.by && HEROES[src.by]) S.stats.dealt[src.by] = (S.stats.dealt[src.by] || 0) + did; wake(S, u, log); }
  if (u.hp <= 0) fall(S, u, log, src); return did;
}
function fall(S, u, log, src) {
  if (u.hero) { u.down = 1; u.falls++; u.block = 0; u.rage = 0; if (u.falls >= 3) { u.out = 1; log.push({ t: 'out', id: u.id }); } else log.push({ t: 'down', id: u.id, falls: u.falls }); if (u.id === 'aaron') S.drones = []; if (!up(S).length) { S.over = 'lose'; log.push({ t: 'over', s: 'lose' }); } return; }
  if (u.boss && S.mem.bossHook) { } u.gone = 1; S.stats.wrecked++; log.push({ t: 'dead', id: u.id, x: u.x, y: u.y, from: src && src.from && [src.from.x, src.from.y] }); S.zones = S.zones.filter(z => z.by !== u.id); if (u.still) { S.mem[u.tag] = (S.mem[u.tag] || 0) + 1; boom(S, u, 1, 0, log, { quiet: 1 }); }
  const L = levelOf(S); if (L.onDead) L.onDead(S, u, log, K); check(S, log);
}
function hitProp(S, i, n, log, from, by) {
  const p = S.props[i]; if (!p || p.dead || !p.max || n <= 0) return 0; p.hp = Math.max(0, p.hp - n); log.push({ t: 'prop', i, n, hp: p.hp, from: from && [from.x, from.y] }); if (p.hp > 0) return n;
  p.dead = 1; S.stats.broken++; for (const q of p.cells) { S.c[ix(S, q)] = 0; S.o[ix(S, q)] = -1; } const k = P[p.k]; log.push({ t: 'break', i, from: from && [from.x, from.y], falls: !!k.falls && !!from, boom: !!k.boom });
  const c = p.cells, cen = c.length ? hexAt(c.reduce((s, q) => s + mid(q.x, q.y)[0], 0) / c.length, c.reduce((s, q) => s + mid(q.x, q.y)[1], 0) / c.length) : hexAt(p.x * HX, p.y * HY);
  if (k.falls && from) { const d = dirTo(from, cen), done = new Set(); for (const q of c) { const m = go(q, d, 1), u = inb(S, m.x, m.y) && at(S, m.x, m.y); if (u && !done.has(u.id)) { done.add(u.id); hurt(S, u, 8, log, { by: by || 'prop' }); } const o = inb(S, m.x, m.y) ? S.o[ix(S, m)] : -1; if (o >= 0 && !done.has(o)) { done.add(o); hitProp(S, o, 8, log, from, by); } } }
  if (k.zap) { const done = new Set(); for (const q of c) for (let w = 0; w < 6; w++) { const m = go(q, w, 1), u = inb(S, m.x, m.y) && at(S, m.x, m.y); if (u && !done.has(u.id)) { done.add(u.id); hurt(S, u, 4, log, { by: by || 'prop' }); } } log.push({ t: 'zap', i }); }
  if (k.balls) roll(S, cen, from ? dirTo(from, cen) : 1, log, by);
  if (k.boom) boom(S, cen, 2, k.boom, log, { by: by || 'prop', cells: c }); const L = levelOf(S); if (L.onBreak) L.onBreak(S, p, log, K); return n;
}
function roll(S, p, d, log, by) { const path = [[p.x, p.y]]; let q = p; for (let i = 0; i < 7; i++) { const m = go(q, d, 1); if (!inb(S, m.x, m.y) || S.c[ix(S, m)]) break; q = m; path.push([q.x, q.y]); } log.push({ t: 'balls', path }); for (const [x, y] of path.slice(1)) { const u = at(S, x, y); if (u) { hurt(S, u, 6, log, { by: by || 'prop' }); push(S, u, d, 1, log, 0, by); } } }
function boom(S, p, r, n, log, o) { o = o || {}; const cells = o.cells && o.cells.length ? o.cells : [p], near = q => Math.min(...cells.map(c => dist(c, q))); log.push({ t: 'boom', x: p.x, y: p.y, r, big: n > 9 }); if (!n) return; for (const u of S.units.slice()) if (!u.gone && near(u) <= r && !(o.spare && u.hero)) hurt(S, u, near(u) < 2 ? n : Math.ceil(n / 2), log, { by: o.by || 'boom', from: p === u ? null : null }); for (const q of S.props) if (!q.dead && q.max && q.cells.some(c => near(c) <= r)) hitProp(S, q.i, o.cover || n, log, p, o.by); }
function push(S, u, d, n, log, slam, by) { // thrown straight; on a bowling lane twice as far
  if (u.gone || u.out || u.still) return; const B = BOTS[u.type]; if (B && B.big) n = Math.min(n, 1); const path = [[u.x, u.y]]; let hit = null;
  for (let i = 0; i < n; i++) { const m = go(u, d, 1); if (!inb(S, m.x, m.y)) break; const c = S.c[ix(S, m)], v = at(S, m.x, m.y); if (c === 1 || c === 2) { hit = { prop: S.o[ix(S, m)] }; break; } if (c === 3) { hit = { water: 1 }; break; } if (v) { hit = { id: v.id }; break; } u.x = m.x; u.y = m.y; path.push([m.x, m.y]); if (S.slick && i === n - 1 && n < 9 && S.slick(m.x, m.y)) n++; }
  log.push({ t: 'push', id: u.id, path, hit: !!hit }); if (u.aim) { u.aim = null; log.push({ t: 'note', id: u.id, s: 'Aim lost' }); u.step--; } const from = { x: path[0][0], y: path[0][1] };
  if (hit && slam) { hurt(S, u, slam, log, { by }); if (hit.id) hurt(S, get(S, hit.id), slam, log, { by }); if (hit.prop >= 0) hitProp(S, hit.prop, slam + 4, log, path.length > 1 ? { x: path[path.length - 2][0], y: path[path.length - 2][1] } : from, by); } pick(S, u, log); look(S, log);
}
function pick(S, u, log) { if (!u.hero || u.down) return; const i = S.items.findIndex(t => t.x === u.x && t.y === u.y); if (i < 0) return; const t = S.items[i]; S.items = S.items.filter((_, j) => j !== i); log.push({ t: 'item', id: u.id, k: t.k, x: t.x, y: t.y }); if (t.k === 'aid') mend(S, u, 12, log); else { u.pts++; log.push({ t: 'pts', id: u.id }); } }
function mend(S, u, n, log) { const was = u.hp; u.hp = Math.min(u.max, u.hp + n); log.push({ t: 'heal', id: u.id, n: u.hp - was }); }
function guard(S, u, n, log) { u.block += n; log.push({ t: 'block', id: u.id, n }); }
function walk(S, u, path, log, smash) { // leaving someone's side costs a free hit, once per enemy per round
  const done = [[u.x, u.y]]; let cut = false;
  for (const [x, y] of path.slice(1)) { const from = { x: u.x, y: u.y }; for (const f of foes(S, u)) if (!f.asleep && !f.still && !f.swiped && !f.down && dist(f, from) === 1 && dist(f, { x, y }) > 1) { f.swiped = 1; log.push({ t: 'walk', id: u.id, path: done.splice(0, done.length, [u.x, u.y]) }); face(f, u); log.push({ t: 'swipe', id: f.id, to: u.id }); hurt(S, u, FREE, log, { by: f.id, from: f }); if (u.down || u.gone) { cut = true; break; } } if (cut) break;
    if (smash && S.c[y * S.W + x] === 1) { log.push({ t: 'walk', id: u.id, path: done.splice(0, done.length, [u.x, u.y]) }); hitProp(S, S.o[y * S.W + x], 99, log, from); if (u.gone) return; } u.x = x; u.y = y; done.push([x, y]); if (done.length > 1) u.face = dirTo(from, u); if (u.hero) { pick(S, u, log); look(S, log); } }
  if (done.length > 1) log.push({ t: 'walk', id: u.id, path: done });
}
// ---- what a card does ----
const ups = (u, c) => u.ups.includes(c.id), val = (u, c) => (ups(u, c) && c.up || c.v || 0), blk = (u, c) => (ups(u, c) && c.upb || c.block || 0), hea = (u, c) => (ups(u, c) && c.uph || c.heal || 0);
function power(S, u, c, k, t) { let n = val(u, c); if (!n) return 0; if (k && c.saved) n += Math.min(k.kept, c.savedMax || 1) * c.saved; if (c.grow) n += u.heat * c.grow; if (c.far && t) n += dist(u, t) - 1; if (u.id === 'dave') n += u.rage * 2; return n; }
const words = (u, c) => c.text.replace(/\{(\w+)\}/g, (_, k) => k === 'v' ? val(u, c) : k === 'block' ? blk(u, c) : k === 'heal' ? hea(u, c) : k === 'regen' ? (ups(u, c) ? c.upr : c.regen) : c[k]);
const cardOf = (u, uid) => uid === 'own' ? { u: 'own', c: HEROES[u.id].own, kept: 0 } : u.hand.find(k => k.u === uid);
const costOf = (u, uid) => { const k = cardOf(u, uid); return k ? C[k.c].pts : 9; };
const canUse = (u, uid) => !u.down && !u.out && costOf(u, uid) <= u.pts && !(uid === 'own' && u.own);
function sidesOf(S, u, t, n) { // the hexes next to t this hero can strike from
  const R = reach(S, u, n || RUN), out = [], cells = t.prop !== undefined && !t.id ? S.props[t.prop].cells : [t], seenC = new Set(); for (const c of cells) for (let w = 0; w < 6; w++) { const m = go(c, w, 1); if (!inb(S, m.x, m.y)) continue; const i = ix(S, m); if (seenC.has(i)) continue; seenC.add(i); if (i === ix(S, u)) out.push({ x: m.x, y: m.y, d: 0 }); else if (R.d[i] > 0 && R.ok(i)) out.push({ x: m.x, y: m.y, d: R.d[i] }); } return out;
}
function bestSide(S, u, t, n) { const L = sidesOf(S, u, t, n); let b = null, bs = -1e9; const danger = awake(S).filter(r => r.id !== t.id); for (const p of L) { let s = -p.d * .3; if (p.d) for (const f of foes(S, u)) if (!f.asleep && !f.still && !f.swiped && dist(f, u) === 1 && dist(f, p) > 1) s -= 5; for (const r of danger) if (BOTS[r.type].range && dist(r, p) <= BOTS[r.type].range + 4 && clear(S, r, p)) s -= coverOf(S, p, r) >= 0 ? .6 : 1.5; if (t.type === 'barricade' && turnOf(ang(t, p), t.face * Math.PI / 3) < 1.1) s -= 4; if (s > bs) { bs = s; b = p; } } return b; }
// Everything this card can be used on right now.
function targets(S, u, uid) {
  const k = cardOf(u, uid); if (!k || !canUse(u, uid)) return []; const c = C[k.c], out = [], see = (t, r) => dist(u, t) <= r && clear(S, u, t);
  if (c.kind === 'self' || c.kind === 'area') { if (c.drones && !S.drones.length || c.bomb && !S.drones.length) return []; return [{ self: 1 }]; }
  if (c.kind === 'friend') return up(S).filter(h => dist(h, u) <= c.range).map(h => ({ id: h.id }));
  if (c.kind === 'line') { for (let d = 0; d < 6; d++) { const L = lineOf(S, u, d, c); if (L.cells.length) out.push({ d, cells: L.cells, x: L.cells[L.cells.length - 1].x, y: L.cells[L.cells.length - 1].y }); } return out; }
  if (c.kind === 'spot') { for (let y = Math.max(0, u.y - c.range); y <= Math.min(S.H - 1, u.y + c.range); y++) for (let x = Math.max(0, u.x - c.range); x <= Math.min(S.W - 1, u.x + c.range); x++) if (dist(u, { x, y }) <= c.range && (c.boom ? inb(S, x, y) && S.c[y * S.W + x] !== 2 && clear(S, u, { x, y }) : c.wall ? free(S, x, y) && dist(u, { x, y }) > 0 && clear(S, u, { x, y }) : open(S, x, y))) out.push({ x, y }); return out; }
  for (const b of bots(S)) { if (b.ours || c.take && (b.still || b.boss)) continue; if (b.hide) continue; if (c.kind === 'hit') { const s = bestSide(S, u, b); if (s) out.push({ id: b.id, side: s }); } else if (see(b, c.range) && !(c.hero === 'marc' && c.own && (b.still || BOTS[b.type].big))) out.push({ id: b.id }); }
  if (c.kind === 'any') for (const h of up(S)) if (h !== u && see(h, c.range) && dist(h, u) > 1) out.push({ id: h.id });
  if ((c.kind === 'hit' || c.kind === 'shot') && !c.take && !c.own && !c.leech) for (const p of S.props) if (p.max && !p.dead && p.cells.length) { if (c.kind === 'hit') { const s = bestSide(S, u, { prop: p.i, x: p.cells[0].x, y: p.cells[0].y }); if (s) out.push({ prop: p.i, side: s }); } else if (p.cells.some(q => dist(u, q) <= c.range && clear(S, u, q))) out.push({ prop: p.i }); }
  return out;
}
function lineOf(S, u, d, c) { const cells = [], ids = []; let p = u; for (let i = 0; i < c.range; i++) { const m = go(p, d, 1); if (!inb(S, m.x, m.y)) break; const k = S.c[ix(S, m)]; if (!c.pierce && (k === 2 || k === 3 || k === 1 && !S.props[S.o[ix(S, m)]].max)) break; if (c.pierce && k === 2 && !S.props[S.o[ix(S, m)]].max) break; const v = at(S, m.x, m.y); if (v && v.still && !c.pierce) break; p = m; cells.push(m); if (v && !v.hero) ids.push(v.id); } if (!c.pierce) while (cells.length && !canLand(S, u, cells[cells.length - 1])) cells.pop(); return { cells, ids }; }
const canLand = (S, u, m) => { const v = at(S, m.x, m.y); return !v || !v.hero && !BOTS[v.type].big; };
function spirit(S, u, log) { if (u.id !== 'marc') return; u.spirit++; if (u.spirit >= 5) { u.spirit = 0; S.mem.gift = 1; log.push({ t: 'spirit' }); } }
// One planned thing. Returns its log, or null if it can't be done (any more).
function act(S, a) {
  const u = get(S, a.h), log = []; if (!u || S.over) return null;
  if (a.t === 'keep') { if (u.keep === a.u) u.keep = null; else u.keep = a.u; return log; }
  if (u.down || u.out) return null;
  if (a.t === 'walk') { if (u.pts < 1) return null; const R = reach(S, u, stride(S)); let p = a; if (!inb(S, a.x, a.y) || !(R.d[ix(S, a)] > 0 && R.ok(ix(S, a)))) return null; u.pts--; walk(S, u, pathTo(S, R, p), log); tidy(S); return log; }
  if (a.t === 'help') { const f = get(S, a.id); const s = f && f.down && !f.out && bestSide(S, u, f); const n = f && f.falls >= 2 ? 2 : 1; if (!s || u.pts < n) return null; u.pts -= n; const R = reach(S, u, RUN); if (s.d) walk(S, u, pathTo(S, R, s), log); if (u.down) return log; f.down = 0; f.hp = Math.max(1, Math.round(f.max * .25)); f.block = 0; log.push({ t: 'help', id: u.id, to: f.id, hp: f.hp }); spirit(S, u, log); return log; }
  if (a.t !== 'card') return null; const k = cardOf(u, a.u); if (!k || !canUse(u, a.u)) return null; const c = C[k.c]; let t = a.id ? get(S, a.id) : null; if (a.id && (!t || t.gone)) return null;
  // is it still possible?
  let side = null; if (c.kind === 'hit') { const T = t || (S.props[a.prop] && !S.props[a.prop].dead ? { prop: a.prop, x: S.props[a.prop].cells[0].x, y: S.props[a.prop].cells[0].y } : null); if (!T) return null; const L = sidesOf(S, u, T); side = a.side && L.find(p => p.x === a.side.x && p.y === a.side.y) || bestSide(S, u, T); if (!side) return null; }
  if (c.kind === 'shot' || c.kind === 'any') { if (t) { if (dist(u, t) > c.range || !clear(S, u, t)) return null; } else { const p = S.props[a.prop]; if (!p || p.dead || !p.cells.some(q => dist(u, q) <= c.range && clear(S, u, q))) return null; } }
  if (c.kind === 'friend' && (!t || t.down || dist(u, t) > c.range)) return null; if (c.kind === 'spot' && !targets(S, u, a.u).some(p => p.x === a.x && p.y === a.y)) return null; if ((c.drones || c.bomb) && !S.drones.length) return null;
  u.pts -= c.pts; if (a.u === 'own') u.own = 1; else { u.hand = u.hand.filter(x => x !== k); if (!c.once) u.used = u.used.concat({ u: k.u, c: k.c, kept: 0 }); if (u.keep === k.u) u.keep = null; }
  const from0 = { x: u.x, y: u.y }; if (side && side.d) { const R = reach(S, u, RUN); walk(S, u, pathTo(S, R, side), log); if (u.down) return log; if (t && t.gone) return log; }
  const tp = t || (a.prop >= 0 ? S.props[a.prop].cells.reduce((b, q) => !b || dist(u, q) < dist(u, b) ? q : b, null) : a.d !== undefined ? go(u, a.d, 1) : a.x !== undefined ? a : null); if (tp) face(u, tp);
  const n = power(S, u, c, k, t || tp), by = u.id; log.push({ t: 'card', id: u.id, c: c.id, to: t && t.id, prop: a.prop, x: tp ? tp.x : u.x, y: tp ? tp.y : u.y, kind: c.kind });
  if (n && u.id === 'dave' && u.rage) { u.rage = 0; }
  const b = blk(u, c); if (b) guard(S, u, b + (c.recall ? S.drones.length * c.recall : 0), log); if (c.heal) mend(S, t || u, hea(u, c), log);
  if (c.recall) { log.push({ t: 'recall', ids: S.drones.map(d => d.id) }); S.drones = []; }
  if (c.taunt) { u.taunt = 1; log.push({ t: 'taunt', id: u.id }); } if (c.smoke) { for (const h of up(S)) if (dist(h, u) <= 1) h.smoke = 1; log.push({ t: 'smoke', x: u.x, y: u.y }); } if (c.regen) { t.regen = 3; t.regenN = ups(u, c) ? c.upr : c.regen; log.push({ t: 'regen', id: t.id }); } if (c.id === 'turn') { t.pts++; log.push({ t: 'pts', id: t.id }); }
  if (c.id === 'drone') { if (S.drones.length >= 2) { log.push({ t: 'recall', ids: [S.drones[0].id] }); S.drones.shift(); } const d = { id: 'd' + S.n++, x: a.x, y: a.y }; S.drones.push(d); log.push({ t: 'drone', id: d.id, x: d.x, y: d.y }); }
  if (c.drones) for (let i = 0; i < c.drones; i++) airFire(S, log); if (c.bomb) { const D = S.drones; S.drones = []; for (const d of D) { log.push({ t: 'pop', id: d.id }); boom(S, d, 2, n, log, { by, spare: 1, flat: 1 }); } }
  if (c.wall) { const base = dirTo(u, a), cells = [{ x: a.x, y: a.y }]; for (const w of [(base + 2) % 6, (base + 5) % 6]) { const m = go(a, w, 1); if (free(S, m.x, m.y)) cells.push(m); } for (const q of cells) { const i = S.props.length, m = mid(q.x, q.y); S.props.push({ i, k: 'barrier', x: m[0] / HX, y: m[1] / HY, rot: -(ang(u, a) + Math.PI / 2), hp: 10, max: 10, cells: [q], temp: 1 }); S.c[ix(S, q)] = 1; S.o[ix(S, q)] = i; log.push({ t: 'raise', i }); } }
  if (c.kind === 'area') { log.push({ t: 'quake', x: u.x, y: u.y, r: c.r }); if (c.shield) for (const h of up(S)) if (dist(h, u) <= 3) guard(S, h, c.shield, log); for (const r of bots(S)) if (dist(r, u) <= c.r && !r.ours) hurt(S, r, n, log, { by, from: u, pierce: 1 }); if (c.id === 'pound') for (const p of S.props.slice()) if (p.max && !p.dead && p.cells.some(q => dist(q, u) <= c.r)) hitProp(S, p.i, n, log, u, by); }
  if (c.kind === 'spot' && c.boom) { log.push({ t: 'lob', id: u.id, x: a.x, y: a.y }); boom(S, a, c.r, n, log, { by, spare: 1, cover: 14 }); }
  if (c.kind === 'line') { const L = lineOf(S, u, a.d, c); if (c.pierce) { log.push({ t: 'beam', id: u.id, x: L.cells[L.cells.length - 1].x, y: L.cells[L.cells.length - 1].y }); const pr = new Set(); for (const q of L.cells) { const v = at(S, q.x, q.y); if (v && !v.hero) hurt(S, v, n, log, { by, from: u, shot: 1, pierce: 1 }); const o = S.o[ix(S, q)]; if (o >= 0 && !pr.has(o)) { pr.add(o); hitProp(S, o, 5, log, u, by); } } }
    else { const d = a.d; for (const q of L.cells) { const o = S.o[ix(S, q)]; if (o >= 0) hitProp(S, o, 99, log, u, by); const v = at(S, q.x, q.y); if (v && !v.hero) { log.push({ t: 'walk', id: u.id, path: [[u.x, u.y], [q.x, q.y]], dash: 1 }); hurt(S, v, n, log, { by, from: u }); if (!v.gone) { const s = [(d + 1) % 6, (d + 5) % 6, d].find(w => { const m = go(v, w, 1); return free(S, m.x, m.y); }); if (s === undefined) break; push(S, v, s, 1, log, 0, by); } } log.push({ t: 'walk', id: u.id, path: [[u.x, u.y], [q.x, q.y]], dash: 1 }); u.x = q.x; u.y = q.y; u.face = d; pick(S, u, log); } look(S, log); } }
  if (c.take) { t.ours = k.kept ? 2 : 1; t.aim = null; t.asleep = false; log.push({ t: 'take', id: t.id }); }
  else if (c.kind === 'hit' || c.kind === 'shot' || c.kind === 'any') {
    if (!t) { log.push({ t: c.kind === 'hit' ? 'swing' : 'shot', id: u.id, x: tp.x, y: tp.y, c: c.id }); hitProp(S, a.prop, n, log, u, by); }
    else if (t.hero) { const d = dirTo(t, u); const spot = [0, 1, 2, 3, 4, 5].map(w => go(u, w, 1)).filter(p => free(S, p.x, p.y)).sort((p, q) => dist(p, t) - dist(q, t))[0]; if (spot) { log.push({ t: 'pull', id: t.id, by: u.id, path: [[t.x, t.y], [spot.x, spot.y]] }); t.x = spot.x; t.y = spot.y; } guard(S, t, c.v, log); pick(S, t, log); look(S, log); }
    else { log.push({ t: c.kind === 'hit' ? 'swing' : 'shot', id: u.id, to: t.id, x: t.x, y: t.y, c: c.id }); const d = dirTo(u, t), was = t.hp; const did = hurt(S, t, n, log, { by, from: { x: u.x, y: u.y }, shot: c.kind !== 'hit' });
      if (c.leech) mend(S, u, did, log); if (c.grow) u.heat++;
      if (c.kind === 'any' && !t.gone) { const spot = [0, 1, 2, 3, 4, 5].map(w => go(u, w, 1)).filter(p => free(S, p.x, p.y)).sort((p, q) => dist(p, t) - dist(q, t))[0]; if (spot && dist(u, t) > 1) { log.push({ t: 'pull', id: t.id, by: u.id, path: [[t.x, t.y], [spot.x, spot.y]] }); t.x = spot.x; t.y = spot.y; if (t.aim) { t.aim = null; t.step--; log.push({ t: 'note', id: t.id, s: 'Aim lost' }); } } }
      if (c.push && !t.gone) push(S, t, d, c.push, log, c.slam || 0, by);
      if (c.jump) { const hit = [t.id]; let p = { x: t.x, y: t.y }; for (let i = 0; i < c.jump; i++) { const v = bots(S).filter(r => !hit.includes(r.id) && !r.ours && dist(r, p) <= 4 && clear(S, p, r)).sort((x, y) => dist(x, p) - dist(y, p) || x.hp - y.hp)[0]; if (!v) break; hit.push(v.id); log.push({ t: 'arc', from: [p.x, p.y], to: v.id }); hurt(S, v, n, log, { by }); p = { x: v.x, y: v.y }; } }
      if (c.id === 'snap' && t.gone) { u.own = 0; } } }
  if (u.id === 'marc' && c.id !== 'guard') spirit(S, u, log); tidy(S); check(S, log); return log;
}
function tidy(S) { }
function airFire(S, log) { for (const d of S.drones) { const r = bots(S).filter(b => !b.asleep && !b.ours && !b.hide && dist(b, d) <= 7 && clear(S, d, b)).sort((a, b) => dist(a, d) - dist(b, d) || a.hp - b.hp)[0]; if (r) { log.push({ t: 'dshot', id: d.id, to: r.id }); hurt(S, r, C.drone.v, log, { by: 'aaron', from: d, shot: 1, pierce: 1 }); } } }
// ---- a round ----
function draw(S, u) { const keep = u.hand.filter(k => k.u === u.keep); u.used = u.used.concat(u.hand.filter(k => k.u !== u.keep).map(k => ({ u: k.u, c: k.c, kept: 0 }))); u.hand = keep.map(k => ({ u: k.u, c: k.c, kept: k.kept + 1 })); u.keep = null; while (u.hand.length < HAND) { if (!u.draw.length) { if (!u.used.length) break; u.draw = shuffle(S, u.used.slice()); u.used = []; } u.hand.push(u.draw[0]); u.draw = u.draw.slice(1); } }
function newRound(S) { const log = []; if (S.over) return log; S.round++; for (const u of S.units) { u.swiped = 0; if (u.hero) { if (u.out) continue; u.block = 0; u.taunt = 0; u.smoke = 0; u.own = 0; u.pts = PTS + (S.mem.gift ? 1 : 0); if (u.regen && !u.down) { u.regen--; mend(S, u, u.regenN, log); } draw(S, u); } } S.mem.gift = 0; const L = levelOf(S); arrive(S, log); if (L.onRound) L.onRound(S, log, K); look(S, log); plan(S); log.push({ t: 'round', n: S.round }); return log; }
// What each robot means to do this round, and who it is after.
function nextAct(S, r) { const A = BOTS[r.type].acts; if (!A.length) return null; let a = A[((r.step % A.length) + A.length) % A.length]; if (a.k === 'fix' && !bots(S).some(b => b !== r && !b.still && b.hp < b.max && dist(b, r) <= a.r + 3)) a = a.or; if (a.k === 'rocket' && !S.zones.some(z => z.by === r.id)) a = a.or || A[0]; return a; }
function plan(S) { const load = {}; for (const r of awake(S)) { if (r.fresh) { r.act = { n: 'Gets its bearings', k: 'wait' }; r.tgt = null; continue; } r.act = nextAct(S, r); if (r.aim && r.act.k === 'snipe') { r.tgt = r.aim; load[r.tgt] = (load[r.tgt] || 0) + 2; continue; } const o = best(S, r, r.act, load); r.tgt = o ? o.t : null; if (r.tgt) load[r.tgt] = (load[r.tgt] || 0) + 1; } }
const pow = (S, r, v) => r.ours ? v : Math.round(v * S.hit);
const hitting = a => a && /hit|shot|breach|snipe|aim|mark/.test(a.k);
// Where to stand and who to hit. Robots like hurting you, hate being shot in the open, go round your cover and, failing that, wreck it.
function best(S, r, a, load, pin) {
  if (!hitting(a)) return null; const B = BOTS[r.type], T = foes(S, r).filter(h => !h.smoke && !h.hide), melee = a.k === 'hit', R = reach(S, r, melee ? (a.run || B.move) : B.move, B.smash), range = melee ? 1 : a.k === 'aim' || a.k === 'mark' ? 14 : B.range || 7; if (!T.length) return null;
  const scared = r.ours ? [] : up(S), taunt = T.find(h => h.taunt && dist(h, r) <= 8); let b = null, bs = -1e9; const cost = []; for (const f of foes(S, r)) if (!f.asleep && !f.still && !f.swiped && dist(f, r) === 1) cost.push(f);
  for (const i of R.q) { if (i !== ix(S, r) && !R.ok(i)) continue; const p = { x: i % S.W, y: i / S.W | 0 }; let s0 = -R.d[i] * .05; for (const f of cost) if (dist(f, p) > 1) s0 -= 5; if (!melee && !B.big) { for (const h of scared) { const d = dist(h, p); if (d <= 9 && clear(S, h, p)) s0 -= coverOf(S, p, h) >= 0 ? .7 : 1.8; if (d < 3) s0 -= 1.5; } }
    for (const h of T) { const d = dist(h, p); if (d > range) continue; if (!melee && !clear(S, p, h)) continue; if (melee && d !== 1) continue; let n = pow(S, r, a.v || 8) * (a.x || 1), s = s0; if (!melee && a.k !== 'mark' && coverOf(S, h, p) >= 0) n = n / 2 + (B.cover || 1) * .5; n = Math.max(0, n - (r.ours ? 0 : h.block * .35)); s += n; if (h.hp <= n && !r.ours) s += 2; if (taunt) s += h === taunt ? 30 : 0; if (pin && h.id === pin) s += 4; if (load && load[h.id]) s -= load[h.id] * 3.2 * (r.ours ? 0 : 1); if (B.flank && coverOf(S, h, p) < 0) s += 2; if (s > bs) { bs = s; b = { t: h.id, x: p.x, y: p.y, i, R, s }; } } }
  return b;
}
function robot(S, r, log) {
  const B = BOTS[r.type], a = r.act || nextAct(S, r); r.block = 0; if (r.fresh) { r.fresh = 0; retreat(S, r, log); return; } if (!a) return; log.push({ t: 'turn', id: r.id, n: a.n });
  const strike = (h, n, o) => { if (h && !h.gone && !h.down) hurt(S, h, pow(S, r, n), log, Object.assign({ by: r.id, from: { x: r.x, y: r.y }, cover: B.cover }, o)); };
  if (a.k === 'fix') { const t = bots(S).filter(b => b !== r && !b.still && b.hp < b.max && dist(b, r) <= a.r).sort((x, y) => (y.max - y.hp) - (x.max - x.hp))[0]; r.step++; if (t) { face(r, t); log.push({ t: 'mend', id: r.id, to: t.id }); mend(S, t, a.v, log); } retreat(S, r, log); return; }
  if (a.k === 'guard') { r.step++; close(S, r, B.move, log); for (const b of bots(S)) if (!b.still && dist(b, r) <= a.r) guard(S, b, a.v, log); const h = near(S, r); if (h) face(r, h); return; }
  if (a.k === 'call') { r.step++; log.push({ t: 'call', id: r.id }); const L = levelOf(S); if (L.onCall) L.onCall(S, r, log, K); return; }
  if (a.k === 'snipe') { const h = r.aim && get(S, r.aim); r.aim = null; if (h && !h.down && !h.out && !h.smoke && sees(S, r, h, 16)) { r.step++; face(r, h); log.push({ t: 'shot', id: r.id, to: h.id, x: h.x, y: h.y, big: 1 }); strike(h, a.v, { shot: 1 }); return; } log.push({ t: 'note', id: r.id, s: 'Lost you' }); r.step = 1; const o = best(S, r, B.acts[0], null); if (o) { walk(S, r, pathTo(S, o.R, o), log); if (!r.gone) { r.aim = o.t; face(r, get(S, o.t)); log.push({ t: 'aim', id: r.id, to: o.t }); } } else { r.step = 0; close(S, r, B.move, log); } return; }
  if (a.k === 'rocket') { const Z = S.zones.filter(z => z.by === r.id); S.zones = S.zones.filter(z => z.by !== r.id); r.step++; for (const z of Z) { log.push({ t: 'lob', id: r.id, x: z.x, y: z.y, big: 1 }); boom(S, z, z.r, pow(S, r, a.v), log, { by: r.id, cover: 24 }); } return; }
  const o = best(S, r, a, null, r.tgt);
  if (a.k === 'mark') { const L = a.all ? up(S).filter(h => !h.smoke).sort((x, y) => y.hp - x.hp).slice(0, r.hp < r.max / 2 ? 3 : 2) : o ? [get(S, o.t)] : []; if (!L.length) { close(S, r, B.move, log); return; } r.step++; for (const h of L) { S.zones.push({ x: h.x, y: h.y, r: 1, by: r.id }); } face(r, L[0]); log.push({ t: 'zone', id: r.id }); return; }
  if (!o) { // nobody in reach. If something breakable hides them and the gun can reach it, shoot that; else come closer
    const h = r.ours ? null : hidden(S, r); if (h && a.k !== 'hit' && a.k !== 'aim') { r.step++; const p = S.props[h.p], q = h.q; face(r, q); log.push({ t: 'shot', id: r.id, x: q.x, y: q.y }); hitProp(S, p.i, Math.max(a.cv || 0, a.v * (B.cover || 1)), log, r); return; } close(S, r, B.move + (B.near && !B.big ? 1 : 0), log); return; }
  if (a.k === 'aim') { walk(S, r, pathTo(S, o.R, o), log); if (r.gone) return; r.step++; r.aim = o.t; face(r, get(S, o.t)); log.push({ t: 'aim', id: r.id, to: o.t }); return; }
  walk(S, r, pathTo(S, o.R, o), log, B.smash); if (r.gone) return; const h = get(S, o.t); if (!h || h.gone || h.down) return; face(r, h); r.step++;
  log.push({ t: a.k === 'hit' ? 'swing' : 'shot', id: r.id, to: h.id, x: h.x, y: h.y }); const at0 = { x: h.x, y: h.y };
  if (a.k === 'breach') { const c = coverOf(S, h, r); if (c >= 0) hitProp(S, c, a.cv, log, r); strike(h, a.v, {}); return; }
  for (let i = 0; i < (a.x || 1); i++) strike(h, a.v, { shot: a.k === 'shot' });
  if (a.r) { log.push({ t: 'quake', x: at0.x, y: at0.y, r: a.r, bad: 1 }); for (const f of foes(S, r)) if (f !== h && dist(f, at0) <= a.r) strike(f, Math.ceil(a.v / 2)); for (const p of S.props.slice()) if (p.max && !p.dead && p.cells.some(q => dist(q, at0) <= a.r)) hitProp(S, p.i, 20, log, r); }
  if (a.push && !h.down && !h.gone) push(S, h, dirTo(r, h), a.push, log, 0, r.id);
}
const near = (S, r) => foes(S, r).sort((a, b) => dist(a, r) - dist(b, r))[0];
function hidden(S, r) { const B = BOTS[r.type], R = B.range || 7; for (const h of foes(S, r).filter(h => !h.smoke).sort((a, b) => dist(a, r) - dist(b, r))) { if (dist(h, r) > R + 3) continue; const A = mid(r.x, r.y), Z = mid(h.x, h.y); for (let i = 1; i < 24; i++) { const q = hexAt(A[0] + (Z[0] - A[0]) * i / 24, A[1] + (Z[1] - A[1]) * i / 24), k = ix(S, q); if (S.c[k] === 2) { const p = S.props[S.o[k]]; if (p && p.max && dist(q, r) <= R) return { p: p.i, q }; break; } } } return null; }
function close(S, r, n, log) { // come closer, from cover to cover if it can
  const T = foes(S, r).filter(h => !h.smoke); if (!T.length) return; const B = BOTS[r.type], F = flood(S, T, B.smash), R = reach(S, r, n, B.smash); let b = null, bs = -1e9; for (const i of R.q) { if (i !== ix(S, r) && !R.ok(i)) continue; const p = { x: i % S.W, y: i / S.W | 0 }; let s = -Math.min(F[i], 200); if (B.range || B.near) for (const h of T) if (dist(h, p) <= 10 && clear(S, h, p)) s -= coverOf(S, p, h) >= 0 ? .3 : 1.1; if (s > bs) { bs = s; b = i; } } if (b !== null && b !== ix(S, r)) walk(S, r, pathTo(S, R, { x: b % S.W, y: b / S.W | 0 }), log, B.smash); const h = near(S, r); if (h && !r.gone) face(r, h); }
function retreat(S, r, log) { const T = up(S), B = BOTS[r.type], R = reach(S, r, Math.min(4, B.move)); let b = null, bs = -1e9; if (B.near && !B.range) { const h = near(S, r); if (h) face(r, h); return; } for (const i of R.q) { if (i !== ix(S, r) && !R.ok(i)) continue; const p = { x: i % S.W, y: i / S.W | 0 }; let s = -R.d[i] * .1; for (const h of T) { const d = dist(h, p); if (d <= 11 && clear(S, h, p)) s -= coverOf(S, p, h) >= 0 ? .8 : 3; if (d < 4) s -= 2; if (d > 9) s -= (d - 9) * .5; } if (s > bs) { bs = s; b = i; } } if (b !== null && b !== ix(S, r)) walk(S, r, pathTo(S, R, { x: b % S.W, y: b / S.W | 0 }), log); const h = near(S, r); if (h && !r.gone) face(r, h); }
function endRound(S) { // drones, then robots, then whatever the place itself does
  const log = []; if (S.over) return log; log.push({ t: 'robots' }); airFire(S, log); const list = awake(S).slice().sort((a, b) => (b.ours ? 1 : 0) - (a.ours ? 1 : 0)); for (const r of list) { if (S.over) break; if (r.gone || r.asleep) continue; robot(S, r, log); if (r.ours && !r.gone) { r.ours--; if (!r.ours) log.push({ t: 'free', id: r.id }); } } const L = levelOf(S); if (!S.over && L.onEnd) L.onEnd(S, log, K); check(S, log); return log;
}
function check(S, log) { if (S.over) return; const L = levelOf(S); if (L.won(S, K)) { S.over = 'win'; log.push({ t: 'over', s: 'win' }); } }
const LEVELS = {}; const levelOf = S => LEVELS[S.level], addLevel = L => { LEVELS[L.id] = L; };
// What would happen if everybody stopped planning now: who gets hurt, how much, and which robots do it. Robots still asleep are left out, so it gives nothing away.
function forecast(S) { const D = clone(S), log = endRound(D), hurtBy = {}; for (const h of heroes(S)) hurtBy[h.id] = { n: 0, block: 0, by: [], down: false }; const aims = []; for (const l of log) { if (l.t === 'hurt' && hurtBy[l.id]) { const q = hurtBy[l.id]; q.n += l.n; q.block += l.block; if (l.by && !q.by.includes(l.by)) q.by.push(l.by); } if (l.t === 'down' || l.t === 'out') hurtBy[l.id].down = true; if ((l.t === 'shot' || l.t === 'swing') && l.to) aims.push([l.id, l.to]); } return { hurt: hurtBy, aims, log, S: D }; }
const K = { pow, stride, later, shuffle, HX, HY, WALK, RUN, FREE, SIGHT, WAKE, PTS, P, C, BOTS, HEROES, ORDER, DECK, dist, go, dirTo, ang, mid, hexAt, inb, ix, at, get, heroes, up, bots, awake, foes, open, free, start, clone, spawn, nearFree, clear, coverOf, shields, sees, seen, reach, pathTo, spots, flood, hurt, hitProp, boom, push, mend, guard, act, targets, sidesOf, bestSide, lineOf, power, val, words, cardOf, costOf, canUse, newRound, endRound, nextAct, forecast, rnd, LEVELS, levelOf, addLevel, check, boxCells, fit: S => heroes(S).reduce((n, h) => n + (h.down ? 0 : h.hp), 0) / heroes(S).reduce((n, h) => n + h.max, 0) };
G.Rules = K; if (node) module.exports = K;
})(typeof window !== 'undefined' ? window : globalThis);
