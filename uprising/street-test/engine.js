// Rules for the test fight. No drawing in here, so the page and the bots play the exact same game.
(function (root) {
'use strict';
const N = 16; // Marc, Jan 1: four times the squares of the first 8 by 8 boards
// ---- Numbers to tune. Change them here; the page and the bots both follow. ----
const RULES = {
  energy: 3, boxEnergy: 4, lostEnergy: 3,   // lostEnergy: energy after the power box is gone (3, or 2 for the harsh version)
  boxRange: 3, freeMove: 5, hand: 5, bump: 6, objectiveHits: 3, pickupHp: 12, brace: 3, arrivalHit: 4, maxRounds: 10, neighborEnds: true
};
const HEROES = {
  dave:  { name: 'Dave',  cls: 'Bulwark',  hp: 46, shove: 2 },
  aaron: { name: 'Aaron', cls: 'Override', hp: 32, shove: 1 },
  chris: { name: 'Chris', cls: 'Tracker',  hp: 36, shove: 1 },
  marc:  { name: 'Marc',  cls: 'Anchor',   hp: 40, shove: 1 }
};
const ROBOTS = {
  grabber: { name: 'Grabber', hp: 34, dmg: 8,  move: 5, reach: 3, likes: 'hero', does: 'Grabs the first thing within 2 squares and pulls it in. You can’t walk for one round, unless the Grabber is wrecked first.' },
  hauler:  { name: 'Hauler',  hp: 48, dmg: 10, move: 4, reach: 5, likes: 'goal', does: 'Charges up to 4 squares, hits the first thing and shoves it 2. If it runs into a block, it hurts itself.' },
  trimmer: { name: 'Trimmer', hp: 30, dmg: 9,  move: 4, reach: 3, likes: 'goal', does: 'Cuts everything in a line of 3 squares, other robots too. Gray blocks stop it.' },
  leaper:  { name: 'Leaper',  hp: 26, dmg: 7,  move: 3, reach: 4, likes: 'hero', does: 'Jumps over anything. Hits the square it lands on and the 4 beside it.' }
};
// The robots' health, hits and patterns, each copied from one first-act enemy in Slay the Spire (base difficulty, wiki.gg, Jan 1 2027).
// How they walk, reach and aim is still ours (the table above). 'first' robots, with our own guessed numbers, are kept: newFight(..., { foes: 'first' }).
const pick = (S, t) => { let x = rnd(S); for (const k in t) if ((x -= t[k]) < 0) return k; return Object.keys(t)[0]; };
const SPIRE = {
  hauler: { of: 'Jaw Worm', hp: [40, 44], acts: { ram: { name: 'Ram', of: 'Chomp', dmg: 11 }, guard: { name: 'Guarded ram', of: 'Thrash', dmg: 7, block: 5 }, power: { name: 'Power up', of: 'Bellow', str: 3, block: 6 } },
    next: (S, a) => !a.length ? 'ram' : a[0] === 'ram' ? pick(S, { power: .59, guard: .41 }) : a[0] === 'power' ? pick(S, { guard: .56, ram: .44 }) : a[1] === 'guard' ? pick(S, { power: .64, ram: .36 }) : pick(S, { power: .45, guard: .30, ram: .25 }) },
  trimmer: { of: 'Blue Slaver', hp: [46, 50], acts: { cut: { name: 'Cut', of: 'Stab', dmg: 12 }, nick: { name: 'Nick', of: 'Rake', dmg: 7, weak: 1 } },
    next: (S, a) => a[0] && a[0] === a[1] ? (a[0] === 'cut' ? 'nick' : 'cut') : pick(S, { cut: .6, nick: .4 }) },
  grabber: { of: 'Red Slaver', hp: [46, 50], acts: { punch: { name: 'Punch', of: 'Stab', dmg: 13 }, tear: { name: 'Tear', of: 'Scrape', dmg: 8, vuln: 1 }, pin: { name: 'Pin arms', of: 'Entangle', tangle: 1 } },
    next: (S, a) => { if (!a.length) return 'punch'; if (!a.includes('pin')) return rnd(S) < .25 ? 'pin' : ['punch', 'tear', 'tear'][a.length % 3]; return a[0] === a[1] && a[0] !== 'pin' ? (a[0] === 'punch' ? 'tear' : 'punch') : pick(S, { punch: .55, tear: .45 }); } },
  leaper: { of: 'Fungi Beast', hp: [22, 28], spores: 2, acts: { pounce: { name: 'Pounce', of: 'Bite', dmg: 6 }, charge: { name: 'Charge up', of: 'Grow', str: 3 } },
    next: (S, a) => a[0] === 'charge' ? 'pounce' : a[0] === 'pounce' && a[1] === 'pounce' ? 'charge' : pick(S, { pounce: .6, charge: .4 }) }
};
// The mini bosses (elites), Marc's pick on Jan 1: every board is an elite fight. They punish playing safe (Nob), waiting (Byrdonis, Lagavulin) or waking them early.
const ELITE = {
  hauler: { of: 'Gremlin Nob', hp: [82, 86], acts: { roar: { name: 'Roar', of: 'Bellow', enrage: 1 }, ram: { name: 'Ram', of: 'Bull Rush', dmg: 14 }, crack: { name: 'Skull crack', of: 'Skull Bash', dmg: 6, vuln: 2 } },
    next: (S, r, a) => !a.length ? 'roar' : a[0] === 'ram' && a[1] === 'ram' ? 'crack' : pick(S, { ram: .67, crack: .33 }) },
  trimmer: { of: 'Byrdonis', hp: [81, 84], grows: 1, acts: { cut: { name: 'Big cut', of: 'Swoop', dmg: 13 }, nicks: { name: 'Three nicks', of: 'Peck', dmg: 3, times: 3 } }, next: (S, r, a) => a[0] === 'cut' ? 'nicks' : 'cut' },
  grabber: { of: 'Lagavulin', hp: [109, 111], sleeps: 3, shell: 8, acts: { sleep: { name: 'Asleep' }, stun: { name: 'Waking up' }, slam: { name: 'Slam', of: 'Attack', dmg: 18 }, drain: { name: 'Drain', of: 'Siphon Soul', all: 'drain' } },
    next: (S, r, a) => r.asleep && a.length < 3 ? 'sleep' : (r.asleep = false, a[0] === 'slam' && a[1] === 'slam' ? 'drain' : 'slam') },
  leaper: { of: 'Sentry', hp: [38, 42], artifact: 1, acts: { bolt: { name: 'Jam signal', of: 'Bolt', all: 'daze' }, beam: { name: 'Pounce', of: 'Beam', dmg: 9 } }, next: (S, r, a) => a[0] === 'bolt' ? 'beam' : 'bolt' }
};
const FOES = { spire: SPIRE, elite: ELITE };
const actOf = r => r.act ? FOES[r.set][r.type].acts[r.act] : null;
const skill = c => !c.dmg && c.when !== 'move'; // every card that isn't an Attack in that game is a Skill here (it has no Powers in these decks)
// Two card sets. 'spire': only cards from Slay the Spire, in our own names, as its own starting decks plus two more of its cards.
// 'first': the very first version, with made-up cards and the always-there Shove. Kept so those cards can come back.
const DECKS = {
  spire: { dave: { knuckle: 5, plating: 4, rigslam: 1, runhot: 1 }, aaron: { zap: 4, shield: 4, sparkup: 1, doubletap: 1 }, chris: { rifle: 5, digin: 5, rollaway: 1, jam: 1, virus: 1 }, marc: { jab: 4, guard: 4, breakloose: 1, holdsteady: 1 } },
  first: { dave: { knuckle: 3, plating: 2, widestance: 1, rigkick: 1, payback: 1, runhot: 1 }, aaron: { zap: 3, static: 2, spark: 1, guarddrone: 1, rewire: 1, overload: 1 }, chris: { rifle: 3, dropprone: 2, tag: 1, virus: 1, snare: 1, knives: 1 }, marc: { jab: 3, coverme: 2, steady: 1, overclock: 1, swap: 1, moveout: 1 } }
};
// Cards. when: move, set, shove or hit. That is also the order a round plays out in.
const CARDS = {
  // ---- From Slay the Spire (of: the original). Ranges are ours, because that game has no squares. ----
  rigslam: { hero: 'dave', name: 'Rig Slam', of: 'Bash', cost: 2, when: 'hit', to: 'robot', range: 1, text: '8 damage, then it takes 50% more for 2 rounds', dmg: 8, cracked: 2 },
  shield: { hero: 'aaron', name: 'Static Field', of: 'Defend', cost: 1, when: 'set', to: 'self', text: 'Block 5', block: 5 },
  sparkup: { hero: 'aaron', name: 'Spark Drone', of: 'Zap', cost: 1, when: 'set', to: 'self', text: 'Drone up: 3 damage a round to a random robot' },
  doubletap: { hero: 'aaron', name: 'Burn Out', of: 'Dualcast', cost: 1, when: 'hit', to: 'drone', text: 'Use up 1 drone: 8 damage twice, random robots' },
  digin: { hero: 'chris', name: 'Dig In', of: 'Defend', cost: 1, when: 'set', to: 'self', text: 'Block 5', block: 5 },
  rollaway: { hero: 'chris', name: 'Roll Away', of: 'Survivor', cost: 1, when: 'set', to: 'drop', text: 'Block 8, then throw away 1 card', block: 8 },
  jam: { hero: 'chris', name: 'Jam', of: 'Neutralize', cost: 0, when: 'hit', to: 'robot', range: 9, text: '3 damage. Its next hit is 25% weaker', dmg: 3, weak: 1 },
  guard: { hero: 'marc', name: 'Guard Up', of: 'Defend', cost: 1, when: 'set', to: 'self', text: 'Block 5', block: 5 },
  breakloose: { hero: 'marc', name: 'Overclock', of: 'Eruption', cost: 2, when: 'hit', to: 'robot', range: 1, text: '9 damage, then you deal and take double', dmg: 9 },
  holdsteady: { hero: 'marc', name: 'Calm Mode', of: 'Vigilance', cost: 2, when: 'set', to: 'self', text: 'Block 8. Leaving Calm gives 2 energy', block: 8 },
  // ---- Dave, first version. Knuckle, Plating and Run Hot are in both sets. ----
  knuckle: { hero: 'dave', name: 'Knuckle', of: 'Strike', cost: 1, when: 'hit', to: 'robot', range: 1, n: 3, text: '6 damage, next to you', dmg: 6 },
  plating: { hero: 'dave', name: 'Plating', of: 'Defend', cost: 1, when: 'set', to: 'self', n: 2, text: 'Block 5', block: 5 },
  widestance: { hero: 'dave', name: 'Wide Stance', cost: 1, when: 'set', to: 'self', n: 1, text: 'Block 5 for Dave and friends beside him', block: 5 },
  rigkick: { hero: 'dave', name: 'Rig Kick', cost: 2, when: 'shove', to: 'robot', range: 1, n: 1, text: '8 damage and shove 3', dmg: 8, push: 3 },
  payback: { hero: 'dave', name: 'Payback', cost: 1, when: 'hit', to: 'robot', range: 1, n: 1, text: '6 damage, or 14 if he was hurt last round', dmg: 6, dmgHurt: 14 },
  runhot: { hero: 'dave', name: 'Run Hot', of: 'Bloodletting', cost: 0, when: 'set', to: 'self', n: 1, text: 'Lose 3 health, get 2 energy', gain: 2 },
  // Aaron
  zap: { hero: 'aaron', name: 'Zap Shot', of: 'Strike', cost: 1, when: 'hit', to: 'robot', range: 6, n: 3, text: '6 damage, up to 6 away', dmg: 6 },
  static: { hero: 'aaron', name: 'Static Field', cost: 1, when: 'set', to: 'friend', range: 3, n: 2, text: 'Block 5 for anyone within 3', block: 5 },
  spark: { hero: 'aaron', name: 'Spark Drone', cost: 1, when: 'set', to: 'self', n: 1, text: 'Every round: 3 damage to the nearest robot' },
  guarddrone: { hero: 'aaron', name: 'Guard Drone', cost: 1, when: 'set', to: 'self', n: 1, text: 'Every round: block 3 for the weakest friend' },
  rewire: { hero: 'aaron', name: 'Rewire', cost: 1, when: 'set', to: 'hack', range: 4, n: 1, text: 'Turn a robot’s aim another way' },
  overload: { hero: 'aaron', name: 'Overload', cost: 2, when: 'hit', to: 'robot', range: 3, n: 1, text: '13 damage, up to 3 away', dmg: 13 },
  // Chris
  rifle: { hero: 'chris', name: 'Rifle Shot', of: 'Strike', cost: 1, when: 'hit', to: 'robot', range: 9, n: 3, text: '6 damage, up to 9 away', dmg: 6 },
  dropprone: { hero: 'chris', name: 'Dig In', cost: 1, when: 'set', to: 'friend', range: 1, n: 2, text: 'Block 5 for Chris or a friend beside him', block: 5 },
  tag: { hero: 'chris', name: 'Tag', cost: 0, when: 'set', to: 'robot', range: 5, n: 1, text: 'Target takes half again as much this round' },
  virus: { hero: 'chris', name: 'Virus Dart', of: 'Deadly Poison', cost: 1, when: 'set', to: 'robot', range: 7, n: 1, text: '5 damage before it acts, then 4, 3, 2, 1', virus: 5 },
  snare: { hero: 'chris', name: 'Snare', cost: 1, when: 'set', to: 'tile', range: 3, n: 1, text: 'Trap a square: 10 damage and it stops there' },
  knives: { hero: 'chris', name: 'Throwing Knives', cost: 1, when: 'hit', to: 'robot', range: 2, n: 1, text: '4 damage twice, up to 2 away', dmg: 4, times: 2 },
  // Marc
  jab: { hero: 'marc', name: 'Metal Jab', of: 'Strike', cost: 1, when: 'hit', to: 'robot', range: 1, n: 3, text: '6 damage, next to you', dmg: 6 },
  coverme: { hero: 'marc', name: 'Got You', cost: 1, when: 'set', to: 'friend', range: 3, n: 2, text: 'Block 5 for anyone within 3', block: 5 },
  steady: { hero: 'marc', name: 'Calm Mode', cost: 1, when: 'set', to: 'self', n: 1, text: 'Block 4. Friends within 2 hit for 2 more', block: 4 },
  overclock: { hero: 'marc', name: 'Overclock', cost: 1, when: 'set', to: 'self', n: 1, text: 'Deal and take double. From Calm: 2 energy' },
  swap: { hero: 'marc', name: 'Trade Places', cost: 1, when: 'move', to: 'swap', range: 4, n: 1, text: 'Swap with a friend within 4, even a grabbed one' },
  moveout: { hero: 'marc', name: 'Move Out', cost: 1, when: 'move', to: 'sendfriend', range: 4, n: 1, text: 'A friend within 4 walks 2 more squares' },
  dazed: { name: 'Jammed', of: 'Dazed', cost: 9, when: 'set', to: 'nobody', text: 'Dead card. Gone after this round' },
  // Always there
  shove: { name: 'Shove', cost: 1, when: 'shove', to: 'anyone', range: 1, text: 'Push whoever is beside you' },
  pickup: { name: 'Pick up', cost: 1, when: 'shove', to: 'down', range: 1, text: 'Get a friend back up with 12 health' }
};
// The map shows who starts where (. is open ground). props are the things in the way: [kind, x, y, squares wide, squares deep, color].
// Every prop blocks walking and shots. B power box. 1 and 2: where new robots arrive.
const ARENAS = [
  { id: 'street', name: 'The street', goal: 'box', idea: 'Two houses, a street of dead cars and a parking lot.',
    map: ['................',
          '................',
          '......G.........',
          '............H...',
          '.T..............',
          '................',
          '1..............2',
          '................',
          '................',
          '................',
          '................',
          '........B.......',
          '................',
          '................',
          '.......dm.......',
          '......a..c......'], arrive: ['leaper', 'hauler'],
    props: [
      ['house', 1, 0, 5, 3, '#8fa9bd'], ['house', 9, 0, 5, 3, '#e0c295'], ['hedge', 0, 0, 1, 3], ['tree', 7, 1, 1, 1], ['hedge', 15, 0, 1, 3],
      ['car', 14, 0, 1, 3, '#7f9c8f'], ['hedge', 4, 3, 2, 1], ['fence', 9, 3, 2, 1],
      ['lamp', 2, 4, 1, 1], ['lamp', 13, 4, 1, 1], ['hydrant', 7, 4, 1, 1],
      ['car', 3, 5, 3, 1, '#b5433a'], ['car', 11, 5, 3, 1, '#c79a4e'], ['car', 8, 6, 1, 3, '#54779f'], ['car', 2, 8, 3, 1, '#8c8f98'], ['car', 11, 8, 3, 1, '#7d5a78'],
      ['lamp', 6, 9, 1, 1], ['hedge', 10, 9, 2, 1], ['lamp', 15, 9, 1, 1],
      ['car', 2, 11, 1, 3, '#3f7d88'], ['car', 4, 11, 1, 3, '#d9d4c8'], ['car', 12, 11, 1, 3, '#b5433a'], ['car', 14, 11, 1, 3, '#54779f'],
      ['lamp', 10, 13, 1, 1], ['dumpster', 0, 15, 2, 1]] }
];
const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];
// ---- Board shape: squares, or hexes with straight rows where every second row sits half a space to the right ----
// Spaces are x, y either way. A direction is { dx, dy } on squares; on hexes it also has q, r (the usual sloping hex coordinates) and dx, dy only says which way to face.
let HEX = false; const setGrid = g => { HEX = g === 'hex'; };
const qOf = p => p.x - (p.y - (p.y & 1)) / 2, hexWay = (q, r) => ({ q, r, dx: q + r / 2, dy: r * .866 });
const WAYS = { sq: DIRS.map(([dx, dy]) => ({ dx, dy })), hex: [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]].map(([q, r]) => hexWay(q, r)) };
const ways = () => HEX ? WAYS.hex : WAYS.sq;
const ahead = (p, w, i) => { if (!HEX) return { x: p.x + w.dx * i, y: p.y + w.dy * i }; const y = p.y + w.r * i; return { x: qOf(p) + w.q * i + (y - (y & 1)) / 2, y }; };
const around = p => ways().map(w => ahead(p, w, 1));
const wayTo = (a, b) => HEX ? hexWay(qOf(b) - qOf(a), b.y - a.y) : { dx: b.x - a.x, dy: b.y - a.y };
const hexDist = (a, b) => { const q = qOf(a) - qOf(b), r = a.y - b.y; return Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r)); };
function hexAt(px, py) { // which hex a point falls in; px, py measured in hexes, rows .866 apart
  const r = py / .866, q = px - r / 2; let a = Math.round(q), c = Math.round(r); const b = Math.round(-q - r), da = Math.abs(a - q), db = Math.abs(b + q + r), dc = Math.abs(c - r); if (da > db && da > dc) a = -b - c; else if (dc > db) c = -a - b; return { x: a + (c - (c & 1)) / 2, y: c };
}
const mid = p => [p.x + (p.y & 1) / 2, p.y * .866];
// The spaces a prop covers. On hexes a car parked up and down the board stands at a slant, along a row of hexes.
function covers([k, x, y, w, d]) { const out = []; if (HEX && k === 'car' && w === 1) { for (let i = 0; i < d; i++) out.push(ahead({ x, y }, WAYS.hex[5], i)); return out; } for (let j = 0; j < d; j++) for (let i = 0; i < w; i++) out.push({ x: x + i, y: y + j }); return out; }
const ORDER = ['dave', 'aaron', 'chris', 'marc'];

