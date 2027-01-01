// Level 1, "Maple Street": 64 by 44 hexes (Marc, Jan 1: fog, many robots, and a place that looks lived in).
// One real corner of a small town, drawn to one scale (a hex is 5 feet, so a house is 8 wide and a street is 6 rows across):
//   gas station   | town park            | hardware store, lumber yard behind it
//   ------------------ Main Street, blocked by a crashed bus ------------------
//   two homes     | Maple Ave (start)    | diner and its parking lot, one more home
//   ------------------------------- Elm Street -------------------------------
// How it follows the map research (research/map-design.md): three ways up from the start, with gaps joining them; the bus, a moving truck and back fences cut every long street;
// cover within one walk everywhere, and always something that belongs there; the three towers pull you left, up and right.
(function (root) {
'use strict';
const row = (k, xs, y, ...r) => xs.map(x => [k, x, y, ...r]);
// x 0-18, y 0-17. Store at the back, two pump islands under a roof, parking by the side wall, a driveway out to Main.
const gas = [['store', 2, 2, 9, 4, '#4f8ea8', 'GAS'], ['freezer', 11, 5, 1, 1], ['dumpster', 13, 1, 2, 1], ['pump', 7, 11, 1, 1], ['pump', 12, 11, 1, 1], ['car', 8, 12, 3, 1, '#b5433a'], ['car', 2, 8, 1, 3, '#d9d4c8'], ['car', 5, 7, 1, 3, '#3f7d88'], ['sign', 17, 16, 1, 1, '#4f8ea8', 'GAS'], ['hedge', 1, 16, 3, 1], ['hedge', 9, 16, 4, 1], ['crate', 15, 9, 2, 1], ['barrier', 4, 13, 1, 1], ['trash', 11, 7, 1, 1], ['post', 1, 13, 1, 1]];
// x 19-42, y 0-17. Paths from each side meet at the bandstand; pond to the right, playground to the left.
const park = [['hedge', 19, 1, 1, 4], ['hedge', 19, 7, 1, 3], ['hedge', 19, 13, 1, 3], ['bandstand', 29, 6, 4, 3], ...row('tree', [28, 33], 15, 1, 1), ...row('tree', [28, 33], 12, 1, 1), ['bench', 26, 10, 2, 1], ['bench', 35, 10, 2, 1], ['bench', 29, 3, 2, 1],
  ['water', 36, 2, 4, 1], ['water', 35, 3, 6, 1], ['water', 35, 4, 6, 1], ['water', 35, 5, 6, 1], ['water', 36, 6, 4, 1], ['rock', 34, 2, 1, 1], ['rock', 41, 6, 1, 1], ['tree', 34, 7, 1, 1],
  ['swing', 21, 12, 3, 1], ['climb', 25, 14, 2, 1], ['slide', 22, 14, 2, 1], ['picnic', 22, 2, 2, 1], ['picnic', 25, 5, 2, 1], ['tree', 21, 5, 1, 1], ['tree', 24, 0, 1, 1], ['tree', 27, 2, 1, 1], ['tree', 41, 0, 1, 1], ['tree', 40, 9, 1, 1], ['tree', 37, 13, 1, 1], ['tree', 41, 14, 1, 1], ['trash', 27, 9, 1, 1], ['trash', 34, 14, 1, 1],
  ['hedge', 20, 17, 3, 1], ['hedge', 25, 17, 3, 1], ['hedge', 35, 17, 3, 1], ['hedge', 40, 17, 2, 1]];
// x 43-63, y 0-17. The store faces Main. Its yard is fenced: in by the gate on Main, or through the gap on the park side.
const lumber = [['store', 44, 12, 10, 4, '#b8664f', 'HARDWARE'], ...row('crate', [45, 50], 16, 2, 1), ['board', 43, 0, 1, 5], ['board', 43, 8, 1, 3], ['board', 44, 11, 6, 1], ['board', 59, 16, 5, 1], ['container', 45, 0, 4, 1, '#3f7d88'], ['container', 50, 0, 4, 1, '#b5433a'],
  ['lumber', 46, 3, 3, 2], ['lumber', 51, 3, 3, 2], ['lumber', 46, 7, 3, 2], ['lumber', 51, 7, 3, 2], ['truck', 56, 6, 1, 4, '#c79a4e'], ['container', 60, 9, 4, 1, '#54779f'], ['lumber', 60, 12, 3, 2], ['crate', 58, 2, 1, 1], ['crate', 62, 5, 2, 1], ['crate', 55, 1, 1, 1], ['post', 54, 10, 1, 1], ['trash', 57, 14, 1, 1]];
const main = [['bus', 27, 21, 7, 1, '#e8b02e'], ['car', 34, 22, 3, 1, '#77a0b0'], ['barrier', 38, 20, 1, 1], ['barrier', 38, 22, 1, 1], ['barrier', 25, 23, 1, 1], ['car', 39, 21, 3, 1, '#f1ede4'], ['van', 14, 22, 3, 1, '#4f8a6b'], ...row('car', [1, 21], 19, 3, 1, '#c79a4e'), ['car', 45, 19, 3, 1, '#54779f'], ['car', 50, 19, 3, 1, '#b5433a'], ['car', 4, 24, 3, 1, '#77a0b0'], ['car', 19, 24, 3, 1, '#d9d4c8'], ['car', 43, 24, 3, 1, '#3f7d88'], ['car', 56, 22, 3, 1, '#d9d4c8'], ['car', 9, 20, 3, 1, '#8a6f9a'],
  ...row('lamp', [6, 20, 42, 56], 18, 1, 1), ...row('lamp', [10, 27, 36, 50], 25, 1, 1), ['hydrant', 24, 18, 1, 1], ['trash', 37, 18, 1, 1], ['bench', 30, 18, 2, 1], ['mailbox', 40, 25, 1, 1]];
// x 0-27, y 26-38. Back yards along Main behind board fences with gates, houses facing Elm, a driveway beside each.
const homes = [['board', 0, 26, 5, 1], ['board', 8, 26, 9, 1], ['board', 20, 26, 7, 1], ['board', 13, 27, 1, 2], ['home', 2, 31, 8, 5, '#8fa9bd', '#6d4f5b'], ['home', 16, 31, 8, 5, '#d8b98a', '#5f6b62'], ['car', 11, 32, 1, 3, '#b5433a'], ['car', 25, 33, 1, 3, '#77a0b0'],
  ['shed', 1, 27, 2, 2, '#9a6f55'], ['laundry', 8, 28, 3, 1], ['beds', 4, 29, 2, 1], ['tramp', 21, 28, 2, 2], ['pool', 16, 28, 3, 2], ['grill', 14, 30, 1, 1], ['picnic', 24, 30, 2, 1], ['tree', 12, 29, 1, 1], ['tree', 6, 28, 1, 1], ['tree', 26, 27, 1, 1],
  ['hedge', 2, 36, 2, 1], ['hedge', 8, 36, 2, 1], ['hedge', 16, 36, 2, 1], ['hedge', 22, 36, 2, 1], ['fence', 0, 37, 4, 1], ['fence', 7, 37, 3, 1], ['tree', 13, 36, 1, 1], ['hedge', 14, 32, 1, 3], ['mailbox', 10, 38, 1, 1], ['mailbox', 24, 38, 1, 1], ['trash', 27, 37, 1, 1]];
// x 36-63, y 26-38. Diner on the corner with its lot, a hedge, then a house whose yard backs on Main.
const east = [['store', 38, 27, 9, 4, '#c8453a', 'DINER'], ['sign', 36, 27, 1, 1, '#c8453a', 'EAT'], ['dumpster', 47, 29, 2, 1], ['car', 38, 33, 1, 3, '#54779f'], ['car', 41, 33, 1, 3, '#d9d4c8'], ['car', 46, 33, 1, 3, '#c79a4e'], ['picnic', 42, 31, 2, 1], ['hedge', 37, 37, 3, 1], ['hedge', 44, 37, 4, 1], ['trash', 48, 31, 1, 1],
  ['hedge', 50, 29, 1, 3], ['hedge', 50, 34, 1, 3], ['board', 50, 26, 5, 1], ['board', 58, 26, 6, 1], ['home', 54, 31, 8, 5, '#9db08c', '#7a4f4a'], ['car', 52, 33, 1, 3, '#8a6f9a'], ['shed', 61, 27, 2, 2, '#7d8a90'], ['swing', 53, 28, 3, 1], ['beds', 57, 29, 2, 1], ['tree', 51, 27, 1, 1], ['tree', 60, 29, 1, 1], ['hedge', 54, 36, 2, 1], ['hedge', 60, 36, 2, 1], ['fence', 56, 37, 3, 1], ['mailbox', 53, 38, 1, 1]];
// The start: your truck behind the roadblock. A moving truck was left across Maple Ave.
const south = [['van', 24, 41, 3, 1, '#4f6f9a'], ['barrier', 29, 38, 1, 1], ['barrier', 33, 38, 1, 1], ['barrier', 31, 38, 1, 1], ['board2', 0, 0, 0, 0], ['container', 29, 33, 4, 1, '#f1ede4'], ['car', 29, 28, 1, 3, '#c79a4e'], ['car', 34, 34, 1, 3, '#b5433a'], ['crate', 33, 32, 1, 1], ['crate', 28, 34, 1, 1], ['barrier', 32, 27, 1, 1], ['lamp', 28, 30, 1, 1], ['lamp', 35, 32, 1, 1],
  ['car', 2, 39, 3, 1, '#3f7d88'], ['car', 17, 39, 3, 1, '#b5433a'], ['car', 42, 39, 3, 1, '#77a0b0'], ['car', 56, 39, 3, 1, '#4f8a6b'], ['car', 9, 43, 3, 1, '#d9d4c8'], ['car', 48, 43, 3, 1, '#c79a4e'], ['barrier', 21, 42, 1, 1], ['barrier', 40, 42, 1, 1], ['lamp', 6, 38, 1, 1], ['lamp', 20, 38, 1, 1], ['lamp', 42, 38, 1, 1], ['lamp', 59, 38, 1, 1]].filter(p => p[0] !== 'board2');

// What the ground is made of
const maple = x => x >= 29 && x <= 34;
function ground(x, y) {
  if (y >= 39 || y >= 19 && y <= 24 || y > 24 && maple(x)) return 'road';
  if (y === 18 || y === 25 || y === 38 || y > 24 && (x === 28 || x === 35)) return 'walk';
  if (y < 18) {
    if (x < 19) return (x === 18 || y < 2) ? 'grass' : y === 6 && x > 1 && x < 12 ? 'walk' : y > 14 && !(x > 3 && x < 9 || x > 12 && x < 17) ? 'grass' : 'lot';
    if (x < 43) { const d = Math.hypot(x - 30.7, (y - 7) * .9); if (d < 4.2 || x >= 30 && x <= 31 && y > 9 || y === 8 && (x < 28 || x > 33) || x >= 30 && x <= 31 && y < 4) return 'path'; return x >= 21 && x <= 27 && y >= 11 && y <= 15 ? 'sand' : 'grass'; }
    return y >= 16 || x >= 54 && x <= 58 && y > 10 ? 'lot' : 'dirt';
  }
  if (x < 28) { if (x >= 11 && x <= 12 && y > 30 || x >= 25 && x <= 26 && y > 31) return 'drive'; if (y === 30 && (x > 3 && x < 8 || x > 17 && x < 22)) return 'deck'; if (y > 35 && (x === 5 || x === 6 || x === 19 || x === 20)) return 'path'; return 'grass'; }
  if (x < 50) return y < 27 ? 'walk' : 'lot'; if (x >= 51 && x <= 52 && y > 30) return 'drive'; if (y === 30 && x > 55 && x < 60) return 'deck'; return y > 35 && (x === 57 || x === 58) ? 'path' : 'grass';
}
const TOWN = { id: 'town', name: 'Maple Street', goal: 'towers', w: 64, h: 44, idea: 'Wreck two of three signal towers: gas station, park, lumber yard.', map: [], bots: [], later: [], arrive: [], ground,
  heroes: { aaron: [29, 41], marc: [30, 40], dave: [32, 40], chris: [34, 41] },
  props: [].concat(gas, park, lumber, main, homes, east, south),
  towers: [{ name: 'Gas station tower', x: 15, y: 7 }, { name: 'Park tower', x: 31, y: 11 }, { name: 'Lumber yard tower', x: 54, y: 8 }],
  // Robots stand guard in groups and do nothing until a hero comes into view or hits one of them.
  groups: {
    maple: [['sentinel', 31, 30], ['sentinel', 32, 30], ['relay', 30, 29]],
    yardsWest: [['sentinel', 18, 30], ['ranger', 10, 29]],
    diner: [['sentinel', 43, 34], ['sentinel', 44, 33], ['patrol', 48, 33]],
    yardEast: [['ranger', 56, 28], ['sentinel', 59, 30]],
    bus: [['barricade', 31, 20], ['patrol', 36, 20], ['sentinel', 26, 20], ['relay', 29, 19]],
    gas: [['ranger', 13, 8], ['breaker', 9, 9], ['sentinel', 6, 14], ['sentinel', 14, 13]],
    play: [['sentinel', 23, 13], ['sentinel', 24, 11]],
    park: [['ranger', 27, 5], ['patrol', 33, 4], ['relay', 34, 12], ['sentinel', 30, 13]],
    yard: [['bulwark', 58, 6], ['barricade', 56, 11], ['breaker', 49, 9], ['ranger', 61, 2]] },
  items: [{ kind: 'aid', x: 3, y: 30 }, { kind: 'aid', x: 11, y: 6 }, { kind: 'aid', x: 38, y: 9 }, { kind: 'aid', x: 60, y: 30 }, { kind: 'aid', x: 45, y: 5 }, { kind: 'cell', x: 23, y: 28 }, { kind: 'cell', x: 49, y: 28 }, { kind: 'cell', x: 21, y: 9 }, { kind: 'cell', x: 62, y: 14 }],
  places: [['Gas station', 9, 9], ['Town park', 30, 9], ['Lumber yard', 53, 7], ['Homes', 12, 33], ['Diner', 43, 30], ['Maple Ave', 32, 36]] };
if (typeof module !== 'undefined' && module.exports) module.exports = TOWN; else root.TOWN = TOWN;
})(typeof self !== 'undefined' ? self : this);
