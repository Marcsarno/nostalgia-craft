// The page: taps, cards, undo, and watching the round play out.
{
const E = window.Engine, $ = id => document.getElementById(id), C = window.HERO_COLORS;
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const still = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
let S, plan = [], plans = {}, locks = [], order = 'type', hero = 'dave', card = null, first = null, look = null, busy = false, fast = false, lost = 3, board, V = [];
const KEY = 'uprising-street-6';
let mode = 'cost', crowd = 5, seen = null; // mode: cost (a walk costs a point), free (one walk a round for nothing), old (the earlier rules). crowd: robots at the start. seen: what the robots will do if nobody changes their plan
let grid = 'sq', shadows = true, near = null; // near: on a small screen the view follows the hero you're planning for
const small = () => Math.min($('view').clientWidth, innerHeight) < 600;
const aim = snap => { if (near === null) near = small(); board.look(near && !busy ? 'near' : 'all', hero, snap); };

const snap = () => ({ S, plan, plans, locks, order, hero, lost, shadows, grid, mode, crowd });
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(snap())); } catch (e) {} };
const choose = id => { plans[hero] = plan; hero = id; plan = plans[id] || []; card = first = look = null; }; // each hero has their own plan until they lock in
// Every plan that counts right now: whoever locked in, in that order, then the hero being planned.
const every = (id = hero) => locks.flatMap(h => h === hero ? plan : plans[h] || []).concat(locks.includes(id) ? [] : id === hero ? plan : plans[id] || []);
const P = () => E.play(S, every(), 'shove').S;
const heroOf = id => S.units.find(u => u.id === id);
const UP = u => u.down ? .4 : u.kind === 'box' ? .85 : u.kind === 'person' ? 1.2 : 1.42;
const place = (e, s) => { e.style.left = s[0] + 'px'; e.style.top = s[1] + 'px'; };
const nameOf = u => u.name;
const words = t => S && S.duo ? t.replace(/, next to you/g, ', run up to ' + E.RUN).replace(/\b1 energy/g, '1 point').replace(/energy/g, 'points') : t; // the two-point rules say points, and close-up cards run
const shape = t0 => { const t = words(t0); return grid === 'hex' ? t.replace(/squares/g, 'hexes').replace(/square/g, 'hex') : t; };
const arena = () => E.arenaOf(S.arena);

function start(id, seed, g) { if (g) grid = g; id = mode === 'old' ? 'street' : 'block'; E.setGrid(grid); S = E.newFight(id, seed || (Math.random() * 1e9) | 0, mode === 'old' ? { rules: { lostEnergy: lost }, set: 'coop', turns: true, order } : { set: 'mix', foes: 'sts2', turns: true, duo: mode, order, crowd, late: crowd > 5 ? 4 : 2 }); plan = []; plans = {}; locks = []; card = first = look = null; busy = false; V = S.units; board.setArena(S, arena().props); board.sync(S.units, true); board.resize(); near = null; nextRound(); }
async function nextRound() { const r = E.startRound(S); busy = true; V = S.units; board.look('all'); S = r.S; plan = []; plans = {}; locks = []; card = first = look = null; hero = (E.heroes(S).find(h => !h.done) || {}).id || hero; draw(); say('Round ' + S.round + (S.duo ? ': robots pick who they’re after' : ': robots move, you get new cards')); await rest(); await wait(900); say(''); busy = false; save(); draw(); aim(); }

