// Bots that play the fight many times with no screen. node bots.js ARENA STYLE FIGHTS [json options]
// The three players in the report:
//   smart    the best pick it can find every time, and it sees exactly what the robots will do
//   regular  the same eyes, but it misjudges a little, and about one pick in three is random
//   worst    the worst legal pick every time; it stops when doing nothing is worse
// Extra: careless (never looks at the red squares), noshove (smart without shoves), random.
const E = require('./engine.js');
const [arena, style, fights, optS] = [process.argv[2] || 'street', process.argv[3] || 'smart', +(process.argv[4] || 20), process.argv[5] || '{}'];
const opt = JSON.parse(optS), rules = opt.rules || {}; E.setGrid(opt.grid); // {"grid":"hex"} plays on hexes
if (opt.scale) for (const k in E.ROBOTS) { E.ROBOTS[k].hp = Math.round(E.ROBOTS[k].hp * opt.scale[0]); E.ROBOTS[k].dmg = Math.round(E.ROBOTS[k].dmg * opt.scale[1]); }
// What-if switches: nothing here changes the game on the page.
if (opt.drop) for (const a of E.ARENAS) { a.map = a.map.map(r => r.replace(new RegExp('[' + opt.drop + ']', 'g'), '.')); } if (opt.noArrive) for (const a of E.ARENAS) a.arrive = a.arrive.slice(0, 2 - opt.noArrive);
const base = E.newFight; if (opt.early) E.newFight = (a, s, o) => { const S = base(a, s, o); const spots = S.arriveAt.concat([{ x: 0, y: 0 }, { x: 7, y: 0 }, { x: 7, y: 7 }]); opt.early.forEach((t, i) => S.arrivals.push({ type: t, x: spots[i].x, y: spots[i].y, round: 1 })); return S; };
if (opt.more) for (const a of E.ARENAS) a.arrive = a.arrive.concat(opt.more);
function value(S0, plan) {
  if (style === 'careless') { const S = E.play(S0, plan, 'hit').S; let v = 0; for (const r of E.robots(S)) { v -= 22 + r.hp - r.virus; v -= .5 * Math.min(...E.heroes(S).map(h => E.step(r, h))); } for (const h of E.heroes(S)) if (!h.down) v -= .6 * Math.min(99, ...E.robots(S).map(r => E.step(r, h))) - h.block * .1; for (const h of E.heroes(S)) if (h.down) v -= 60; return v + S.drones * 14 + S.spark * 14 + S.guard * 5; }
  const S = E.play(S0, plan).S; let v = 0; if (S.over === 'win') v += 400; if (S.over === 'time') v -= 50; if (S.over === 'lose' || S.over === 'lost') v -= 900;
  if (S.goal === 'person' && S.goalState === 'lost' && !S.R.neighborEnds) v -= 900;
  for (const h of E.heroes(S)) { if (care) v += (h.down ? 0 : h.hp) * care; v += h.down ? -70 : Math.sqrt(h.hp / h.max) * 45; if (h.held) v -= 6; if (!h.down) v -= Math.min(3, h.vuln) * 2 + h.weak * 2 + (h.tangle ? 8 : 0); }
  const rs = E.robots(S), g = E.goalOf(S); for (const r of rs) v -= 22 + r.hp - Math.min(r.hp, (r.virus * (r.virus + 1)) / 2) * .8;
  if (S.goalState === 'lost') v -= 70; else if (g) v += g.hp * 16; else v += 70;
  v += S.spark * 14 + S.guard * 9 + S.drones * 14 * (S.swarm ? 2 : 1) + S.focus * 12 + S.fumes * 12 + S.orbs.filter(o => o === 'F').length * 6 + S.zero * 4; for (const r of rs) v += (r.flank ? 6 : 0) + (r.double ? 5 : 0); for (const h of E.heroes(S)) v += (h.cell || 0) * 12 + (h.beacon || 0) * 8 + (h.lurk || 0) * 8 + (h.done ? 0 : (h.strT || 0) + (h.dexT || 0) + (h.venom || 0)) * .8 + (h.tank ? 6 : 0) + (h.cover ? 2 : 0); for (const h of E.heroes(S)) v += h.str * 5 + h.dex * 4 + (h.fort || 0) * 2 + (h.nextEnergy || 0) * 5 + (h.nextDraw || 0) * 3; const m = E.get(S, 'marc'); if (m && m.mode === 'over') v += 2; if (m && m.mode === 'calm') v += 5; for (const r of rs) v += Math.min(2, r.cracked) * 3 + r.weak - r.str * 2 + (r.asleep ? 12 : 0);
  if (g && g.kind === 'box') for (const h of E.heroes(S)) if (!h.down && E.inRange(S, h)) v += 2.5;
  for (const h of E.heroes(S)) if (!h.down && rs.length) v -= Math.min(...rs.map(r => E.step(r, h))) * (h.id === 'dave' || h.id === 'marc' ? 1 : .4);
  for (const t of S.traps) v += 2; return v;
}
let only = null, prior = []; // heroes plan one after another, each seeing what the others locked in; then it all plays out together
function whole(S) { if (!S.turns) return E.play(S, think(S)).S; prior = []; for (const h of E.ORDER) { if (S.units.find(u => u.id === h).down) continue; only = h; for (let i = 0; i < 8; i++) { const p = think(S), now = p.slice(prior.length).find(it => it.card && (E.cardOf(S, it) || {}).now); if (!now) { prior = p; break; } S = E.turn(S, [now], h, true).S; } } const all = prior; only = null; prior = []; return E.play(S, all).S; }
let care = 0; // in a run: extra worth of each health point while boards are still to come
const use = {};
const note = (id, k) => { (use[id] = use[id] || { seen: 0, played: 0, gain: 0 })[k]++; };
function moves(S, plan, h) {
  let out = E.walks(S, plan, h); for (const c of S.decks[h].hand) { const d = E.CARDS[c.id]; if (style === 'dodge' && d.dmg) continue; if (false) continue; if (style === 'noshove' && c.id === 'rigkick') continue; out = out.concat(E.options(S, plan, h, c.uid)); }
  if (style !== 'noshove' && style !== 'dodge') out = out.concat(E.options(S, plan, h, 'shove')); return out.concat(E.options(S, plan, h, 'pickup'));
}
let seed = (opt.seed || 1000) * 7 - 6999; const R = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
function think(S) {
  let plan = prior.slice(), cur = value(S, plan); const order = (only ? [only] : E.ORDER).filter(h => !E.heroes(S).find(u => u.id === h).down);
  if (style === 'random') { for (let i = 0; i < 24; i++) { const h = order[Math.floor(R() * order.length)], m = moves(S, plan, h); if (m.length) plan.push(m[Math.floor(R() * m.length)]); } return plan; }
  if (style === 'worst') { for (let n = 0; n < 24; n++) { let bad = null, low = cur - .01; for (const h of order) for (const m of moves(S, plan, h)) { const v = value(S, plan.concat([m])); if (v < low) { low = v; bad = m; } } if (!bad) break; plan.push(bad); cur = low; } return plan; }
  for (let n = 0; n < 24; n++) { // add whatever helps most; look one step past each walk
    if (style === 'regular' && R() < .33) { const h = order[Math.floor(R() * order.length)], m = moves(S, plan, h); if (m.length) { plan.push(m[Math.floor(R() * m.length)]); cur = value(S, plan); continue; } }
    const haste = style === 'regular' || style === 'careless'; let best = null, top = cur + (haste ? 3 : .01); for (const h of order) for (const m of moves(S, plan, h)) { const q = plan.concat([m]); let v = value(S, q) + (haste ? (R() - .5) * 24 : 0), add = [m]; if (!haste || R() < .5) if (m.walk || m.card && E.cardOf(S, m).when === 'move') for (const m2 of moves(S, q, h)) { if (m2.walk) continue; const v2 = value(S, q.concat([m2])); if (v2 > v) { v = v2; add = [m, m2]; } } if (v > top) { top = v; best = add; } }
    if (!best) break; for (const b of best) if (b.card) { const id = b.card === 'shove' || b.card === 'pickup' ? b.card : S.decks[b.hero].hand.find(c => c.uid === b.card).id; (use[id] = use[id] || { seen: 0, played: 0, gain: 0 }).gain += (top - cur) / best.length; } plan = plan.concat(best); cur = haste ? value(S, plan) : top;
  }
  return plan;
}
// ---- A run: several boards in a row, each hero's health carried over, no healing. node bots.js run STYLE RUNS '{"goOn":true}' ----
// goOn: after losing the neighbor the board is still played to its end and the run carries on (the loss is counted).
if (arena === 'run') {
  const order = opt.order || ['street', 'street', 'street', 'street', 'street'], out = { style, goOn: !!opt.goOn, runs: fights, finished: 0, ends: {}, neighborLost: 0, boxLost: 0, boards: order.map(() => ({ n: 0, hp: 0, each: { dave: 0, aaron: 0, chris: 0, marc: 0 }, downs: 0, rounds: 0, low: 999 })) };
  for (let f = 0; f < fights; f++) {
    let hp = null, k = 0, end = null, decks = JSON.parse(JSON.stringify(E.DECKS[opt.set || 'spire']));
    for (; k < order.length && !end; k++) {
      care = k < order.length - 1 ? .8 : 0; let S = E.newFight(order[k], (opt.seed || 1000) + f * 77 + k * 1009, { rules: Object.assign({ neighborEnds: !opt.goOn }, rules), hp, set: opt.set, turns: opt.turns, foes: opt.foes, decks, hpX: 1 + k * ((opt.grow || [])[0] || 0), hitX: 1 + k * ((opt.grow || [])[1] || 0), extra: ['trimmer', 'hauler', 'leaper', 'trimmer'].slice(0, (opt.grow || [])[2] ? k : 0) }), downs = 0;
      while (!S.over) { S = E.startRound(S).S; S = whole(S); }
      if (S.goalState === 'lost') out[S.goal === 'person' ? 'neighborLost' : 'boxLost']++;
      if (S.over === 'lose') end = 'all down, board ' + (k + 1); else if (S.over === 'lost') end = 'neighbor, board ' + (k + 1); else if (S.over === 'time') { if (opt.goOn) out.ends['(out of rounds, went on)'] = (out.ends['(out of rounds, went on)'] || 0) + 1; else end = 'out of rounds, board ' + (k + 1); }
      if (opt.picks) for (const h of E.ORDER) { // three cards on offer, rare ones less often; the player takes one without thinking hard about it
        const pool = E.PICKS[h].concat(E.COLORLESS).flatMap(c => E.RARE.includes(c) ? [c] : [c, c, c]), offer = []; while (offer.length < 3) { const c = pool[Math.floor(R() * pool.length)]; if (!offer.includes(c)) offer.push(c); } const c = offer[Math.floor(R() * 3)]; decks[h][c] = (decks[h][c] || 0) + 1; }
      const B = out.boards[k]; B.win = (B.win || 0) + (S.over === 'win'); B.box = (B.box || 0) + (S.goalState !== 'lost'); let sum = 0; hp = {}; for (const h of E.heroes(S)) { const left = h.down ? 0 : h.hp; if (h.down) B.downs++; sum += left; B.each[h.id] += left; hp[h.id] = h.down ? S.R.pickupHp : h.hp; } B.n++; B.hp += sum; B.rounds += S.round; B.low = Math.min(B.low, sum);
    }
    if (end) out.ends[end] = (out.ends[end] || 0) + 1; else out.finished++;
  }
  if (opt.raw) { console.log(JSON.stringify(out)); process.exit(0); }
  out.boards = out.boards.map((b, i) => b.n ? order[i] + ': ' + Math.round(b.hp / b.n) + ' left (low ' + b.low + ', n ' + b.n + ') ' + Object.entries(b.each).map(([h, v]) => h[0] + Math.round(v / b.n)).join(' ') + ', downs ' + b.downs + ', rounds ' + (b.rounds / b.n).toFixed(1) : order[i] + ': -');
  console.log(JSON.stringify(out, null, 1)); process.exit(0);
}
const T = { win: 0, lose: 0, lost: 0, time: 0, rounds: 0, goal: 0, standing: 0, hp: 0, lostFights: 0, lostWins: 0, lostAt: 0 };
for (let f = 0; f < fights; f++) {
  let S = E.newFight(arena, (opt.seed || 1000) + f * 77, { rules, without: opt.without, set: opt.set, turns: opt.turns, foes: opt.foes }), lostAt = 0; if (opt.noGoal) { const g = E.goalOf(S); g.gone = true; S.goalState = 'lost'; }
  while (!S.over) {
    S = E.startRound(S).S; if (opt.dropGoal === S.round) { const g = E.goalOf(S); if (g) { S = E.clone(S); E.goalOf(S).gone = true; S.goalState = 'lost'; } }
    if (S.turns) S = whole(S); else {
    const plan = think(S); for (const h of E.ORDER) { for (const c of S.decks[h].hand) note(c.id, 'seen'); } for (const it of plan) if (it.card) note(it.card === 'shove' || it.card === 'pickup' ? it.card : S.decks[it.hero].hand.find(c => c.uid === it.card).id, 'played');
    S = E.play(S, plan).S; } if (S.goalState === 'lost' && !lostAt) lostAt = S.round;
    for (const u of S.units) if (!u.gone && (u.x < 0 || u.y < 0 || u.x >= E.N || u.y >= E.N || S.blocks[u.y * E.N + u.x] || S.units.some(w => w !== u && !w.gone && w.x === u.x && w.y === u.y))) throw new Error('BROKEN square ' + JSON.stringify(u));
  }
  T[S.over]++; T.rounds += S.round; if (S.goalState !== 'lost') T.goal++; else { T.lostFights++; T.lostAt += lostAt; if (S.over === 'win') T.lostWins++; } const up = E.heroes(S).filter(h => !h.down); T.standing += up.length; T.hp += up.reduce((a, h) => a + h.hp, 0);
}
const n = fights, pc = x => Math.round(x / n * 100) + '%';
console.log(JSON.stringify({ arena, style, opt, fights, win: pc(T.win), allDown: pc(T.lose), neighbor: pc(T.lost), time: pc(T.time), rounds: +(T.rounds / n).toFixed(1), goalSaved: pc(T.goal), standing: +(T.standing / n).toFixed(1), hp: Math.round(T.hp / n), lostGoal: T.lostFights, wonAfterLosing: T.lostWins, lostAtRound: T.lostFights ? +(T.lostAt / T.lostFights).toFixed(1) : null, raw: opt.cards ? use : undefined }));
