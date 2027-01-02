// A player made of numbers. Used for balance tests, and as the computer friends on the page.
// skill: sharp (looks at what the robots will do), average (looks, but misjudges, and sometimes just does something), sloppy (hits whatever is close, rarely thinks about cover)
(function (G) {
const node = typeof module !== 'undefined', K = node ? require('./rules.js') : G.Rules, { C, BOTS, dist } = K;
const SKILL = { sharp: { fear: 1.25, noise: 0, dumb: 0 }, average: { fear: .55, noise: 8, dumb: .22 }, sloppy: { fear: .25, noise: 11, dumb: .4 } };
const worth = r => r.still ? (r.safe ? 0 : 14) : ({ relay: 14, ranger: 14, patrol: 12, breaker: 13, sentinel: 8, barricade: 9, bulwark: 18, warden: 30 }[r.type] || 8);
function value(S, sk, F) { // how good things look
  let v = 0; for (const r of S.units) { if (r.hero) { if (r.down || r.out) v -= 30; else v += r.hp * .9 + Math.min(0, r.hp - 14) * .6; continue; } if (r.gone || r.ours) { if (r.ours) v += 12; continue; } v -= r.hp * (r.safe ? 0 : r.still ? 1.1 : 1) + worth(r) * (r.asleep ? .7 : 1); }
  v += S.drones.length * 5; for (const h of K.up(S)) { let d = 99; for (const r of S.units) if (!r.hero && !r.gone && !r.ours && !r.safe) d = Math.min(d, dist(h, r) * (r.asleep ? 1 : .8)); const far = h.id === 'chris' || h.id === 'aaron' ? 6 : 2; if (d < 99) v -= Math.max(0, d - far) * .55; }
  if (F) { for (const id in F.hurt) { const q = F.hurt[id], h = K.get(S, id); v -= q.n * sk.fear + (q.down ? 24 * sk.fear : 0) + (h && h.hp - q.n < 10 ? 3 * sk.fear : 0); } for (const r of F.S.units) if (!r.hero && r.gone) { const was = K.get(S, r.id); if (was && !was.gone && !was.ours) v += was.hp + worth(was) * .7; } } return v;
}
function ideas(S, u, rnd) {
  const A = []; if (u.down || u.out) return A;
  for (const f of K.heroes(S)) if (f.down && !f.out) A.push({ h: u.id, t: 'help', id: f.id });
  for (const k of [{ u: 'own', c: K.HEROES[u.id].own, kept: 0 }].concat(u.hand)) { if (!K.canUse(u, k.u)) continue; const c = C[k.c]; if (c.heal && !c.leech && c.kind === 'self' && u.hp > u.max - 8) continue; const T = K.targets(S, u, k.u); if (!T.length) continue;
    if (c.kind === 'spot') { let L = T.map(t => { let s = 0; if (c.boom) { for (const r of K.bots(S)) if (!r.ours && dist(r, t) <= c.r) s += Math.min(r.hp, 7) + 2; } else if (c.wall) { const near = K.awake(S).filter(r => BOTS[r.type].range).sort((a, b) => dist(a, u) - dist(b, u))[0]; s = near && dist(u, t) === 1 ? 2 - K.dist(t, near) * .1 : 0; } else { const r = K.awake(S).sort((a, b) => dist(a, t) - dist(b, t))[0]; s = r ? 8 - Math.abs(dist(r, t) - 3) + (K.clear(S, t, r) ? 3 : 0) : .1; } return [s, t]; }).filter(x => x[0] > 0).sort((a, b) => b[0] - a[0]).slice(0, 2); for (const [, t] of L) A.push({ h: u.id, t: 'card', u: k.u, x: t.x, y: t.y }); continue; }
    for (const t of T) { if (t.prop !== undefined && !t.id) { const p = S.props[t.prop]; const boom = K.P[p.k].boom; if (!boom || p.hp > 20 || !K.awake(S).some(r => p.cells.some(q => dist(q, r) <= 2)) || K.up(S).some(h => p.cells.some(q => dist(q, h) <= 2))) continue; } A.push(Object.assign({ h: u.id, t: 'card', u: k.u }, t.id ? { id: t.id, side: t.side } : t.prop !== undefined ? { prop: t.prop, side: t.side } : t.d !== undefined ? { d: t.d, x: t.x, y: t.y } : { self: 1 })); } }
  if (u.pts > 0) { const L = K.spots(S, u, K.stride(S)), goals = S.units.filter(r => !r.hero && !r.gone && !r.safe && !r.ours), threat = K.awake(S).filter(r => !r.ours), hot = goals.filter(g => !g.asleep || !threat.length); const Fl = hot.length ? K.flood(S, hot.slice().sort((a, b) => dist(a, u) - dist(b, u)).slice(0, 4)) : null; const far = u.id === 'chris' ? 7 : u.id === 'aaron' ? 5 : 2;
    const sc = L.map(p => { let s = 0; if (threat.length) { for (const r of threat) { const d = dist(r, p), R = (BOTS[r.type].range || 1) + 4; if (d <= R && K.clear(S, r, p)) s -= K.coverOf(S, p, r) >= 0 ? .8 : 2.2; } } const f = Fl ? Math.min(40, Fl[p.y * S.W + p.x]) : 0; s -= Math.abs(Math.max(f, 1) - far) * (threat.length ? .35 : 1); for (const i of S.items) if (i.x === p.x && i.y === p.y) s += i.k === 'aid' ? Math.min(12, u.max - u.hp) * .5 : 2; return [s, p]; }).sort((a, b) => b[0] - a[0]); for (const [, p] of sc.slice(0, 5)) A.push({ h: u.id, t: 'walk', x: p.x, y: p.y }); if (sc.length > 8) A.push(Object.assign({ h: u.id, t: 'walk' }, { x: sc[rnd() * sc.length | 0][1].x, y: sc[0][1].y })); }
  return A;
}
// The next thing this hero should do, or null to stop.
function next(S, id, skill, rnd) {
  const sk = SKILL[skill], u = K.get(S, id); if (!u || u.down || u.out) return null; const look = sk.fear > .3, N = () => sk.noise ? (rnd() + rnd() + rnd() - 1.5) * sk.noise : 0;
  const base = value(S, sk, look ? K.forecast(S) : null); let all = ideas(S, u, rnd).map(a => { const D = K.clone(S), log = K.act(D, a); return log ? { a, D, log, v: value(D, sk, null) + N() } : null; }).filter(Boolean); if (!K.awake(S).some(r => !r.ours)) all = all.filter(x => x.a.t !== 'card' || x.a.u === 'own' && u.id === 'aaron' || x.log.some(l => l.t === 'hurt' || l.t === 'heal' && l.n > 3)); /* nobody there: no swinging at air */ if (!all.length) return null;
  if (sk.dumb && rnd() < sk.dumb) { const L = all.filter(x => x.a.t === 'card' || x.a.t === 'walk'); if (L.length) { const g = L.sort((a, b) => b.v - a.v).slice(0, Math.max(3, L.length / 2)); return g[rnd() * g.length | 0].a; } }
  all.sort((a, b) => b.v - a.v); if (look) { all = all.slice(0, 11).concat(all.slice(11).filter(x => x.a.t === 'walk' || x.a.self)); for (const x of all) x.v = value(x.D, sk, K.forecast(x.D)) + N(); all.sort((a, b) => b.v - a.v); } const b = all[0]; return b.v > base - (sk.noise ? 2 : .1) ? b.a : null;
}
function keep(S, id, skill) { const u = K.get(S, id); if (skill === 'sloppy' || u.keep) return null; const k = u.hand.find(k => C[k.c].saved) || u.hand.find(k => C[k.c].heal && u.hp < u.max * .6); return k ? { h: id, t: 'keep', u: k.u } : null; }
// Between levels: patch up or make a card better.
function shop(run, id, skill, rnd, offer) { const h = run.hp[id] / K.HEROES[id].hp; return h < (skill === 'sloppy' ? .3 : .55) ? 'heal' : offer[rnd() * offer.length | 0]; }
const api = { next, keep, shop, SKILL, value, ideas }; G.Bot = api; if (node) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