// ---- Drawing ----
// Two-point rules: play the whole round out in secret and note who gets hurt, and by whom. Exact as long as no plan changes.
function forecast() { if (!S.duo || S.over) return null; const r = E.play(S, every()), hurt = {}, aims = []; let bots = false, me = null; for (const l of r.log) { if (l.t === 'phase') bots = l.s === 'robots'; if (l.t === 'turn') me = l.id; if (bots && l.t === 'act' && l.to) aims.push({ id: l.id, to: l.to, half: l.half }); if (l.t === 'hit' && E.ORDER.includes(l.id)) hurt[l.id] = (hurt[l.id] || 0) + l.n; } return { hurt, aims }; }
const risky = (p, w) => { const u = p.units.find(v => v.id === hero); return S.duo && u ? E.free1(p, u, u, w).length * E.FREE : 0; }; // health lost to free hits by going there
function draw() {
  const p = busy && V !== S.units ? null : P(), H = p; seen = p && !busy ? forecast() : null; const list = p ? p.units.map(u => u.gone && u.kind === 'robot' && S.units.some(v => v.id === u.id && !v.gone) ? Object.assign({}, u, { gone: false, hp: 0, doomed: true }) : u) : V, four = E.heroes(S).filter(h => !h.down).length;
  $('coverBtn').hidden = !S.duo; if (!S.duo) { allCover = false; $('coverBtn').setAttribute('aria-pressed', false); board.cover([]); } $('arenaName').textContent = arena().name; $('roundText').textContent = 'Round ' + Math.max(1, S.round) + (busy ? locks.length ? ' · playing out' : '' : ' · ' + locks.length + ' of ' + four + ' locked in'); $('key').hidden = busy || !!S.over || !!(S.duo && !E.robots(S).some(r => r.zone)); $('key').lastChild.textContent = S.duo ? 'Rocket lands here' : 'Robots hit here last';
  const g = (p || { units: V }).units.find(u => u.id === 'goal' && !u.gone);
  $('goalText').innerHTML = S.goal === 'none' ? '<b>Wreck every robot</b>Nothing to protect' : S.goal === 'box' ? (g ? '<b>Power box: ' + g.hp + ' of ' + g.max + '</b>4 energy near it' : '<b>Power box lost</b>' + S.R.lostEnergy + ' energy each') : (g ? '<b>Neighbor: ' + g.hp + ' of ' + g.max + '</b>Walking to the green door' : S.goalState === 'safe' ? '<b>Neighbor is safe</b>Now finish the robots' : '<b>Neighbor lost</b>That ends the match');
  if (p) { board.sync(list.map(u => { const o = u.kind === 'hero' && heroOf(u.id); return o ? Object.assign({}, u, { x: o.x, y: o.y }) : u; })); board.ghosts(silhouettes(p).concat(seen ? seen.aims.map(a => { const r = p.units.find(u => u.id === a.id), t = p.units.find(u => u.id === a.to); return r && t && { line: [t.x, t.y], from: [r.x, r.y], strong: a.to === hero || a.id === look }; }).filter(Boolean) : [])); paint(p, H); tags(list, H, p); board.ring(hero); }
  panel(p);
}
// What each planned hero means to do, for the silhouettes and the little signs under them
const planOf = id => id === hero ? plan : plans[id] || [];
function silhouettes(p) { return E.ORDER.filter(id => planOf(id).length && (id === hero || locks.includes(id))).map(id => { const a = heroOf(id), b = p.units.find(u => u.id === id), aims = []; for (const it of planOf(id)) if (it.id) { const t = p.units.find(u => u.id === it.id); if (t && !aims.some(q => q[0] === t.x && q[1] === t.y)) aims.push([t.x, t.y]); } return { id, from: [a.x, a.y], to: [b.x, b.y], aims, strong: id === hero }; }); }
function sign(id) { let hit = 0, block = 0; const other = []; for (const it of planOf(id)) { if (it.walk) continue; const c = E.cardOf(S, it); if (!c) continue; if (c.when === 'hit' && c.dmg) hit++; else if (c.block && c.to === 'self') block += c.block; else other.push(c.name); } return [block ? 'Block ' + block : '', hit ? (hit > 1 ? hit + ' attacks' : 'Attack') : ''].concat(other).filter(Boolean).slice(0, 3).join(', '); }
function paint(p, H) {
  const out = [], g = E.goalOf(p); if (g && g.kind === 'box') for (let y = 0; y < E.N; y++) for (let x = 0; x < E.N; x++) if (E.cheb({ x, y }, g) <= S.R.boxRange) out.push({ x, y, c: '#2bd0c4', o: .2, s: 1.06 });
  for (const a of S.arrivals) if (a.round <= S.round + 1) out.push({ x: a.x, y: a.y, c: '#b05be0', o: a.round <= S.round ? .75 : .4, s: .7 });
  for (const t of p.traps) out.push({ x: t.x, y: t.y, c: '#a5c84a', o: .95, s: .5 });
  for (const r of E.robots(p)) for (const m of E.marks(p, r)) out.push({ x: m.x, y: m.y, c: '#e02c1c', o: .62 });
  const ps = E.personStep(p); if (ps) out.push({ x: ps.x, y: ps.y, c: '#fff7c0', o: .8, s: .4 });
  for (const t of targets()) { const q = spotOf(t, p); if (q) out.push({ x: q.x, y: q.y, c: t.walk || (t.x != null && (first || !t.id)) || (t.at && first) ? (risky(p, t.at || t) ? '#f08a24' : '#2f7df0') : '#ffd24a', o: .85, s: t.walk ? .62 : .98 }); }
  board.paint(out); board.cover(hides(p), allCover);
}
let allCover = false; // the Cover button: show it on every space, not only where this hero can walk
function hides(p) { if (!S.duo || S.over) return []; const out = [], N = E.N, add = q => { for (const n of E.around(q)) if (n.x >= 0 && n.y >= 0 && n.x < N && n.y < N) { const k = n.y * N + n.x; if (S.tall[k] || S.low[k]) out.push({ x: q.x, y: q.y, nx: n.x, ny: n.y, tall: S.tall[k] }); } }; if (allCover) { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!S.blocks[y * N + x]) add({ x, y }); } else if (!busy) for (const t of targets()) { const q = t.walk ? t : first && t.at; if (q) add(q); } return out; }
function targets() { if (busy || S.over) return []; if (!card) return E.walks(S, every(), hero); const o = E.options(S, every(), hero, card); return first ? o.filter(t => t.id === first) : o; }
function spotOf(t, p) { if (t.at && first) return t.at; if (t.id && !(first && t.x != null)) { const u = p.units.find(u => u.id === t.id); return u && { x: u.x, y: u.y }; } return t.x == null ? null : { x: t.x, y: t.y }; }