function rnd(S) { let t = S.seed = (S.seed + 0x6D2B79F5) | 0; t = Math.imul(t ^ t >>> 15, 1 | t); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
function shuffle(S, a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(S) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const inb = (x, y) => x >= 0 && y >= 0 && x < N && y < N;
const cheb = (a, b) => HEX ? hexDist(a, b) : Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
const step = (a, b) => HEX ? hexDist(a, b) : Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
const solid = (S, x, y) => !inb(x, y) || S.blocks[y * N + x];
const at = (S, x, y) => S.units.find(u => u.x === x && u.y === y && !u.gone);
const get = (S, id) => S.units.find(u => u.id === id && !u.gone);
const heroes = S => S.units.filter(u => u.kind === 'hero');
const robots = S => S.units.filter(u => u.kind === 'robot' && !u.gone);
const goalOf = S => S.units.find(u => (u.kind === 'box' || u.kind === 'person') && !u.gone);
const free = (S, x, y) => !solid(S, x, y) && !at(S, x, y);

const arenaOf = id => { const A = ARENAS.find(a => a.id === id) || ARENAS[0]; return HEX ? Object.assign({}, A, { props: A.props.map(p => p[0] === 'hedge' && p[1] === 15 ? ['hedge', 15, 0, 1, 2] : p) }) : A; };
function newFight(arenaId, seed, opts) {
  opts = opts || {};
  const A = arenaOf(arenaId), R = Object.assign({}, RULES, (opts.foes || 'elite') === 'elite' ? { maxRounds: 25 } : {}, opts.rules); // elites have far more health, so the clock is longer
  const S = { set: opts.set || 'spire', foes: opts.foes || 'elite', drones: 0, arena: A.id, goal: A.goal, seed: seed | 0, R, round: 0, blocks: new Array(N * N).fill(0), units: [], traps: [], arrivals: [], spark: 0, guard: 0, over: null, goalState: 'ok', nextId: 1, arriveAt: [] };
  const rb = { G: 'grabber', H: 'hauler', T: 'trimmer', L: 'leaper' }, hr = { d: 'dave', a: 'aaron', c: 'chris', m: 'marc' };
  for (const p of A.props) for (const { x, y } of covers(p)) if (inb(x, y)) S.blocks[y * N + x] = 1;
  A.map.forEach((row, y) => [...row].forEach((ch, x) => {
    if (ch === 'B') S.units.push({ id: 'goal', kind: 'box', name: 'Power box', x, y, hp: R.objectiveHits, max: R.objectiveHits });
    else if (ch === 'N') S.units.push({ id: 'goal', kind: 'person', name: 'Neighbor', x, y, hp: R.objectiveHits, max: R.objectiveHits });
    else if (ch === 'D') S.door = { x, y };
    else if (ch === '1' || ch === '2') S.arriveAt[+ch - 1] = { x, y };
    else if (hr[ch]) { const h = HEROES[hr[ch]]; S.units.push({ id: hr[ch], kind: 'hero', type: hr[ch], name: h.name, x, y, hp: (opts.hp || {})[hr[ch]] || h.hp, max: h.hp, block: 0, vuln: 0, weak: 0, tangle: 0, str: 0, dex: 0, mode: null, hurt: false, hit: false }); }
  }));
  A.map.forEach((row, y) => [...row].forEach((ch, x) => { if (rb[ch]) spawn(S, rb[ch], x, y); }));
  S.units.sort((a, b) => (a.kind === 'hero' ? ORDER.indexOf(a.id) : 9) - (b.kind === 'hero' ? ORDER.indexOf(b.id) : 9));
  A.arrive.forEach((t, i) => S.arrivals.push({ type: t, x: S.arriveAt[i % 2].x, y: S.arriveAt[i % 2].y, round: i + 3 }));
  S.decks = {};
  for (const h of ORDER) {
    const d = []; let k = 0;
    for (const id in CARDS) if (DECKS[S.set][h][id] && !(opts.without === id)) for (let i = 0; i < DECKS[S.set][h][id]; i++) d.push({ uid: h + k++, id });
    S.decks[h] = { draw: shuffle(S, d), hand: [], used: [], energy: 0 };
  }
  return S;
}
function spawn(S, type, x, y) { const r = ROBOTS[type], q = FOES[S.foes] && FOES[S.foes][type], hp = q ? q.hp[0] + Math.floor(rnd(S) * (q.hp[1] - q.hp[0] + 1)) : r.hp; const u = { id: 'r' + S.nextId++, kind: 'robot', type, name: r.name, x, y, hp, max: hp, intent: null, set: S.foes, act: null, past: [], str: 0, block: (q && q.shell) || 0, asleep: !!(q && q.sleeps), artifact: (q && q.artifact) || 0, enraged: false, skills: 0, virus: 0, tagged: false, cracked: 0, weak: 0 }; S.units.push(u); return u; }

function clone(S) { const C = Object.assign({}, S); C.units = S.units.map(u => Object.assign({}, u)); C.traps = S.traps.slice(); C.arrivals = S.arrivals.slice(); return C; }

// ---- Robots choose, then show it ----
function marks(S, r, pos, intent) {
  pos = pos || r; intent = intent || r.intent; const out = []; if (!intent || (actOf(r) && !actOf(r).dmg && !actOf(r).tangle)) return out;
  if (r.type === 'leaper') {
    const L = ahead(pos, intent, 1), lx = L.x, ly = L.y; if (!inb(lx, ly)) return out;
    out.push({ x: lx, y: ly }); for (const p of around(L)) if (!solid(S, p.x, p.y)) out.push(p); return out;
  }
  for (let i = 1; i <= ROBOTS[r.type].reach; i++) {
    const { x, y } = ahead(pos, intent, i); if (solid(S, x, y)) break; out.push({ x, y });
    const o = at(S, x, y); if (o && o.id !== r.id && r.type !== 'trimmer') break;
  }
  return out;
}
function reach(S, u, n) { // squares it can walk to; friends can be walked past
  const seen = new Map([[u.y * N + u.x, 0]]), q = [u.y * N + u.x], out = [];
  while (q.length) { const k = q.shift(), d = seen.get(k), x = k % N, y = (k - x) / N; if (d === n) continue;
    for (const { x: nx, y: ny } of around({ x, y })) { const nk = ny * N + nx; if (solid(S, nx, ny) || seen.has(nk)) continue; const o = at(S, nx, ny);
      if (o && o.id !== u.id && !(u.kind === 'hero' && o.kind === 'hero')) continue; seen.set(nk, d + 1); q.push(nk); if (!o) out.push({ x: nx, y: ny, d: d + 1 }); } }
  return out;
}
function field(S, t) { // steps from every square to t, around whatever stands in the way
  const d = new Array(N * N).fill(99), q = [t.y * N + t.x]; d[q[0]] = 0;
  for (let i = 0; i < q.length; i++) { const k = q[i], x = k % N, y = (k - x) / N; for (const p of around({ x, y })) { const nk = p.y * N + p.x; if (solid(S, p.x, p.y) || d[nk] < 99) continue; d[nk] = d[k] + 1; q.push(nk); } } return d;
}
function robotPlan(S, log) {
  const taken = {}, fields = {}; const fieldOf = t => fields[t.id] = fields[t.id] || field(S, t);
  for (const r of robots(S)) {
    const T = ROBOTS[r.type], g = goalOf(S), hs = heroes(S).filter(h => !h.down); r.intent = null; r.tagged = false; if (FOES[S.foes]) { r.act = S.foes === 'spire' ? SPIRE[r.type].next(S, r.past) : ELITE[r.type].next(S, r, r.past); r.past = [r.act].concat(r.past); } const idle = actOf(r) && !actOf(r).dmg && !actOf(r).tangle;
    const held = hs.find(h => h.held === r.id), spots = [{ x: r.x, y: r.y, d: 0 }].concat(held || r.asleep ? [] : reach(S, r, T.move)); let best = [], top = -1e9;
    const ox = r.x, oy = r.y;
    for (const p of spots) {
      if (p.d && S.arrivals.some(a => a.round <= S.round + 1 && a.x === p.x && a.y === p.y)) continue;
      r.x = p.x; r.y = p.y;
      const its = []; if (r.type === 'leaper') { for (let y = Math.max(0, p.y - T.reach); y <= Math.min(N - 1, p.y + T.reach); y++) for (let x = 0; x < N; x++) { const m = step(p, { x, y }); if (m > 1 && m <= T.reach && !solid(S, x, y)) its.push(wayTo(p, { x, y })); } } else its.push(...ways());
      for (const it of its) {
        let s = 0, any = false; const ms = marks(S, r, r, it); if (!ms.length && !idle) continue;
        for (const m of ms) { const o = at(S, m.x, m.y); if (!o || o.id === r.id) continue;
          if (o.kind === 'hero') { if (o.down) continue; any = true; s += 5; if (r.type === 'grabber' && !hs.some(h => h.id !== o.id && cheb(h, o) <= 1)) s += 2; }
          else if (o.kind === 'robot') s -= 4; else { any = true; s += T.likes === 'goal' ? 8 : 3; } }
        if (!any) { let d = 99; const goalish = T.likes === 'goal' && g; for (const h of goalish ? [g] : hs) { const w = fieldOf(h)[p.y * N + p.x]; for (const m of [p].concat(ms)) d = Math.min(d, w + step(m, h) * .25); } s -= 2 + d; }
        if (p.x === 0 || p.y === 0 || p.x === N - 1 || p.y === N - 1) s -= .5; if (taken[p.y * N + p.x]) s -= 3; s -= p.d * .05;
        if (s > top + .8) { top = s; best = [[p, it, s]]; } else if (s > top - .8) { best.push([p, it, s]); if (s > top) top = s; }
      }
    }
    r.x = ox; r.y = oy; best = best.filter(b => b[2] > top - .8);
    const [p, it] = best.length ? best[Math.floor(rnd(S) * best.length)] : [{ x: ox, y: oy }, ways()[HEX ? 5 : 2]];
    if (p.x !== ox || p.y !== oy) { r.x = p.x; r.y = p.y; log && log.push({ t: 'move', id: r.id, x: p.x, y: p.y }); }
    r.intent = it; for (const m of marks(S, r)) taken[m.y * N + m.x] = 1;
  }
}
const inRange = (S, h) => { const g = goalOf(S); return !!g && g.kind === 'box' && cheb(g, h) <= S.R.boxRange; };
function startRound(S) {
  S = clone(S); S.round++; const log = [{ t: 'round', n: S.round }];
  for (const h of heroes(S)) { h.block = 0; h.hurt = h.hit; h.hit = false; if (h.held && !get(S, h.held)) h.held = null; }
  robotPlan(S, log);
  S.decks = Object.assign({}, S.decks);
  for (const h of heroes(S)) {
    const o = S.decks[h.id], d = S.decks[h.id] = { draw: o.draw.slice(), used: o.used.concat(o.hand.filter(c => c.id !== 'dazed')), hand: [], energy: 0 };
    if (h.down) continue;
    d.energy = inRange(S, h) ? S.R.boxEnergy : (S.goal === 'box' && S.goalState === 'lost' ? S.R.lostEnergy : S.R.energy);
    while (d.hand.length < S.R.hand) { if (!d.draw.length) { if (!d.used.length) break; d.draw = shuffle(S, d.used); d.used = []; } d.hand.push(d.draw.pop()); }
  }
  return { S, log };
}

// ---- Doing things ----
function damage(S, u, amt, log, plain) { // plain: virus and drones skip what makes attacks stronger
  if (!u || u.gone || u.down || amt <= 0) return;
  if (u.kind === 'box' || u.kind === 'person') { if (u.struck === S.by) return; u.struck = S.by; u.hp--; log.push({ t: 'hit', id: u.id, n: 1, hp: u.hp }); if (u.hp <= 0) { u.gone = true; S.goalState = 'lost'; log.push({ t: 'lost', id: u.id });
      if (u.kind === 'person' && S.R.neighborEnds) S.over = 'lost'; /* Marc, Jan 1: losing the neighbor loses the match */ } return; }
  if (u.kind === 'robot') { if (!plain && (u.tagged || u.cracked)) amt = Math.floor(amt * 1.5); const rb = plain === 'loss' ? 0 : Math.min(u.block || 0, amt); u.block = (u.block || 0) - rb; amt -= rb; if (rb) log.push({ t: 'block', id: u.id, n: 0, block: u.block }); u.hp -= amt; log.push({ t: 'hit', id: u.id, n: amt, hp: Math.max(0, u.hp) }); if (u.asleep && amt > 0) { u.asleep = false; u.act = 'stun'; u.past = []; log.push({ t: 'note', id: u.id, s: 'Woken up' }); } if (u.hp <= 0) { u.gone = true; for (const h of heroes(S)) if (h.held === u.id) h.held = null; log.push({ t: 'wreck', id: u.id }); if (u.set === 'spire' && SPIRE[u.type].spores) { for (const h of heroes(S)) if (!h.down) h.vuln += SPIRE[u.type].spores; log.push({ t: 'note', id: u.id, s: 'Sparks: you all take 50% more' }); } } return; }
  if (u.vuln && plain === 'attack') amt = Math.floor(amt * 1.5); if (u.mode === 'over') amt *= 2; const b = Math.min(u.block, amt); u.block -= b; amt -= b;
  if (amt > 0) { u.hp -= amt; u.hit = true; } log.push({ t: 'hit', id: u.id, n: amt, blocked: b, hp: Math.max(0, u.hp), block: u.block });
  if (u.hp <= 0) { u.hp = 0; u.down = true; u.held = null; u.mode = null; log.push({ t: 'down', id: u.id }); }
}
function letGo(S, u, log) { for (const h of heroes(S)) if (h.held && (h.id === u.id || h.held === u.id)) { h.held = null; log.push({ t: 'loose', id: h.id }); } }
function push(S, u, w, n, log) {
  if (!u || u.gone || u.kind === 'box') return; letGo(S, u, log);
  for (let i = 0; i < n; i++) {
    const { x, y } = ahead(u, w, 1); if (!inb(x, y)) break; const o = at(S, x, y);
    if (o || solid(S, x, y)) { log.push({ t: 'bump', id: u.id, x, y }); if (u.kind === 'robot') damage(S, u, S.R.bump, log); else if (u.kind === 'hero' && S.acting) damage(S, u, S.R.bump, log); if (o && o.kind === 'robot') damage(S, o, S.R.bump, log); break; }
    u.x = x; u.y = y; log.push({ t: 'move', id: u.id, x, y, slide: 1 }); if (sprung(S, u, log)) break;
  }
}
function sprung(S, u, log) { if (u.kind !== 'robot') return false; const i = S.traps.findIndex(t => t.x === u.x && t.y === u.y); if (i < 0) return false; S.traps.splice(i, 1); log.push({ t: 'snap', x: u.x, y: u.y }); damage(S, u, 10, log); return true; }
function deal(S, h, base) { base = Math.max(0, base + (h.str || 0)); if (h.weak) return Math.floor(base * .75 * (h.mode === 'over' ? 2 : 1)); if (h.mode === 'over') return base * 2; const m = get(S, 'marc'); return base + (h.id !== 'marc' && m && !m.down && m.mode === 'calm' && m.lead && cheb(m, h) <= 2 ? 2 : 0); }
function sight(S, a, b) {
  if (HEX) { const [ax, ay] = mid(a), [bx, by] = mid(b), L = Math.hypot(bx - ax, by - ay) || 1, side = e => { for (let i = 1; i < 60; i++) { const t = i / 60, p = hexAt(ax + (bx - ax) * t - (by - ay) / L * e, ay + (by - ay) * t + (bx - ax) / L * e); if (inb(p.x, p.y) && S.blocks[p.y * N + p.x]) return false; } return true; }; return side(.02) || side(-.02); } /* a shot along an edge may pass on either side */
  const n = 60; for (let i = 1; i < n; i++) { const t = i / n, px = a.x + (b.x - a.x) * t, py = a.y + (b.y - a.y) * t, x = Math.round(px), y = Math.round(py); if (Math.abs(Math.abs(px - Math.trunc(px)) - .5) < .02 || Math.abs(Math.abs(py - Math.trunc(py)) - .5) < .02) continue; if (S.blocks[y * N + x]) return false; } return true; }
const canHit = (S, h, r, range) => range === 1 ? step(h, r) === 1 : cheb(h, r) <= range && sight(S, h, r);
const shovePower = h => HEROES[h.id].shove + (h.id === 'dave' && h.hurt ? 1 : 0);
const cardOf = (S, it) => it.card === 'shove' || it.card === 'pickup' ? CARDS[it.card] : CARDS[(S.decks[it.hero].hand.find(c => c.uid === it.card) || {}).id];
const whenOf = (S, it) => it.walk ? 'move' : cardOf(S, it).when;

const shrug = (t, log) => t.artifact > 0 && (t.artifact--, log.push({ t: 'note', id: t.id, s: 'Shrugged it off' }), true);
// One planned step. Returns false when it could not do what was asked.
function doStep(S, it, log) {
  const h = get(S, it.hero); if (!h || h.down) return false;
  if (it.walk) { if (h.held || !free(S, it.x, it.y)) return false; h.x = it.x; h.y = it.y; log.push({ t: 'move', id: h.id, x: h.x, y: h.y }); return true; }
  const c = cardOf(S, it), id = it.card === 'shove' ? 'shove' : it.card === 'pickup' ? 'pickup' : Object.keys(CARDS).find(k => CARDS[k] === c); let t = it.id && get(S, it.id);
  log.push({ t: 'card', id: h.id, card: id, to: it.id });
  if (skill(c) && id !== 'pickup' && id !== 'shove') for (const r of robots(S)) if (r.enraged && ++r.skills % 2 === 0) { r.str++; log.push({ t: 'note', id: r.id, s: 'Angrier' }); } // Enrage is 2 per Skill for one player; four players share it, so half a point each
  const block = (u, n, own) => { if (!own) n = Math.max(0, n + (h.dex || 0)); u.block += n; log.push({ t: 'block', id: u.id, n, block: u.block }); };
  const spoiled = () => { block(h, S.R.brace, 1); log.push({ t: 'spoiled', id: h.id }); return false; };
  switch (id) {
    case 'swap': { if (!t || t.down) return spoiled(); const a = { x: h.x, y: h.y }; letGo(S, h, log); letGo(S, t, log); h.x = t.x; h.y = t.y; t.x = a.x; t.y = a.y; log.push({ t: 'move', id: h.id, x: h.x, y: h.y }, { t: 'move', id: t.id, x: t.x, y: t.y }); return true; }
    case 'moveout': if (!t || t.down || t.held || !free(S, it.x, it.y)) return spoiled(); t.x = it.x; t.y = it.y; log.push({ t: 'move', id: t.id, x: t.x, y: t.y }); return true;
    case 'holdsteady': h.mode = 'calm'; block(h, c.block); log.push({ t: 'note', id: h.id, s: 'Calm' }); return true;
    case 'sparkup': if (S.drones >= 3) burn(S, log); S.drones++; log.push({ t: 'note', id: h.id, s: 'Drone up' }); return true;
    case 'doubletap': if (!S.drones) return spoiled(); S.drones--; burn(S, log, 1); burn(S, log, 1); return true;
    case 'rollaway': block(h, c.block); return true;
    case 'shield': case 'digin': case 'guard': case 'plating': block(h, c.block); return true;
    case 'widestance': for (const f of heroes(S)) if (!f.down && cheb(f, h) <= 1) block(f, c.block); return true;
    case 'runhot': h.hp = Math.max(1, h.hp - 3); h.hit = true; log.push({ t: 'hit', id: h.id, n: 3, hp: h.hp, block: h.block }); return true;
    case 'static': case 'coverme': case 'dropprone': block(t && !t.down ? t : h, c.block); return true;
    case 'spark': S.spark++; log.push({ t: 'note', id: h.id, s: 'Spark drone up' }); return true;
    case 'guarddrone': S.guard++; log.push({ t: 'note', id: h.id, s: 'Guard drone up' }); return true;
    case 'rewire': if (!t) return spoiled(); t.intent = HEX ? { dx: it.dx, dy: it.dy, q: it.q, r: it.r } : { dx: it.dx, dy: it.dy }; log.push({ t: 'aim', id: t.id }); return true;
    case 'tag': if (!t) return spoiled(); t.tagged = true; log.push({ t: 'note', id: t.id, s: 'Tagged' }); return true;
    case 'virus': if (!t) return spoiled(); if (shrug(t, log)) return true; t.virus += c.virus; log.push({ t: 'note', id: t.id, s: 'Virus ' + t.virus }); return true;
    case 'snare': if (!free(S, it.x, it.y)) return spoiled(); S.traps.push({ x: it.x, y: it.y }); log.push({ t: 'trap', x: it.x, y: it.y }); return true;
    case 'steady': h.mode = 'calm'; h.lead = true; block(h, c.block); log.push({ t: 'note', id: h.id, s: 'Calm' }); return true;
    case 'overclock': h.mode = 'over'; log.push({ t: 'note', id: h.id, s: 'Overclock' }); return true;
    case 'pickup': { const f = heroes(S).find(q => q.id === it.id); if (!f || !f.down || step(f, h) !== 1) return spoiled(); f.down = false; f.hp = S.R.pickupHp; log.push({ t: 'up', id: f.id, hp: f.hp }); return true; }
    case 'shove': case 'rigkick': {
      let ok = true; if (!t || step(t, h) !== 1) { ok = false; t = robots(S).find(r => step(r, h) === 1); if (!t) return spoiled(); }
      const w = wayTo(h, t); if (id === 'rigkick') damage(S, t, deal(S, h, c.dmg), log); push(S, t, w, id === 'rigkick' ? c.push : shovePower(h), log); return ok;
    }
    default: { // plain hits
      let ok = true; if (!t || !canHit(S, h, t, c.range)) { ok = false; t = robots(S).filter(r => canHit(S, h, r, c.range)).sort((a, b) => cheb(a, h) - cheb(b, h))[0]; if (!t) return spoiled(); }
      const base = c.dmgHurt && h.hurt ? c.dmgHurt : c.dmg; for (let i = 0; i < (c.times || 1); i++) damage(S, t, deal(S, h, base), log);
      if ((c.cracked || c.weak) && !t.gone && shrug(t, log)) return ok; if (c.cracked && !t.gone) { t.cracked += c.cracked; log.push({ t: 'note', id: t.id, s: 'Cracked open' }); } if (c.weak && !t.gone) { t.weak += c.weak; log.push({ t: 'note', id: t.id, s: 'Jammed' }); }
      if (id === 'breakloose') { h.mode = 'over'; log.push({ t: 'note', id: h.id, s: 'Overclock' }); } return ok;
    }
  }
}
// A drone hits a random robot for 8 as it burns out. While planning, nobody knows which one yet.
function burn(S, log, kept) { if (!kept) S.drones--; if (S.peek) return; const rs = robots(S); if (rs.length) { const r = rs[Math.floor(rnd(S) * rs.length)]; log.push({ t: 'note', id: r.id, s: 'Drone' }); damage(S, r, 8, log, true); } }
const hitOf = r => { const a = actOf(r); return Math.floor((a ? (a.dmg ? a.dmg + r.str : 0) : ROBOTS[r.type].dmg) * (r.weak ? .75 : 1)); };
function robotAct(S, r, log) { S.by = S.round + r.id;
  if (r.virus) { const v = r.virus--; log.push({ t: 'note', id: r.id, s: 'Virus' }); damage(S, r, v, log, 'loss'); if (r.gone) return; }
  const A = actOf(r) || {}, Q = FOES[r.set] && FOES[r.set][r.type];
  if (A.enrage) { r.enraged = true; log.push({ t: 'note', id: r.id, s: 'Enraged by every Skill' }); }
  if (A.all) for (const h of heroes(S)) if (!h.down) { // moves that only weaken you hit everybody, like in that game's co-op
    if (A.all === 'drain') { h.str--; h.dex--; log.push({ t: 'note', id: h.id, s: '1 weaker, 1 less block' }); } else { const d = S.decks[h.id]; S.decks = Object.assign({}, S.decks, { [h.id]: Object.assign({}, d, { used: d.used.concat([0, 1].map(i => ({ uid: 'z' + S.round + r.id + i, id: 'dazed' }))) }) }); log.push({ t: 'note', id: h.id, s: '2 dead cards' }); } }
  if (r.asleep && Q.shell) r.block = Q.shell;
  if (A.str) { r.str += A.str; log.push({ t: 'note', id: r.id, s: 'Hits ' + A.str + ' harder' }); } if (A.block) { r.block = A.block; log.push({ t: 'block', id: r.id, n: A.block, block: r.block }); }
  if (!r.intent || (r.act && !A.dmg && !A.tangle)) return; const T = Object.assign({}, ROBOTS[r.type], { dmg: hitOf(r) }), it = r.intent,
    hurt = o => { if (A.tangle) { if (o.kind === 'hero' && !o.down) { o.tangle = 2; log.push({ t: 'held', id: o.id }); } return; } for (let i = 0; i < (A.times || 1); i++) damage(S, o, T.dmg, log, 'attack'); if (o.kind === 'hero' && !o.down) { if (A.weak) o.weak += A.weak; if (A.vuln) o.vuln += A.vuln; } else if (o.kind === 'robot' && !o.gone) { if (A.weak) o.weak += A.weak; if (A.vuln) o.cracked += A.vuln; } }, ms = marks(S, r); log.push({ t: 'act', id: r.id, marks: ms });
  if (r.type === 'leaper') {
    if (!ms.length) return; const L = ms[0]; let spot = free(S, L.x, L.y) ? L : null; const hitUnits = ms.map(m => at(S, m.x, m.y)).filter(o => o && o.id !== r.id);
    if (!spot) spot = around(L).filter(p => free(S, p.x, p.y)).sort((a, b) => step(a, r) - step(b, r))[0];
    if (spot) { r.x = spot.x; r.y = spot.y; log.push({ t: 'move', id: r.id, x: r.x, y: r.y, jump: 1 }); } for (const o of hitUnits) hurt(o); sprung(S, r, log); return;
  }
  if (r.type === 'trimmer') { for (const o of ms.map(m => at(S, m.x, m.y)).filter(Boolean)) hurt(o); return; }
  if (r.type === 'grabber') {
    const o = ms.map(m => at(S, m.x, m.y)).find(Boolean); if (!o) return; hurt(o); if (o.gone || o.kind === 'box') return;
    const { x: px, y: py } = ahead(r, it, 1); if (step(o, r) > 1 && free(S, px, py)) { o.x = px; o.y = py; log.push({ t: 'move', id: o.id, x: px, y: py, slide: 1 }); sprung(S, o, log); }
    if (!r.act && o.kind === 'hero' && !o.down && !o.slip && step(o, r) === 1) { o.held = r.id; log.push({ t: 'held', id: o.id }); } return;
  }
  for (let i = 0; i < T.reach; i++) { // hauler
    const { x, y } = ahead(r, it, 1); if (!inb(x, y)) return; const o = at(S, x, y);
    if (o) { hurt(o); if (!o.gone) push(S, o, it, 2, log); return; }
    if (solid(S, x, y)) { log.push({ t: 'bump', id: r.id, x, y }); damage(S, r, S.R.bump, log); return; }
    letGo(S, r, log); r.x = x; r.y = y; log.push({ t: 'move', id: r.id, x, y, slide: 1 }); if (sprung(S, r, log)) return;
  }
}
// The neighbor's next square on the way to the door
function personStep(S) {
  const g = goalOf(S); if (!g || g.kind !== 'person') return null; const D = S.door, dist = new Map([[D.y * N + D.x, 0]]), q = [D.y * N + D.x];
  while (q.length) { const k = q.shift(), x = k % N, y = (k - x) / N; for (const p of around({ x, y })) { const nk = p.y * N + p.x; if (solid(S, p.x, p.y) || dist.has(nk)) continue; dist.set(nk, dist.get(k) + 1); q.push(nk); } }
  const here = dist.get(g.y * N + g.x); return around(g).find(p => inb(p.x, p.y) && dist.get(p.y * N + p.x) < here && free(S, p.x, p.y)) || null;
}
const PHASES = ['move', 'set', 'shove', 'hit'];
// Plays a plan out. until: 'move', 'set', 'shove' (used while planning) or nothing for the whole round.
function play(S0, plan, until) {
  const S = clone(S0), log = [], spoiled = []; S.acting = false; S.peek = !!until;
  for (const ph of PHASES) {
    log.push({ t: 'phase', s: ph });
    plan.forEach((it, i) => { if (whenOf(S0, it) === ph && !doStep(S, it, log)) spoiled.push(i); });
    if (ph === 'set') for (let i = 0; i < S.guard; i++) { const w = heroes(S).filter(h => !h.down).sort((a, b) => a.hp + a.block - b.hp - b.block)[0]; if (w) { w.block += 3; log.push({ t: 'block', id: w.id, n: 3, block: w.block }); } }
    if (until === ph) return { S, log, spoiled };
  }
  for (let i = 0; i < S.spark; i++) { const a = get(S, 'aaron'), r = a && robots(S).sort((p, q) => cheb(p, a) - cheb(q, a))[0]; if (r) { log.push({ t: 'note', id: r.id, s: 'Spark drone' }); damage(S, r, 3, log); } }
  for (let i = 0; i < S.drones; i++) { const rs = robots(S); if (rs.length) { const r = rs[Math.floor(rnd(S) * rs.length)]; log.push({ t: 'note', id: r.id, s: 'Spark drone' }); damage(S, r, 3, log, true); } }
  const done = () => { if (S.over) return S.over; if (!robots(S).length && !S.arrivals.length) S.over = 'win'; else if (heroes(S).every(h => h.down)) S.over = 'lose'; return S.over; };
  if (!done()) {
    S.acting = true; log.push({ t: 'phase', s: 'robots' }); for (const r of robots(S)) r.block = 0; for (const h of heroes(S)) { h.had = [h.vuln, h.weak]; h.slip = !!h.held; h.held = null; } // a grab lasts one round, and can't be renewed straight away
    for (const r of robots(S)) if (!r.gone && !S.over) robotAct(S, r, log); for (const r of robots(S)) { if (r.cracked) r.cracked--; if (r.weak) r.weak--; if (r.set === 'elite' && ELITE[r.type].grows && r.past.length) { r.str += ELITE[r.type].grows; log.push({ t: 'note', id: r.id, s: '1 stronger' }); } } for (const h of heroes(S)) { if (h.had[0]) h.vuln--; if (h.had[1]) h.weak--; if (h.tangle) h.tangle--; }
    const p = !S.over && personStep(S); if (p) { const g = goalOf(S); g.x = p.x; g.y = p.y; log.push({ t: 'move', id: g.id, x: p.x, y: p.y }); if (p.x === S.door.x && p.y === S.door.y) { g.gone = true; S.goalState = 'safe'; log.push({ t: 'safe', id: g.id }); } }
    if (!S.over) for (const a of S.arrivals.slice()) if (a.round <= S.round) { // standing on the square holds a robot back for one round, no longer
      const o = at(S, a.x, a.y); let spot = o ? null : a;
      if (o && !a.late) { S.arrivals[S.arrivals.indexOf(a)] = Object.assign({}, a, { late: true, round: S.round + 1 }); log.push({ t: 'note', id: o.id, s: 'Held a robot back' }); damage(S, o, S.R.arrivalHit, log); continue; }
      if (!spot) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (free(S, x, y) && (!spot || step({ x, y }, a) < step(spot, a))) spot = { x, y };
      S.arrivals.splice(S.arrivals.indexOf(a), 1); const u = spawn(S, a.type, spot.x, spot.y); log.push({ t: 'arrive', id: u.id, unit: Object.assign({}, u) }); }
    if (!done() && S.round >= S.R.maxRounds) S.over = 'time';
  }
  if (S.over) log.push({ t: 'over', s: S.over });
  return { S, log, spoiled };
}
// ---- What may be planned ----
function energyLeft(S, plan, hero) { // leaving Calm gives 2, and the order is the order things play out in
  let e = S.decks[hero].energy, mode = (S.units.find(u => u.id === hero) || {}).mode; const mine = plan.filter(it => it.hero === hero && !it.walk).map(it => cardOf(S, it)).sort((a, b) => PHASES.indexOf(a.when) - PHASES.indexOf(b.when));
  for (const c of mine) { e -= c.cost; if (c === CARDS.runhot) e += 2; if (c === CARDS.steady || c === CARDS.holdsteady) mode = 'calm'; if (c === CARDS.overclock || c === CARDS.breakloose) { if (mode === 'calm') e += 2; mode = 'over'; } } return e;
}
function stepsLeft(S, plan, hero) { return S.R.freeMove - plan.reduce((n, it) => n + (it.hero === hero && it.walk ? it.d : 0), 0); }
function walks(S, plan, hero) { const P = play(S, plan, 'move').S, h = get(P, hero), n = stepsLeft(S, plan, hero); return !h || h.down || h.held || n <= 0 ? [] : reach(P, h, n).map(p => ({ hero, walk: true, x: p.x, y: p.y, d: p.d })); }
function options(S, plan, hero, card) { // every legal way to play this card now
  const c = cardOf(S, { hero, card }); if (!c || c.cost > energyLeft(S, plan, hero) || plan.some(it => it.hero === hero && (it.card === card || it.drop === card)) || (S.set !== 'first' && card === 'shove')) return [];
  const P = play(S, plan, c.when === 'hit' ? 'shove' : c.when).S, h = get(P, hero); if (!h || h.down || (h.tangle && c.dmg)) return []; const base = { hero, card };
  const mk = a => a.map(o => Object.assign({}, base, o)), R = robots(P), F = heroes(P).filter(f => !f.down);
  switch (c.to) {
    case 'self': return [base];
    case 'drone': return P.drones ? [base] : [];
    case 'drop': { const left = S.decks[hero].hand.filter(c => c.uid !== card && !plan.some(it => it.hero === hero && (it.card === c.uid || it.drop === c.uid))); return left.length ? left.map(c => Object.assign({ drop: c.uid }, base)) : [base]; }
    case 'robot': return mk(R.filter(r => canHit(P, h, r, c.range)).map(r => ({ id: r.id })));
    case 'friend': return mk(F.filter(f => cheb(f, h) <= c.range).map(f => ({ id: f.id })));
    case 'anyone': return mk(R.concat(F, goalOf(P) && goalOf(P).kind === 'person' ? [goalOf(P)] : []).filter(u => u.id !== hero && step(u, h) === 1).map(u => ({ id: u.id })));
    case 'down': return mk(heroes(P).filter(f => f.down && step(f, h) === 1).map(f => ({ id: f.id })));
    case 'swap': return mk(F.filter(f => f.id !== hero && cheb(f, h) <= c.range).map(f => ({ id: f.id })));
    case 'sendfriend': return mk([].concat(...F.filter(f => f.id !== hero && !f.held && cheb(f, h) <= c.range).map(f => reach(P, f, 2).map(p => ({ id: f.id, x: p.x, y: p.y })))));
    case 'tile': { const out = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (cheb({ x, y }, h) <= c.range && free(P, x, y) && sight(P, h, { x, y }) && !P.traps.some(t => t.x === x && t.y === y)) out.push({ x, y }); return mk(out); }
    case 'hack': { const out = []; for (const r of R) if (cheb(r, h) <= c.range && HEX) { let w = r.intent; for (let i = 0; i < 5; i++) { w = hexWay(-w.r, w.q + w.r); const p = ahead(r, w, 1); if (inb(p.x, p.y)) out.push(Object.assign({ id: r.id }, p, w)); } } else if (cheb(r, h) <= c.range) { let { dx, dy } = r.intent; for (let i = 0; i < 3; i++) { [dx, dy] = [-dy, dx]; const x = r.x + dx, y = r.y + dy; if (inb(x, y)) out.push({ id: r.id, x, y, dx: dx || 0, dy: dy || 0 }); } } return mk(out); }
  }
  return [];
}
const api = { setGrid, get hex() { return HEX; }, around, covers, hexAt, mid, reach, DECKS, SPIRE, actOf, hitOf, N, RULES, HEROES, ROBOTS, CARDS, ARENAS, arenaOf, ORDER, DIRS, newFight, startRound, play, marks, options, walks, energyLeft, stepsLeft, personStep, shovePower, cardOf, whenOf, heroes, robots, goalOf, at, get, inRange, clone, cheb, step };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Engine = api;
})(typeof self !== 'undefined' ? self : this);
