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
  throw: { hero: 'dave', own: 1, name: 'Throw', pts: 1, kind: 'hit', v: 3, up: 3, slam: 8, push: 4, gear: 'Hammer', text: 'Throw a robot 4 hexes. {v} damage, and {slam} more to it and whatever it hits.' },
  drone: { hero: 'aaron', own: 1, name: 'Drone', pts: 0, kind: 'spot', range: 6, v: 4, up: 4, gear: 'Drone', text: 'Put up a drone, two at most. Each round it shoots the nearest robot for {v}.' },
  snap:  { hero: 'chris', own: 1, name: 'Snap Shot', pts: 0, kind: 'shot', range: 9, v: 4, up: 4, gear: 'Rifle', text: '{v} damage. Wreck the robot and you get another shot.' },
  grab:  { hero: 'marc', own: 1, name: 'Grab', pts: 1, kind: 'any', range: 6, v: 4, up: 4, gear: 'Fist', text: 'Pull a robot or a friend to your side. Robots take {v}, friends get {v} block.' },
  // ---- Dave ----
  swing: { hero: 'dave', n: 4, name: 'Hammer Swing', pts: 1, kind: 'hit', v: 9, up: 12, gear: 'Hammer', text: '{v} damage.' },
  brace: { hero: 'dave', n: 2, name: 'Brace', pts: 1, kind: 'self', block: 8, upb: 11, gear: 'Leg braces', text: 'Block {block}.' },
  come:  { hero: 'dave', n: 1, name: 'Come Get Me', pts: 1, kind: 'self', block: 10, upb: 14, taunt: 8, gear: 'Hammer', text: 'Block {block}. Robots within 8 come after you instead of your friends.' },
  stick: { hero: 'dave', n: 1, name: 'Boomstick', pts: 1, kind: 'shot', range: 4, v: 10, up: 14, push: 2, gear: 'Shotgun', text: '{v} damage up close, and it flies back 2.' },
  pound: { hero: 'dave', n: 1, name: 'Ground Pound', pts: 1, kind: 'area', r: 2, v: 8, up: 11, gear: 'Hammer', text: '{v} damage to every robot and all cover within 2.' },
  doze:  { hero: 'dave', n: 1, name: 'Bulldoze', pts: 1, kind: 'line', range: 6, v: 8, up: 11, gear: 'Shoulder', text: 'Charge up to 6 in a straight line, through low cover. {v} damage to robots in the way, knocked aside.' },
  walkoff: { hero: 'dave', n: 1, name: 'Walk It Off', pts: 1, kind: 'self', heal: 12, uph: 17, once: 1, text: 'Heal {heal}. Once a level.' },
  homer: { hero: 'dave', n: 1, name: 'Home Run', pts: 2, kind: 'hit', v: 18, up: 23, slam: 8, push: 4, saved: 6, gear: 'Hammer', text: '{v} damage and it flies back 4, {slam} more if it hits something. Kept a round: +{saved}.' },
  // ---- Chris ----
  rifle: { hero: 'chris', n: 3, name: 'Rifle Shot', pts: 1, kind: 'shot', range: 9, v: 8, up: 11, gear: 'Rifle', text: '{v} damage.' },
  duck:  { hero: 'chris', n: 2, name: 'Take Cover', pts: 1, kind: 'self', block: 8, upb: 11, text: 'Block {block}.' },
  butt:  { hero: 'chris', n: 1, name: 'Back Off!', pts: 1, kind: 'hit', v: 6, up: 9, push: 3, gear: 'Rifle butt', text: '{v} damage, and shove it back 3.' },
  long:  { hero: 'chris', n: 1, name: 'Long Shot', pts: 1, kind: 'shot', range: 11, v: 4, up: 7, far: 1, gear: 'Rifle', text: '{v} damage, and 1 more for every hex between you.' },
  thru:  { hero: 'chris', n: 1, name: 'Through and Through', pts: 1, kind: 'line', range: 9, v: 8, up: 11, pierce: 1, gear: 'Rifle', text: '{v} damage to everything in a straight line. Goes through cover.' },
  nade:  { hero: 'chris', n: 1, name: 'Grenade', pts: 1, kind: 'spot', range: 6, r: 1, v: 7, up: 10, boom: 1, text: '{v} damage to every robot within 1 of the spot. Wrecks cover.' },
  smoke: { hero: 'chris', n: 1, name: 'Smoke Bomb', pts: 1, kind: 'self', smoke: 1, text: 'Robots can’t aim at you or anyone beside you this round.' },
  rip:   { hero: 'chris', n: 1, name: 'Core Rip', pts: 1, kind: 'hit', v: 12, up: 16, leech: 1, once: 1, gear: 'Bare hands', text: '{v} damage, and heal as much. Once a level.' },
  head:  { hero: 'chris', n: 1, name: 'Headshot', pts: 2, kind: 'shot', range: 11, v: 20, up: 26, saved: 6, gear: 'Rifle', text: '{v} damage. Kept a round: +{saved}.' },
  // ---- Marc ----
  jab:   { hero: 'marc', n: 4, name: 'Metal Jab', pts: 1, kind: 'hit', v: 9, up: 12, gear: 'Fist', text: '{v} damage.' },
  guard: { hero: 'marc', n: 2, name: 'Guard Up', pts: 1, kind: 'self', block: 8, upb: 11, gear: 'Fist', text: 'Block {block}.' },
  turn:  { hero: 'marc', n: 1, name: 'Your Turn', pts: 0, kind: 'friend', range: 8, text: 'You or a friend gets 1 more action this round.' },
  blade: { hero: 'marc', n: 1, name: 'Hot Blade', pts: 1, kind: 'hit', v: 8, up: 12, grow: 4, gear: 'Energy blade', text: '{v} damage, and {grow} more every time you use it this level.' },
  slam:  { hero: 'marc', n: 1, name: 'Anchor Slam', pts: 1, kind: 'area', r: 2, v: 6, up: 9, shield: 5, gear: 'Fist', text: '{v} damage to every robot within 2. You and friends within 3 get {shield} block.' },
  wall:  { hero: 'marc', n: 1, name: 'Light Wall', pts: 1, kind: 'spot', range: 5, wall: 3, block: 4, upb: 8, gear: 'Energy blade', text: 'Put up a glowing wall, 3 hexes wide. Real cover for everyone. Block {block}.' },
  kit:   { hero: 'marc', n: 1, name: 'Trauma Kit', pts: 1, kind: 'friend', range: 6, heal: 12, uph: 17, once: 1, text: 'You or a friend heals {heal}. Once a level.' },
  full:  { hero: 'marc', n: 1, name: 'Full Charge', pts: 2, kind: 'shot', range: 7, v: 15, up: 20, saved: 5, savedMax: 3, gear: 'Pulse cannon', text: '{v} damage. Every round you keep it: +{saved}, three times at most.' },
  // ---- Aaron ----
  arc:   { hero: 'aaron', n: 4, name: 'Arc Shot', pts: 1, kind: 'shot', range: 7, v: 8, up: 11, gear: 'Arc pistol', text: '{v} damage.' },
  field: { hero: 'aaron', n: 2, name: 'Static Field', pts: 1, kind: 'self', block: 8, upb: 11, gear: 'Backpack', text: 'Block {block}.' },
  chain: { hero: 'aaron', n: 1, name: 'Chain Arc', pts: 1, kind: 'shot', range: 7, v: 6, up: 9, jump: 2, gear: 'Arc pistol', text: '{v} damage, and it jumps to 2 more robots close by.' },
  over:  { hero: 'aaron', n: 1, name: 'Overtime', pts: 1, kind: 'self', drones: 2, gear: 'Drones', text: 'Each drone shoots twice, right now.' },
  bomb:  { hero: 'aaron', n: 1, name: 'Drone Bomb', pts: 1, kind: 'self', bomb: 1, v: 12, up: 16, gear: 'Drones', text: 'Your drones blow up: {v} damage to every robot within 2 of each.' },
  recall:{ hero: 'aaron', n: 1, name: 'Recall', pts: 1, kind: 'self', block: 5, upb: 9, recall: 5, gear: 'Drones', text: 'Your drones fly home. Block {block}, and 5 more for each.' },
  patch: { hero: 'aaron', n: 1, name: 'Patch Drone', pts: 1, kind: 'friend', range: 8, regen: 4, upr: 6, once: 1, gear: 'Drones', text: 'You or a friend heals {regen} at the start of the next 3 rounds. Once a level.' },
  take:  { hero: 'aaron', n: 1, name: 'Take Over', pts: 2, kind: 'shot', range: 9, take: 1, gear: 'Goggles', text: 'A robot fights for you this round. Kept a round: for 2 rounds.' } };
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
const api = { HEROES, ORDER, C, DECK, BOTS }; G.Cards = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