function tags(list, H, p) {
  let h = ''; const nums = {};
  if (p) { E.robots(p).forEach((r, i) => { r.turn = i + 1; for (const m of E.marks(p, r)) (nums[m.x + ',' + m.y] = nums[m.x + ',' + m.y] || []).push(E.hitOf(r) * (E.actOf(r) && E.actOf(r).times || 1)); });
    for (const k in nums) { const [x, y] = k.split(',').map(Number), [a, b] = board.screen(x, y, -.27, -.24); h += '<div class="nm" data-at="' + x + ',' + y + ',-.27,-.24" style="left:' + a + 'px;top:' + b + 'px">' + nums[k].reduce((n, d) => n + d, 0) + '</div>'; }
    for (const a of S.arrivals) if (a.round <= S.round + 1) { const [q, b] = board.screen(a.x, a.y); h += '<div class="nm new" data-at="' + a.x + ',' + a.y + '" style="left:' + q + 'px;top:' + b + 'px">' + (a.round <= S.round ? 'New robot' : 'Round ' + a.round) + '</div>'; } }
  if (p) for (const g of silhouettes(p)) { const t = sign(g.id), [a, b] = board.screen(g.to[0], g.to[1], 0, .42); if (t) h += '<div class="sg" data-at="' + g.to[0] + ',' + g.to[1] + ',0,.42" style="--c:' + C[g.id] + ';left:' + a + 'px;top:' + b + 'px">' + esc(t) + '</div>'; }
  for (const u of list) { if (u.gone) continue; const s = board.spot(u.id, UP(u)); if (!s) continue; const q = H && S.units.find(v => v.id === u.id), d = q ? q.hp - u.hp : 0;
    const goal = u.id === 'goal'; h += '<div class="lb ' + (goal ? 'goal' : u.kind) + '" data-id="' + esc(u.id) + '" style="left:' + s[0] + 'px;top:' + s[1] + 'px">' + (d > 0 && u.kind === 'robot' ? '<s>−' + d + '</s> ' : '') + (u.kind === 'robot' && p && E.actOf(u) && !E.actOf(u).dmg ? '<span class="wt">' + esc(E.actOf(u).name) + '</span>' : '') + (u.virus ? '<span class="vi">virus ' + u.virus + '</span>' : '') + (u.block ? '<span class="bk">block ' + u.block + '</span>' : '') +
      '<i><u style="width:' + Math.max(0, u.hp / u.max * 100) + '%"></u><em>' + '<span class="who">' + (u.turn ? u.turn + ' ' : '') + esc(goal ? 'Box' : nameOf(u)) + ' </span>' + (u.down ? 'down' : u.doomed ? 'wrecked' : u.hp) + '</em></i>' + '</div>'; }
  $('labels').classList.toggle('tiny', board.px < 46); $('labels').querySelectorAll('.lb,.nm,.sg').forEach(e => e.remove()); $('labels').insertAdjacentHTML('beforeend', h); apart();
}
// Plan signs slide down until they stop covering each other
function apart() { const done = [...$('labels').querySelectorAll('.lb')].map(e => e.getBoundingClientRect()); const all = [...$('labels').querySelectorAll('.sg')]; all.forEach(e => { e.style.marginTop = 0; }); for (const [e, b] of all.map(e => [e, e.getBoundingClientRect()]).sort((a, b) => a[1].top - b[1].top)) { let dy = 0, moved = true; while (moved && dy < 120) { moved = false; for (const d of done) if (b.left < d.right + 2 && b.right + 2 > d.left && b.top + dy < d.bottom + 2 && b.bottom + dy + 2 > d.top) { dy = d.bottom + 2 - b.top; moved = true; } } e.style.marginTop = dy + 'px'; done.push({ left: b.left, right: b.right, top: b.top + dy, bottom: b.bottom + dy }); } }
function follow() { $('labels').classList.toggle('tiny', board.px < 46); $('labels').querySelectorAll('.nm,.sg').forEach(e => place(e, board.screen(...e.dataset.at.split(',').map(Number)))); apart(); $('labels').querySelectorAll('.lb').forEach(e => { const u = V.find(v => v.id === e.dataset.id) || {}; const s = board.spot(e.dataset.id, UP(u)); if (s) place(e, s); }); }

function panel(p) {
  const src = p ? p.units : V, due = u => { if (S.duo) return seen && seen.hurt[u.id] || 0; let n = 0; if (p && u && !u.down) for (const r of E.robots(p)) if (E.marks(p, r).some(m => m.x === u.x && m.y === u.y)) n += E.hitOf(r) * (E.actOf(r) && E.actOf(r).times || 1); return n; }; $('heroes').innerHTML = E.ORDER.map(id => { const u = src.find(v => v.id === id), h = heroOf(id), d = S.decks[id], st = h.down ? 'Down' : h.held ? 'Grabbed' : u.mode === 'over' ? 'Overclock' : u.mode === 'calm' ? 'Calm' : h.tangle ? 'Arms pinned' : h.vuln ? 'Takes 50% more' : h.weak ? 'Hits weaker' : h.str < 0 ? 'Drained ' + -h.str : '';
    return '<button type="button" id="h-' + id + '" data-h="' + id + '" class="' + (id === hero ? 'on' : '') + (h.done ? ' set' : '') + '" style="--c:' + C[id] + '" aria-pressed="' + (id === hero) + '"><b>' + u.name + '</b><span>' + (due(u) ? u.hp + ' health <em>−' + due(u) + '</em>' : st || u.hp + ' health') + '</span><span>' + (h.down ? 'Needs a hand' : h.done ? 'Locked in' : E.energyLeft(S, every(id), id) + ' of ' + d.energy + (S.duo ? ' points' : ' energy')) + '</span></button>'; }).join('');
  const h = heroOf(hero), mine = plan.filter(i => i.hero === hero); const downNear = !h.down && p && E.options(S, every(), hero, 'pickup').length;
  const cards = h.down ? [] : S.decks[hero].hand.map(c => [c.uid, c.plus ? Object.assign({}, E.CARDS[c.id], { dmg: E.CARDS[c.id].dmg + c.plus, text: (E.CARDS[c.id].dmg + c.plus) + ' damage. Then it goes to a random friend and does 10 more' }) : E.CARDS[c.id]]).concat(downNear ? [['pickup', E.CARDS.pickup]] : S.set === 'first' ? [['shove', E.CARDS.shove]] : []);
  $('hand').innerHTML = cards.map(([uid, c]) => { const gone = mine.some(i => i.drop === uid), done = gone || mine.some(i => i.card === uid), can = !done && !busy && E.options(S, every(), hero, uid).length; let text = c.text; if (uid === 'shove') text = 'Push whoever is beside you ' + E.shovePower(h) + (E.shovePower(h) > 1 ? ' squares' : ' square');
    return '<button type="button" class="card' + (uid === 'shove' || uid === 'pickup' ? ' fix' : '') + (done ? ' done' : can ? '' : ' no') + (uid === card ? ' on' : '') + (c.mp ? ' mp' : '') + '" data-c="' + uid + '"><b>' + esc(c.name) + '</b>' + (gone ? '<em>Thrown away</em>' : done ? '<em>Planned</em>' : '<span class="short">' + words(brief(c)) + '</span><span class="full">' + esc(shape(text)) + '</span>') + '<span class="co">' + (c.cost > 5 ? '–' : S.duo ? Math.min(c.cost, 2) : c.cost) + '</span></button>'; }).join('');
  $('info').textContent = shape(info(p)); $('hand').dataset.n = cards.length; $('undo').disabled = busy || !plan.length || !!h.done; $('lock').disabled = busy && fast || !!S.over || !!h.down; $('lock').textContent = busy ? (V === S.units ? 'Robots are moving' : 'Speed up') : h.done ? 'Change ' + h.name + '’s plan' : 'Lock in ' + h.name;
}
const brief = c => { const b = c.say ? c.say : c === E.CARDS.runhot ? '+2 energy' : c === E.CARDS.sparkup ? 'Drone' : c === E.CARDS.doubletap ? '8 twice' : c === E.CARDS.pickup ? '12 health' : c === E.CARDS.dazed ? 'Dead card' : c.virus ? 'Virus ' + c.virus : c.dmg ? 'Hit ' + c.dmg + (c.times ? ' x' + c.times : '') : c.block ? 'Block ' + c.block : ''; return '<em>' + b + '</em>' + (c.range && c.to === 'robot' ? '<small>' + (c.range === 1 ? (S.duo ? 'run ' + E.RUN : 'beside') : c.range + ' away') + '</small>' : ''); };
const RB = E.ROBOTS, REACH = () => ({ grabber: 'hits the first thing within ' + RB.grabber.reach + ' squares and pulls it in', hauler: 'charges up to ' + RB.hauler.reach + ' squares and shoves what it hits', trimmer: 'cuts everything in a line of ' + RB.trimmer.reach, leaper: 'jumps, and hits where it lands and the ' + (E.hex ? 6 : 4) + ' squares beside it' });
function about2(r) { const a = E.actOf(r); if (!a) return r.name + ': ' + E.ROBOTS[r.type].does; const on = seen && seen.aims.find(q => q.id === r.id), n = E.hitOf(r), gun = E.kindOf(r).gun; let t = r.name + ', ' + a.name.toLowerCase() + ': ';
  if (a.rocket) t += n + ' damage to everyone on the red ground, then it walks up.'; else if (a.dmg) t += n + (a.times ? ' damage, ' + a.times + ' times' : ' damage') + (gun ? '. Walks ' + E.WALK + ', shoots ' + E.GUN + '. ' : '. Runs up to you, ' + (E.WALK + E.RUN) + ' squares at most. ') + (on ? 'Right now it will hit ' + heroOf(on.to).name + (on.half ? ', but the cover halves it.' : '.') : 'Nobody is in its reach.'); else t += a.txt || 'not attacking.';
  if (E.kindOf(r).grows) t += ' It gets 1 stronger every round.'; if (r.cracked) t += ' Cracked: takes 50% more.'; return t; }
