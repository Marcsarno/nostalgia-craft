// Writes cards.js for the card viewer from the game's own rules, so the page can't drift from the game. Run: node make-data.js
const E = require('../street-test/engine.js'), fs = require('fs'), live = E.DECKS.coop, out = { walk: E.RULES.freeMove, energy: E.RULES.energy, hand: E.RULES.hand, heroes: {}, bodies: {} };
const hurts = { doubletap: 1, virus: 1, virusbomb: 1, viruscloud: 1, leaky: 1, spark: 1, snare: 1 }; // do damage without being played as an attack
const made = Object.keys(E.CARDS).filter(k => !E.CARDS[k].of && k !== 'pickup');
function row(h, id, src) {
  const c = E.CARDS[id], kind = c.dmg || c.hits || hurts[id] ? 'hit' : c.block && c.to !== 'mate' ? 'block' : 'help', n = c.range || 0;
  const who = c.every || c.to === 'near' ? 'robots' : c.to === 'robot' || c.to === 'hack' ? 'robot' : ['mate', 'friend', 'swap', 'sendfriend'].includes(c.to) ? 'friend' : c.to === 'anyone' ? 'anyone' : c.to === 'tile' ? 'spot' : '';
  return { id, name: c.name, cost: c.cost, kind, text: c.text, who, n: c.every ? 99 : who ? n || 1 : 0, of: c.of || '', src: src || (c.mp ? 'coop' : 'solo'), copies: src === 'basic' ? 3 : 1, live: live[h][id] || 0 };
}
for (const h of E.ORDER) { const P = E.POOL[h], H = E.HEROES[h];
  out.heroes[h] = { name: H.name, cls: H.cls, hp: H.hp, cards: E.BASIC[h].map(id => row(h, id, 'basic')).concat(P.hit.concat(P.other).map(id => row(h, id)), made.filter(k => E.CARDS[k].hero === h || (k === 'shove' && h === 'dave')).map(id => row(h, id, 'old'))) }; }
const act = a => ({ name: a.name, of: a.of, dmg: a.dmg, times: a.times, block: a.block, str: a.str, pin: a.tangle, txt: a.txt });
const said = { hauler: 'First Double ram, then random, never the same one twice in a row. Horn only once.', crusher: 'In this order, then back to Crush.' };
for (const k in E.STS2) { const q = E.STS2[k], b = out.bodies[q.body] = out.bodies[q.body] || { walk: E.ROBOTS[q.body].move, kinds: [] }; let seq = Object.values(q.acts).filter(a => a.of);
  if (!said[k]) { const past = []; seq = []; for (let i = 0; i < 6; i++) { const m = q.next({}, { str: 0 }, past); if (past.includes(m)) break; past.unshift(m); seq.push(q.acts[m]); } }
  b.kinds.push({ id: k, name: q.name, of: q.of, hp: q.hp, grows: q.grows, shrug: q.artifact, eats: q.ravenous, order: said[k] || 'In this order, over and over.', acts: seq.map(act) }); }
fs.writeFileSync(__dirname + '/cards.js', 'window.DATA = ' + JSON.stringify(out, null, 1) + ';\n');
