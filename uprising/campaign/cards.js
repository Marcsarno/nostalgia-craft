// The four heroes, their decks and the robots: every number in one place.
// kind: hit (run up and strike), shot, line, area, self, friend, spot. pts = action slots. v = the main number, up = that number after an upgrade.
(function (G) {
const HEROES = {
  dave:  { name: 'Dave',  cls: 'Bulwark',  hp: 52, color: '#f0a030', own: 'throw', meter: 'Rage',   about: 'The wall that hits back. Every hit he takes makes his next attack stronger.' },
  aaron: { name: 'Aaron', cls: 'Override', hp: 38, color: '#35c4ae', own: 'drone', meter: 'Drones', about: 'Keeps drones in the air, then spends them to shoot, shield or blow things up.' },
  chris: { name: 'Chris', cls: 'Tracker',  hp: 40, color: '#a5c84a', own: 'snap',  meter: '',       about: 'The sniper. Point at a robot, bigger bang. A free shot every round.' },
  marc:  { name: 'Marc',  cls: 'Anchor',   hp: 46, color: '#5b9df0', own: 'grab',  meter: 'Spirit', about: 'One arm, three weapons: a fist that grabs, a blade that heats up, a cannon that charges.' } };
const ORDER = ['dave', 'aaron', 'chris', 'marc'];
const C = {
  // ---- own moves: always there, once a round ----
  throw: { hero: 'dave', own: 1, name: 'Throw', pts: 1, kind: 'hit', v: 3, slam: 8, push: 4, gear: 'Hammer', text: 'Throw a robot 4 hexes. {v} damage, and {slam} more to it and whatever it hits.' },
  drone: { hero: 'aaron', own: 1, name: 'Drone', pts: 0, kind: 'spot', range: 6, v: 4, gear: 'Drone', text: 'Put up a drone, two at most. Each round it shoots the nearest robot for {v}.' },
  snap:  { hero: 'chris', own: 1, name: 'Snap Shot', pts: 0, kind: 'shot', range: 9, v: 4, gear: 'Rifle', text: '{v} damage. Wreck the robot and you get another shot.' },
  grab:  { hero: 'marc', own: 1, name: 'Grab', pts: 1, kind: 'any', range: 6, v: 4, gear: 'Fist', text: 'Pull a robot or a friend to your side. Robots take {v}, friends get {v} block.' },
  // sort: hit (an attack), safe (keeps somebody alive), trick (changes the situation). Hands are dealt by sort, see draw() in rules.js.
  // plus: what the card turns into when you upgrade it. Most upgrades change what it does, not just the number.
  // ---- Dave ----
  swing: { hero: 'dave', n: 2, sort: 'hit', name: 'Hammer Swing', pts: 1, kind: 'hit', v: 9, gear: 'Hammer', text: '{v} damage.', plus: { v: 11, push: 2, text: '{v} damage, and it flies back 2.' } },
  brace: { hero: 'dave', n: 2, sort: 'safe', name: 'Brace', pts: 1, kind: 'self', block: 8, gear: 'Leg braces', text: 'Block {block}.', plus: { block: 9, share: 5, text: 'Block {block}. Friends beside you block {share}.' } },
  come:  { hero: 'dave', n: 1, sort: 'safe', name: 'Come Get Me', pts: 1, kind: 'self', block: 10, taunt: 8, gear: 'Hammer', text: 'Block {block}. Robots within 8 come after you instead of your friends.', plus: { block: 15 } },
  pay:   { hero: 'dave', n: 1, sort: 'safe', name: 'Payback', pts: 1, kind: 'self', block: 5, thorn: 6, gear: 'Hammer', text: 'Block {block}. Any robot that hits you up close this round takes {thorn} back.', plus: { block: 7, thorn: 10 } },
  stick: { hero: 'dave', n: 1, sort: 'hit', name: 'Boomstick', pts: 1, kind: 'shot', range: 4, v: 10, push: 2, gear: 'Shotgun', text: '{v} damage up close, and it flies back {push}.', plus: { v: 13, push: 4 } },
  pound: { hero: 'dave', n: 1, sort: 'hit', name: 'Ground Pound', pts: 1, kind: 'area', r: 2, v: 8, gear: 'Hammer', text: '{v} damage to every robot and all cover within {r}.', plus: { v: 9, r: 3 } },
  doze:  { hero: 'dave', n: 1, sort: 'hit', name: 'Bulldoze', pts: 1, kind: 'line', range: 6, v: 8, gear: 'Shoulder', text: 'Charge up to 6 in a straight line, through low cover. {v} damage to robots in the way, knocked aside.', plus: { v: 8, block: 8, text: 'Charge up to 6 in a straight line, through low cover. {v} damage to robots in the way. Block {block}.' } },
  arm:   { hero: 'dave', n: 1, sort: 'hit', name: 'Borrowed Arm', pts: 1, kind: 'hit', v: 6, lose: 'arm', toss: 8, gear: 'Bare hands', text: '{v} damage and its arm comes off. Throw the arm at the next robot for {toss}.', plus: { v: 8, toss: 14 } },
  fired: { hero: 'dave', n: 1, sort: 'trick', name: 'Fired Up', pts: 0, kind: 'self', rage: 3, text: 'Get {rage} Rage. Your next attack hits for 2 more each.', plus: { rage: 5 } },
  walkoff: { hero: 'dave', n: 1, sort: 'safe', name: 'Walk It Off', pts: 1, kind: 'self', heal: 9, once: 1, text: 'Heal {heal}. Once a level.', plus: { heal: 9, pts: 0, text: 'Heal {heal}, for free. Once a level.' } },
  homer: { hero: 'dave', n: 1, sort: 'hit', name: 'Home Run', pts: 2, kind: 'hit', v: 18, slam: 8, push: 4, saved: 6, gear: 'Hammer', text: '{v} damage and it flies back {push}, {slam} more if it hits something. Kept a round: +{saved}.', plus: { v: 20, push: 7, slam: 14 } },
  // ---- Chris ----
  rifle: { hero: 'chris', n: 2, sort: 'hit', name: 'Rifle Shot', pts: 1, kind: 'shot', range: 9, v: 9, gear: 'Rifle', text: '{v} damage.', plus: { v: 10, pierce: 1, text: '{v} damage. Cover doesn’t help them.' } },
  duck:  { hero: 'chris', n: 2, sort: 'safe', name: 'Take Cover', pts: 1, kind: 'self', block: 8, text: 'Block {block}.', plus: { block: 6, pts: 0, text: 'Block {block}, for free.' } },
  butt:  { hero: 'chris', n: 1, sort: 'hit', name: 'Back Off!', pts: 1, kind: 'hit', v: 6, push: 3, gear: 'Rifle butt', text: '{v} damage, and shove it back {push}.', plus: { v: 7, push: 5, slam: 8, text: '{v} damage, and shove it back {push}. {slam} more if it hits something.' } },
  knee:  { hero: 'chris', n: 1, sort: 'hit', name: 'Kneecap', pts: 1, kind: 'shot', range: 9, v: 5, lose: 'leg', gear: 'Rifle', text: '{v} damage and its leg comes off. It can only crawl and swipe.', plus: { v: 11 } },
  long:  { hero: 'chris', n: 1, sort: 'hit', name: 'Long Shot', pts: 1, kind: 'shot', range: 11, v: 4, far: 1, gear: 'Rifle', text: '{v} damage, and 1 more for every hex between you.', plus: { v: 7, range: 14 } },
  thru:  { hero: 'chris', n: 1, sort: 'hit', name: 'Through and Through', pts: 1, kind: 'line', range: 9, v: 8, pierce: 1, gear: 'Rifle', text: '{v} damage to everything in a straight line. Goes through cover.', plus: { v: 12 } },
  nade:  { hero: 'chris', n: 1, sort: 'trick', name: 'Grenade', pts: 1, kind: 'spot', range: 6, r: 1, v: 7, boom: 1, text: '{v} damage to every robot within {r} of the spot. Wrecks cover.', plus: { v: 9, r: 2 } },
  smoke: { hero: 'chris', n: 1, sort: 'safe', name: 'Smoke Bomb', pts: 1, kind: 'self', smoke: 1, text: 'Robots can’t aim at you or anyone beside you this round.', plus: { pts: 0, text: 'Robots can’t aim at you or anyone beside you this round. Free.' } },
  watch: { hero: 'chris', n: 1, sort: 'safe', name: 'Not So Fast', pts: 1, kind: 'self', watch: 2, v: 7, gear: 'Rifle', text: 'The next {watch} robots to do anything in your sight get shot first, for {v}.', plus: { watch: 3, v: 9 } },
  rip:   { hero: 'chris', n: 1, sort: 'hit', name: 'Core Rip', pts: 1, kind: 'hit', v: 12, leech: 1, once: 1, gear: 'Bare hands', text: '{v} damage, and heal as much. Once a level.', plus: { v: 18 } },
  head:  { hero: 'chris', n: 1, sort: 'hit', name: 'Headshot', pts: 2, kind: 'shot', range: 11, v: 20, saved: 6, gear: 'Rifle', text: '{v} damage. Kept a round: +{saved}.', plus: { v: 22, saved: 14 } },
  // ---- Marc ----
  jab:   { hero: 'marc', n: 2, sort: 'hit', name: 'Metal Jab', pts: 1, kind: 'hit', v: 9, gear: 'Fist', text: '{v} damage.', plus: { v: 9, block: 5, text: '{v} damage. Block {block}.' } },
  guard: { hero: 'marc', n: 2, sort: 'safe', name: 'Guard Up', pts: 1, kind: 'self', block: 8, gear: 'Fist', text: 'Block {block}.', plus: { block: 8, share: 6, text: 'Block {block}. Friends beside you block {share}.' } },
  turn:  { hero: 'marc', n: 1, sort: 'trick', name: 'Your Turn', pts: 0, kind: 'friend', range: 8, extra: 1, text: 'You or a friend gets 1 more action this round.', plus: { heal: 5, text: 'You or a friend gets 1 more action this round, and heals {heal}.' } },
  trade: { hero: 'marc', n: 1, sort: 'trick', name: 'Trade Places', pts: 0, kind: 'any', range: 8, swap: 1, v: 0, guard: 5, gear: 'Fist', text: 'Swap places with a friend or a robot. A friend gets {guard} block. Free.', plus: { guard: 9, v: 6, text: 'Swap places with a friend or a robot. A friend gets {guard} block, a robot takes {v}. Free.' } },
  upper: { hero: 'marc', n: 1, sort: 'hit', name: 'Lights Out', pts: 2, kind: 'hit', v: 10, stun: 1, gear: 'Fist', text: '{v} damage, and it does nothing this round. Giants just get annoyed.', plus: { v: 17 } },
  blade: { hero: 'marc', n: 1, sort: 'hit', name: 'Hot Blade', pts: 1, kind: 'hit', v: 8, grow: 4, gear: 'Energy blade', text: '{v} damage, and {grow} more every time you use it this level.', plus: { grow: 8 } },
  slam:  { hero: 'marc', n: 1, sort: 'hit', name: 'Anchor Slam', pts: 1, kind: 'area', r: 2, v: 6, shield: 5, gear: 'Fist', text: '{v} damage to every robot within 2. You and friends within 3 get {shield} block.', plus: { v: 7, shield: 9 } },
  wall:  { hero: 'marc', n: 1, sort: 'safe', name: 'Light Wall', pts: 1, kind: 'spot', range: 5, wall: 3, block: 4, gear: 'Energy blade', text: 'Put up a glowing wall, 3 hexes wide. Real cover for everyone. Block {block}.', plus: { block: 10 } },
  kit:   { hero: 'marc', n: 1, sort: 'safe', name: 'Trauma Kit', pts: 1, kind: 'friend', range: 6, heal: 10, once: 1, text: 'You or a friend heals {heal}. Once a level.', plus: { heal: 10, extra: 1, text: 'You or a friend heals {heal} and gets 1 more action. Once a level.' } },
  full:  { hero: 'marc', n: 1, sort: 'hit', name: 'Full Charge', pts: 2, kind: 'shot', range: 7, v: 15, saved: 5, savedMax: 3, gear: 'Pulse cannon', text: '{v} damage. Every round you keep it: +{saved}, three times at most.', plus: { v: 16, saved: 9 } },
  // ---- Aaron ----
  arc:   { hero: 'aaron', n: 2, sort: 'hit', name: 'Arc Shot', pts: 1, kind: 'shot', range: 7, v: 9, gear: 'Arc pistol', text: '{v} damage.', plus: { v: 9, jump: 1, text: '{v} damage, and it jumps to 1 more robot close by.' } },
  field: { hero: 'aaron', n: 2, sort: 'safe', name: 'Static Field', pts: 1, kind: 'self', block: 8, gear: 'Backpack', text: 'Block {block}.', plus: { block: 8, thorn: 6, text: 'Block {block}. Any robot that hits you up close this round takes {thorn} back.' } },
  chain: { hero: 'aaron', n: 1, sort: 'hit', name: 'Chain Arc', pts: 1, kind: 'shot', range: 7, v: 6, jump: 2, gear: 'Arc pistol', text: '{v} damage, and it jumps to {jump} more robots close by.', plus: { v: 7, jump: 5 } },
  over:  { hero: 'aaron', n: 1, sort: 'hit', name: 'Overtime', pts: 1, kind: 'self', drones: 2, gear: 'Drones', text: 'Each drone shoots {drones} times, right now.', plus: { drones: 3 } },
  bomb:  { hero: 'aaron', n: 1, sort: 'hit', name: 'Drone Bomb', pts: 1, kind: 'self', bomb: 1, v: 12, gear: 'Drones', text: 'Your drones blow up: {v} damage to every robot within 2 of each.', plus: { v: 17 } },
  magnet:{ hero: 'aaron', n: 1, sort: 'trick', name: 'Magnet', pts: 1, kind: 'spot', range: 7, r: 3, v: 3, magnet: 2, gear: 'Drones', text: 'Drag every robot within {r} of a spot {magnet} hexes towards it. {v} damage each.', plus: { v: 6, r: 4, magnet: 3 } },
  junk:  { hero: 'aaron', n: 1, sort: 'trick', name: 'Mystery Crate', pts: 1, kind: 'self', junk: 1, gear: 'Drones', text: 'A drone brings a crate. It’s a bomb for the robots, or first aid, shields or extra actions for all of you.', plus: { junk: 2, text: 'A drone brings two crates. Each is a bomb for the robots, or first aid, shields or extra actions for all of you.' } },
  recall:{ hero: 'aaron', n: 1, sort: 'safe', name: 'Recall', pts: 1, kind: 'self', block: 5, recall: 5, gear: 'Drones', text: 'Your drones fly home. Block {block}, and {recall} more for each.', plus: { block: 6, recall: 9 } },
  patch: { hero: 'aaron', n: 1, sort: 'safe', name: 'Patch Drone', pts: 1, kind: 'friend', range: 8, regen: 4, once: 1, gear: 'Drones', text: 'You or a friend heals {regen} at the start of the next 3 rounds. Once a level.', plus: { regen: 7 } },
  take:  { hero: 'aaron', n: 1, sort: 'trick', name: 'Take Over', pts: 2, kind: 'shot', range: 9, take: 1, gear: 'Goggles', text: 'A robot fights for you this round. Kept a round: for 2 rounds.', plus: { take: 2, text: 'A robot fights for you for 2 rounds. Kept a round: for 3.' } } };
for (const k in C) C[k].id = k;
const DECK = {}; for (const h of ORDER) DECK[h] = Object.values(C).filter(c => c.hero === h && !c.own);
// ---- Robots. acts go round in order; `when` lets a robot pick another one. sz: how big it is drawn. cover: how hard it hits cover. ----
const BOTS = {
  sentinel: { name: 'Sentinel', role: 'Fighter', hp: 20, move: 5, near: 1, acts: [{ n: 'Punch', k: 'hit', v: 6, gang: 2 }, { n: 'Shove', k: 'hit', v: 4, push: 2, slam: 5, cd: 2 }], about: 'Punches harder for every friend beside you. Shoves you out of cover, or into something hard.' },
  relay:    { name: 'Relay', role: 'Medic', hp: 18, move: 5, range: 7, acts: [{ n: 'Zap', k: 'shot', v: 6 }, { n: 'Repair', k: 'fix', v: 9, r: 6 }], about: 'Stays behind the others and repairs them. Wreck it first.' },
  ranger:   { name: 'Ranger', role: 'Sniper', hp: 18, move: 5, range: 14, acts: [{ n: 'Take aim', k: 'aim' }, { n: 'Snipe', k: 'snipe', v: 15 }, { n: 'Sidearm', k: 'shot', v: 5, range: 3 }], about: 'Aims for a whole round, then hits hard. Break the red line and the shot is wasted. Poor up close.' },
  patrol:   { name: 'Patrol', role: 'Flanker', hp: 30, move: 6, range: 4, flank: 1, cover: 2, acts: [{ n: 'Scattergun', k: 'shot', v: 9 }, { n: 'Breach', k: 'breach', v: 5, cv: 20, cd: 1 }], about: 'Walks around your cover and shoots from the side. If it can’t, it blows the cover away.' },
  breaker:  { name: 'Breaker', role: 'Smasher', hp: 42, move: 5, near: 1, smash: 1, cover: 3, acts: [{ n: 'Crush', k: 'hit', v: 11 }, { n: 'Wrecking blow', k: 'hit', v: 9, r: 1, cd: 2 }, { n: 'Hurl', k: 'hurl', v: 9, range: 6, cd: 2 }], about: 'Walks straight through low cover. Out of reach? It picks something up and throws it. Cars too.' },
  barricade:{ name: 'Barricade', role: 'Shield', hp: 38, move: 4, near: 1, shield: 1, acts: [{ n: 'Chainsaw', k: 'hit', v: 5, x: 2 }, { n: 'Shield wall', k: 'guard', v: 8, r: 2, cd: 1 }], about: 'Its shield halves everything from the front, for itself and for the robot behind it. Get around it.' },
  bulwark:  { name: 'Bulwark', role: 'Giant', hp: 85, move: 3, near: 1, big: 1, smash: 1, cover: 3, acts: [{ n: 'Lock on', k: 'mark', cd: 2 }, { n: 'Rocket', k: 'rocket', v: 16, r: 1 }, { n: 'Stomp', k: 'hit', v: 12, r: 1 }], about: 'Marks the ground red, and a round later a rocket lands there. Don’t be there.' },
  warden:   { name: 'Warden', role: 'Boss', hp: 230, move: 4, near: 1, big: 1, boss: 1, smash: 1, cover: 3, acts: [{ n: 'Lock on', k: 'mark', all: 1, cd: 2 }, { n: 'Rocket rain', k: 'rocket', v: 14, r: 1 }, { n: 'Charge', k: 'hit', v: 15, r: 1, run: 7, cd: 1 }, { n: 'Call for help', k: 'call', v: 0, cd: 4 }], about: 'The AI, inside the biggest body it could build.' },
  machine:  { name: 'Machine', role: 'Target', hp: 40, move: 0, still: 1, acts: [], about: '' } };
// A robot that lost an arm or a leg. Guns are gone with the gun arm, and nobody aims while crawling.
const HURT = {
  arm: { sentinel: { acts: [{ n: 'Punch', k: 'hit', v: 3 }] }, breaker: { acts: [{ n: 'Crush', k: 'hit', v: 6 }] }, barricade: { shield: 0, acts: [{ n: 'Chainsaw', k: 'hit', v: 4, x: 2 }] }, bulwark: { range: 4, acts: [{ n: 'Lock on', k: 'mark', cd: 2 }, { n: 'Rocket', k: 'rocket', v: 16, r: 1 }, { n: 'Chest cannon', k: 'shot', v: 8, range: 4 }] }, gun: { range: 0, near: 1, flank: 0, acts: [{ n: 'Punch', k: 'hit', v: 3 }] } },
  leg: { breaker: { smash: 0, acts: [{ n: 'Swipe', k: 'hit', v: 6 }] }, barricade: { shield: 0, acts: [{ n: 'Chainsaw', k: 'hit', v: 4 }] }, bulwark: { smash: 0, acts: [{ n: 'Swipe', k: 'hit', v: 8 }] }, gun: { range: 0, near: 1, flank: 0, acts: [{ n: 'Swipe', k: 'hit', v: 3 }] } } };
const BROKEN = {}; for (const k in HURT) for (const t of ['sentinel', 'relay', 'ranger', 'patrol', 'breaker', 'barricade', 'bulwark']) { const o = BROKEN[t + k] = Object.assign({}, BOTS[t], HURT[k][t] || HURT[k].gun); if (k === 'leg') o.move = t === 'bulwark' ? 1 : 2; o.cover = 1; }
const body = r => r.lost ? BROKEN[r.type + r.lost] || BOTS[r.type] : BOTS[r.type]; // the numbers this robot has right now
const api = { HEROES, ORDER, C, DECK, BOTS, BROKEN, body }; G.Cards = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