function about(r) { if (S.duo) return about2(r); // what this robot is doing now, and why it is dangerous
  const a = E.actOf(r); if (!a) return r.name + ', ' + E.hitOf(r) + ' damage. ' + E.ROBOTS[r.type].does; let t = r.name + ', ' + a.name.toLowerCase() + ': ';
  if (a.dmg) t += REACH()[r.type] + ' for ' + E.hitOf(r) + (a.times ? ', ' + a.times + ' times' : '') + '.'; else t += { sleep: 'hurt it and it wakes up, stunned for a round. Leave it and it wakes by itself in round 4.', stun: 'it does nothing this round.', roar: 'from now on, every 2 cards you play that aren’t attacks make it 1 stronger.', drain: 'all four of you hit for 1 less and block 1 less, for the whole fight.', bolt: 'all four of you get 2 dead cards.' }[r.act] || 'getting stronger.';
  if (a.vuln) t += ' Then you take 50% more for a while.'; if (r.enraged) t += ' Angry: every 2 cards that aren’t attacks make it 1 stronger.'; if (r.type === 'trimmer') t += ' It gets 1 stronger every round.'; if (r.artifact) t += ' It shrugs off the first thing that weakens it.'; if (r.cracked) t += ' Cracked: takes 50% more.'; return t;
}
function info(p) {
  if (S.over) return 'The fight is over.'; if (busy) return V === S.units ? (S.duo ? 'The robots choose what to do next. Red lines show who they will hit.' : 'The robots move and mark their next hits in red.') : 'Everyone’s plan plays out, one at a time.';
  const bad = E.play(S, every(), 'hit').spoiled; if (bad.length && !heroOf(hero).done) { const it = every()[bad[0]]; if (S.duo && p && p.units.find(u => u.id === it.hero).down) return heroOf(it.hero).name + ' would go down from a robot’s free hit on the way. ' + (it.hero === hero ? 'Undo to change it.' : 'Pick ' + heroOf(it.hero).name + ' to change it.'); return heroOf(it.hero).name + '’s ' + (it.walk ? 'walk' : E.cardOf(S, it).name) + ' can’t reach any more, so it hits the nearest robot or turns into 3 block. ' + (it.hero === hero ? 'Undo to change it.' : 'Pick ' + heroOf(it.hero).name + ' to change it.'); }
  if (card) { const c = E.cardOf(S, { hero, card }), n = targets().length; if (c.to === 'nobody') return 'Jammed: a dead card from the robots. It’s gone after this round.'; if (!n) return c.name + ': ' + c.text + '. ' + (S.duo && plan.some(i => i.late) && E.stepOf(S, { hero, card }) === 'hit' ? 'You already planned to walk away after attacking. Undo that first.' : E.energyLeft(S, every(), hero) < (S.duo ? Math.min(2, c.cost) : c.cost) ? (S.duo ? 'Not enough points.' : 'Not enough energy.') : c.to === 'mate' ? 'No friend within ' + c.range + '.' : c.to === 'sick' ? 'No robot with a virus in reach.' : (S.duo ? 'Nobody in reach, or a house is in the way. Walk first.' : 'Nobody in reach. Walk closer first.')); if (c.to === 'drop') return 'Roll Away: now tap the card you want to throw away.'; if (first && S.duo && c.range === 1) return 'Tap the square to stand on, or the robot again for the closest. ' + (targets().some(t => risky(p, t.at)) ? 'Orange: a robot you leave gets a free hit on you.' : ''); if (first) return c.to === 'hack' ? 'Now tap the blue square it should aim at.' : 'Now tap the blue square to send them to.'; return c.name + ': ' + c.text + '. ' + (c.to === 'mate' ? 'Tap a friend.' : c.to === 'tile' ? 'tap a blue square.' : c.to === 'sendfriend' ? 'tap a friend, then a square.' : c.to === 'hack' ? 'tap a robot, then where it should aim.' : S.duo && c.range === 1 ? 'Tap a robot, then which side to hit it from.' : S.duo && c.to === 'robot' ? 'Tap a robot. Half damage if it’s behind a car or hedge.' : 'Tap a yellow square.'); }
  if (look) { const r = p && p.units.find(u => u.id === look && !u.gone); if (r && r.kind === 'robot') return about(r); if (r && r.kind === 'box') return 'Stand within ' + S.R.boxRange + ' squares when a round starts and you get 4 energy. It breaks after ' + r.hp + ' more.'; if (r && r.kind === 'person') return 'Walks one square a round to the green door. Lose them and you lose the match.'; }
  const h = heroOf(hero), n = E.stepsLeft(S, every(), hero); if (h.down) return h.name + ' is down. Put a friend beside them to pick them up for 1 energy.'; if (h.done) return h.name + ' is locked in and waiting for the others. You can still change the plan until all four are in.'; if (h.held) return h.name + ' is grabbed and can’t walk this round. Cards still work.';
  const u = p && p.units.find(v => v.id === hero) || h, on = [u.str + (u.strT || 0) ? 'hits ' + (u.str + (u.strT || 0) > 0 ? '+' : '') + (u.str + (u.strT || 0)) : '', u.dex + (u.dexT || 0) ? 'blocks ' + (u.dex + (u.dexT || 0) > 0 ? '+' : '') + (u.dex + (u.dexT || 0)) : '', u.cell ? '+1 energy a round' : '', u.venom ? 'hits give virus' : '', u.tank ? 'Big Target' : '', u.beacon ? 'shares block' : '', u.lurk ? 'Lurker' : '', hero === 'aaron' && p && p.orbs.length ? p.orbs.map(o => o === 'F' ? 'shield drone' : 'spark drone').join(', ') : ''].filter(Boolean).join(', ');
  return (on ? h.name + ' has: ' + on + '. ' : '') + (S.duo ? (n ? 'Blue squares: walk' + (plan.some(i => i.card) && E.walks(S, every(), hero).some(w => w.late) ? ' away after attacking' : '') + (S.R.moveCost ? ', 1 point. ' : ', free. ') : '') + (n && E.walks(S, every(), hero).some(w => risky(p, w)) ? 'Orange: a robot gets a free hit on you. ' : n ? 'Tap a robot to see what it does.' : 'Tap a card to use it, or a robot to see what it does.') : n ? 'Tap a blue square to walk ' + h.name + ', up to ' + n + '. ' : h.name + ' has walked. ') + (S.duo ? '' : 'Tap a card to use it, or a robot to see what it does.');
}

