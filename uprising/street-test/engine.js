// Rules for the test fight. No drawing in here, so the page and the bots play the exact same game.
(function (root) {
'use strict';
let N = 16, M = 16; // width and height of the board. setBoard changes them for the big map. // Marc, Jan 1: four times the squares of the first 8 by 8 boards
// ---- Numbers to tune. Change them here; the page and the bots both follow. ----
const RULES = {
  energy: 3, boxEnergy: 4, lostEnergy: 3,   // lostEnergy: energy after the power box is gone (3, or 2 for the harsh version)
  boxRange: 3, freeMove: 5, hand: 5, bump: 6, objectiveHits: 3, pickupHp: 12, brace: 3, arrivalHit: 4, maxRounds: 10, neighborEnds: true, upAt: .25, awakeMax: 14, callEvery: 3, callLast: 2, bigHp: .7, fitHigh: .40, fitLow: .28, need: 2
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
// 'sts2' (Marc, Jan 1): enemies from Slay the Spire 2, act 1. Health, damage and the order of their moves are that game's (spire-codex.com, Jan 1 2027; list in research/).
// Names, and how each robot reaches you on the board, are ours. Two kinds for each body, picked when the fight starts. Only enemies whose order of moves is fully known are here.
// all: a move with no damage reaches every hero, as in that game's co-op. spikes: whoever attacks it takes that much. ravenous: when another robot is wrecked it stops to eat and gets stronger.
const cycle = (...m) => (S, r, a) => m[(m.indexOf(a[0]) + 1) % m.length];
const STS2 = {
  hauler: { body: 'hauler', name: 'Hauler', of: 'Mawler', hp: [72, 72], acts: { claw: { name: 'Double ram', of: 'Claw', dmg: 4, times: 2 }, tear: { name: 'Big ram', of: 'Rip and Tear', dmg: 14 }, horn: { name: 'Horn', of: 'Roar', all: 'vuln', n: 3, txt: 'all four of you take 50% more damage for 3 rounds.' } },
    next: (S, r, a) => !a.length ? 'claw' : (m => m[Math.floor(rnd(S) * m.length)])(['claw', 'tear', 'horn'].filter(m => m === 'horn' ? !a.includes('horn') : m !== a[0])) },
  loader: { body: 'hauler', name: 'Loader', of: 'Nibbit', hp: [42, 46], acts: { butt: { name: 'Ram', of: 'Butt', dmg: 12 }, slice: { name: 'Guarded ram', of: 'Slice', dmg: 6, block: 5 }, hiss: { name: 'Rev up', of: 'Hiss', str: 2, txt: 'hits 2 harder from now on.' } }, next: cycle('hiss', 'butt', 'slice') },
  trimmer: { body: 'trimmer', name: 'Trimmer', of: 'Byrdonis', hp: [81, 84], grows: 1, acts: { swoop: { name: 'Big cut', of: 'Swoop', dmg: 17 }, peck: { name: 'Three nicks', of: 'Peck', dmg: 3, times: 3 } }, next: cycle('swoop', 'peck') },
  slicer: { body: 'trimmer', name: 'Slicer', of: 'Seapunk', hp: [44, 46], acts: { kick: { name: 'Cut', of: 'Sea Kick', dmg: 11 }, spin: { name: 'Four nicks', of: 'Spinning Kick', dmg: 2, times: 4 }, burp: { name: 'Sharpen', of: 'Bubble Burp', block: 7, str: 1, txt: 'blocks 7 and hits 1 harder from now on.' } }, next: cycle('kick', 'spin', 'burp') },
  grabber: { body: 'grabber', name: 'Grabber', of: 'Vine Shambler', hp: [61, 61], acts: { swipe: { name: 'Two punches', of: 'Swipe', dmg: 6, times: 2 }, vines: { name: 'Pin arms', of: 'Grasping Vines', dmg: 8, tangle: 1 }, chomp: { name: 'Crush', of: 'Chomp', dmg: 16 } }, next: cycle('swipe', 'vines', 'chomp') },
  crusher: { body: 'grabber', name: 'Crusher', of: 'Cubex Construct', hp: [65, 65], artifact: 1, acts: { charge: { name: 'Charge up', of: 'Charge Up', str: 2, txt: 'hits 2 harder from now on.' }, blast: { name: 'Crush', of: 'Repeater Blast', dmg: 7, str: 2, after: 1 }, blast2: { name: 'Crush again', of: 'Repeater Blast', dmg: 7, str: 2, after: 1 }, expel: { name: 'Two punches', of: 'Expel', dmg: 5, times: 2 } },
    next: (S, r, a) => !a.length ? 'charge' : a[0] === 'blast' ? 'blast2' : a[0] === 'blast2' ? 'expel' : 'blast' },
  leaper: { body: 'leaper', name: 'Leaper', of: 'Toadpole', hp: [21, 25], acts: { whirl: { name: 'Pounce', of: 'Whirl', dmg: 7 }, spiken: { name: 'Spikes out', of: 'Spiken', spikes: 2, txt: 'from now on, every hit on it hurts you for 2.' }, spit: { name: 'Three pounces', of: 'Spike Spit', dmg: 3, times: 3 } }, next: cycle('whirl', 'spiken', 'spit') },
  scrapper: { body: 'leaper', name: 'Scrapper', of: 'Corpse Slug', hp: [25, 27], ravenous: 4, acts: { slap: { name: 'Double pounce', of: 'Whip Slap', dmg: 3, times: 2 }, glomp: { name: 'Pounce', of: 'Glomp', dmg: 8 }, goop: { name: 'Oil spray', of: 'Goop', all: 'frail', n: 2, txt: 'all four of you block 25% less for 2 rounds.' } }, next: cycle('slap', 'glomp', 'goop') }
};
// The two-point fight (Marc, Jan 1). Two with guns, one that fights up close and fires a rocket every other turn. Numbers and order are that game's; the guns and the rocket are ours.
Object.assign(STS2, {
  sentinel: { body: 'sentinel', name: 'Sentinel', hp: [9, 12], acts: { bite: { name: 'Punch', dmg: 5 } }, next: () => 'bite' }, // ours: small ones that come in packs
  relay: { body: 'relay', name: 'Relay', hp: [10, 13], gun: 1, acts: { zap: { name: 'Shot', dmg: 5 }, scan: { name: 'Mark', dmg: 2, vuln: 1, txt: 'shoots for 2, and that hero takes 50% more next round.' } }, next: cycle('zap', 'zap', 'scan') }, // ours
  breaker: { body: 'breaker', name: 'Breaker', hp: [22, 26], acts: { slam: { name: 'Slam', dmg: 9, push: 2, txt: 'knocks you back 2.' }, smash: { name: 'Double crush', dmg: 7, times: 2 } }, next: cycle('slam', 'smash') }, // ours
  barricade: { body: 'barricade', name: 'Barricade', hp: [28, 32], acts: { cover: { name: 'Roadblock', block: 8, share: 6, txt: 'blocks 8, and every robot within 2 of it blocks 6.' }, shove: { name: 'Chainsaw', dmg: 7, push: 1, txt: 'knocks you back 1.' } }, next: cycle('cover', 'shove') }, // ours
  tower: { body: 'tower', name: 'Signal tower', hp: [30, 30], acts: { hum: { name: 'Calling soon', txt: 'the towers take turns: every third round one of them calls more robots.' }, call: { name: 'Calls for help', txt: 'new robots arrive beside it next round and come looking for you.', call: 1 } }, next: (S, r) => { const ts = S.units.filter(u => u.type === 'tower' && !u.gone); const e = ts.length < S.towers ? S.R.callLast : S.R.callEvery; return S.round % e === 0 && ts[(S.round / e - 1) % ts.length].id === r.id ? 'call' : 'hum'; } }, // ours, not from Slay the Spire 2
  ranger: { body: 'ranger', name: 'Ranger', of: 'Crossbow Raider', hp: [18, 21], gun: 1, acts: { fire: { name: 'Big shot', of: 'Fire!', dmg: 14 }, reload: { name: 'Reload', of: 'Reload', block: 3, txt: 'blocks 3 and gets ready to shoot.' } }, next: cycle('reload', 'fire') }, // which comes first isn't in the data: reload first is our pick, so nobody is shot before they have moved
  patrol: { body: 'patrol', name: 'Patrol', of: 'Seapunk', hp: [44, 46], gun: 1, acts: { kick: { name: 'Shot', of: 'Sea Kick', dmg: 11 }, spin: { name: 'Burst', of: 'Spinning Kick', dmg: 2, times: 4 }, burp: { name: 'Dig in', of: 'Bubble Burp', block: 7, str: 1, txt: 'blocks 7 and hits 1 harder from now on.' } }, next: cycle('kick', 'spin', 'burp') },
  bulwark: { body: 'bulwark', name: 'Bulwark', of: 'Byrdonis', hp: [81, 84], grows: 1, acts: { swoop: { name: 'Rocket', of: 'Swoop', dmg: 17, rocket: 1 }, peck: { name: 'Three punches', of: 'Peck', dmg: 3, times: 3 } }, next: cycle('swoop', 'peck') }
});
for (const k in STS2) STS2[k].acts.stun = { name: 'Eating scrap', txt: 'it does nothing this round.' };
const FOES = { spire: SPIRE, elite: ELITE, sts2: STS2 };
const kindOf = r => r.foe ? STS2[r.foe] : FOES[r.set] && FOES[r.set][r.type];
const actOf = r => r.act ? kindOf(r).acts[r.act] : null;
const attack = c => c.dmg || c.hits, skill = c => !attack(c) && !c.power && c.when !== 'move'; // every card that isn't an Attack in that game is a Skill here (it has no Powers in these decks)
// Two card sets. 'spire': only cards from Slay the Spire, in our own names, as its own starting decks plus two more of its cards.
// 'first': the very first version, with made-up cards and the always-there Shove. Kept so those cards can come back.
// 'deep' (Marc, Jan 1): 3 attacks and 3 blocks instead of 4 or 5 of each, one starter special, then 7 of that game's stronger cards. 14 cards, half of them advanced.
// 'coop' (Marc, Jan 1): Slay the Spire 2. Co-op there mixes normal character cards with cards that only exist in multiplayer, so these do too.
// 15 cards each: 3 attacks, 3 blocks, 4 single-player cards, 5 multiplayer-only ones. Marc's old character isn't in that game, so his 9 are its colorless multiplayer cards.
const DECKS = {
  coop: {
    dave: { knuckle: 3, plating: 3, rigslam: 1, bodycheck: 1, jawbreaker: 1, hotplating: 1, lendarmor: 1, fireup: 1, bigtarget: 1, outrage: 1, takehit: 1 },
    aaron: { zap: 3, shield: 3, doubletap: 1, dronestrike: 1, laserpointer: 1, coldsnap: 1, surge: 1, powercell: 1, shieldnet: 1, freebies: 1, huddle: 1 },
    chris: { rifle: 3, digin: 3, jam: 1, virus: 1, lowkick: 1, biggame: 1, knivesall: 1, toxictips: 1, smoke: 1, flanking: 1, lurker: 1 },
    marc: { jab: 3, guard: 3, lift: 1, rally: 1, beacon: 1, coordinate: 1, mimic: 1, gangup: 1, tagteam: 1, theball: 1, knockdown: 1 } },
  deep: {
    dave: { knuckle: 3, plating: 3, rigslam: 1, runhot: 1, wideswing: 1, jawbreaker: 1, powerup: 1, hotplating: 1, bodycheck: 1, wreckingball: 1 },
    aaron: { zap: 3, shield: 3, doubletap: 1, dronestrike: 1, laserpointer: 1, battery: 1, upgrade: 1, crash: 1, swarm: 1, salvo: 1 },
    chris: { rifle: 3, digin: 3, jam: 1, virus: 1, outbreak: 1, scatter: 1, quickfeet: 1, lowkick: 1, leaky: 1, biggame: 1 },
    marc: { jab: 3, guard: 3, breakloose: 1, resetpunch: 1, resetguard: 1, meltdown: 1, readmove: 1, steelmind: 1, hitcover: 1, lastresort: 1 } },
  spire: { dave: { knuckle: 5, plating: 4, rigslam: 1, runhot: 1 }, aaron: { zap: 4, shield: 4, sparkup: 1, doubletap: 1 }, chris: { rifle: 5, digin: 5, rollaway: 1, jam: 1, virus: 1 }, marc: { jab: 4, guard: 4, breakloose: 1, holdsteady: 1 } },
  first: { dave: { knuckle: 3, plating: 2, widestance: 1, rigkick: 1, payback: 1, runhot: 1 }, aaron: { zap: 3, static: 2, spark: 1, guarddrone: 1, rewire: 1, overload: 1 }, chris: { rifle: 3, dropprone: 2, tag: 1, virus: 1, snare: 1, knives: 1 }, marc: { jab: 3, coverme: 2, steady: 1, overclock: 1, swap: 1, moveout: 1 } }
};
// Every non-basic card a hero can have. A new fight deals 12 of them (see dealDecks). mp cards exist only in that game's co-op.
const POOL = {
  dave: { hit: ['rigslam', 'bodycheck', 'jawbreaker', 'outrage', 'twinstrike', 'ironwave', 'wreckingball', 'cheapshot', 'barge', 'groundpound', 'allin', 'takeapart', 'windup', 'hammerdown'],
    other: ['lendarmor', 'fireup', 'bigtarget', 'takehit', 'hotplating', 'powerup', 'runhot', 'thickplating', 'fortress', 'overhere', 'crackopen'] },
  aaron: { hit: ['dronestrike', 'laserpointer', 'coldsnap', 'crash', 'salvo', 'nailgun', 'chargedshot', 'focusedshot', 'blindit', 'bigbeam', 'shieldlance', 'dronestorm'],
    other: ['surge', 'powercell', 'shieldnet', 'freebies', 'huddle', 'believe', 'doubletap', 'battery', 'upgrade', 'glacier', 'duckbehind', 'headstart', 'quickshield'] },
  chris: { hit: ['jam', 'biggame', 'scatter', 'virusround', 'quickshot', 'legshot', 'firstshot', 'markedshot', 'shootscoot', 'spreadshot'],
    other: ['knivesall', 'toxictips', 'smoke', 'flanking', 'lurker', 'virus', 'lowkick', 'quickfeet', 'leaky', 'duck', 'virusbomb', 'smokealarm', 'viruscloud'] },
  // Marc has no character in that game, so his are the cards any character can find, until he decides about the Regent's
  marc: { hit: ['gangup', 'tagteam', 'theball', 'knockdown', 'fistsup', 'haymaker', 'followthrough', 'bigentrance', 'pileon', 'boomerang', 'bola'],
    other: ['lift', 'rally', 'beacon', 'coordinate', 'mimic', 'believe', 'huddle', 'takehit', 'bracehard', 'shockwave', 'cutpower', 'warmup'] }
};
const BASIC = { dave: ['knuckle', 'plating'], aaron: ['zap', 'shield'], chris: ['rifle', 'digin'], marc: ['jab', 'guard'] };
// 18 cards: 3 basic attacks, 3 basic blocks, then 6 different attacks and 6 other cards. Half the deck is attacks. 3 of the other cards are co-op ones, and at most 2 of the rest are blocks.
// The big map: many robots and a long way to go. 3 basic hits, 2 basic blocks, 1 heal, then 8 better cards: 1 that is theirs, 2 that hit a crowd, 2 more hits, 1 more heal, 2 others. Heals are used up, once a level.
const TOWN = {
  dave: { basic: ['knuckle', 'plating', 'patchup'], own: ['comeget'], crowd: ['wideswing2', 'barge', 'groundpound', 'whirl'], hit: ['twinstrike', 'cheapshot', 'takeapart', 'allin', 'hammerdown', 'ironwave', 'jawbreaker', 'wreckingball'], heal: ['scrapmeal', 'drainswing', 'secondwind'], other: ['takehit', 'fireup', 'powerup', 'runhot', 'hotplating'] },
  aaron: { basic: ['zap', 'shield', 'medkit'], own: ['overtime'], crowd: ['chainzap', 'bigbeam', 'sweepbeam', 'dronebomb'], hit: ['laserpointer', 'nailgun', 'chargedshot', 'focusedshot', 'salvo', 'blindit', 'crash'], heal: ['repairmist', 'patchdrone'], other: ['hackbot', 'surge', 'powercell', 'huddle', 'believe', 'upgrade', 'battery'] },
  chris: { basic: ['rifle', 'digin', 'bandage'], own: ['farshot'], crowd: ['skipshot', 'scatter', 'spreadshot', 'catching'], hit: ['firstshot', 'quickshot', 'legshot', 'virusround', 'biggame', 'shootscoot', 'jam'], heal: ['leechround', 'fieldcare'], other: ['lookout', 'outbreak', 'toxictips', 'flanking', 'virus', 'smoke', 'viruscloud'] },
  marc: { basic: ['jab', 'guard', 'handup'], own: ['uppercut'], crowd: ['followthrough', 'bigentrance', 'bowlover', 'bigclap'], hit: ['haymaker', 'boomerang', 'bola', 'gangup', 'tagteam', 'theball', 'pileon', 'fistsup', 'knockdown'], heal: ['deepbreath', 'peptalk'], other: ['coordinate', 'believe', 'lift', 'rally', 'takehit', 'warmup', 'huddle', 'shockwave'] } };
function townDecks(S) { const D = {}; for (const h of ORDER) { const P = TOWN[h], pick = (k, n) => shuffle(S, P[k].slice()).slice(0, n), d = D[h] = { [P.basic[0]]: 3, [P.basic[1]]: 2, [P.basic[2]]: 1 }; for (const k of P.own.concat(pick('crowd', 2), pick('hit', 2), pick('heal', 1), pick('other', 2))) d[k] = (d[k] || 0) + 1; if (h === 'chris' && d.outbreak && !d.virusround && !d.catching && !d.virus && !d.viruscloud && !d.spreadshot) { delete d.outbreak; d.virusround = 1; } } return D; }
function dealDecks(S) {
  if (S.arena === 'town') return townDecks(S);
  const D = {}; for (const h of ORDER) { const P = POOL[h], hits = shuffle(S, P.hit), co = shuffle(S, P.other.filter(k => CARDS[k].mp)), solo = shuffle(S, P.other.filter(k => !CARDS[k].mp)); let b = 0;
    const own = solo.filter(k => !CARDS[k].block || ++b <= 2).slice(0, 3), d = D[h] = { [BASIC[h][0]]: 3, [BASIC[h][1]]: 3 }; for (const k of hits.slice(0, 6).concat(co.slice(0, 6 - own.length), own)) d[k] = 1; } return D; }
const COLORLESS = POOL.marc.hit.concat(POOL.marc.other).filter((k, i, a) => a.indexOf(k) === i);
const PICKS = {}; for (const h of ['dave', 'aaron', 'chris', 'marc']) PICKS[h] = h === 'marc' ? [] : POOL[h].hit.concat(POOL[h].other).filter(k => !COLORLESS.includes(k));
const RARE = ['rally', 'beacon', 'mimic', 'knockdown', 'bigtarget', 'flanking', 'lurker', 'freebies', 'upgrade', 'fortress', 'bigbeam', 'shieldlance', 'markedshot', 'pileon', 'bola'];
// Cards. when: move, set, shove or hit. That is also the order a round plays out in.
const CARDS = {
  // ---- For the big map. Ours, unless of says otherwise: heals, and cards that hit a crowd. heal: health given. sweep: also hits every other robot beside you. chain: jumps to that many more robots, each within 4 of the last. ----
  throwbot: { gen: 1, hero: 'dave', name: 'Throw', cost: 1, when: 'hit', to: 'robot', range: 1, dmg: 3, toss: 4, say: 'Throw 4', text: 'Grab a robot and throw it 4 hexes, straight away from you. 3 damage, and 8 more to it and whatever it hits. Your own move: every round' },
  launch: { gen: 1, hero: 'aaron', name: 'Drone', cost: 0, when: 'set', to: 'air', range: 6, say: 'Put 1 up', text: 'Put a drone up within 6, 2 at most. It sees 8 hexes and shoots the nearest robot within 6 for 4, every round. Your own move: every round' },
  bounty: { gen: 1, hero: 'chris', name: 'Mark', cost: 0, when: 'set', to: 'robot', range: 12, say: 'Mark one', text: 'Mark a robot you can see. Everyone’s hits on it do 3 more. Whoever wrecks it, you get 1 more point next round. Your own move: every round' },
  tagin: { gen: 1, hero: 'marc', name: 'Your Turn', cost: 1, when: 'set', to: 'mate', range: 8, say: 'Friend +1', text: 'A friend within 8 gets 1 more point right now, and their hits do 3 more this round. Your own move: every round' },
  comeget: { gen: 1, hero: 'dave', name: 'Come Get Me', cost: 1, when: 'set', to: 'self', block: 10, say: 'Block 10, taunt', text: 'Block 10. Every robot within 8 that was after a friend comes for you instead' },
  hackbot: { gen: 1, hero: 'aaron', name: 'Take Over', cost: 2, when: 'set', to: 'robot', range: 7, nottower: 1, say: 'It fights for you', text: 'This round that robot attacks the robot nearest to it instead of you' },
  overtime: { gen: 1, hero: 'aaron', name: 'Overtime', cost: 1, when: 'hit', to: 'self', say: 'Drones x2', text: 'Each of your drones shoots twice right now' },
  dronebomb: { gen: 1, hero: 'aaron', name: 'Drone Bomb', cost: 1, when: 'hit', to: 'self', say: 'Blow up, 12', text: 'Your drones blow up: 12 damage to every robot within 2 of each' },
  farshot: { gen: 1, hero: 'chris', name: 'Long Shot', cost: 1, when: 'hit', to: 'robot', range: 11, dmg: 4, far: 1, say: 'Hit 4 + distance', text: '4 damage, and 1 more for every hex between you' },
  outbreak: { gen: 1, hero: 'chris', name: 'Outbreak', cost: 1, when: 'hit', to: 'self', say: 'Virus x2 now', text: 'Every robot within 12 with a virus takes twice that much damage now' },
  lookout: { gen: 1, hero: 'chris', name: 'Lookout', cost: 1, when: 'set', to: 'self', say: 'Shoot 3 movers', text: 'The next 3 times a robot moves within 9 in plain view this round, shoot it for 8' },
  uppercut: { gen: 1, hero: 'marc', name: 'Uppercut', cost: 1, when: 'hit', to: 'robot', range: 1, dmg: 8, toss: 2, refund: 1, say: '8, push 2', text: '8 damage and it flies back 2. 8 more if it hits something. Wreck it and you get the point back' },
  patchup: { gen: 1, hero: 'dave', name: 'Patch Up', cost: 1, when: 'set', to: 'self', once: 1, heal: 5, say: 'Heal 5', text: 'Heal 5. Once a level' },
  medkit: { gen: 1, hero: 'aaron', name: 'Med Kit', cost: 1, when: 'set', to: 'friend', range: 6, once: 1, heal: 5, say: 'Heal 5', text: 'You or a friend heals 5. Once a level' },
  bandage: { gen: 1, hero: 'chris', name: 'Bandage', cost: 1, when: 'set', to: 'friend', range: 6, once: 1, heal: 5, say: 'Heal 5', text: 'You or a friend heals 5. Once a level' },
  handup: { gen: 1, hero: 'marc', name: 'Shake It Off', cost: 1, when: 'set', to: 'friend', range: 6, once: 1, heal: 5, say: 'Heal 5', text: 'You or a friend heals 5. Once a level' },
  secondwind: { gen: 1, hero: 'dave', name: 'Second Wind', cost: 1, when: 'set', to: 'self', once: 1, heal: 5, block: 5, say: 'Heal 5, block 5', text: 'Heal 5 and block 5. Once a level' },
  scrapmeal: { gen: 1, hero: 'dave', name: 'Scrap Meal', of: 'Feed', cost: 1, when: 'hit', to: 'robot', range: 1, once: 1, dmg: 10, feed: 8, say: '10, heal 8', text: '10 damage. If that wrecks it, heal 8. Once a level' },
  drainswing: { gen: 1, hero: 'dave', name: 'Drain Swing', of: 'Reaper', cost: 2, when: 'hit', to: 'robot', range: 1, once: 1, dmg: 4, sweep: 1, drain: 1, say: 'All 4, heal', text: '4 damage to it and every robot beside you. Heal as much as it does. Once a level' },
  repairmist: { gen: 1, hero: 'aaron', name: 'Repair Mist', cost: 2, when: 'set', to: 'self', once: 1, healAll: 4, say: 'All heal 4', text: 'All four of you heal 4. Once a level' },
  patchdrone: { gen: 1, hero: 'aaron', name: 'Patch Drone', cost: 1, when: 'set', to: 'friend', range: 6, once: 1, mend: 3, say: 'Heal 3 x3', text: 'You or a friend heals 3 at the start of the next 3 rounds. Once a level' },
  leechround: { gen: 1, hero: 'chris', name: 'Leech Round', cost: 1, when: 'hit', to: 'robot', range: 7, once: 1, dmg: 6, drain: 1, say: 'Hit 6, heal', text: '6 damage, and heal as much. Once a level' },
  fieldcare: { gen: 1, hero: 'chris', name: 'Field Care', cost: 1, when: 'set', to: 'friend', range: 6, once: 1, heal: 4, draw: 1, say: 'Heal 4', text: 'You or a friend heals 4. Next round you get 1 more card. Once a level' },
  deepbreath: { gen: 1, hero: 'marc', name: 'Deep Breath', cost: 2, when: 'set', to: 'self', once: 1, healAll: 4, block: 4, say: 'All heal 4', text: 'All four of you heal 4, and you block 4. Once a level' },
  peptalk: { gen: 1, hero: 'marc', name: 'Pep Talk', cost: 0, when: 'set', to: 'mate', range: 6, once: 1, heal: 4, say: 'Friend heals 4', text: 'A friend heals 4. Once a level' },
  wideswing2: { gen: 1, hero: 'dave', name: 'Wide Swing', of: 'Cleave', cost: 1, when: 'hit', to: 'robot', range: 1, dmg: 8, sweep: 1, say: 'All beside 8', text: '8 damage to it and to every other robot beside you' },
  whirl: { gen: 1, hero: 'dave', name: 'Whirl', of: 'Whirlwind', cost: 2, when: 'hit', to: 'robot', range: 1, dmg: 5, times: 2, sweep: 1, say: 'All beside 5 x2', text: '5 damage twice to it and to every other robot beside you' },
  chainzap: { gen: 1, hero: 'aaron', name: 'Chain Zap', cost: 1, when: 'hit', to: 'robot', range: 6, dmg: 5, chain: 2, say: '5 to three', text: '5 damage. Jumps to 2 more robots, each within 4 of the last' },
  sweepbeam: { gen: 1, hero: 'aaron', name: 'Sweep Beam', of: 'Sweeping Beam', cost: 1, when: 'hit', to: 'near', range: 5, dmg: 6, say: 'All 6', text: '6 damage to every robot within 5' },
  skipshot: { gen: 1, hero: 'chris', name: 'Skip Shot', of: 'Ricochet', cost: 1, when: 'hit', to: 'robot', range: 8, dmg: 6, chain: 2, say: '6 to three', text: '6 damage. Skips to 2 more robots, each within 4 of the last' },
  catching: { gen: 1, hero: 'chris', name: 'Catching', cost: 1, when: 'set', to: 'robot', range: 7, virus: 3, spread: 3, say: 'Group virus 3', text: '3 virus on a robot and every robot within 3 of it' },
  bowlover: { gen: 1, hero: 'marc', name: 'Bowl Over', cost: 1, when: 'hit', to: 'robot', range: 1, dmg: 7, sweep: 1, weak: 1, say: 'All beside 7', text: '7 damage to it and every other robot beside you. They hit 25% weaker this round' },
  bigclap: { gen: 1, hero: 'marc', name: 'Big Clap', of: 'Thunderclap', cost: 1, when: 'hit', to: 'near', range: 3, dmg: 5, cracked: 1, say: 'All 5, +50%', text: '5 damage to every robot within 3, and they take 50% more this round' },
  // ---- From Slay the Spire (of: the original). Ranges are ours, because that game has no squares. ----
  rigslam: { hero: 'dave', name: 'Rig Slam', of: 'Bash', cost: 2, when: 'hit', to: 'robot', range: 1, text: '8 damage, then it takes 50% more for 2 rounds', dmg: 8, cracked: 2 },
  shield: { hero: 'aaron', name: 'Static Field', of: 'Defend', cost: 1, when: 'set', to: 'self', text: 'Block 5', block: 5 },
  sparkup: { hero: 'aaron', name: 'Spark Drone', of: 'Zap', cost: 1, when: 'set', to: 'self', text: 'Drone up: 3 damage a round to a random robot' },
  doubletap: { hero: 'aaron', name: 'Burn Out', of: 'Dualcast', cost: 1, when: 'hit', to: 'drone', text: 'Use up 1 drone: 8 damage twice, random robots' },
  digin: { hero: 'chris', name: 'Dig In', of: 'Defend', cost: 1, when: 'set', to: 'self', text: 'Block 5', block: 5 },
  rollaway: { hero: 'chris', name: 'Roll Away', of: 'Survivor', cost: 1, when: 'set', to: 'drop', text: 'Block 8, then throw away 1 card', block: 8 },
  jam: { hero: 'chris', name: 'Jam', of: 'Neutralize', cost: 0, when: 'hit', to: 'robot', range: 9, text: '3 damage. Its next hit is 25% weaker', dmg: 3, weak: 1 },
  guard: { hero: 'marc', name: 'Guard Up', of: 'Defend', cost: 1, when: 'set', to: 'self', text: 'Block 5', block: 5 },
  breakloose: { hero: 'marc', name: 'Overclock', of: 'Eruption', cost: 2, when: 'hit', to: 'robot', range: 1, text: '9 damage, then you deal and take double', dmg: 9, mode: 'over' },
  holdsteady: { hero: 'marc', name: 'Calm Mode', of: 'Vigilance', cost: 2, when: 'set', to: 'self', text: 'Block 8. Leaving Calm gives 2 energy', block: 8 },
  // ---- Slay the Spire 2, multiplayer-only. Text and numbers from its v0.108 patch notes and the v0.110 card list (see research/). mate: another player. ----
  // now: gives out cards or energy, which change what people can plan, so it happens the moment it is played. Everything else waits until all four have locked in.
  lendarmor: { name: 'Lend Armor', of: 'Demonic Shield', mp: 1, step: 'share', cost: 0, when: 'set', to: 'mate', range: 6, once: 1, text: 'Lose 1 health. Give a friend block equal to your block. Once a fight', say: 'Share block' },
  fireup: { name: 'Fire Up', of: 'Blaze', mp: 1, cost: 2, when: 'set', to: 'mate', range: 6, text: 'A friend hits for 5 more, all fight', say: 'Friend +5' },
  bigtarget: { name: 'Big Target', of: 'Tank', mp: 1, cost: 1, when: 'set', to: 'self', power: 1, once: 1, text: 'All fight: robots hurt you 50% more, and your friends 50% less', say: 'Friends ½' },
  outrage: { name: 'Outrage', of: 'Outrage', mp: 1, cost: 0, when: 'hit', to: 'robot', range: 1, text: '9 damage. Everyone gets a copy of this card in their used pile', dmg: 9 },
  takehit: { name: 'Take the Hit', of: 'Intercept', mp: 1, cost: 1, when: 'set', to: 'mate', range: 6, text: 'Block 9. Attacks on one friend hit you instead this round', block: 9 },
  surge: { name: 'Energy Surge', of: 'Energy Surge', mp: 1, cost: 1, when: 'set', to: 'self', once: 1, now: 1, text: 'All four of you get 2 energy, right now. Once a fight', say: 'All +2 energy' },
  powercell: { name: 'Power Cell', of: 'Ignition', mp: 1, cost: 1, when: 'set', to: 'mate', range: 6, once: 1, text: 'A friend gets 1 more energy every round. Once a fight', say: '+1 energy' },
  shieldnet: { name: 'Shield Net', of: 'Hibernate', mp: 1, cost: 2, when: 'set', to: 'self', text: '2 shield drones up. This round they block for all of you', say: '2 shields' },
  freebies: { name: 'Free Hits', of: 'One for All', mp: 1, cost: 1, when: 'set', to: 'self', power: 1, once: 1, text: 'All fight: everyone’s attacks that cost 0 do 3 more', say: '0-cost +3' },
  huddle: { name: 'Huddle Up', of: 'Huddle Up', mp: 1, cost: 1, when: 'set', to: 'self', once: 1, now: 1, text: 'All four of you draw 2 cards, right now. Once a fight', say: 'All draw 2' },
  coldsnap: { name: 'Shield Drone', of: 'Cold Snap', cost: 1, when: 'hit', to: 'robot', range: 6, text: '6 damage, and a shield drone goes up', dmg: 6, orb: 'F' },
  knivesall: { name: 'Knives for All', of: 'Blade Symphony', mp: 1, cost: 2, when: 'set', to: 'self', now: 1, text: 'All four of you get 2 free throwing knives, right now', say: '2 knives each' },
  shiv: { name: 'Knife', of: 'Shiv', cost: 0, when: 'hit', to: 'robot', range: 4, once: 1, text: '4 damage, up to 4 away. Used up', dmg: 4 },
  toxictips: { name: 'Toxic Tips', of: 'Concoct', mp: 1, cost: 0, when: 'set', to: 'mate', range: 6, text: 'This round, a friend’s hits also give 3 virus', say: 'Hits: virus 3' },
  smoke: { name: 'Smoke Cover', of: 'Fade', mp: 1, cost: 0, when: 'set', to: 'mate', range: 6, retain: 1, text: 'This round, a friend’s blocks give 6 more. Stays in your hand until used', say: 'Blocks +6' },
  flanking: { name: 'Flanking', of: 'Flanking', mp: 1, cost: 2, when: 'set', to: 'robot', range: 9, text: 'This round, a robot takes double from everyone else’s attacks', say: 'Friends x2' },
  lurker: { name: 'Lurker', of: 'Sneaky', mp: 1, cost: 2, when: 'set', to: 'self', power: 1, once: 1, text: 'All fight: you get 1 block each time a friend attacks', say: 'Block 1 each' },
  lift: { name: 'Lift', of: 'Lift', mp: 1, cost: 1, when: 'set', to: 'mate', range: 6, text: 'Give a friend block 11', block: 11 },
  rally: { name: 'Rally', of: 'Rally', mp: 1, cost: 2, when: 'set', to: 'self', text: 'Block 12 for all four of you', block: 12 },
  beacon: { name: 'Beacon of Hope', of: 'Beacon of Hope', mp: 1, cost: 2, when: 'set', to: 'self', power: 1, once: 1, text: 'All fight: when you get block on your turn, friends get half as much', say: 'Share ½ block' },
  coordinate: { name: 'Coordinate', of: 'Coordinate', mp: 1, cost: 1, when: 'set', to: 'mate', range: 6, text: 'This round, a friend hits for 5 more', say: 'Friend +5' },
  mimic: { name: 'Mimic', of: 'Mimic', mp: 1, step: 'share', cost: 1, when: 'set', to: 'mate', range: 6, once: 1, text: 'Get block equal to a friend’s block. Once a fight', say: 'Copy block' },
  gangup: { name: 'Gang Up', of: 'Gang Up', mp: 1, cost: 1, when: 'hit', to: 'robot', range: 1, text: '5 damage, and 5 more for each time a friend attacked it this round', dmg: 5 },
  tagteam: { name: 'Tag Team', of: 'Tag Team', mp: 1, cost: 2, when: 'hit', to: 'robot', range: 1, text: '11 damage. The next attack a friend plays on it happens twice', dmg: 11 },
  theball: { name: 'The Ball', of: 'The Ball', mp: 1, cost: 1, when: 'hit', to: 'robot', range: 5, text: '10 damage. Then it goes to a random friend and does 10 more next time', dmg: 10 },
  believe: { name: 'Believe in You', of: 'Believe in You', mp: 1, cost: 0, when: 'set', to: 'mate', now: 1, range: 6, text: 'A friend gets 2 energy, right now', say: 'Friend +2 energy' },
  // single-player Slay the Spire 2 cards that can only be picked up between boards
  twinstrike: { name: 'One Two', of: 'Twin Strike', cost: 1, when: 'hit', to: 'robot', range: 1, text: '5 damage twice', dmg: 5, times: 2 },
  ironwave: { name: 'Shoulder In', of: 'Iron Wave', cost: 1, when: 'hit', to: 'robot', range: 1, text: 'Block 5 and 5 damage', dmg: 5, plusBlock: 5 },
  glacier: { name: 'Shield Wall', of: 'Glacier', cost: 2, when: 'set', to: 'self', text: 'Block 6, and 2 shield drones go up', block: 6 },
  // ---- More of its normal cards (spire-codex.com card list, Jan 1 2027). These all run on the same few rules, see general(). ----
  // lose: health it costs you. near: every robot in range. copy: a copy goes in your used pile. grow: does that much more each time. ret: back in your hand next round. innate: always in your first hand.
  cheapshot: { gen: 1, name: 'Cheap Shot', of: 'Anger', cost: 0, when: 'hit', to: 'robot', range: 1, text: '6 damage. A copy goes in your used pile', dmg: 6, copy: 1 },
  barge: { gen: 1, name: 'Barge Through', of: 'Breakthrough', cost: 1, when: 'hit', to: 'near', range: 3, text: 'Lose 1 health. 9 damage to every robot within 3', dmg: 9, lose: 1, say: 'All 9' },
  groundpound: { gen: 1, name: 'Ground Pound', of: 'Thunderclap', cost: 1, when: 'hit', to: 'near', range: 3, text: '4 damage to every robot within 3, and they take 50% more this round', dmg: 4, cracked: 1, say: 'All 4, +50%' },
  allin: { gen: 1, name: 'All In', of: 'Hemokinesis', cost: 1, when: 'hit', to: 'robot', range: 1, text: 'Lose 2 health. 15 damage', dmg: 15, lose: 2 },
  takeapart: { gen: 1, name: 'Take Apart', of: 'Dismantle', cost: 1, when: 'hit', to: 'robot', range: 1, text: '8 damage. Twice if it already takes 50% more', dmg: 8 },
  windup: { gen: 1, name: 'Wind Up', of: 'Setup Strike', cost: 1, when: 'hit', to: 'robot', range: 1, text: '7 damage, then you hit for 3 more this round', dmg: 7, strT: 3 },
  hammerdown: { gen: 1, name: 'Hammer Down', of: 'Rampage', cost: 1, when: 'hit', to: 'robot', range: 1, text: '10 damage, and 5 more each time you use it', dmg: 10, grow: 5 },
  thickplating: { gen: 1, name: 'Thick Plating', of: 'Blood Wall', cost: 2, when: 'set', to: 'self', text: 'Lose 2 health. Block 16', block: 16, lose: 2 },
  fortress: { gen: 1, name: 'Fortress', of: 'Impervious', cost: 2, when: 'set', to: 'self', once: 1, text: 'Block 30. Once a fight', block: 30 },
  overhere: { gen: 1, name: 'Over Here', of: 'Taunt', cost: 1, when: 'set', to: 'robot', range: 4, text: 'Block 6. A robot takes 50% more this round', block: 6, cracked: 1 },
  crackopen: { gen: 1, name: 'Crack It Open', of: 'Tremble', cost: 1, when: 'set', to: 'robot', range: 4, once: 1, text: 'A robot takes 50% more for 3 rounds. Once a fight', cracked: 3, say: 'It takes +50%' },
  nailgun: { gen: 1, name: 'Nail Gun', of: 'Gunk Up', cost: 1, when: 'hit', to: 'robot', range: 6, text: '4 damage, three times. A Clog goes in your used pile', dmg: 4, times: 3, junk: 'clog' },
  chargedshot: { gen: 1, name: 'Charged Shot', of: 'Momentum Strike', cost: 1, when: 'hit', to: 'robot', range: 6, text: '11 damage. After this it costs 0', dmg: 11, free: 1 },
  focusedshot: { gen: 1, name: 'Focused Shot', of: 'Focused Strike', cost: 1, when: 'hit', to: 'robot', range: 6, text: '9 damage. Your drones do 1 more this round', dmg: 9, focusT: 1 },
  blindit: { gen: 1, name: 'Blind It', of: 'Go for the Eyes', cost: 0, when: 'hit', to: 'robot', range: 6, text: '3 damage. If it’s about to attack, it hits 25% weaker', dmg: 3, weak: 1 },
  bigbeam: { gen: 1, name: 'Big Beam', of: 'Hyperbeam', cost: 2, when: 'hit', to: 'near', range: 5, text: '24 damage to every robot within 5. Your drones do 3 less this round', dmg: 24, focusT: -3, say: 'All 24' },
  shieldlance: { gen: 1, name: 'Shield Lance', of: 'Ice Lance', cost: 3, when: 'hit', to: 'robot', range: 6, text: '19 damage, and 3 shield drones go up', dmg: 19, orbs: 'FFF' },
  dronestorm: { gen: 1, name: 'Drone Storm', of: 'Tesla Coil', cost: 0, when: 'hit', to: 'robot', range: 6, text: '3 damage, then each spark drone hits it too', dmg: 3 },
  duckbehind: { gen: 1, name: 'Duck Behind', of: 'Leap', cost: 1, when: 'set', to: 'self', text: 'Block 9', block: 9 },
  headstart: { gen: 1, name: 'Head Start', of: 'Boot Sequence', cost: 0, when: 'set', to: 'self', once: 1, innate: 1, text: 'Block 10. Always in your first hand, once a fight', block: 10 },
  quickshield: { gen: 1, name: 'Quick Shield', of: 'Boost Away', cost: 0, when: 'set', to: 'self', text: 'Block 6. A dead card goes in your used pile', block: 6, junk: 'dazed' },
  virusround: { gen: 1, name: 'Virus Round', of: 'Poisoned Stab', cost: 1, when: 'hit', to: 'robot', range: 7, text: '6 damage and 3 virus', dmg: 6, virus: 3 },
  quickshot: { gen: 1, name: 'Quick Shot', of: 'Slice', cost: 0, when: 'hit', to: 'robot', range: 7, text: '6 damage', dmg: 6 },
  legshot: { gen: 1, name: 'Leg Shot', of: 'Sucker Punch', cost: 1, when: 'hit', to: 'robot', range: 7, text: '8 damage. It hits 25% weaker this round', dmg: 8, weak: 1 },
  firstshot: { gen: 1, name: 'First Shot', of: 'Backstab', cost: 0, when: 'hit', to: 'robot', range: 7, once: 1, innate: 1, text: '11 damage. Always in your first hand, once a fight', dmg: 11 },
  markedshot: { gen: 1, name: 'Marked Shot', of: 'Assassinate', cost: 0, when: 'hit', to: 'robot', range: 7, once: 1, innate: 1, text: '10 damage, and it takes 50% more this round. Always in your first hand, once a fight', dmg: 10, cracked: 1 },
  shootscoot: { gen: 1, name: 'Shoot and Scoot', of: 'Dash', cost: 2, when: 'hit', to: 'robot', range: 7, text: 'Block 10 and 10 damage', dmg: 10, plusBlock: 10 },
  spreadshot: { gen: 1, name: 'Spread Shot', of: 'Flick-Flack', cost: 1, when: 'hit', to: 'near', range: 5, text: '7 damage to every robot within 5', dmg: 7, say: 'All 7' },
  duck: { gen: 1, name: 'Duck', of: 'Deflect', cost: 0, when: 'set', to: 'self', text: 'Block 4', block: 4 },
  virusbomb: { gen: 1, name: 'Virus Bomb', of: 'Snakebite', cost: 2, when: 'set', to: 'robot', range: 7, retain: 1, text: '7 virus. Stays in your hand until used', virus: 7 },
  smokealarm: { gen: 1, name: 'Smoke Alarm', of: 'Piercing Wail', cost: 1, when: 'set', to: 'self', once: 1, text: 'Every robot within 12 hits for 6 less this round. Once a fight', every: 1, sap: 6, say: 'Robots hit −6' },
  viruscloud: { gen: 1, name: 'Virus Cloud', of: 'Haze', cost: 2, when: 'set', to: 'self', text: 'Every robot within 12 gets 4 virus and hits 25% weaker this round', every: 1, virus: 4, weak: 1, say: 'All virus 4' },
  fistsup: { gen: 1, name: 'Fists Up', of: 'Fisticuffs', cost: 1, when: 'hit', to: 'robot', range: 1, text: '7 damage. Block as much as it does', dmg: 7, leech: 1 },
  haymaker: { gen: 1, name: 'Haymaker', of: 'Ultimate Strike', cost: 1, when: 'hit', to: 'robot', range: 1, text: '14 damage', dmg: 14 },
  followthrough: { gen: 1, name: 'Follow Through', of: 'Omnislice', cost: 0, when: 'hit', to: 'robot', range: 1, text: '8 damage. Every other robot within 4 takes as much', dmg: 8 },
  bigentrance: { gen: 1, name: 'Big Entrance', of: 'Dramatic Entrance', cost: 0, when: 'hit', to: 'near', range: 4, once: 1, innate: 1, text: '11 damage to every robot within 4. Always in your first hand, once a fight', dmg: 11, say: 'All 11' },
  pileon: { gen: 1, name: 'Pile On', of: 'Rend', cost: 1, when: 'hit', to: 'robot', range: 1, text: '10 damage, and 5 more for each bad thing on it (takes more, hits weaker, virus)', dmg: 10 },
  boomerang: { gen: 1, name: 'Boomerang', of: 'Thrumming Hatchet', cost: 1, when: 'hit', to: 'robot', range: 4, text: '11 damage, up to 4 away. Back in your hand next round', dmg: 11, ret: 1 },
  bola: { gen: 1, name: 'Bola', of: 'Bolas', cost: 0, when: 'hit', to: 'robot', range: 4, text: '3 damage, up to 4 away. Back in your hand next round', dmg: 3, ret: 1 },
  bracehard: { gen: 1, name: 'Brace Hard', of: 'Ultimate Defend', cost: 1, when: 'set', to: 'self', text: 'Block 11', block: 11 },
  shockwave: { gen: 1, name: 'Shock Wave', of: 'Shockwave', cost: 2, when: 'set', to: 'self', once: 1, text: 'For 3 rounds, every robot within 12 takes 50% more and hits 25% weaker. Once a fight', every: 1, cracked: 3, weak: 3, say: 'Weaken all' },
  cutpower: { gen: 1, name: 'Cut the Power', of: 'Dark Shackles', cost: 0, when: 'set', to: 'robot', range: 6, once: 1, text: 'A robot hits for 9 less this round. Once a fight', sap: 9, say: 'It hits −9' },
  warmup: { gen: 1, name: 'Warm Up', of: 'Prowess', cost: 1, when: 'set', to: 'self', power: 1, once: 1, text: 'All fight: you hit for 1 more and block 1 more', str: 1, dex: 1, say: 'Hit, block +1' },
  clog: { gen: 1, name: 'Clog', of: 'Slimed', cost: 1, when: 'set', to: 'self', once: 1, text: 'Does nothing. Play it to get rid of it', say: 'Junk' },
  knockdown: { name: 'Knockdown', of: 'Knockdown', mp: 1, cost: 3, when: 'hit', to: 'robot', range: 1, text: '10 damage. This round it takes double from everyone else', dmg: 10 },
  // ---- The stronger cards, with their original costs and numbers. once: used up for the whole fight. ----
  wideswing: { hero: 'dave', name: 'Wide Swing', of: 'Cleave', cost: 1, when: 'hit', to: 'near', range: 1, text: '8 damage to every robot beside you', dmg: 8, say: 'Hit all 8' },
  jawbreaker: { hero: 'dave', name: 'Jaw Breaker', of: 'Uppercut', cost: 2, when: 'hit', to: 'robot', range: 1, text: '13 damage. This round it takes 50% more and hits 25% weaker', dmg: 13, cracked: 1, weak: 1 },
  powerup: { hero: 'dave', name: 'Power Up', of: 'Inflame', cost: 1, when: 'set', to: 'self', power: 1, once: 1, text: 'Your hits do 2 more for the whole fight', say: 'Hits +2' },
  hotplating: { hero: 'dave', name: 'Hot Plating', of: 'Flame Barrier', cost: 2, when: 'set', to: 'self', text: 'Block 12. Robots that hit you this round take 4', block: 12 },
  bodycheck: { hero: 'dave', name: 'Body Check', of: 'Body Slam', cost: 1, when: 'hit', to: 'robot', range: 1, hits: 'block', text: 'Damage equal to your block', say: 'Hit = block' },
  wreckingball: { hero: 'dave', name: 'Wrecking Ball', of: 'Bludgeon', cost: 3, when: 'hit', to: 'robot', range: 1, text: '32 damage, next to you', dmg: 32 },
  dronestrike: { hero: 'aaron', name: 'Drone Strike', of: 'Ball Lightning', cost: 1, when: 'hit', to: 'robot', range: 6, text: '7 damage, and a drone goes up', dmg: 7, drones: 1 },
  laserpointer: { hero: 'aaron', name: 'Laser Pointer', of: 'Beam Cell', cost: 0, when: 'hit', to: 'robot', range: 6, text: '3 damage. It takes 50% more this round', dmg: 3, cracked: 1 },
  battery: { hero: 'aaron', name: 'Spare Battery', of: 'Charge Battery', cost: 1, when: 'set', to: 'self', text: 'Block 7. Next round you get 1 more energy', block: 7 },
  upgrade: { hero: 'aaron', name: 'Drone Upgrade', of: 'Defragment', cost: 1, when: 'set', to: 'self', power: 1, once: 1, text: 'Drones hit for 1 more, all fight', say: 'Drones +1' },
  crash: { hero: 'aaron', name: 'System Crash', of: 'Sunder', cost: 3, when: 'hit', to: 'robot', range: 6, text: '26 damage. If that wrecks it, get 3 energy back', dmg: 26 },
  swarm: { hero: 'aaron', name: 'Swarm', of: 'Electrodynamics', cost: 2, when: 'set', to: 'self', power: 1, once: 1, text: '2 drones up. All fight, drones hit every robot', say: '2 drones' },
  salvo: { hero: 'aaron', name: 'Full Salvo', of: 'Barrage', cost: 1, when: 'hit', to: 'robot', range: 6, hits: 'drones', text: '5 damage for each drone you have up', say: '5 a drone' },
  outbreak: { hero: 'chris', name: 'Outbreak', of: 'Catalyst', cost: 1, when: 'set', to: 'sick', range: 9, once: 1, text: 'Double the virus on a robot. Once a fight', say: 'Virus x2' },
  scatter: { hero: 'chris', name: 'Scatter Shot', of: 'Dagger Spray', cost: 1, when: 'hit', to: 'near', range: 4, text: '4 damage twice to every robot within 4', dmg: 4, times: 2, say: 'All 4 x2' },
  quickfeet: { hero: 'chris', name: 'Quick Feet', of: 'Footwork', cost: 1, when: 'set', to: 'self', power: 1, once: 1, text: 'Your blocks give 2 more for the whole fight', say: 'Blocks +2' },
  lowkick: { hero: 'chris', name: 'Low Kick', of: 'Leg Sweep', cost: 2, when: 'set', to: 'robot', range: 1, text: 'Block 11. A robot beside you hits 25% weaker for 2 rounds', block: 11, weak: 2 },
  leaky: { hero: 'chris', name: 'Leaky Virus', of: 'Noxious Fumes', cost: 1, when: 'set', to: 'self', power: 1, once: 1, text: 'Every new round, all robots get 2 virus', say: 'All virus 2' },
  biggame: { hero: 'chris', name: 'Big Game Shot', of: 'Predator', cost: 2, when: 'hit', to: 'robot', range: 9, text: '15 damage. Next round you get 2 more cards', dmg: 15 },
  resetpunch: { hero: 'marc', name: 'Reset Punch', of: 'Empty Fist', cost: 1, when: 'hit', to: 'robot', range: 1, text: '9 damage, then leave Calm or Overclock', dmg: 9, mode: null },
  resetguard: { hero: 'marc', name: 'Reset Guard', of: 'Empty Body', cost: 1, when: 'set', to: 'self', text: 'Block 7, then leave Calm or Overclock', block: 7 },
  meltdown: { hero: 'marc', name: 'Meltdown', of: 'Tantrum', cost: 1, when: 'hit', to: 'robot', range: 1, text: '3 damage 3 times, then Overclock: you deal and take double', dmg: 3, times: 3, mode: 'over', back: 1 },
  readmove: { hero: 'marc', name: 'Read the Move', of: 'Fear No Evil', cost: 1, when: 'hit', to: 'robot', range: 1, text: '8 damage. If it is about to attack, go Calm', dmg: 8 },
  steelmind: { hero: 'marc', name: 'Steel Mind', of: 'Mental Fortress', cost: 1, when: 'set', to: 'self', power: 1, once: 1, text: 'All fight: block 4 each time your mode changes', say: 'Mode: block 4' },
  hitcover: { hero: 'marc', name: 'Hit and Cover', of: 'Wallop', cost: 2, when: 'hit', to: 'robot', range: 1, text: '9 damage. Get block equal to the damage it takes', dmg: 9 },
  lastresort: { hero: 'marc', name: 'Last Resort', of: 'Ragnarok', cost: 3, when: 'hit', to: 'near', range: 3, text: '5 damage 5 times, to random robots within 3', dmg: 5, times: 5, say: '5 x5 random' },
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
  pickup: { name: 'Pick up', cost: 1, when: 'shove', to: 'down', range: 1, text: 'Run up to 6 and get a friend back up with a quarter of their health' }
};
// The map shows who starts where (. is open ground). props are the things in the way: [kind, x, y, squares wide, squares deep, color].
// Every prop blocks walking and shots. B power box. 1 and 2: where new robots arrive.
const ARENAS = [
  { id: 'street', name: 'The street', goal: 'box', idea: 'Two houses, a street of dead cars and a parking lot.',
    map: ['................',
          '................',
          '................',
          '........G.......',
          '................',
          '......T...H.....',
          '1..............2',
          '................',
          '................',
          '................',
          '.L............L.',
          '.......dB.......',
          '......a..m......',
          '........c.......',
          '................',
          '................'], arrive: ['leaper', 'hauler'],
    props: [
      ['house', 1, 0, 5, 3, '#8fa9bd'], ['house', 9, 0, 5, 3, '#e0c295'], ['hedge', 0, 0, 1, 3], ['tree', 7, 1, 1, 1], ['hedge', 15, 0, 1, 3],
      ['car', 14, 0, 1, 3, '#7f9c8f'], ['hedge', 4, 3, 2, 1], ['fence', 9, 3, 2, 1],
      ['lamp', 2, 4, 1, 1], ['lamp', 13, 4, 1, 1], ['hydrant', 7, 4, 1, 1],
      ['car', 3, 5, 3, 1, '#b5433a'], ['car', 11, 5, 3, 1, '#c79a4e'], ['car', 8, 6, 1, 3, '#54779f'], ['car', 2, 8, 3, 1, '#8c8f98'], ['car', 11, 8, 3, 1, '#7d5a78'],
      ['lamp', 6, 9, 1, 1], ['hedge', 10, 9, 2, 1], ['lamp', 15, 9, 1, 1],
      ['car', 2, 11, 1, 3, '#3f7d88'], ['car', 4, 11, 1, 3, '#d9d4c8'], ['car', 12, 11, 1, 3, '#b5433a'], ['car', 14, 11, 1, 3, '#54779f'],
      ['lamp', 10, 13, 1, 1], ['dumpster', 0, 15, 2, 1]] },
  // Made for the two-point fight (Marc, Jan 1), from what XCOM, Zero Company and Gears Tactics maps do: see research/map-design.md. Our own layout, drawn once for squares and once for hexes (hex:).
  // bots: where robots start, in the order they are added (opts.crowd says how many). later: who comes in afterwards.
  { id: 'block', name: 'The corner', goal: 'none', idea: 'A corner shop and a house split the block into three ways up: parking lot, road, back yards.',
    map: ['......1.........', '................', '................', '................', '................', '...............2', '................', '................',
          '................', '................', '................', '................', '................', '................', '...a.m..d...c...', '................'],
    bots: [['patrol', 8, 3], ['ranger', 4, 3], ['bulwark', 9, 5], ['patrol', 12, 5], ['ranger', 11, 1], ['patrol', 1, 2], ['ranger', 7, 0], ['bulwark', 2, 4], ['patrol', 14, 4], ['ranger', 3, 0]],
    later: ['ranger', 'patrol', 'bulwark', 'ranger', 'patrol'], arrive: [],
    props: [['shop', 3, 5, 3, 3, '#c9967f'], ['house', 11, 7, 3, 3, '#e0c295'], ['house', 13, 0, 3, 3, '#8fa9bd'], ['house', 0, 10, 3, 3, '#9db08c'], ['van', 7, 7, 3, 1, '#c79a4e'],
      ['car', 7, 2, 1, 3, '#54779f'], ['hedge', 1, 1, 2, 1], ['car', 4, 1, 2, 1, '#3f7d88'], ['hedge', 11, 2, 1, 2], ['hedge', 13, 5, 2, 1], ['dumpster', 0, 4, 2, 1],
      ['car', 1, 6, 1, 3, '#d9d4c8'], ['car', 9, 9, 1, 3, '#b5433a'], ['hedge', 6, 10, 1, 2], ['fence', 4, 9, 2, 1], ['hedge', 14, 11, 2, 1], ['hedge', 11, 12, 1, 1],
      ['car', 7, 13, 3, 1, '#3f7d88'], ['hedge', 3, 13, 3, 1], ['fence', 12, 13, 2, 1], ['hedge', 9, 0, 1, 1], ['barrier', 10, 14, 1, 1], ['barrier', 6, 15, 1, 1], ['lamp', 10, 5, 1, 1], ['lamp', 6, 12, 1, 1]],
    hex: {
      map: ['......1.........', '................', '................', '................', '................', '...............2', '................', '................',
            '................', '................', '................', '................', '................', '................', '...a.m..d...c...', '................'],
      bots: [['patrol', 9, 3], ['ranger', 4, 3], ['bulwark', 9, 5], ['patrol', 12, 5], ['ranger', 11, 1], ['patrol', 1, 2], ['ranger', 7, 0], ['bulwark', 2, 4], ['patrol', 14, 4], ['ranger', 3, 0]],
      props: [['shop', 3, 5, 3, 3, '#c9967f'], ['house', 11, 7, 3, 3, '#e0c295'], ['house', 13, 0, 3, 3, '#8fa9bd'], ['house', 0, 9, 3, 3, '#9db08c'], ['van', 7, 7, 3, 1, '#c79a4e'],
        ['car', 7, 2, 1, 3, '#54779f'], ['hedge', 1, 1, 2, 1], ['car', 4, 1, 2, 1, '#3f7d88'], ['hedge', 11, 3, 2, 1], ['hedge', 13, 5, 2, 1], ['dumpster', 0, 4, 2, 1],
        ['car', 0, 6, 1, 3, '#d9d4c8'], ['car', 9, 9, 1, 3, '#b5433a'], ['hedge', 6, 10, 1, 2], ['fence', 4, 9, 2, 1], ['hedge', 14, 11, 2, 1], ['hedge', 12, 11, 1, 1],
        ['car', 7, 13, 3, 1, '#3f7d88'], ['hedge', 3, 13, 3, 1], ['fence', 11, 13, 2, 1], ['hedge', 9, 0, 1, 1], ['barrier', 10, 14, 1, 1], ['barrier', 6, 15, 1, 1], ['lamp', 10, 5, 1, 1], ['lamp', 6, 12, 1, 1]] } }
];
ARENAS.push(typeof module !== 'undefined' && module.exports ? require('./town.js') : root.TOWN);
const setBoard = id => { const A = ARENAS.find(a => a.id === id) || ARENAS[0]; N = A.w || 16; M = A.h || 16; };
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
const BUILT = ['house', 'shop', 'school'];
function covers([k, x, y, w, d]) { const out = []; if (HEX && d === 3 && BUILT.includes(k)) { for (let j = 0; j < d; j++) for (let i = 0; i < w + j % 2; i++) out.push({ x: x + i - (j % 2 && !(y & 1) ? 1 : 0), y: y + j }); return out; } // on hexes a house is 3, 4, 3: even on both sides
  if (HEX && k === 'car' && w === 1 && N <= 16) { for (let i = 0; i < d; i++) out.push(ahead({ x, y }, WAYS.hex[5], i)); return out; } for (let j = 0; j < d; j++) for (let i = 0; i < w; i++) out.push({ x: x + i, y: y + j }); return out; }
const ORDER = ['dave', 'aaron', 'chris', 'marc'];

function rnd(S) { let t = S.seed = (S.seed + 0x6D2B79F5) | 0; t = Math.imul(t ^ t >>> 15, 1 | t); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
function shuffle(S, a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(S) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const inb = (x, y) => x >= 0 && y >= 0 && x < N && y < M;
const cheb = (a, b) => HEX ? hexDist(a, b) : Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
const step = (a, b) => HEX ? hexDist(a, b) : Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
const solid = (S, x, y) => !inb(x, y) || S.blocks[y * N + x];
const at = (S, x, y) => S.units.find(u => u.x === x && u.y === y && !u.gone);
const get = (S, id) => S.units.find(u => u.id === id && !u.gone);
const heroes = S => S.units.filter(u => u.kind === 'hero');
const robots = S => S.units.filter(u => u.kind === 'robot' && !u.gone);
const goalOf = S => S.units.find(u => (u.kind === 'box' || u.kind === 'person') && !u.gone);
const free = (S, x, y) => !solid(S, x, y) && !at(S, x, y);

const arenaOf = id => { const A = ARENAS.find(a => a.id === id) || ARENAS[0]; return HEX && !A.w ? A.hex ? Object.assign({}, A, A.hex) : Object.assign({}, A, { props: A.props.map(p => p[0] === 'hedge' && p[1] === 15 ? ['hedge', 15, 0, 1, 2] : p) }) : A; };
function newFight(arenaId, seed, opts) {
  opts = opts || {}; setBoard(arenaId);
  const A = arenaOf(arenaId), R = Object.assign({}, RULES, (opts.foes || 'elite') !== 'spire' ? { maxRounds: 25 } : {}, opts.rules); // elites have far more health, so the clock is longer
  const S = { set: opts.set || 'spire', foes: opts.foes || 'elite', drones: 0, orbs: [], zero: 0, net: 0, arena: A.id, goal: A.goal, seed: seed | 0, R, round: 0, blocks: new Array(N * M).fill(0), units: [], traps: [], arrivals: [], turns: !!opts.turns, order: opts.order || 'type', hpX: opts.hpX || 1, hitX: opts.hitX || (A.towers ? 1.35 : 1), focus: 0, swarm: 0, fumes: 0, spark: 0, guard: 0, kinds: {}, first: {}, focusT: 0, over: null, goalState: 'ok', nextId: 1, arriveAt: [] };
  if (opts.duo) { S.duo = opts.duo; S.goal = 'none'; Object.assign(R, { energy: 2, moveCost: opts.duo === 'free' ? 0 : 1, freeMove: WALK }, opts.rules); S.tall = new Array(N * M).fill(0); S.low = new Array(N * M).fill(0); for (const p of A.props) { const m = TALL.includes(p[0]) ? S.tall : OPEN.includes(p[0]) ? null : S.low; if (m) for (const { x, y } of covers(p)) if (inb(x, y)) m[y * N + x] = 1; } }
  for (const t in ROBOTS) if (!(t in DUO)) S.first[t] = Math.floor(rnd(S) * 2); // which of the two kinds comes first; the next one of that body is the other kind
  const rb = { G: 'grabber', H: 'hauler', T: 'trimmer', L: 'leaper' }, hr = { d: 'dave', a: 'aaron', c: 'chris', m: 'marc' };
  for (const p of A.props) for (const { x, y } of covers(p)) if (inb(x, y)) S.blocks[y * N + x] = 1;
  A.map.forEach((row, y) => [...row].forEach((ch, x) => {
    if (ch === 'B') { if (!S.duo) S.units.push({ id: 'goal', kind: 'box', name: 'Power box', x, y, hp: R.objectiveHits, max: R.objectiveHits }); }
    else if (ch === 'N') S.units.push({ id: 'goal', kind: 'person', name: 'Neighbor', x, y, hp: R.objectiveHits, max: R.objectiveHits });
    else if (ch === 'D') S.door = { x, y };
    else if (ch === '1' || ch === '2') S.arriveAt[+ch - 1] = { x, y };
    else if (hr[ch]) { const h = HEROES[hr[ch]]; S.units.push({ id: hr[ch], kind: 'hero', type: hr[ch], name: h.name, x, y, hp: (opts.hp || {})[hr[ch]] || h.hp, max: h.hp, block: 0, vuln: 0, weak: 0, tangle: 0, str: 0, dex: 0, mode: null, hurt: false, hit: false }); }
  }));
  if (A.w) { const put = (id, x, y) => { const h = HEROES[id]; S.units.push({ id, kind: 'hero', type: id, name: h.name, x, y, hp: (opts.hp || {})[id] || h.hp, max: h.hp, block: 0, vuln: 0, weak: 0, tangle: 0, str: 0, dex: 0, mode: null, hurt: false, hit: false }); };
    for (const id in A.heroes) put(id, ...A.heroes[id]); S.towers = A.towers.length; S.calls = 0; S.items = A.items.map((i, n) => Object.assign({ id: 'i' + n }, i)); R.maxRounds = 60; S.goal = 'none';
    for (const t of A.towers) spawn(S, 'tower', t.x, t.y).name = t.name; for (const g in A.groups) for (const [t, x, y] of A.groups[g]) Object.assign(spawn(S, t, x, y), { group: g, asleep: true, past: t === 'ranger' && x % 2 ? ['reload'] : [] }); }
  A.map.forEach((row, y) => [...row].forEach((ch, x) => { if (rb[ch]) spawn(S, S.duo ? SWAP[rb[ch]] : rb[ch], x, y); }));
  if (S.duo && A.bots && !A.w) { for (const [t, x, y] of A.bots.slice(0, opts.crowd || 5)) spawn(S, t, x, y); A.later.slice(0, opts.late === undefined ? 2 : opts.late).forEach((t, i) => S.arrivals.push({ type: t, x: S.arriveAt[i % 2].x, y: S.arriveAt[i % 2].y, round: i + 3 })); }
  S.units.sort((a, b) => (a.kind === 'hero' ? ORDER.indexOf(a.id) : 9) - (b.kind === 'hero' ? ORDER.indexOf(b.id) : 9));
  A.arrive.concat(opts.extra || []).forEach((t, i) => S.arrivals.push({ type: S.duo && SWAP[t] || t, x: S.arriveAt[i % 2].x, y: S.arriveAt[i % 2].y, round: i + 3 }));
  S.decks = {}; const dealt = opts.decks || (S.set === 'mix' ? dealDecks(S) : DECKS[S.set]); S.list = dealt;
  for (const h of ORDER) {
    const d = [], deck = dealt[h]; let k = 0;
    for (const id in CARDS) if (deck[id] && !(opts.without === id)) for (let i = 0; i < deck[id]; i++) d.push({ uid: h + k++, id });
    const pile = shuffle(S, d), top = c => CARDS[c.id].innate ? 1 : 0; pile.sort((a, b) => top(a) - top(b)); // cards are drawn from the end
    S.decks[h] = { draw: pile, hand: [], used: [], energy: 0 };
  }
  return S;
}
function spawn(S, type, x, y) { const two = S.foes === 'sts2' && !(type in DUO) && Object.keys(STS2).filter(k => STS2[k].body === type), foe = two ? two[(S.kinds[type] = ((S.kinds[type] || 0) + 1)) % 2 ? S.first[type] : 1 - S.first[type]] : S.duo ? type : null; const r = ROBOTS[type], q = foe ? STS2[foe] : FOES[S.foes] && FOES[S.foes][type], hp = Math.round((q ? q.hp[0] + Math.floor(rnd(S) * (q.hp[1] - q.hp[0] + 1)) : r.hp) * S.hpX * (S.towers && type !== 'tower' && !/sentinel|relay|breaker|barricade/.test(type) ? S.R.bigHp : 1)); const u = { id: 'r' + S.nextId++, kind: 'robot', type, foe, name: foe ? q.name : r.name, x, y, hp, max: hp, intent: null, set: S.foes, act: null, past: [], str: 0, block: (q && q.shell) || 0, hitX: S.hitX, asleep: !!(q && q.sleeps), artifact: (q && q.artifact) || 0, enraged: false, skills: 0, virus: 0, tagged: false, cracked: 0, weak: 0 }; S.units.push(u); return u; }

function clone(S) { const C = Object.assign({}, S); C.units = S.units.map(u => Object.assign({}, u)); C.traps = S.traps.slice(); C.orbs = S.orbs.slice(); C.kinds = Object.assign({}, S.kinds); C.arrivals = S.arrivals.slice(); return C; }

// ---- Robots choose, then show it ----
function marks(S, r, pos, intent) { if (S.duo) return r.zone ? zoneAt(S, r.zone) : [];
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
const fields = new Map(); // walls never move, so the answer for one space can be kept
function field(S, t) { // steps from every square to t, around whatever stands in the way
  const id = S.arena + HEX + (t.y * N + t.x); if (S.duo && fields.has(id)) return fields.get(id); if (fields.size > 400) fields.clear();
  const d = new Array(N * M).fill(999), q = [t.y * N + t.x]; d[q[0]] = 0;
  for (let i = 0; i < q.length; i++) { const k = q[i], x = k % N, y = (k - x) / N; for (const p of around({ x, y })) { const nk = p.y * N + p.x; if (solid(S, p.x, p.y) || d[nk] < 999) continue; d[nk] = d[k] + 1; q.push(nk); } } if (S.duo) fields.set(id, d); return d;
}
function robotPlan(S, log) { if (S.duo) return duoPlan(S, log);
  const taken = {}, fields = {}; const fieldOf = t => fields[t.id] = fields[t.id] || field(S, t);
  for (const r of robots(S)) {
    const T = ROBOTS[r.type], g = goalOf(S), hs = heroes(S).filter(h => !h.down); r.intent = null; r.tagged = false; if (FOES[S.foes]) { r.act = S.foes === 'spire' ? SPIRE[r.type].next(S, r.past) : kindOf(r).next(S, r, r.past); r.past = [r.act].concat(r.past); } const idle = actOf(r) && !actOf(r).dmg && !actOf(r).tangle;
    const held = hs.find(h => h.held === r.id), spots = [{ x: r.x, y: r.y, d: 0 }].concat(held || r.asleep ? [] : reach(S, r, T.move)); let best = [], top = -1e9;
    const ox = r.x, oy = r.y;
    for (const p of spots) {
      if (p.d && S.arrivals.some(a => a.round <= S.round + 1 && a.x === p.x && a.y === p.y)) continue;
      r.x = p.x; r.y = p.y;
      const its = []; if (r.type === 'leaper') { for (let y = Math.max(0, p.y - T.reach); y <= Math.min(M - 1, p.y + T.reach); y++) for (let x = 0; x < N; x++) { const m = step(p, { x, y }); if (m > 1 && m <= T.reach && !solid(S, x, y)) its.push(wayTo(p, { x, y })); } } else its.push(...ways());
      for (const it of its) {
        let s = 0, any = false; const ms = marks(S, r, r, it); if (!ms.length && !idle) continue;
        for (const m of ms) { const o = at(S, m.x, m.y); if (!o || o.id === r.id) continue;
          if (o.kind === 'hero') { if (o.down) continue; any = true; s += 5; if (r.type === 'grabber' && !hs.some(h => h.id !== o.id && cheb(h, o) <= 1)) s += 2; }
          else if (o.kind === 'robot') s -= 4; else { any = true; s += T.likes === 'goal' ? 8 : 3; } }
        if (!any) { let d = 99; const goalish = T.likes === 'goal' && g; for (const h of goalish ? [g] : hs) { const w = fieldOf(h)[p.y * N + p.x]; for (const m of [p].concat(ms)) d = Math.min(d, w + step(m, h) * .25); } s -= 2 + d; }
        if (p.x === 0 || p.y === 0 || p.x === N - 1 || p.y === M - 1) s -= .5; if (taken[p.y * N + p.x]) s -= 3; s -= p.d * .05;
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
  for (const h of heroes(S)) { h.block = 0; h.hurt = h.hit; h.hit = false; h.done = !!h.down; h.extra = h.thorns = h.walked = h.strT = h.dexT = h.venom = 0; h.cover = null; h.swiped = 0; if (h.held && !get(S, h.held)) h.held = null; }
  for (const h of heroes(S)) if (h.mend) { if (!h.down) { const was = h.hp; h.hp = Math.min(h.max, h.hp + h.mend[0]); log.push({ t: 'heal', id: h.id, n: h.hp - was, hp: h.hp }); } h.mend = h.mend[1] > 1 ? [h.mend[0], h.mend[1] - 1] : null; }
  robotPlan(S, log);
  S.net = 0; S.focusT = 0; for (const u of robots(S)) { u.flank = u.double = u.hits = null; u.swiped = 0; }
  if (S.fumes) for (const u of robots(S)) if (!S.towers || !u.asleep && u.type !== 'tower') if (!shrug(u, log)) u.virus += S.fumes;
  S.decks = Object.assign({}, S.decks);
  for (const h of heroes(S)) {
    const o = S.decks[h.id], d = S.decks[h.id] = { draw: o.draw.slice(), used: o.used.concat(o.hand.filter(c => c.id !== 'dazed' && !CARDS[c.id].retain && !(o.gone || []).includes(c.uid))), hand: o.hand.filter(c => CARDS[c.id].retain), energy: 0 };
    if (o.back) { const i = d.used.findIndex(c => c.uid === o.back); if (i >= 0) d.draw.splice(Math.floor(rnd(S) * (d.draw.length + 1)), 0, d.used.splice(i, 1)[0]); } // goes straight back into the draw pile
    for (const u of o.ret || []) { const i = d.used.findIndex(c => c.uid === u); if (i >= 0) d.hand.push(d.used.splice(i, 1)[0]); }
    if (h.down) continue;
    d.energy = inRange(S, h) ? S.R.boxEnergy : (S.goal === 'box' && S.goalState === 'lost' ? S.R.lostEnergy : S.R.energy);
    d.energy += (h.nextEnergy || 0) + (h.cell || 0); const want = d.hand.length + S.R.hand + (h.nextDraw || 0); h.nextEnergy = h.nextDraw = 0; d.energy += S.cheer || 0;
    while (d.hand.length < want) { if (!d.draw.length) { if (!d.used.length) break; d.draw = shuffle(S, d.used); d.used = []; } d.hand.push(d.draw.pop()); }
  }
  S.cheer = S.watch = 0; for (const u of robots(S)) u.hacked = 0; spot(S); return { S, log };
}

// ---- Doing things ----
function damage(S, u, amt, log, plain) { // plain: virus and drones skip what makes attacks stronger
  if (!u || u.gone || u.down || amt <= 0) return;
  if (u.kind === 'box' || u.kind === 'person') { if (u.struck === S.by) return; u.struck = S.by; u.hp--; log.push({ t: 'hit', id: u.id, n: 1, hp: u.hp }); if (u.hp <= 0) { u.gone = true; S.goalState = 'lost'; log.push({ t: 'lost', id: u.id });
      if (u.kind === 'person' && S.R.neighborEnds) S.over = 'lost'; /* Marc, Jan 1: losing the neighbor loses the match */ } return; }
  if (u.kind === 'robot') { if (!plain && (u.tagged || u.cracked)) amt = Math.floor(amt * 1.5); const rb = plain === 'loss' ? 0 : Math.min(u.block || 0, amt); u.block = (u.block || 0) - rb; amt -= rb; if (rb) log.push({ t: 'block', id: u.id, n: 0, block: u.block }); u.hp -= amt; log.push({ t: 'hit', id: u.id, n: amt, hp: Math.max(0, u.hp) }); if (u.asleep && S.duo) wake(S, u, log); else if (u.asleep && amt > 0) { u.asleep = false; u.act = 'stun'; u.past = []; log.push({ t: 'note', id: u.id, s: 'Woken up' }); } if (u.hp <= 0) { u.gone = true; for (const o of robots(S)) { const k = kindOf(o); if (k && k.ravenous) { if (o.act !== 'stun') o.past = o.past.slice(1); o.act = 'stun'; o.str += k.ravenous; log.push({ t: 'note', id: o.id, s: 'Eats the scrap: hits ' + k.ravenous + ' harder' }); } } for (const h of heroes(S)) if (h.held === u.id) h.held = null; log.push({ t: 'wreck', id: u.id }); if (u.mark) { const c = get(S, 'chris'); if (c && (c.nextEnergy || 0) < 2) { c.nextEnergy = (c.nextEnergy || 0) + 1; log.push({ t: 'note', id: 'chris', s: 'Bounty: +1 point next round' }); } } if (u.type === 'tower') alarm(S, u, log); if (u.set === 'spire' && SPIRE[u.type].spores) { for (const h of heroes(S)) if (!h.down) h.vuln += SPIRE[u.type].spores; log.push({ t: 'note', id: u.id, s: 'Sparks: you all take 50% more' }); } } return; }
  if (plain === 'attack' && u.cover) { const g = get(S, u.cover); if (g && !g.down) { log.push({ t: 'note', id: g.id, s: 'Takes the hit' }); u = g; } } // someone stepped in front
  if (plain === 'attack') { if (u.tank) amt = Math.floor(amt * 1.5); else if (heroes(S).some(h => h.tank && !h.down)) amt = Math.floor(amt / 2); }
  if (u.vuln && plain === 'attack') amt = Math.floor(amt * 1.5); if (u.mode === 'over') amt *= 2; const b = Math.min(u.block, amt); u.block -= b; amt -= b;
  if (amt > 0) { u.hp -= amt; u.hit = true; } log.push({ t: 'hit', id: u.id, n: amt, blocked: b, hp: Math.max(0, u.hp), block: u.block });
  if (plain === 'attack' && u.id === 'dave' && S.towers && (u.rage || 0) < RAGE) u.rage = (u.rage || 0) + 1;
  if (plain === 'attack' && u.thorns && S.acter && !S.acter.gone) damage(S, S.acter, u.thorns, log, true);
  if (u.hp <= 0) { u.hp = 0; u.down = true; u.held = null; u.mode = null; if (S.duo) { u.falls = (u.falls || 0) + 1; if (u.falls >= 3) u.out = true; } log.push({ t: 'down', id: u.id, falls: u.falls }); }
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
const change = (S, id, f) => { S.decks = Object.assign({}, S.decks, { [id]: Object.assign({}, S.decks[id], f(S.decks[id])) }); };
const fresh = S => 'n' + S.nextId++; // a name for a card made during the fight
const ready = S => heroes(S).filter(h => !h.down);
function drawCards(S, id, n) { change(S, id, o => { const d = { draw: o.draw.slice(), used: o.used.slice(), hand: o.hand.slice() }; while (n-- > 0 && d.hand.length < 10) { if (!d.draw.length) { if (!d.used.length) break; d.draw = shuffle(S, d.used); d.used = []; } d.hand.push(d.draw.pop()); } return d; }); }
function hit(S, h, t, c, base, log) { // one blow from an attack card, with everything friends added to it
  let n = deal(S, h, base + (c.cost === 0 ? S.zero : 0) + (t.mark ? 3 : 0) + (h.boom && !h.boomed.includes(t.id) ? h.boom : 0)); if (h.boom && !h.boomed.includes(t.id)) h.boomed.push(t.id); if (t.flank && t.flank !== h.id) n *= 2; if (S.duo && c.range > 1 && half(S, h, t)) { n = Math.floor(n / 2); log.push({ t: 'note', id: t.id, s: 'Behind cover: half' }); } const was = t.hp; damage(S, t, n, log); if (t.spikes && !h.down) { log.push({ t: 'note', id: h.id, s: 'Spikes' }); damage(S, h, t.spikes, log, true); }
  if (h.venom && !t.gone && t.hp < was && !shrug(t, log)) { t.virus += h.venom; log.push({ t: 'note', id: t.id, s: 'Virus ' + t.virus }); }
}
function attacked(S, h, t, log) { t.hits = Object.assign({}, t.hits); t.hits[h.id] = (t.hits[h.id] || 0) + 1; for (const f of heroes(S)) if (f.lurk && f.id !== h.id && !f.down) { f.block += f.lurk; log.push({ t: 'block', id: f.id, n: f.lurk, block: f.block }); } }
function deal(S, h, base) { base = Math.max(0, base + (h.str || 0) + (h.strT || 0)); if (h.weak) return Math.floor(base * .75 * (h.mode === 'over' ? 2 : 1)); if (h.mode === 'over') return base * 2; const m = get(S, 'marc'); return base + (h.id !== 'marc' && m && !m.down && m.mode === 'calm' && m.lead && cheb(m, h) <= 2 ? 2 : 0); }
function sight(S, a, b) { const wall = S.duo ? S.tall : S.blocks; // in the two-point rules only tall things hide you
  if (HEX) { const [ax, ay] = mid(a), [bx, by] = mid(b), L = Math.hypot(bx - ax, by - ay) || 1, side = e => { for (let i = 1; i < 60; i++) { const t = i / 60, p = hexAt(ax + (bx - ax) * t - (by - ay) / L * e, ay + (by - ay) * t + (bx - ax) / L * e); if (inb(p.x, p.y) && wall[p.y * N + p.x]) return false; } return true; }; return side(.02) || side(-.02); } /* a shot along an edge may pass on either side */
  const n = 60; for (let i = 1; i < n; i++) { const t = i / n, px = a.x + (b.x - a.x) * t, py = a.y + (b.y - a.y) * t, x = Math.round(px), y = Math.round(py); if (Math.abs(Math.abs(px - Math.trunc(px)) - .5) < .02 || Math.abs(Math.abs(py - Math.trunc(py)) - .5) < .02) continue; if (wall[y * N + x]) return false; } return true; }
const canHit = (S, h, r, range) => range === 1 ? step(h, r) === 1 : cheb(h, r) <= range && sight(S, h, r);
const shovePower = h => HEROES[h.id].shove + (h.id === 'dave' && h.hurt ? 1 : 0);
// ---- Each hero's own move (always on the table, once a round) and the thing that makes them tick (Marc, Jan 1: each one has to be fun alone) ----
const SIG = { dave: 'throwbot', aaron: 'launch', chris: 'bounty', marc: 'tagin' }, FIXED = { shove: 1, pickup: 1, throwbot: 1, launch: 1, bounty: 1, tagin: 1 }, RAGE = 6, SPIRIT = 5, DRONES = 2, EYE = 8;
// Dave: each robot hit that reaches him, blocked or not, is 1 rage. His next attack spends it all, 2 damage each.
// Marc: every card he hits with or helps with is 1 spirit. At 5, everyone gets 1 more point next round.
function kick(S, it, log) { // does one planned thing, with what it means for the hero who did it
  const h = get(S, it.hero), c = !it.walk && S.towers && cardOf(S, it), boom = h && h.id === 'dave' && c && (c.dmg || c.hits) && h.rage ? h.rage : 0; if (boom) { h.boom = boom * 2; h.boomed = []; h.rage = 0; log.push({ t: 'note', id: h.id, s: 'Rage: +' + h.boom }); }
  const ok = doStep(S, it, log); if (boom) h.boom = 0; if (!ok) { if (boom && !h.boomed.length) h.rage = boom; return ok; }
  if (c && h.id === 'marc' && (c.dmg || c.hits || c.healAll || ['mate', 'friend', 'down', 'sendfriend', 'swap'].includes(c.to))) { S.spirit = (S.spirit || 0) + 1; log.push({ t: 'spirit', id: 'marc', n: S.spirit }); if (S.spirit >= SPIRIT) { S.spirit -= SPIRIT; S.cheer = (S.cheer || 0) + 1; log.push({ t: 'note', id: 'marc', s: 'Everyone: +1 point next round' }); } }
  return ok; }
const shoots = (S, d) => robots(S).filter(r => (!r.asleep || r.type === 'tower') && cheb(r, d) <= 6 && sight(S, d, r)).sort((a, b) => cheb(a, d) - cheb(b, d) || a.hp - b.hp)[0];
function airFire(S, log, n) { for (const d of S.air || []) for (let i = 0; i < n; i++) { const r = shoots(S, d); if (r) { log.push({ t: 'zap', from: d.id, id: r.id }); damage(S, r, Math.max(0, 4 + S.focus + S.focusT), log, true); } } }
const cardOf = (S, it) => FIXED[it.card] ? CARDS[it.card] : CARDS[(S.decks[it.hero].hand.find(c => c.uid === it.card) || {}).id];
// What a card costs right now: pinned arms make attacks cost 1 more, and some cards turn free once played.
const upCost = f => (f.falls || 0) >= 2 ? 2 : 1; // the second time down takes 2 points
const paid = (S, it) => it.card === 'pickup' && S.duo ? upCost(S.units.find(u => u.id === it.id) || {}) : costOf(S, it.hero, it.card);
const costOf = (S, hero, uid) => { const c0 = cardOf(S, { hero, card: uid }), c = S.duo && c0.cost === 3 ? Object.assign({}, c0, { cost: 2 }) : c0, k = S.decks[hero].hand.find(q => q.uid === uid), h = S.units.find(u => u.id === hero); return (k && k.free ? 0 : c.cost) + (S.foes === 'sts2' && h.tangle && attack(c) ? 1 : 0); };
const whenOf = (S, it) => it.walk ? 'move' : cardOf(S, it).when;

const shrug = (t, log) => t.artifact > 0 && (t.artifact--, log.push({ t: 'note', id: t.id, s: 'Shrugged it off' }), true);
// One planned step. Returns false when it could not do what was asked.
function setMode(S, h, m, log) { // Calm, Overclock or neither. Leaving Calm gives 2 energy
  if (h.mode === m) return; if (h.mode === 'calm') h.extra = (h.extra || 0) + 2; h.mode = m; log.push({ t: 'note', id: h.id, s: m === 'calm' ? 'Calm' : m ? 'Overclock' : 'Back to normal' }); if (h.fort) { h.block += h.fort; log.push({ t: 'block', id: h.id, n: h.fort, block: h.block }); }
}
// Aaron's drones, at most 3. L: spark (hits a random robot), F: shield (blocks for Aaron). One too many, and the oldest goes off.
function count(S) { S.drones = S.orbs.filter(o => o === 'L').length; }
function droneUp(S, log, kind) { if (S.orbs.length >= 3) goOff(S, S.orbs.shift(), log); S.orbs.push(kind || 'L'); count(S); }
function goOff(S, kind, log) { if (kind === 'F') { const a = heroes(S).find(h => h.id === 'aaron'); if (a && !a.down) { const n = Math.max(0, 5 + S.focus + S.focusT); a.block += n; log.push({ t: 'block', id: a.id, n, block: a.block }); } } else if (!S.peek) droneHit(S, 8, log, 'Drone'); }
function doStep(S, it, log) {
  const h = get(S, it.hero); if (!h || h.down) return false;
  if (it.walk) { if (h.held) return false; let to = it; if (!free(S, it.x, it.y)) { if (!S.towers) return false; to = reach(S, h, WALK * 2).filter(p => cheb(p, it) <= 2).sort((a, b) => cheb(a, it) - cheb(b, it) || a.d - b.d)[0]; if (!to) return false; } const was = { x: h.x, y: h.y }; h.x = to.x; h.y = to.y; log.push({ t: 'move', id: h.id, x: h.x, y: h.y }); if (S.duo) { leaving(S, h, was, log); if (!h.down) fetch(S, h, log); } return true; }
  const c0 = cardOf(S, it); if (S.duo && c0.to === 'robot' && c0.range === 1) { const t = runUp(S, h, it.id && get(S, it.id), it.at, log); if (h.down) return false; if (t) it = Object.assign({}, it, { id: t.id }); }
  const c = cardOf(S, it), id = FIXED[it.card] ? it.card : Object.keys(CARDS).find(k => CARDS[k] === c); let t = it.id && get(S, it.id);
  log.push({ t: 'card', id: h.id, card: id, to: it.id });
  if (skill(c) && id !== 'pickup' && id !== 'shove') for (const r of robots(S)) if (r.enraged && ++r.skills % 2 === 0) { r.str++; log.push({ t: 'note', id: r.id, s: 'Angrier' }); } // Enrage is 2 per Skill for one player; four players share it, so half a point each
  const block = (u, n, own) => { if (!own) n = Math.max(0, n + (h.dex || 0) + (h.dexT || 0)); if (!own && h.frail) n = Math.floor(n * .75); u.block += n; log.push({ t: 'block', id: u.id, n, block: u.block }); if (h.beacon && u === h && n > 1) for (const f of heroes(S)) if (f !== h && !f.down) { f.block += Math.floor(n / 2); log.push({ t: 'block', id: f.id, n: Math.floor(n / 2), block: f.block }); } };
  const spoiled = () => { block(h, S.R.brace, 1); log.push({ t: 'spoiled', id: h.id }); return false; };
  if (c.once || S.duo && c.cost === 3) { const d = S.decks[h.id]; S.decks = Object.assign({}, S.decks, { [h.id]: Object.assign({}, d, { gone: (d.gone || []).concat(it.card) }) }); }
  if (c.back) { const d = S.decks[h.id]; S.decks = Object.assign({}, S.decks, { [h.id]: Object.assign({}, d, { back: it.card }) }); }
  const near = () => robots(S).filter(r => canHit(S, h, r, c.range));
  if (c.gen) return general(S, h, t, c, id, it, log, { block, spoiled, near });
  switch (id) {
    case 'lendarmor': if (!t || t.down) return spoiled(); h.hp = Math.max(1, h.hp - 1); h.hit = true; log.push({ t: 'hit', id: h.id, n: 1, hp: h.hp, block: h.block }); block(t, h.block, 1); return true;
    case 'fireup': if (!t || t.down) return spoiled(); t.str += 5; log.push({ t: 'note', id: t.id, s: 'Hits +5, all fight' }); return true;
    case 'bigtarget': h.tank = 1; log.push({ t: 'note', id: h.id, s: 'Big Target' }); return true;
    case 'takehit': block(h, c.block); if (t && !t.down) { t.cover = h.id; log.push({ t: 'note', id: t.id, s: 'Covered by ' + h.name }); } return true;
    case 'surge': for (const f of ready(S)) { f.extra = (f.extra || 0) + 2; log.push({ t: 'note', id: f.id, s: '+2 energy' }); } return true;
    case 'powercell': if (!t || t.down) return spoiled(); t.cell = (t.cell || 0) + 1; log.push({ t: 'note', id: t.id, s: '+1 energy a round' }); return true;
    case 'shieldnet': S.net = 1; droneUp(S, log, 'F'); droneUp(S, log, 'F'); log.push({ t: 'note', id: h.id, s: '2 shield drones up' }); return true;
    case 'freebies': S.zero += 3; log.push({ t: 'note', id: h.id, s: 'Free attacks +3' }); return true;
    case 'huddle': for (const f of ready(S)) { drawCards(S, f.id, 2); log.push({ t: 'note', id: f.id, s: '2 more cards' }); } return true;
    case 'knivesall': for (const f of ready(S)) { change(S, f.id, d => ({ hand: d.hand.concat([0, 1].map(() => ({ uid: fresh(S), id: 'shiv' }))) })); log.push({ t: 'note', id: f.id, s: '2 knives' }); } return true;
    case 'toxictips': if (!t || t.down) return spoiled(); t.venom = (t.venom || 0) + 3; log.push({ t: 'note', id: t.id, s: 'Toxic hits' }); return true;
    case 'smoke': if (!t || t.down) return spoiled(); t.dexT = (t.dexT || 0) + 6; log.push({ t: 'note', id: t.id, s: 'Blocks +6' }); return true;
    case 'coordinate': if (!t || t.down) return spoiled(); t.strT = (t.strT || 0) + 5; log.push({ t: 'note', id: t.id, s: 'Hits +5' }); return true;
    case 'flanking': if (!t) return spoiled(); t.flank = h.id; log.push({ t: 'note', id: t.id, s: 'Flanked' }); return true;
    case 'believe': if (!t || t.down) return spoiled(); t.extra = (t.extra || 0) + 2; log.push({ t: 'note', id: t.id, s: '+2 energy' }); return true;
    case 'glacier': block(h, c.block); droneUp(S, log, 'F'); droneUp(S, log, 'F'); return true;
    case 'lurker': h.lurk = (h.lurk || 0) + 1; log.push({ t: 'note', id: h.id, s: 'Lurker' }); return true;
    case 'lift': if (!t || t.down) return spoiled(); block(t, c.block); return true;
    case 'rally': for (const f of heroes(S)) if (!f.down && f !== h) block(f, c.block); block(h, c.block); return true;
    case 'beacon': h.beacon = 1; log.push({ t: 'note', id: h.id, s: 'Beacon of Hope' }); return true;
    case 'mimic': if (!t || t.down) return spoiled(); block(h, t.block, 1); return true;
    case 'powerup': h.str += 2; log.push({ t: 'note', id: h.id, s: 'Hits +2' }); return true;
    case 'quickfeet': h.dex += 2; log.push({ t: 'note', id: h.id, s: 'Blocks +2' }); return true;
    case 'steelmind': h.fort = (h.fort || 0) + 4; log.push({ t: 'note', id: h.id, s: 'Steel Mind' }); return true;
    case 'upgrade': S.focus++; log.push({ t: 'note', id: h.id, s: 'Drones +1' }); return true;
    case 'swarm': S.swarm = 1; droneUp(S, log); droneUp(S, log); log.push({ t: 'note', id: h.id, s: '2 drones up' }); return true;
    case 'leaky': S.fumes += 2; log.push({ t: 'note', id: h.id, s: 'Leaky Virus' }); return true;
    case 'hotplating': h.thorns = (h.thorns || 0) + 4; block(h, c.block); return true;
    case 'battery': h.nextEnergy = (h.nextEnergy || 0) + 1; block(h, c.block); return true;
    case 'resetguard': block(h, c.block); setMode(S, h, null, log); return true;
    case 'outbreak': if (!t || !t.virus) return spoiled(); t.virus *= 2; log.push({ t: 'note', id: t.id, s: 'Virus ' + t.virus }); return true;
    case 'lowkick': block(h, c.block); if (t && (!S.duo || step(h, t) === 1) && !shrug(t, log)) { t.weak += c.weak; log.push({ t: 'note', id: t.id, s: 'Hits weaker' }); } return true;
    case 'wideswing': case 'scatter': { const all = near(); if (!all.length) return spoiled(); for (let i = 0; i < (c.times || 1); i++) for (const r of all) if (!r.gone) hit(S, h, r, c, c.dmg, log); for (const r of all) attacked(S, h, r, log); return true; }
    case 'lastresort': if (!near().length) return spoiled(); if (!S.peek) for (let i = 0; i < c.times; i++) { const a = near(); if (a.length) hit(S, h, a[Math.floor(rnd(S) * a.length)], c, c.dmg, log); } return true;
    case 'swap': { if (!t || t.down) return spoiled(); const a = { x: h.x, y: h.y }; letGo(S, h, log); letGo(S, t, log); h.x = t.x; h.y = t.y; t.x = a.x; t.y = a.y; log.push({ t: 'move', id: h.id, x: h.x, y: h.y }, { t: 'move', id: t.id, x: t.x, y: t.y }); return true; }
    case 'moveout': if (!t || t.down || t.held || !free(S, it.x, it.y)) return spoiled(); t.x = it.x; t.y = it.y; log.push({ t: 'move', id: t.id, x: t.x, y: t.y }); return true;
    case 'holdsteady': block(h, c.block); setMode(S, h, 'calm', log); return true;
    case 'sparkup': droneUp(S, log); log.push({ t: 'note', id: h.id, s: 'Drone up' }); return true;
    case 'doubletap': { if (!S.orbs.length) return spoiled(); const k = S.orbs.shift(); count(S); goOff(S, k, log); goOff(S, k, log); return true; }
    case 'rollaway': block(h, c.block); return true;
    case 'shield': case 'digin': case 'guard': case 'plating': block(h, c.block); return true;
    case 'widestance': for (const f of heroes(S)) if (!f.down && cheb(f, h) <= 1) block(f, c.block); return true;
    case 'runhot': h.hp = Math.max(1, h.hp - 3); h.hit = true; h.extra = (h.extra || 0) + 2; log.push({ t: 'hit', id: h.id, n: 3, hp: h.hp, block: h.block }); return true;
    case 'static': case 'coverme': case 'dropprone': block(t && !t.down ? t : h, c.block); return true;
    case 'spark': S.spark++; log.push({ t: 'note', id: h.id, s: 'Spark drone up' }); return true;
    case 'guarddrone': S.guard++; log.push({ t: 'note', id: h.id, s: 'Guard drone up' }); return true;
    case 'rewire': if (!t) return spoiled(); t.intent = HEX ? { dx: it.dx, dy: it.dy, q: it.q, r: it.r } : { dx: it.dx, dy: it.dy }; log.push({ t: 'aim', id: t.id }); return true;
    case 'tag': if (!t) return spoiled(); t.tagged = true; log.push({ t: 'note', id: t.id, s: 'Tagged' }); return true;
    case 'virus': if (!t) return spoiled(); if (shrug(t, log)) return true; t.virus += c.virus; log.push({ t: 'note', id: t.id, s: 'Virus ' + t.virus }); return true;
    case 'snare': if (!free(S, it.x, it.y)) return spoiled(); S.traps.push({ x: it.x, y: it.y }); log.push({ t: 'trap', x: it.x, y: it.y }); return true;
    case 'steady': h.lead = true; block(h, c.block); setMode(S, h, 'calm', log); return true;
    case 'overclock': setMode(S, h, 'over', log); return true;
    case 'pickup': if (S.duo) { const f = heroes(S).find(q => q.id === it.id); if (!f || !f.down || f.out) return spoiled(); const ps = sides(S, h, f), p = it.at && ps.find(q => q.x === it.at.x && q.y === it.at.y) || ps.sort((a, b) => a.d - b.d)[0]; if (!p) return spoiled(); if (p.d) { const was = { x: h.x, y: h.y }; h.x = p.x; h.y = p.y; log.push({ t: 'move', id: h.id, x: h.x, y: h.y, run: 1 }); leaving(S, h, was, log); if (h.down) return false; } f.down = false; f.block = 0; f.hp = Math.ceil(f.max * S.R.upAt); log.push({ t: 'up', id: f.id, hp: f.hp }); return true; }
    { const f = heroes(S).find(q => q.id === it.id); if (!f || !f.down || step(f, h) !== 1) return spoiled(); f.down = false; f.hp = S.R.pickupHp; log.push({ t: 'up', id: f.id, hp: f.hp }); return true; }
    case 'shove': case 'rigkick': {
      let ok = true; if (!t || step(t, h) !== 1) { ok = false; t = robots(S).find(r => step(r, h) === 1); if (!t) return spoiled(); }
      const w = wayTo(h, t); if (id === 'rigkick') damage(S, t, deal(S, h, c.dmg), log); push(S, t, w, id === 'rigkick' ? c.push : shovePower(h), log); return ok;
    }
    default: { // plain hits
      let ok = true; if (!t || !canHit(S, h, t, c.range)) { ok = false; t = robots(S).filter(r => canHit(S, h, r, c.range)).sort((a, b) => cheb(a, h) - cheb(b, h))[0]; if (!t) return spoiled(); }
      const base = c.hits === 'block' ? h.block : c.hits === 'drones' ? 5 : c.dmgHurt && h.hurt ? c.dmgHurt : c.dmg + (id === 'theball' ? (S.decks[h.id].hand.find(k => k.uid === it.card) || {}).plus || 0 : 0) + (id === 'gangup' ? 5 * Object.keys(t.hits || {}).reduce((n, k) => n + (k === h.id ? 0 : t.hits[k]), 0) : 0), twice = t.double && t.double !== h.id ? 2 : 1, A = actOf(t), was = t.hp, threat = !t.asleep && (!A || A.dmg);
      if (twice > 1) { t.double = null; log.push({ t: 'note', id: t.id, s: 'Tag Team: twice' }); }
      for (let i = 0; i < twice * (c.hits === 'drones' ? S.orbs.length : c.times || 1); i++) if (!t.gone) hit(S, h, t, c, base, log); attacked(S, h, t, log);
      if (c.plusBlock) block(h, c.plusBlock); if (c.drones) droneUp(S, log); if (c.orb) droneUp(S, log, c.orb); if (id === 'tagteam') t.double = h.id; if (id === 'knockdown') t.flank = h.id;
      if (id === 'outrage') for (const f of heroes(S)) change(S, f.id, d => ({ used: d.used.concat({ uid: fresh(S), id: 'outrage' }) }));
      if (id === 'theball') { const all = heroes(S).filter(f => f !== h && !f.down), f = all[Math.floor(rnd(S) * all.length)] || h, ball = { uid: fresh(S), id: 'theball', plus: ((S.decks[h.id].hand.find(k => k.uid === it.card) || {}).plus || 0) + 10 }; change(S, h.id, d => ({ gone: (d.gone || []).concat(it.card) })); change(S, f.id, d => f.done ? { draw: d.draw.concat(ball) } : { hand: d.hand.concat(ball) }); log.push({ t: 'note', id: f.id, s: 'Got the Ball: ' + (10 + ball.plus) }); } if (id === 'biggame') h.nextDraw = (h.nextDraw || 0) + 2; if (id === 'crash' && t.gone) h.extra = (h.extra || 0) + 3; if (id === 'hitcover') { const n = was - Math.max(0, t.hp); if (n > 0) block(h, n, 1); }
      if (c.mode !== undefined) setMode(S, h, c.mode, log); if (id === 'readmove' && threat) setMode(S, h, 'calm', log);
      if ((c.cracked || c.weak) && !t.gone && shrug(t, log)) return ok; if (c.cracked && !t.gone) { t.cracked += c.cracked; log.push({ t: 'note', id: t.id, s: 'Cracked open' }); } if (c.weak && !t.gone) { t.weak += c.weak; log.push({ t: 'note', id: t.id, s: 'Jammed' }); }
      return ok;
    }
  }
}
// The cards marked gen: a cost, hits, things that stick to the robots, then what you get. In that order.
// Thrown straight away from whoever did it. Whatever it hits, and the robot itself, take 8. The giant only goes 1.
function toss(S, h, t, n, log) { const w = wayTo(h, t); if (t.type === 'bulwark') n = 1; for (let i = 0; i < n; i++) { const { x, y } = ahead(t, w, 1), o = inb(x, y) && at(S, x, y); if (!inb(x, y) || solid(S, x, y) || o) { if (!o || o.kind === 'robot') { log.push({ t: 'bump', id: t.id, x, y }); damage(S, t, 8, log, true); if (o) damage(S, o, 8, log, true); } return; } t.x = x; t.y = y; log.push({ t: 'move', id: t.id, x, y, slide: 1 }); if (sprung(S, t, log)) return; } }
function general(S, h, t, c, id, it, log, { block, spoiled, near }) {
  if (id === 'launch') { const list = (S.air || []).slice(), d = { id: 'air' + fresh(S), kind: 'air', x: it.x, y: it.y }; if (list.length >= DRONES) { const old = list.sort((a, b) => cheb(b, h) - cheb(a, h)).shift(); d.id = old.id; } S.air = list.concat(d); log.push({ t: 'launch', id: h.id, air: S.air }); return true; }
  if (id === 'bounty') { if (!t || !canHit(S, h, t, c.range)) return spoiled(); for (const r of S.units) if (r.mark) r.mark = 0; t.mark = 1; log.push({ t: 'mark', id: t.id }); return true; }
  if (id === 'tagin') { const f = heroes(S).find(q => q.id === it.id); if (!f || f.down) return spoiled(); f.extra = (f.extra || 0) + 1; f.strT += 3; log.push({ t: 'note', id: f.id, s: '+1 point, hits +3' }); return true; }
  if (id === 'comeget') { block(h, c.block); let n = 0; for (const r of robots(S)) if (!r.asleep && r.aim && cheb(r, h) <= 8) { r.aim = h.id; n++; if (r.zone) r.zone = { x: h.x, y: h.y }; } log.push({ t: 'note', id: h.id, s: n ? n + ' come for Dave' : 'Nobody is listening' }); return true; }
  if (id === 'hackbot') { if (!t || !canHit(S, h, t, c.range) || t.type === 'tower') return spoiled(); t.hacked = 1; t.zone = null; log.push({ t: 'note', id: t.id, s: 'On your side' }); return true; }
  if (id === 'overtime') { if (!(S.air || []).length) return spoiled(); airFire(S, log, 2); return true; }
  if (id === 'dronebomb') { if (!(S.air || []).length) return spoiled(); for (const d of S.air) { log.push({ t: 'boom', id: h.id, x: d.x, y: d.y }); for (const r of robots(S)) if (cheb(r, d) <= 2) damage(S, r, 12, log, true); } S.air = []; log.push({ t: 'launch', id: h.id, air: [] }); return true; }
  if (id === 'outbreak') { const sick = robots(S).filter(r => r.virus && cheb(r, h) <= SIGHT); if (!sick.length) return spoiled(); for (const r of sick) damage(S, r, r.virus * 2, log, 'loss'); return true; }
  if (id === 'lookout') { S.watch = (S.watch || 0) + 3; log.push({ t: 'note', id: h.id, s: 'On the lookout' }); return true; }
  let ok = true, ts = []; const held = S.decks[h.id].hand.find(k => k.uid === it.card) || {}, note = (u, s) => log.push({ t: 'note', id: u.id, s });
  if (c.to === 'robot') { if (!t || !canHit(S, h, t, c.range)) { ok = false; t = near().sort((a, b) => cheb(a, h) - cheb(b, h))[0]; if (!t) return spoiled(); } ts = [t]; } else if (c.to === 'near') { ts = near(); if (!ts.length) return spoiled(); } else if (c.every) ts = robots(S); if (S.towers && (c.every || c.to === 'near')) ts = ts.filter(r => cheb(r, h) <= SIGHT && (r.seen !== false || cheb(r, h) <= 5));
  if (c.sweep && t) ts = [t].concat(robots(S).filter(r => r !== t && step(r, h) === 1)); if (c.spread && t) ts = robots(S).filter(r => cheb(r, t) <= c.spread); if (c.chain && t) { let last = t; for (let i = 0; i < c.chain; i++) { const nx = robots(S).filter(r => !ts.includes(r) && cheb(r, last) <= 4 && sight(S, last, r)).sort((a, b) => cheb(a, last) - cheb(b, last))[0]; if (!nx) break; ts.push(nx); last = nx; } }
  const health = () => ts.reduce((n, r) => n + Math.max(0, r.hp), 0), before = c.drain ? health() : 0, heal = (u, n) => { if (!u || u.down || n <= 0) return; const was = u.hp; u.hp = Math.min(u.max, u.hp + n); log.push({ t: 'heal', id: u.id, n: u.hp - was, hp: u.hp }); };
  if (c.lose) { const n = Math.min(c.lose, h.hp - 1); h.hp -= n; h.hit = true; log.push({ t: 'hit', id: h.id, n, hp: h.hp, block: h.block }); }
  const plays = t && c.dmg && t.double && t.double !== h.id ? 2 : 1, A = t && actOf(t), aims = t && !!(A && A.dmg); if (plays > 1) { t.double = null; note(t, 'Tag Team: twice'); }
  for (let p = 0; p < plays; p++) {
    if (c.dmg) { const k = held.free ? Object.assign({}, c, { cost: 0 }) : c, n = c.dmg + (held.plus || 0) + (c.far ? cheb(h, t) : 0) + (id === 'pileon' ? 5 * ((t.cracked > 0) + (t.weak > 0) + (t.virus > 0)) : 0), times = (c.times || 1) * (id === 'takeapart' && t.cracked ? 2 : 1), was = t && t.hp;
      for (let i = 0; i < times; i++) for (const r of ts) if (!r.gone) hit(S, h, r, k, n, log); for (const r of ts) attacked(S, h, r, log);
      const did = t ? was - Math.max(0, t.hp) : 0; if (c.leech && did > 0) block(h, did, 1); if (id === 'followthrough' && did > 0) for (const r of robots(S)) if (r !== t && cheb(r, h) <= 4) damage(S, r, did, log, true);
      if (id === 'dronestorm') for (const o of S.orbs) if (o === 'L' && !t.gone) { note(t, 'Spark drone'); damage(S, t, Math.max(0, 3 + S.focus + S.focusT), log, true); } }
    if (c.toss && t && !t.gone) toss(S, h, t, c.toss, log); if (c.refund && t.gone) { h.extra = (h.extra || 0) + 1; note(h, 'Point back'); }
    for (const r of ts) if (!r.gone) { if (c.cracked && !shrug(r, log)) { r.cracked += c.cracked; note(r, 'Takes 50% more'); } if (c.weak && (id !== 'blindit' || aims) && !shrug(r, log)) { r.weak += c.weak; note(r, 'Hits weaker'); } if (c.virus && !shrug(r, log)) { r.virus += c.virus; note(r, 'Virus ' + r.virus); } if (c.sap && !shrug(r, log)) { r.strT = (r.strT || 0) - c.sap; note(r, 'Hits for ' + c.sap + ' less'); } }
  }
  if (c.drain) heal(h, before - health()); if (c.feed && t && t.gone) heal(h, c.feed); if (c.heal) heal(c.to === 'self' ? h : heroes(S).find(f => f.id === it.id), c.heal); if (c.healAll) for (const f of heroes(S)) heal(f, c.healAll); if (c.mend) { const f = heroes(S).find(q => q.id === it.id); if (f && !f.down) { f.mend = [c.mend, 3]; note(f, 'Patch drone'); } } if (c.draw) h.nextDraw = (h.nextDraw || 0) + c.draw;
  if (c.block || c.plusBlock) block(h, c.block || c.plusBlock); if (c.strT) { h.strT += c.strT; note(h, 'Hits +' + c.strT); } if (c.str) { h.str += c.str; note(h, 'Hits +' + c.str); } if (c.dex) { h.dex += c.dex; note(h, 'Blocks +' + c.dex); }
  if (c.focusT) S.focusT += c.focusT; for (const o of c.orbs || '') droneUp(S, log, o);
  const mine = f => change(S, h.id, d => ({ hand: d.hand.map(k => k.uid === it.card ? Object.assign({}, k, f) : k) }));
  if (c.grow) mine({ plus: (held.plus || 0) + c.grow }); if (c.free) mine({ free: 1 }); if (c.ret) change(S, h.id, d => ({ ret: (d.ret || []).concat(it.card) }));
  const put = k => change(S, h.id, d => ({ used: d.used.concat({ uid: fresh(S), id: k }) })); if (c.copy) put(id); if (c.junk) { put(c.junk); note(h, c.junk === 'clog' ? 'Clog added' : 'Dead card added'); }
  return ok;
}
// A drone hits a random robot for 8 as it burns out. While planning, nobody knows which one yet.
function droneHit(S, n, log, s) { let rs = robots(S); if (S.towers) { const a = heroes(S).find(h => h.id === 'aaron'); rs = rs.filter(r => !r.asleep && cheb(r, a) <= 9); } if (!rs.length) return; for (const r of S.swarm ? rs : [rs[Math.floor(rnd(S) * rs.length)]]) { log.push({ t: 'note', id: r.id, s }); damage(S, r, Math.max(0, n + S.focus + S.focusT), log, true); } }
const hitOf = r => { const a = actOf(r); return Math.floor((a ? (a.dmg ? Math.max(0, a.dmg + r.str + (r.strT || 0)) : 0) : ROBOTS[r.type].dmg) * (r.weak ? .75 : 1) * (r.hitX || 1)); };
function robotAct(S, r, log) { S.by = S.round + r.id; S.acter = r; log.push({ t: 'turn', id: r.id });
  if (r.virus) { const v = r.virus--; log.push({ t: 'note', id: r.id, s: 'Virus' }); damage(S, r, v, log, 'loss'); if (r.gone) return; }
  const A = actOf(r) || {}, Q = kindOf(r);
  if (A.enrage) { r.enraged = true; log.push({ t: 'note', id: r.id, s: 'Enraged by every Skill' }); }
  if (A.all) for (const h of heroes(S)) if (!h.down) { // moves that only weaken you hit everybody, like in that game's co-op
    if (A.all === 'vuln') { h.vuln += A.n; log.push({ t: 'note', id: h.id, s: 'Takes 50% more' }); } else if (A.all === 'frail') { h.frail = (h.frail || 0) + A.n; log.push({ t: 'note', id: h.id, s: 'Blocks 25% less' }); } else if (A.all === 'drain') { h.str--; h.dex--; log.push({ t: 'note', id: h.id, s: '1 weaker, 1 less block' }); } else { const d = S.decks[h.id]; S.decks = Object.assign({}, S.decks, { [h.id]: Object.assign({}, d, { used: d.used.concat([0, 1].map(i => ({ uid: 'z' + S.round + r.id + i, id: 'dazed' }))) }) }); log.push({ t: 'note', id: h.id, s: '2 dead cards' }); } }
  if (r.asleep && Q.shell) r.block = Q.shell;
  if (A.spikes) { r.spikes = A.spikes; log.push({ t: 'note', id: r.id, s: 'Spikes out' }); }
  if (A.str && !A.after) { r.str += A.str; log.push({ t: 'note', id: r.id, s: 'Hits ' + A.str + ' harder' }); } if (A.block) { r.block = S.duo ? (r.block || 0) + A.block : A.block; log.push({ t: 'block', id: r.id, n: A.block, block: r.block }); }
  if (A.share) for (const o of robots(S)) if (o !== r && o.type !== 'tower' && !o.asleep && cheb(o, r) <= 2) { o.block = (o.block || 0) + A.share; log.push({ t: 'block', id: o.id, n: A.share, block: o.block }); }
  if (S.duo) return duoAct(S, r, A, log);
  if (!r.intent || (r.act && !A.dmg && !A.tangle)) return; const T = Object.assign({}, ROBOTS[r.type], { dmg: hitOf(r) }), it = r.intent,
    hurt = o => { if (A.tangle) { if (o.kind === 'hero' && !o.down) { o.tangle = 2; log.push(r.foe ? { t: 'note', id: o.id, s: 'Arms pinned: attacks cost 1 more' } : { t: 'held', id: o.id }); } if (!A.dmg) return; } for (let i = 0; i < (A.times || 1); i++) damage(S, o, T.dmg, log, 'attack'); if (o.kind === 'hero' && !o.down) { if (A.weak) o.weak += A.weak; if (A.vuln) o.vuln += A.vuln; } else if (o.kind === 'robot' && !o.gone) { if (A.weak) o.weak += A.weak; if (A.vuln) o.cracked += A.vuln; } }, ms = marks(S, r); log.push({ t: 'act', id: r.id, marks: ms });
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
// ---- The two-point fight. Both sides: two points, a close-up attack includes the run, leaving an enemy's side gives it a free hit, low things halve a shot, tall things hide you. ----
const WALK = 5, RUN = 6, GUN = 7, FREE = 6, ROCKET = 10, TALL = ['house', 'shop', 'van', 'school', 'bus', 'container', 'home', 'store', 'shed', 'board', 'freezer', 'truck'], SIGHT = 12, OPEN = ['lamp', 'water', 'sign', 'mailbox', 'hydrant', 'post'], NEAR = 8, SEE = 9;
// What a tower calls depends on how you are doing, so most games end close: strong when the four of you are healthy, weak when you are hurt (like the "director" in Left 4 Dead).
const CALLS = [[['sentinel'], ['relay']], [['sentinel', 'sentinel'], ['ranger'], ['sentinel', 'relay'], ['breaker'], ['sentinel', 'patrol']], [['breaker', 'sentinel', 'sentinel'], ['patrol', 'ranger'], ['breaker', 'relay', 'sentinel'], ['barricade', 'patrol', 'ranger']]];
const fitness = S => heroes(S).reduce((n, h) => n + (h.down ? 0 : h.hp), 0) / heroes(S).reduce((n, h) => n + h.max, 0);
const DUO = { breaker: 1, barricade: 1, sentinel: 1, relay: 1, tower: 1, ranger: 1, patrol: 1, bulwark: 1 }, SWAP = { leaper: 'ranger', trimmer: 'patrol', grabber: 'patrol', hauler: 'bulwark' };
Object.assign(ROBOTS, { breaker: { name: 'Breaker', hp: 24, dmg: 9, move: WALK, reach: RUN, likes: 'hero', does: 'Runs up and hits hard. Its slam knocks you back 2.' }, barricade: { name: 'Barricade', hp: 30, dmg: 7, move: WALK, reach: RUN, likes: 'hero', does: 'Shields every robot within 2 of it, then shoves. Wreck it first.' }, sentinel: { name: 'Sentinel', hp: 10, dmg: 5, move: WALK, reach: RUN, likes: 'hero', does: 'Weak on its own. Comes in packs.' }, relay: { name: 'Relay', hp: 12, dmg: 5, move: WALK, reach: GUN, likes: 'hero', does: 'Shoots from its arm. Every third shot makes you take 50% more.' }, tower: { name: 'Signal tower', hp: 60, dmg: 0, move: 0, reach: 0, likes: 'hero', does: 'Calls a new robot every third round. Wreck two of the three to win.' }, ranger: { name: 'Ranger', look: 'leaper', hp: 20, dmg: 14, move: WALK, reach: GUN, likes: 'hero', does: 'Shoots one hero, every other round.' }, patrol: { name: 'Patrol', look: 'grabber', hp: 45, dmg: 11, move: WALK, reach: GUN, likes: 'hero', does: 'Shoots one hero: a big shot, then a burst.' }, bulwark: { name: 'Bulwark', look: 'hauler', hp: 82, dmg: 9, move: WALK, reach: RUN, likes: 'hero', does: 'Runs up and punches. Every other round it fires a rocket at the red ground.' } });
const zoneAt = (S, z) => [{ x: z.x, y: z.y }].concat(around(z).filter(p => inb(p.x, p.y) && !S.tall[p.y * N + p.x]));
function half(S, a, b) { // is b crouched behind something low, on the side the shot comes from?
  if (step(a, b) <= 1) return false; const P = p => HEX ? mid(p) : [p.x, p.y], [bx, by] = P(b), [ax, ay] = P(a), L = Math.hypot(ax - bx, ay - by);
  return around(b).some(n => { if (!inb(n.x, n.y) || !(S.low[n.y * N + n.x] || S.tall[n.y * N + n.x])) return false; const [nx, ny] = P(n); return ((nx - bx) * (ax - bx) + (ny - by) * (ay - by)) / (L * Math.hypot(nx - bx, ny - by)) > (HEX ? .8 : .64); }); }
const foesOf = (S, u) => u.kind === 'hero' ? robots(S).filter(r => !r.asleep && r.type !== 'tower') : ready(S);
function wake(S, r, log) { for (const o of robots(S)) if (o === r || r.group && o.group === r.group && o.asleep) { o.asleep = false; o.act = null; log.push({ t: 'wake', id: o.id }); } }
function alarm(S, t, log) { // a tower falls: the closest group still on guard comes looking for you
  const r = robots(S).filter(o => o.asleep).sort((a, b) => cheb(a, t) - cheb(b, t))[0]; if (!r) return; wake(S, r, log); log.push({ t: 'alarm', id: t.id }); }
// ---- What you can see ---- Any hero on their feet sees 12 hexes, not through tall things.
function clear(S, a, b) { const [ax, ay] = mid(a), [bx, by] = mid(b), n = Math.ceil(Math.hypot(bx - ax, by - ay) * 2.5); for (let i = 1; i < n; i++) { const t = i / n, p = hexAt(ax + (bx - ax) * t + .011, ay + (by - ay) * t + .007), k = p.y * N + p.x; if (S.tall[k] && !(p.x === b.x && p.y === b.y)) return false; } return true; }
function sees(S, units, air) { const out = new Uint8Array(N * M); for (const h of (units || ready(S)).concat(air || S.air || [])) { if (h.kind !== 'hero' && h.kind !== 'air' || h.down) continue; const SIGHT = h.kind === 'air' ? EYE : 12; for (let y = Math.max(0, h.y - SIGHT); y <= Math.min(M - 1, h.y + SIGHT); y++) for (let x = Math.max(0, h.x - SIGHT - 1); x <= Math.min(N - 1, h.x + SIGHT + 1); x++) { const k = y * N + x; if (!out[k] && cheb(h, { x, y }) <= SIGHT && clear(S, h, { x, y })) out[k] = 1; } } return out; }
function spot(S) { if (!S.towers) return; const v = sees(S); S.units = S.units.map(u => u.kind === 'robot' && u.type !== 'tower' ? Object.assign({}, u, { seen: !!v[u.y * N + u.x] }) : u); }
// The fight as the players know it: robots nobody can see are left out. Plans and forecasts are made on this, so they never give a hidden robot away.
const view = S => S.towers ? Object.assign({}, S, { units: S.units.filter(u => u.kind !== 'robot' || u.type === 'tower' || u.seen), arrivals: [] }) : S;
const alone = (S, p) => S.towers ? !robots(S).some(r => r.type !== 'tower' && cheb(r, p) <= NEAR) : false; // nobody near: a walk goes twice as far
function fetch(S, h, log) { if (!S.items) return; const i = S.items.find(q => q.x === h.x && q.y === h.y); if (!i) return; S.items = S.items.filter(q => q !== i); if (i.kind === 'aid') h.hp = Math.min(h.max, h.hp + 12); else h.nextEnergy = (h.nextEnergy || 0) + 2; log.push({ t: 'item', id: h.id, item: i.id, kind: i.kind, hp: h.hp }); }
const free1 = (S, u, from, to) => foesOf(S, u).filter(f => step(f, from) === 1 && step(f, to) !== 1 && !f.swiped); // who gets a free hit if u goes from here to there
function leaving(S, u, from, log) { for (const f of free1(S, u, from, u)) { if (u.down || u.gone) return; f.swiped = 1; log.push({ t: 'swipe', id: f.id, to: u.id }); damage(S, u, FREE, log, u.kind === 'hero' ? 'attack' : undefined); } }
const sides = (S, u, t, n) => (step(u, t) === 1 ? [{ x: u.x, y: u.y, d: 0 }] : []).concat(reach(S, u, n || RUN).filter(p => step(p, t) === 1));
function runUp(S, h, t, want, log) { // run to the chosen side of the robot; if that is taken, the nearest open side; if the robot is gone, the nearest one in reach
  let ps = t ? sides(S, h, t) : []; if (!ps.length) { let best = null; for (const r of robots(S)) for (const p of sides(S, h, r)) if (!best || p.d < best.d) { best = p; t = r; ps = [p]; } if (!best) return null; want = null; }
  const p = want && ps.find(q => q.x === want.x && q.y === want.y) || ps.sort((a, b) => a.d - b.d)[0];
  if (p.d) { const was = { x: h.x, y: h.y }; h.x = p.x; h.y = p.y; log.push({ t: 'move', id: h.id, x: h.x, y: h.y, run: 1 }); leaving(S, h, was, log); if (!h.down) fetch(S, h, log); } return t;
}
const guns = r => !!kindOf(r).gun, blows = (S, r) => hitOf(r) * ((actOf(r) || {}).times || 1);
// Where a robot would stand to attack each hero it can get to, best first. Same walk and run as the heroes.
function chances(S, r) {
  const hs = ready(S), out = [], gun = guns(r), n = blows(S, r), spots = [{ x: r.x, y: r.y, d: 0 }].concat(reach(S, r, gun ? WALK : WALK + RUN));
  for (const p of spots) { const sw = p.d ? free1(S, r, r, p).length : 0; let risk = 0, seen = false;
    for (const h of hs) { if (gun ? cheb(p, h) > GUN || !sight(S, p, h) : step(p, h) !== 1) continue;
      if (gun && !seen) { seen = true; for (const f of hs) { const d = cheb(p, f); if (d <= 1) risk += 2; else if (d <= 9 && sight(S, f, p)) risk += half(S, f, p) ? .5 : 1.5; } }
      const dmg = gun && half(S, p, h) ? Math.floor(n / 2) : n; out.push({ h, p, s: dmg + (h.hp <= dmg ? 6 : 0) - sw * 6 - p.d * (gun ? .1 : .6) - risk }); } }
  return out.sort((a, b) => b.s - a.s);
}
function toward(S, r, n, log) { // no one to hit: close in on the nearest hero
  const hs = ready(S); if (S.towers && !hs.some(h => cheb(h, r) <= NEAR)) n *= 2; let best = null, top = 1e9; if (!hs.length) return; const fs = hs.map(h => field(S, h)), far = p => Math.min(...fs.map(f => f[p.y * N + p.x]));
  for (const p of [{ x: r.x, y: r.y, d: 0 }].concat(reach(S, r, n))) { const v = far(p) + p.d * .01; if (v < top) { top = v; best = p; } } if (best && best.d && top > 0) moveTo(S, r, best, log); }
function moveTo(S, r, p, log) { const was = { x: r.x, y: r.y }; if (p.x === was.x && p.y === was.y) return; r.x = p.x; r.y = p.y; log.push({ t: 'move', id: r.id, x: r.x, y: r.y }); leaving(S, r, was, log); sprung(S, r, log); const c = S.watch > 0 && !r.gone && get(S, 'chris'); if (c && !c.down && cheb(c, r) <= 9 && sight(S, c, r)) { S.watch--; log.push({ t: 'note', id: 'chris', s: 'Lookout shot' }); damage(S, r, half(S, c, r) ? 4 : 8, log); } }
function duoPlan(S, log) { // what each robot will do, and who it is after. Nobody moves yet
  const aimed = {}; for (const r of robots(S)) if (r.asleep && ready(S).some(h => cheb(r, h) <= SEE && sight(S, r, h))) wake(S, r, log);
  for (const r of robots(S)) { if (r.asleep) { r.act = r.zone = r.aim = null; continue; } r.intent = r.zone = r.aim = null; r.tagged = false; r.act = kindOf(r).next(S, r, r.past); r.past = [r.act].concat(r.past); const A = actOf(r); if (!A.dmg && !A.tangle) continue;
    let best = null, top = -1e9; const see = {}; if (A.rocket) { for (const h of ready(S)) if (cheb(r, h) <= ROCKET) see[h.id] = 10 + 3 * ready(S).filter(f => f !== h && step(f, h) === 1).length; } else for (const c of chances(S, r)) if (see[c.h.id] === undefined) see[c.h.id] = c.s;
    for (const id in see) { const v = see[id] + rnd(S) * 6 - (aimed[id] || 0) * 3; if (v > top) { top = v; best = id; } } if (!best) continue; aimed[best] = (aimed[best] || 0) + 1; r.aim = best; if (A.rocket) { const h = get(S, best); r.zone = { x: h.x, y: h.y }; } } }
function duoAct(S, r, A, log) {
  if (!r.act) return; // only just woken up
  if (r.type === 'tower') { if (!A.call || robots(S).filter(o => o.type !== 'tower' && !o.asleep).length >= S.R.awakeMax) return; const fit = fitness(S), list = CALLS[fit > S.R.fitHigh ? 2 : fit > S.R.fitLow ? 1 : 0], k = S.calls++ % list.length, open = reach(S, r, 3).sort((a, b) => b.d - a.d || a.y - b.y); for (const type of list[k]) { const spot = open.shift(); if (spot) S.arrivals.push({ type, x: spot.x, y: spot.y, round: S.round + 1 }); } log.push({ t: 'note', id: r.id, s: 'Calls for help' }); return; }
  const blow = (o, shot) => { const n = shot && half(S, r, o) ? Math.floor(hitOf(r) / 2) : hitOf(r); for (let i = 0; i < (A.times || 1); i++) if (!r.gone) damage(S, o, n, log, 'attack'); if (o.kind === 'hero' && !o.down) { if (A.tangle) o.tangle = 2; if (A.weak) o.weak += A.weak; if (A.vuln) o.vuln += A.vuln; if (A.push) push(S, o, wayTo(r, o), A.push, log); } };
  if (A.rocket) { if (r.zone) { const ms = zoneAt(S, r.zone); log.push({ t: 'act', id: r.id, marks: ms, rocket: 1 }); for (const o of ms.map(m => at(S, m.x, m.y)).filter(Boolean)) if (o !== r) blow(o); r.zone = null; } if (!r.gone) toward(S, r, WALK, log); return; }
  if (!A.dmg && !A.tangle) { if (A.name === 'Eating scrap') return; if (guns(r)) { let best = null, top = 1e9; for (const p of [{ x: r.x, y: r.y, d: 0 }].concat(reach(S, r, WALK))) { let v = p.d * .05 + free1(S, r, r, p).length * 6; for (const h of ready(S)) { const d = cheb(p, h); v += d <= 1 ? 3 : d <= 9 && sight(S, h, p) ? (half(S, h, p) ? .7 : 2) : 0; v += Math.max(0, Math.min(...ready(S).map(q => cheb(p, q))) - GUN - WALK) * 2; } if (v < top) { top = v; best = p; } } moveTo(S, r, best, log); } else toward(S, r, WALK, log); return; }
  if (r.hacked) { const t = robots(S).filter(o => o !== r && o.type !== 'tower' && !o.asleep).concat(robots(S).filter(o => o.type === 'tower')).filter(o => cheb(o, r) <= 11).sort((a, b) => cheb(a, r) - cheb(b, r))[0]; if (!t) return; const p = [{ x: r.x, y: r.y, d: 0 }].concat(reach(S, r, WALK + RUN)).filter(p => guns(r) ? cheb(p, t) <= GUN && sight(S, p, t) : step(p, t) === 1).sort((a, b) => a.d - b.d)[0]; if (p) { moveTo(S, r, p, log); if (!r.gone) { log.push({ t: 'act', id: r.id, marks: [{ x: t.x, y: t.y }], shot: guns(r) ? 1 : 0 }); for (let i = 0; i < (A.times || 1); i++) damage(S, t, hitOf(r), log, true); } } return; }
  const cs = chances(S, r), c = cs.length && cs.reduce((a, b) => b.s + (b.h.id === r.aim ? 12 : 0) > a.s + (a.h.id === r.aim ? 12 : 0) ? b : a); if (!c) { toward(S, r, WALK * 2, log); return; }
  moveTo(S, r, c.p, log); if (r.gone || c.h.down) return; log.push({ t: 'act', id: r.id, marks: [{ x: c.h.x, y: c.h.y }], shot: guns(r) ? 1 : 0, half: guns(r) && half(S, r, c.h) ? 1 : 0, to: c.h.id }); blow(c.h, guns(r));
}
// The neighbor's next square on the way to the door
function personStep(S) {
  const g = goalOf(S); if (!g || g.kind !== 'person') return null; const D = S.door, dist = new Map([[D.y * N + D.x, 0]]), q = [D.y * N + D.x];
  while (q.length) { const k = q.shift(), x = k % N, y = (k - x) / N; for (const p of around({ x, y })) { const nk = p.y * N + p.x; if (solid(S, p.x, p.y) || dist.has(nk)) continue; dist.set(nk, dist.get(k) + 1); q.push(nk); } }
  const here = dist.get(g.y * N + g.x); return around(g).find(p => inb(p.x, p.y) && dist.get(p.y * N + p.x) < here && free(S, p.x, p.y)) || null;
}
const PHASES = ['move', 'set', 'shove', 'hit'];
// ---- Everyone plans at once (S.turns). When all four have locked in, play(S, every plan, in the order they locked in) does the lot and then the robots go. ----
// S.order, who acts first (Marc hasn't chosen yet, so all three can be tried):
//   type  everyone moves, then helps, then blocks, then attacks. Within a step, whoever locked in first goes first
//   dice  each hero rolls a 20-sided die; the highest does their whole plan, then the next
//   lock  whoever locked in first does their whole plan, then the next
const STEPS = ['move', 'help', 'block', 'share', 'hit', 'leave']; // leave: walking away after attacking
const stepOf = (S, it) => { if (it.walk) return it.late ? 'leave' : 'move'; const c = cardOf(S, it); return it.card === 'pickup' ? 'help' : c.step || (c.when === 'hit' || c.when === 'shove' ? 'hit' : c.block ? 'block' : 'help'); };
function together(S0, S, plan, log, spoiled, real) {
  const run = it => { if (!kick(S, it, log)) spoiled.push(plan.indexOf(it)); };
  if (S0.order === 'type') { for (const st of STEPS) { const its = plan.filter(it => stepOf(S0, it) === st); if (its.length) log.push({ t: 'phase', s: st }); its.forEach(run); } return; }
  let who = plan.map(it => it.hero).filter((h, i, a) => a.indexOf(h) === i);
  if (S0.order === 'dice' && real) { const roll = {}; for (const h of who) roll[h] = 1 + Math.floor(rnd(S) * 20); who = who.slice().sort((a, b) => roll[b] - roll[a]); log.push({ t: 'dice', rolls: who.map(h => [h, roll[h]]) }); }
  for (const h of who) { log.push({ t: 'phase', s: 'hero', id: h }); plan.filter(it => it.hero === h).forEach(run); }
}
// A card that happens right now (new cards, energy), while everyone is still planning. What it used is paid for and they carry on.
function turn(S0, plan, hero, more) {
  const S = clone(S0), log = [], left = energyLeft(S0, plan, hero), used = plan.map(it => it.card).filter(Boolean); S.peek = S.acting = false; plan.forEach(it => kick(S, it, log));
  const h = S.units.find(u => u.id === hero); change(S, hero, d => ({ energy: left, hand: d.hand.filter(c => !used.includes(c.uid)), used: d.used.concat(d.hand.filter(c => used.includes(c.uid) && !(d.gone || []).includes(c.uid))) }));
  S.sigs = (S.sigs || []).concat(used.some(u => SIG[hero] === u) ? hero + S.round : []); h.extra = 0; h.walked = (h.walked || 0) + plan.reduce((n, it) => n + (it.walk ? it.d : 0), 0); h.done = !more; return { S, log };
}
// Plays a plan out. until: 'move', 'set', 'shove' (used while planning) or nothing for the whole round.
function play(S0, plan, until) {
  const S = clone(S0), log = [], spoiled = []; S.acting = false; S.peek = !!until;
  if (S0.turns) { together(S0, S, plan, log, spoiled, !until); if (until) return { S, log, spoiled }; for (let i = 0; i < S.guard; i++) { const w = heroes(S).filter(h => !h.down).sort((a, b) => a.hp + a.block - b.hp - b.block)[0]; if (w) { w.block += 3; log.push({ t: 'block', id: w.id, n: 3, block: w.block }); } } }
  else for (const ph of PHASES) {
    log.push({ t: 'phase', s: ph });
    plan.forEach((it, i) => { if (whenOf(S0, it) === ph && !doStep(S, it, log)) spoiled.push(i); });
    if (ph === 'set') for (let i = 0; i < S.guard; i++) { const w = heroes(S).filter(h => !h.down).sort((a, b) => a.hp + a.block - b.hp - b.block)[0]; if (w) { w.block += 3; log.push({ t: 'block', id: w.id, n: 3, block: w.block }); } }
    if (until === ph) return { S, log, spoiled };
  }
  for (let i = 0; i < S.spark; i++) { const a = get(S, 'aaron'), r = a && robots(S).sort((p, q) => cheb(p, a) - cheb(q, a))[0]; if (r) { log.push({ t: 'note', id: r.id, s: 'Spark drone' }); damage(S, r, 3, log); } }
  for (const o of S.orbs) if (o === 'L') droneHit(S, 3, log, 'Spark drone'); else for (const f of heroes(S)) if (!f.down && (f.id === 'aaron' || S.net)) { const n = Math.max(0, 2 + S.focus + S.focusT); f.block += n; log.push({ t: 'block', id: f.id, n, block: f.block }); }
  if (S.air) airFire(S, log, 1);
  const done = () => { if (S.over) return S.over; if (S.towers ? robots(S).filter(r => r.type === 'tower').length <= S.towers - S.R.need : !robots(S).length && !S.arrivals.length) S.over = 'win'; else if (heroes(S).every(h => h.down)) S.over = 'lose'; return S.over; };
  if (!done()) {
    S.acting = true; log.push({ t: 'phase', s: 'robots' }); for (const r of robots(S)) r.block = 0; for (const h of heroes(S)) { h.had = [h.vuln, h.weak, h.frail]; h.slip = !!h.held; h.held = null; } // a grab lasts one round, and can't be renewed straight away
    for (const r of robots(S)) if (!r.gone && !S.over && !r.asleep) { robotAct(S, r, log); const A = actOf(r); if (!r.gone && A && A.after) { r.str += A.str; log.push({ t: 'note', id: r.id, s: 'Hits ' + A.str + ' harder' }); } } for (const r of robots(S)) { if (r.cracked) r.cracked--; if (r.weak) r.weak--; r.strT = 0; const k = kindOf(r); if (k && k.grows && r.past.length) { r.str += k.grows; log.push({ t: 'note', id: r.id, s: '1 stronger' }); } } for (const h of heroes(S)) { if (h.had[0]) h.vuln--; if (h.had[1]) h.weak--; if (h.had[2]) h.frail--; if (h.tangle) h.tangle--; }
    const p = !S.over && personStep(S); if (p) { const g = goalOf(S); g.x = p.x; g.y = p.y; log.push({ t: 'move', id: g.id, x: p.x, y: p.y }); if (p.x === S.door.x && p.y === S.door.y) { g.gone = true; S.goalState = 'safe'; log.push({ t: 'safe', id: g.id }); } }
    if (!S.over) for (const a of S.arrivals.slice()) if (a.round <= S.round) { // standing on the square holds a robot back for one round, no longer
      const o = at(S, a.x, a.y); let spot = o ? null : a;
      if (o && !a.late) { S.arrivals[S.arrivals.indexOf(a)] = Object.assign({}, a, { late: true, round: S.round + 1 }); log.push({ t: 'note', id: o.id, s: 'Held a robot back' }); damage(S, o, S.R.arrivalHit, log); continue; }
      if (!spot) for (let y = 0; y < M; y++) for (let x = 0; x < N; x++) if (free(S, x, y) && (!spot || step({ x, y }, a) < step(spot, a))) spot = { x, y };
      S.arrivals.splice(S.arrivals.indexOf(a), 1); const u = spawn(S, a.type, spot.x, spot.y); log.push({ t: 'arrive', id: u.id, unit: Object.assign({}, u) }); }
    if (!done() && S.round >= S.R.maxRounds) S.over = 'time';
  }
  S.acter = null; if (S.over) log.push({ t: 'over', s: S.over });
  return { S, log, spoiled };
}
// ---- What may be planned ----
function energyLeft(S, plan, hero) { // leaving Calm gives 2, and the order is the order things play out in
  if (S.turns) return plan.reduce((e, it) => e - (it.hero !== hero ? 0 : it.walk ? S.R.moveCost || 0 : paid(S, it)), S.decks[hero].energy) + (play(S, plan, 'hit').S.units.find(u => u.id === hero).extra || 0);
  let e = S.decks[hero].energy, mode = (S.units.find(u => u.id === hero) || {}).mode; const mine = plan.filter(it => it.hero === hero && !it.walk).map(it => cardOf(S, it)).sort((a, b) => PHASES.indexOf(a.when) - PHASES.indexOf(b.when));
  for (const c of mine) { e -= c.cost; if (c === CARDS.runhot) e += 2; if (c === CARDS.steady || c === CARDS.holdsteady) mode = 'calm'; if (c === CARDS.overclock || c === CARDS.breakloose) { if (mode === 'calm') e += 2; mode = 'over'; } } return e;
}
function stepsLeft(S, plan, hero, from) { if (S.R.moveCost) return energyLeft(S, plan, hero) >= S.R.moveCost ? S.R.freeMove * (from && alone(S, from) ? 2 : 1) : 0; return S.R.freeMove - (S.units.find(u => u.id === hero).walked || 0) - plan.reduce((n, it) => n + (it.hero === hero && it.walk ? it.d : 0), 0); }
// What the board looks like when a step of this kind comes round: nothing planned for a later step has happened yet, so nobody has run off or been wrecked by then.
const upTo = (S, plan, st) => S.duo && S.order === 'type' ? plan.filter(it => STEPS.indexOf(stepOf(S, it)) <= STEPS.indexOf(st)) : plan;
const wanted = (S, plan, hero, p) => S.duo && plan.some(it => it.late && it.hero !== hero && it.x === p.x && it.y === p.y); // a friend means to end up there
function walks(S, plan, hero) { const late = S.duo && plan.some(it => it.hero === hero && !it.walk && stepOf(S, it) === 'hit'), P = play(S, upTo(S, plan, late ? 'leave' : 'move'), 'move').S, h = get(P, hero), n = stepsLeft(S, plan, hero, h); return !h || h.done || h.down || h.held || n <= 0 ? [] : reach(P, h, n).filter(p => !wanted(S, plan, hero, p)).map(p => Object.assign({ hero, walk: true, x: p.x, y: p.y, d: p.d }, late ? { late: 1 } : {})).filter(still(S, plan, hero, late)); }
// A walk comes before cards already aimed at someone, so leave out spaces those cards couldn't reach from.
function still(S, plan, hero, late) { if (!S.duo || late || !plan.some(it => it.hero === hero && it.card && it.id)) return () => true; const n = play(S, plan, 'hit').spoiled.length; return w => play(S, plan.concat(w), 'hit').spoiled.length <= n; }
function options(S, plan, hero, card) { // every legal way to play this card now
  const c = cardOf(S, { hero, card }); if (!c || costOf(S, hero, card) > energyLeft(S, plan, hero) || plan.some(it => it.hero === hero && (it.card === card || it.drop === card)) || (S.set !== 'first' && card === 'shove') || SIG[hero] === card && (!S.towers || (S.sigs || []).includes(hero + S.round))) return [];
  const P = play(S, upTo(S, plan, stepOf(S, { hero, card })), c.when === 'hit' ? 'shove' : c.when).S, h = get(P, hero); if (S.duo && stepOf(S, { hero, card }) === 'hit' && plan.some(it => it.hero === hero && it.late)) return []; if (!h || h.done || h.down || (h.tangle && S.foes !== 'sts2' && attack(c))) return []; const base = { hero, card };
  const mk = a => a.map(o => Object.assign({}, base, o)), R = robots(P).filter(r => !c.toss && !c.nottower || r.type !== 'tower'), F = heroes(P).filter(f => !f.down);
  switch (c.to) {
    case 'self': if (c === CARDS.overtime || c === CARDS.dronebomb) { if (!(P.air || []).length || plan.some(it => it.card && cardOf(S, it) === CARDS.dronebomb)) return []; } if (c === CARDS.outbreak && !R.some(r => r.virus && cheb(r, h) <= SIGHT)) return []; return [base];
    case 'near': return R.some(r => canHit(P, h, r, c.range)) ? [base] : [];
    case 'sick': return mk(R.filter(r => r.virus && canHit(P, h, r, c.range)).map(r => ({ id: r.id })));
    case 'mate': return mk(F.filter(f => f.id !== hero && cheb(f, h) <= c.range).map(f => ({ id: f.id })));
    case 'drone': return P.orbs.length ? [base] : [];
    case 'drop': { const left = S.decks[hero].hand.filter(c => c.uid !== card && !plan.some(it => it.hero === hero && (it.card === c.uid || it.drop === c.uid))); return left.length ? left.map(c => Object.assign({ drop: c.uid }, base)) : [base]; }
    case 'robot': if (S.duo && c.range === 1) return mk([].concat(...R.map(r => sides(P, h, r).filter(p => !wanted(S, plan, hero, p)).map(p => ({ id: r.id, at: { x: p.x, y: p.y }, d: p.d })))));
      return mk(R.filter(r => canHit(P, h, r, c.range)).map(r => ({ id: r.id })));
    case 'friend': return mk(F.filter(f => cheb(f, h) <= c.range).map(f => ({ id: f.id })));
    case 'anyone': return mk(R.concat(F, goalOf(P) && goalOf(P).kind === 'person' ? [goalOf(P)] : []).filter(u => u.id !== hero && step(u, h) === 1).map(u => ({ id: u.id })));
    case 'down': if (S.duo) return mk([].concat(...heroes(P).filter(f => f.down && !f.out && upCost(f) <= energyLeft(S, plan, hero)).map(f => { const ps = sides(P, h, f).filter(p => !wanted(S, plan, hero, p)).sort((a, b) => a.d - b.d + 6 * (free1(P, h, h, a).length - free1(P, h, h, b).length)); return ps.length ? [{ id: f.id, at: { x: ps[0].x, y: ps[0].y }, d: ps[0].d }] : []; })));
      return mk(heroes(P).filter(f => f.down && step(f, h) === 1).map(f => ({ id: f.id })));
    case 'swap': return mk(F.filter(f => f.id !== hero && cheb(f, h) <= c.range).map(f => ({ id: f.id })));
    case 'sendfriend': return mk([].concat(...F.filter(f => f.id !== hero && !f.held && cheb(f, h) <= c.range).map(f => reach(P, f, 2).map(p => ({ id: f.id, x: p.x, y: p.y })))));
    case 'air': { const out = []; for (let y = Math.max(0, h.y - c.range); y <= Math.min(M - 1, h.y + c.range); y++) for (let x = Math.max(0, h.x - c.range - 1); x <= Math.min(N - 1, h.x + c.range + 1); x++) if (cheb({ x, y }, h) <= c.range && !solid(P, x, y) && !(P.air || []).some(d => d.x === x && d.y === y)) out.push({ x, y }); return mk(out); }
    case 'tile': { const out = []; for (let y = 0; y < M; y++) for (let x = 0; x < N; x++) if (cheb({ x, y }, h) <= c.range && free(P, x, y) && sight(P, h, { x, y }) && !P.traps.some(t => t.x === x && t.y === y)) out.push({ x, y }); return mk(out); }
    case 'hack': { const out = []; for (const r of R) if (cheb(r, h) <= c.range && HEX) { let w = r.intent; for (let i = 0; i < 5; i++) { w = hexWay(-w.r, w.q + w.r); const p = ahead(r, w, 1); if (inb(p.x, p.y)) out.push(Object.assign({ id: r.id }, p, w)); } } else if (cheb(r, h) <= c.range) { let { dx, dy } = r.intent; for (let i = 0; i < 3; i++) { [dx, dy] = [-dy, dx]; const x = r.x + dx, y = r.y + dy; if (inb(x, y)) out.push({ id: r.id, x, y, dx: dx || 0, dy: dy || 0 }); } } return mk(out); }
  }
  return [];
}
// Targets you could use this card on after a walk, with the walk to take (via): out of the red if possible, then the shortest. Spots that would spoil something already planned are skipped.
function far(S, plan, hero, card) {
  const c = cardOf(S, { hero, card }); if (!c || !['robot', 'near', 'mate', 'sick'].includes(c.to) || costOf(S, hero, card) > energyLeft(S, plan, hero) || plan.some(it => it.hero === hero && it.card === card)) return [];
  const ws = walks(S, plan, hero); if (!ws.length) return []; const P = play(S, plan, 'hit').S, h = get(P, hero); if (!h) return []; const red = {}; for (const r of robots(P)) for (const m of marks(P, r)) red[m.y * N + m.x] = (red[m.y * N + m.x] || 0) + hitOf(r) * ((actOf(r) || {}).times || 1);
  const cost = w => (red[w.y * N + w.x] || 0) * 2 + w.d, sorted = ws.map(w => [cost(w), w]).sort((a, b) => a[0] - b[0]).map(a => a[1]), bad0 = play(S, plan, 'hit').spoiled.length, fine = w => play(S, plan.concat([w]), 'hit').spoiled.length <= bad0, ok = new Map(), good = w => { if (!ok.has(w)) ok.set(w, !plan.length || fine(w)); return ok.get(w); };
  const can = (w, u) => c.to === 'mate' ? cheb(w, u) <= c.range : canHit(P, w, u, c.range), here = { x: h.x, y: h.y };
  if (c.to === 'near') { if (robots(P).some(r => can(here, r))) return []; let best = null, top = 0; for (const w of sorted) { const n = robots(P).filter(r => can(w, r)).length; if (n > top && good(w)) { top = n; best = w; } } return best ? [{ hero, card, via: best }] : []; }
  const us = c.to === 'mate' ? heroes(P).filter(f => !f.down && f.id !== hero) : robots(P).filter(r => c.to !== 'sick' || r.virus), out = [];
  for (const u of us) if (!can(here, u)) { const w = sorted.find(w => can(w, u) && good(w)); if (w) out.push({ hero, card, id: u.id, via: w }); } return out;
}
const api = { SIG, RAGE, SPIRIT, DRONES, shoots, view, sees, spot, field, clear, upCost, SIGHT, TOWN, half, sides, free1, sight, zoneAt, alone, WALK, RUN, GUN, FREE, setGrid, setBoard, get M() { return M; }, far, costOf, kindOf, POOL, BASIC, dealDecks, STS2, get hex() { return HEX; }, around, covers, hexAt, mid, reach, DECKS, PICKS, COLORLESS, RARE, SPIRE, actOf, hitOf, get N() { return N; }, RULES, HEROES, ROBOTS, CARDS, ARENAS, arenaOf, ORDER, DIRS, newFight, startRound, play, turn, stepOf, marks, options, walks, energyLeft, stepsLeft, personStep, shovePower, cardOf, whenOf, heroes, robots, goalOf, at, get, inRange, clone, cheb, step };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Engine = api;
})(typeof self !== 'undefined' ? self : this);