// ---- Tapping ----
// On a phone: if a robot this card can reach is off the screen, show the whole street. Once one is picked, go close to it so its sides are easy to tap.
let wide = false; function reveal() { if (!near || !card || !small()) return; if (first && S.duo) { wide = true; board.look('near', first); return; } const v = $('view'), p = P(); if (targets().some(t => { const q = spotOf(t, p); if (!q) return false; const [a, b] = board.screen(q.x, q.y); return a < 14 || b < 30 || a > v.clientWidth - 14 || b > v.clientHeight - 14; })) { wide = true; board.look('all'); } }
function back() { if (wide && !card) { wide = false; if (near) aim(); } }
function add(t) { const c = t.card && E.cardOf(S, t); plan.push(t); card = first = look = null; if (c && c.now) { plan.pop(); rightNow(t); return; } save(); draw(); back(); }
function tap(q) {
  if (S.over) return; if (busy) { fast = true; return; } const p = P(), ts = targets(), hit = u => u && ts.find(t => t.id === u), sq = (x, y) => ts.find(t => { const s = spotOf(t, p); return s && s.x === x && s.y === y; });
  let t = (!card || first || E.cardOf(S, { hero, card }).to === 'tile') ? sq(q.x, q.y) : hit(q.id) || sq(q.x, q.y);
  if (t && t.at && !first) { const all = ts.filter(o => o.id === t.id); if (all.length > 1) { first = t.id; draw(); reveal(); return; } t = all[0]; }
  if (!t && first && q.id === first && ts.some(o => o.at)) t = ts.slice().sort((a, b) => risky(p, a.at) - risky(p, b.at) || a.d - b.d)[0];
  if (t && card && !first && t.id && t.x != null) { first = t.id; draw(); return; }
  if (t && !(t.walk && q.id && q.id !== hero && p.units.some(u => u.id === q.id && u.kind === 'hero' && u.x === q.x && u.y === q.y))) { add(t); return; }
  const u = p.units.find(v => v.id === q.id && !v.gone) || E.at(p, q.x, q.y); if (u && u.kind === 'hero') { choose(u.id); if (near) aim(); } else if (card) { card = first = null; } else look = u ? u.id : null; draw(); back();
}
$('heroes').addEventListener('click', e => { const b = e.target.closest('[data-h]'); if (!b || busy) return; pickHero(b.dataset.h); });
function pickHero(id) { choose(id); draw(); if (near) aim(); }
$('hand').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b || busy || S.over || heroOf(hero).done) return; const id = b.dataset.c; if (plan.some(i => i.hero === hero && (i.card === id || i.drop === id))) return;
  if (card && card !== id && E.cardOf(S, { hero, card }).to === 'drop') { const t = E.options(S, every(), hero, card).find(o => o.drop === id); if (t) { add(t); return; } } look = first = null; if (card === id) { card = null; draw(); back(); return; } const c = E.cardOf(S, { hero, card: id }); if (c.to === 'self' || c.to === 'near' || c.to === 'drone' || (c.to === 'drop' && E.options(S, every(), hero, id).every(o => !o.drop))) { const o = E.options(S, every(), hero, id); if (o.length) { add(o[0]); return; } } card = id; draw(); reveal(); });
$('undo').addEventListener('click', () => { if (busy || heroOf(hero).done) return; plan.pop(); card = first = null; save(); draw(); });
$('lock').addEventListener('click', () => { if (busy) { fast = true; $('lock').disabled = true; return; } lockIn(); });

// ---- Watching ----
const wait = ms => new Promise(r => setTimeout(r, fast ? ms / 4 : ms));
async function rest() { const t = Date.now(); while (!board.settled() && Date.now() - t < 2500) { board.speed = fast ? 3 : 1; await new Promise(r => setTimeout(r, 16)); } } // until everyone has finished walking
function float(id, text, color) { const s = board.spot(id, 1.1); if (!s) return; const d = document.createElement('div'); d.className = 'fl'; d.style.left = s[0] + 'px'; d.style.top = s[1] + 'px'; d.style.color = color; d.textContent = text; $('labels').append(d); setTimeout(() => d.remove(), 1100); }
function say(t) { $('banner').textContent = t; $('banner').hidden = !t; }
// Lock in: this hero is ready, and the others see their silhouette. When all four are in, everything plays out.
async function lockIn() {
  const h = heroOf(hero); if (h.down) return; card = first = look = null;
  if (h.done) { h.done = false; plans[hero] = plan; locks = locks.filter(x => x !== hero); save(); draw(); return; }
  h.done = true; plans[hero] = plan; locks.push(hero);
  const o = E.ORDER, at = o.indexOf(hero), next = [1, 2, 3].map(i => o[(at + i) % 4]).find(id => !heroOf(id).done && !heroOf(id).down);
  if (next) { choose(next); save(); draw(); aim(); return; }
  const all = every(), q = E.play(S, all); begin(); say('All locked in'); await wait(700); await show(q.log); S = q.S; plan = []; plans = {}; locks = []; board.speed = 1; board.paint([]); if (S.over) { busy = false; V = S.units; save(); draw(); ending(); } else nextRound();
}
// Cards that give out cards or energy don't wait: they change what everyone can plan.
async function rightNow(t) { const r = E.turn(S, [t], hero, true); begin(); await show(r.log); S = r.S; busy = false; board.speed = 1; V = S.units; save(); draw(); aim(); }
const SAY = { move: 'Everyone moves', help: 'Helping each other', block: 'Blocks go up', share: 'Blocks go up', hit: 'Attacks', robots: 'Robots’ turn', leave: 'Stepping away' };
function begin() { busy = true; fast = false; card = first = look = null; V = S.units.map(u => Object.assign({}, u)); board.sync(V); board.paint([]); if (!allCover) board.cover([]); board.ghosts([]); board.ring(null); board.look('all'); $('key').hidden = true; if (locks.length) $('roundText').textContent = 'Round ' + S.round + ' · playing out'; panel(null); tags(V); $('lock').disabled = false; }
async function show(log) {
  await wait(250); const v = id => V.find(u => u.id === id), up = () => { board.sync(V); tags(V); };
  for (const e of log) { const u = e.id && v(e.id);
    switch (e.t) {
      case 'phase': if (e.s === 'hero') { say(v(e.id).name + ' goes'); await wait(450); } else if (SAY[e.s]) { say(SAY[e.s]); await wait(e.s === 'robots' ? 800 : 450); } break;
      case 'dice': say('Dice: ' + e.rolls.map(([id, n]) => v(id).name + ' ' + n).join(', ')); await wait(2000); break;
      case 'move': if (u) { u.x = e.x; u.y = e.y; if (e.jump) board.jump(e.id); up(); await rest(); await wait(e.slide ? 20 : 120); } break;
      case 'turn': { const a = E.actOf(u), n = E.hitOf(u); board.paint([]); say(u.name + ': ' + (a ? a.name.toLowerCase() : 'attacks') + (n && (!a || a.dmg) ? ', ' + n + ' damage' + (a && a.times ? ' x' + a.times : '') : '')); await wait(750); break; }
      case 'card': { float(e.id, E.CARDS[e.card].name, C[e.id]); const a = v(e.id), b = e.to && v(e.to); if (b) board.ghosts([{ id: e.id, from: [a.x, a.y], to: [a.x, a.y], aims: [[b.x, b.y]], strong: true }]); await wait(520); board.ghosts([]); break; }
      case 'act': if (e.to) { const a = v(e.id), b = v(e.to); board.ghosts([{ line: [b.x, b.y], from: [a.x, a.y], strong: true }]); float(e.id, e.half ? 'Half: cover' : e.shot ? 'Bang' : 'Punch', '#ff9d8f'); await wait(520); board.ghosts([]); break; } board.paint(e.marks.map(m => ({ x: m.x, y: m.y, c: '#e02c1c', o: .8 }))); float(e.id, u.name, '#ff9d8f'); await wait(480); break;
      case 'hit': if (u) { u.hp = e.hp; if (e.block != null) u.block = e.block; up(); float(e.id, e.n ? '−' + e.n : 'Blocked', e.n ? (u.kind === 'robot' ? '#ffd24a' : '#ff6a55') : '#8fd0ff'); await wait(430); } break;
      case 'block': u.block = e.block; up(); float(e.id, e.n ? '+' + e.n + ' block' : 'Blocked', '#8fd0ff'); await wait(260); break;
      case 'swipe': float(e.id, 'Free hit', '#ffb25e'); await wait(420); break;
      case 'bump': float(e.id, 'Crash', '#ffffff'); await wait(200); break;
      case 'wreck': u.gone = true; float(e.id, 'Wrecked', '#ffd24a'); up(); await wait(350); break;
      case 'lost': u.gone = true; up(); say(S.goal === 'box' ? 'The power box is gone: ' + S.R.lostEnergy + ' energy each' : 'You lost the neighbor'); await wait(1100); break;
      case 'safe': u.gone = true; up(); say('The neighbor is safe'); await wait(1000); break;
      case 'down': u.down = true; u.hp = 0; up(); float(e.id, 'Down', '#ff6a55'); await wait(600); break;
      case 'up': u.down = false; u.hp = e.hp; up(); float(e.id, 'Back up', '#9df09d'); await wait(500); break;
      case 'held': float(e.id, 'Grabbed', '#ff9df0'); await wait(350); break; case 'loose': float(e.id, 'Loose', '#9df09d'); await wait(250); break;
      case 'snap': float(e.id || '', '', ''); break; case 'trap': break; case 'aim': float(e.id, 'Turned', '#35c4ae'); await wait(350); break;
      case 'note': float(e.id, e.s, '#ffffff'); await wait(350); break; case 'spoiled': float(e.id, 'Out of reach', '#c5c9d0'); await wait(350); break;
      case 'arrive': V.push(Object.assign({}, e.unit)); up(); say('A new robot'); await wait(600); break;
    } }
  say(''); await wait(250);
}

// ---- Sheets ----
function sheet(html) { $('sheetIn').innerHTML = html; $('sheet').hidden = false; $('sheetIn').scrollTop = 0; }
const shapes = () => '<h2>Board</h2><div class="two"><button type="button" data-g="sq" class="' + (grid === 'sq' ? 'on' : '') + '">Squares</button><button type="button" data-g="hex" class="' + (grid === 'hex' ? 'on' : '') + '">Hexes</button></div><p>Switching starts a new fight.</p>';
const rulesBox = () => '<h2>Rules</h2><div class="opts">' + [['cost', 'Two points, walking costs 1', 'New rules'], ['free', 'Two points, one free walk', 'New rules'], ['old', 'The earlier rules', '3 energy, the power box, robots only hit red squares']].map(([k, a, b]) => '<button type="button" data-m="' + k + '" class="' + (mode === k ? 'on' : '') + '">' + a + '<small>' + b + '</small></button>').join('') + '</div><p>Switching starts a new fight.</p>';
function menu2() {
  sheet('<h1>Uprising street test</h1><button type="button" class="main" data-x="close">Back to the fight</button><button type="button" data-x="again">New fight, new cards</button>' + rulesBox() + shapes() + '<h2>Robots</h2><div class="two"><button type="button" data-n="5" class="' + (crowd === 5 ? 'on' : '') + '">5, then 2 more</button><button type="button" data-n="8" class="' + (crowd === 8 ? 'on' : '') + '">8, then 4 more</button></div><p>Switching starts a new fight.</p><button type="button" data-x="how">How it works</button><h2>Shadows</h2><div class="two"><button type="button" data-s="1" class="' + (shadows ? 'on' : '') + '">On</button><button type="button" data-s="0" class="' + (shadows ? '' : 'on') + '">Off, for slow phones</button></div>');
}
function how2() {
  sheet(shape('<h1>How a round goes</h1><ol><li><b>Each hero gets 2 points and 5 cards.</b> ' + (S.R.moveCost ? 'A walk of up to 5 squares costs 1 point.' : 'One walk of up to 5 squares is free.') + '</li><li><b>Close-up cards run up to 6 squares</b> to the robot. Tap the robot, then the side you want to stand on.</li><li><b>Lock in</b> all four. Everyone moves, blocks, then attacks. You can also walk away after attacking.</li><li><b>Then the robots go,</b> by the same rules: walk 5, then shoot or run up and punch. Red lines and the red numbers on your heroes show what will happen if nobody changes their plan.</li></ol><p><b>Nothing ever misses.</b> A car, hedge or fence between you and a shot cuts it in half. Behind a house, the shop or the van, you can’t be shot at all. A <b>light blue bar</b> on a square’s edge means half damage from that side, a <b>dark blue bar</b> means a wall. The Cover button shows them everywhere and lets you see through buildings.</p><p><b>Walking away from someone you’re beside</b> gives them a free hit of ' + E.FREE + '. That goes for robots too. Those squares are orange.</p><p><b class="red">Red ground</b> is a Brawler’s rocket. Everyone standing there gets hit, robots too.</p><p>Blocks last one round. Wreck every robot to win. Cards are dealt fresh each fight.</p>') + '<div class="two"><button type="button" class="main" data-g="sq">Play on squares</button><button type="button" class="main" data-g="hex">Play on hexes</button></div><button type="button" data-x="close">Back to the fight</button>');
}
function menu() { if (S.duo) return menu2();
  sheet('<h1>Uprising street test</h1><button type="button" class="main" data-x="close">Back to the fight</button><button type="button" data-x="again">Start over</button>' + rulesBox() + shapes() + '<button type="button" data-x="how">How it works</button>' +
    '<h2>If the power box goes, everyone drops to</h2><div class="two"><button type="button" data-l="3" class="' + (lost === 3 ? 'on' : '') + '">3 energy</button><button type="button" data-l="2" class="' + (lost === 2 ? 'on' : '') + '">2 energy</button></div><p>Counts from the next fight you start.</p>' +
    '<h2>When all four are locked in, who goes first?</h2><div class="opts">' + [['type', 'By kind', 'Everyone moves, then helps, then blocks, then attacks'], ['dice', 'Dice roll', 'Highest roll does their whole plan first'], ['lock', 'Order you locked in', 'First one in does their whole plan first']].map(([k, a, b]) => '<button type="button" data-o="' + k + '" class="' + (order === k ? 'on' : '') + '">' + a + '<small>' + b + '</small></button>').join('') + '</div><h2>Shadows</h2><div class="two"><button type="button" data-s="1" class="' + (shadows ? 'on' : '') + '">On</button><button type="button" data-s="0" class="' + (shadows ? '' : 'on') + '">Off, for slow phones</button></div>');
}
function how() { if (S.duo) return how2();
  sheet(shape('<h1>How a round goes</h1><ol><li><b>Robots move</b> and mark in <b class="red">red</b> the squares they will hit. The number is the damage. Nothing is hit yet.</li><li><b>You get 5 new cards</b> for each hero. What you didn’t use goes away.</li><li><b>Everyone plans at once.</b> Walk up to ' + S.R.freeMove + ' squares for free and tap cards. Nothing happens yet: a silhouette shows what each hero means to do.</li><li><b>Lock in</b> each hero. You can still change a plan until all four are in.</li><li><b>Then it all plays out,</b> one at a time: moves, help, blocks, attacks. You can change that order in the Menu.</li><li><b>Last, the robots hit</b> the red squares. If nobody is standing there, they miss.</li></ol><p>Cards with a <b class="teal">teal edge</b> are teamwork cards: they help a friend. The ones that give out cards or energy happen right away, so everyone can plan with them.</p><p>Wreck every robot to win. Cars, hedges, fences and lampposts stop shots. Stand near the power box when a round starts and you get 4 energy, not 3. Drag to look around, pinch or scroll to zoom.</p><p class="keys">Keys: 1 to 4 pick a hero, Q W E R T Y pick a card, Z undoes, V changes the view, Enter locks in.</p>') + '<div class="two"><button type="button" class="main" data-g="sq">Play on squares</button><button type="button" class="main" data-g="hex">Play on hexes</button></div>');
}
function ending() {
  const up = E.heroes(S).filter(h => !h.down).length, goal = S.goal === 'none' ? '' : S.goal === 'box' ? (S.goalState === 'ok' ? 'The power box made it.' : 'You lost the power box.') : (S.goalState === 'lost' ? 'That ends the match.' : 'The neighbor is safe.');
  sheet('<h1>' + (S.over === 'win' ? 'All robots wrecked' : S.over === 'lost' ? 'You lost the neighbor' : S.over === 'time' ? 'Out of rounds' : 'All four of you are down') + '</h1><p>Round ' + S.round + '. ' + up + ' of 4 standing. ' + goal + '</p><button type="button" class="main" data-x="again">Play again</button>');
}
$('sheet').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.m || d.n) { if (d.m) mode = d.m; else crowd = +d.n; $('sheet').hidden = true; start(); return; } if (d.o) { order = d.o; S.order = order; save(); menu(); draw(); return; } if (d.s) { shadows = d.s === '1'; board.shadows(shadows); save(); menu(); return; } if (d.l) { lost = +d.l; save(); menu(); return; } if (d.x === 'how') return how(); if (d.x === 'menu') return menu(); $('sheet').hidden = true; if (d.g) start('street', 0, d.g); else if (d.a) start(d.a); else if (d.x === 'again') start(S.arena); else if (S.over) ending(); });
$('menuBtn').addEventListener('click', () => { if (!busy) menu(); else fast = true; });
$('coverBtn').addEventListener('click', () => { allCover = !allCover; $('coverBtn').setAttribute('aria-pressed', allCover); if (S) board.cover(hides(P()), allCover); });
$('viewBtn').addEventListener('click', () => { near = board.view === 'all'; board.look(near ? 'near' : 'all', hero); });
$('zoomIn').addEventListener('click', () => board.zoom(.8)); $('zoomOut').addEventListener('click', () => board.zoom(1.25));
addEventListener('keydown', e => { if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return; if (!$('sheet').hidden) { if (e.key === 'Escape' && !S.over) $('sheet').hidden = true; return; } const k = e.key.toLowerCase(), c = 'qwerty'.indexOf(k);
  if (k >= '1' && k <= '4' && !busy) pickHero(E.ORDER[k - 1]); else if (c >= 0) { const b = $('hand').children[c]; if (b) b.click(); } else if (k === 'z') $('undo').click(); else if (k === 'v') $('viewBtn').click(); else if (k === 'escape') { card = first = look = null; if (!busy) draw(); } else if (k === 'enter' && e.target.tagName !== 'BUTTON') $('lock').click(); });

// ---- Go ----
function boot(saved) {
  board = window.makeBoard($('view'), tap, v => { $('viewBtn').textContent = v === 'all' ? 'Zoom in' : 'Whole street'; }); window.game = { start, tap, lockIn, choose, get S() { return S; }, get plan() { return plan; }, get plans() { return plans; }, get locks() { return locks; }, get hero() { return hero; }, get order() { return order; }, board, draw, menu, how };
  const size = () => { board.resize(); if (S) { if (!busy) { if (board.view !== 'free') { near = null; aim(true); } draw(); } else follow(); } }; new ResizeObserver(size).observe($('view')); board.resize();
  if (!saved || !saved.S) { try { saved = JSON.parse(localStorage.getItem(KEY)); } catch (e) {} }
  if (saved && saved.mode) { mode = saved.mode; crowd = saved.crowd || 5; }
  if (saved && saved.mode && saved.S && saved.S.round && !saved.S.over && saved.S.units) { ({ S, plan, plans, locks, hero, lost } = saved); order = saved.order || 'type'; grid = saved.grid || 'sq'; E.setGrid(grid); board.resize(); V = S.units; if (saved.shadows === false) { shadows = false; board.shadows(false); } board.setArena(S, arena().props); board.sync(S.units, true); aim(true); draw(); } else { lost = saved && saved.lost === 2 ? 2 : 3; start('street'); how(); }
  board.onModel = () => { board.sync(busy ? V : P().units, true); board.ring(busy ? null : hero); };
  board.load(); let t0 = 0; const loop = t => { const dt = Math.min(.05, (t - t0) / 1000); t0 = t; if (board.frame(still ? 1 : dt)) follow(); requestAnimationFrame(loop); }; requestAnimationFrame(loop);
}
const hot = window.claude && window.claude.hot; if (hot && hot.snapshot) hot.snapshot(snap); if (hot && hot.ready) hot.ready(boot); else boot(hot && hot.data);
}
