#!/usr/bin/env node
// Writes ../example-level/ from the real game data in ../game/. No installs: node export-maple-street.js
// level.json comes straight from town.js and engine.js. The meshes come from the game's own drawing code (board.js, lived.js).
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), GAME = path.join(ROOT, 'game'), OUT = path.join(ROOT, 'example-level');
const THREE = require(path.join(GAME, 'vendor/three.min.js'));
const E = require(path.join(GAME, 'engine.js')), T = require(path.join(GAME, 'town.js'));
E.setGrid('hex');
const S = E.newFight('town', 1, { set: 'mix', foes: 'sts2', turns: true, duo: 'cost' });
const W = T.w, H = T.h;

// ---- the game's own prop drawings ----
global.THREE = THREE; global.window = global;
(0, eval)(fs.readFileSync(path.join(GAME, 'lived.js'), 'utf8'));
const src = fs.readFileSync(path.join(GAME, 'board.js'), 'utf8');
const cut = (from, to) => { const a = src.indexOf(from), b = src.indexOf(to, a); if (a < 0 || b < 0) throw new Error('board.js changed: cannot find ' + from); return src.slice(a, b); };
const lib = new Function('THREE', 'window', 'E', 'foggy',
  "const lin = c => new THREE.Color(c).convertSRGBToLinear();\n" + cut('class Bake {', 'const N = 16, HALF = 8;') + '\nreturn { Bake, PROPS };')(THREE, global, { hex: true, N: W }, m => m);
const { Bake, PROPS } = lib;

// ---- what each kind is (cover comes from the game; strength and explodes are the breakable PROPOSAL) ----
const TALL = ['house', 'shop', 'van', 'school', 'bus', 'container', 'home', 'store', 'shed', 'board', 'freezer', 'truck'], OPEN = ['lamp', 'water', 'sign', 'mailbox', 'hydrant', 'post'];
const SOLID = ['home', 'store', 'bus', 'container', 'water', 'rock', 'tree', 'bandstand'];
const TOUGH = ['car', 'van', 'truck', 'dumpster', 'crate', 'board', 'shed', 'freezer', 'pump', 'lumber', 'pool'];
const coverOf = k => TALL.includes(k) ? 'tall' : OPEN.includes(k) ? 'none' : 'low';
const strengthOf = k => SOLID.includes(k) ? 'solid' : TOUGH.includes(k) ? 'tough' : 'light';

// ---- hex to world, exactly as board.js P(x,y) ----
const P = (x, y) => [x - W / 2 + .25 + (y & 1) / 2, (y - H / 2 + .5) * .866];
const r3 = v => Math.round(v * 1000) / 1000;

// ---- GLB writer: one mesh, one material, float positions, normals and linear vertex colors ----
function glb(bake, name) {
  const n = bake.p.length / 3, arrays = [bake.p, bake.n, bake.c].map(a => Float32Array.from(a));
  const min = [1e9, 1e9, 1e9], max = [-1e9, -1e9, -1e9];
  for (let i = 0; i < n * 3; i++) { const v = arrays[0][i]; min[i % 3] = Math.min(min[i % 3], v); max[i % 3] = Math.max(max[i % 3], v); }
  const bin = Buffer.concat(arrays.map(a => Buffer.from(a.buffer)));
  const json = { asset: { version: '2.0', generator: 'uprising level kit' }, scene: 0, scenes: [{ nodes: [0] }], nodes: [{ mesh: 0, name }],
    meshes: [{ name, primitives: [{ attributes: { POSITION: 0, NORMAL: 1, COLOR_0: 2 }, material: 0 }] }],
    materials: [{ name: 'flat', pbrMetallicRoughness: { baseColorFactor: [1, 1, 1, 1], metallicFactor: 0, roughnessFactor: 1 } }],
    accessors: [0, 1, 2].map(i => Object.assign({ bufferView: i, componentType: 5126, count: n, type: 'VEC3' }, i ? {} : { min, max })),
    bufferViews: [0, 1, 2].map(i => ({ buffer: 0, byteOffset: i * n * 12, byteLength: n * 12, target: 34962 })), buffers: [{ byteLength: bin.length }] };
  let j = Buffer.from(JSON.stringify(json)); j = Buffer.concat([j, Buffer.alloc((4 - j.length % 4) % 4, 32)]);
  const head = Buffer.alloc(12), h = (len, type) => { const b = Buffer.alloc(8); b.writeUInt32LE(len, 0); b.writeUInt32LE(type, 4); return b; };
  head.write('glTF', 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(12 + 8 + j.length + 8 + bin.length, 8);
  return Buffer.concat([head, h(j.length, 0x4E4F534A), j, h(bin.length, 0x004E4942), bin]);
}

// ---- broken versions ----
let seed = 1;
const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const seedOf = s => { seed = [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 2147483646, 7) + 1; };
const toHex = i => '#' + new THREE.Color(i[0], i[1], i[2]).convertLinearToSRGB().getHexString();
function colorsOf(bake) { // the colors a prop is mostly made of, so its rubble looks like it
  const m = new Map(); for (let i = 0; i < bake.c.length; i += 9) { const k = bake.c.slice(i, i + 3).map(v => v.toFixed(3)).join(); m.set(k, (m.get(k) || 0) + 1); }
  return [...m].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k]) => toHex(k.split(',').map(Number)));
}
// offsets: the centres of the footprint hexes, measured from the mesh origin
function rubble(offsets, cols) { // waist high: low cover
  const b = new Bake();
  offsets.forEach(([x, z], i) => {
    b.box(.72 + rnd() * .16, .3 + rnd() * .1, .5 + rnd() * .16, cols[i % cols.length], x, .17, z, rnd() * .5 - .25);
    b.box(.4 + rnd() * .2, .22, .34 + rnd() * .14, cols[(i + 1) % cols.length], x + rnd() * .2 - .1, .45 + rnd() * .06, z + rnd() * .16 - .08, rnd() * 3, 0, rnd() * .3 - .15);
    for (let q = 0; q < 2; q++) b.box(.16, .1, .14, cols[(i + q) % cols.length], x + rnd() * .7 - .35, .05, z + rnd() * .6 - .3, rnd() * 3);
  });
  return b;
}
function debris(offsets, cols, per) { // flat: units walk over it. Nothing taller than 0.12
  const b = new Bake();
  offsets.forEach(([x, z], i) => { for (let q = 0; q < (per || 5); q++) { const h = .03 + rnd() * .06; b.box(.1 + rnd() * .22, h, .05 + rnd() * .12, cols[(i + q) % cols.length], x + rnd() * .7 - .35, h / 2, z + rnd() * .6 - .3, rnd() * 3); } });
  return b;
}
function hurtCopy(whole, cols) { // same shape, scorched and knocked about: still gives the same cover
  const b = new Bake(); b.p = whole.p.slice(); b.n = whole.n.slice(); b.c = whole.c.slice(); b.s = whole.s.slice();
  for (let i = 0; i < b.c.length; i += 9) if (rnd() < .22) for (let q = 0; q < 9; q++) b.c[i + q] *= .35;
  let top = 0, xs = 0, zs = 0; for (let i = 0; i < b.p.length; i += 3) { top = Math.max(top, b.p[i + 1]); xs = Math.max(xs, Math.abs(b.p[i])); zs = Math.max(zs, Math.abs(b.p[i + 2])); }
  for (let q = 0; q < 6; q++) b.box(.14, .05, .1, cols[q % cols.length], (rnd() * 2 - 1) * xs, .025, (rnd() < .5 ? -1 : 1) * (zs * .9), rnd() * 3);
  return b;
}
const HAND = { // the worked examples: hand-made broken versions that still read as what they were
  car(off, cols, color) { const b = debris(off, [color, '#39404f', '#26252d'], 4); for (const s of [-1, 1]) { const g = new THREE.CylinderGeometry(.25, .25, .1, 10); b.add(g, '#26252d', s * .9, .05, s * .2); } b.box(.9, .04, .6, color, -.1, .04, 0, .4); return b; },
  fence(off) { const b = new Bake(); off.forEach(([x, z]) => { for (let q = 0; q < 4; q++) b.box(.13, .045, .5, '#fffaf0', x - .36 + q * .24, .025 + (q % 2) * .02, z + rnd() * .3 - .15, rnd() * 1.4 - .7); b.box(.7, .04, .05, '#f3ede4', x, .07, z, rnd() * .8 - .4); }); return b; },
  hedge(off) { const b = new Bake(); off.forEach(([x, z]) => { for (let q = 0; q < 6; q++) { const g = new THREE.IcosahedronGeometry(.1 + rnd() * .06, 0); g.scale(1, .45, 1); b.add(g, ['#6f9a3f', '#5f8a3a', '#7ba647', '#7a5340'][q % 4], x + rnd() * .7 - .35, .045, z + rnd() * .6 - .3, rnd() * 3); } }); return b; },
  crate(off) { return debris(off, ['#b98a55', '#8f6639', '#b98a55'], 7); },
  barrier(off) { const b = new Bake(); off.forEach(([x, z]) => { for (let i = 0; i < 6; i++) b.box(.14, .05, .18, i % 2 ? '#f6efe2' : '#e8722c', x - .35 + i * .15, .03, z + rnd() * .4 - .2, rnd() * 2); for (const s of [-1, 1]) b.box(.5, .06, .07, '#4a4755', x + s * .25, .035, z + s * .22, rnd()); }); return b; },
  bench(off) { const b = new Bake(); off.forEach(([x, z]) => { for (let q = 0; q < 3; q++) b.box(.6, .05, .11, '#a9794b', x + rnd() * .3 - .15, .03 + q * .015, z + q * .18 - .18, rnd() * 1.2 - .6); b.box(.3, .07, .08, '#4a4755', x, .04, z + .25, rnd() * 3); }); return b; },
  board(off) { const b = new Bake(), wood = ['#b0835c', '#a87b55', '#b98d66', '#8a6242']; off.forEach(([x, z], i) => { for (let q = 0; q < 4; q++) { const h = .34 + rnd() * .24; b.box(.2, h, .09, wood[q % 4], x - .36 + q * .24, h / 2, z + rnd() * .1 - .05, rnd() * .3 - .15, 0, rnd() * .2 - .1); } b.box(.8, .1, .16, wood[(i + 1) % 4], x, .2, z + .2, rnd() * .4 - .2); b.box(.7, .06, .2, wood[i % 4], x, .05, z - .24, rnd() - .5); }); return b; }
};

// ---- build ----
fs.rmSync(path.join(OUT, 'assets'), { recursive: true, force: true }); // notes.md and preview/ are written by hand and kept
for (const d of ['assets/phone', 'assets/pc', 'preview']) fs.mkdirSync(path.join(OUT, d), { recursive: true });
const made = new Set();
function write(name, bake) {
  const file = name + '.glb';
  if (!made.has(file)) { made.add(file); const data = glb(bake, name); for (const s of ['phone', 'pc']) fs.writeFileSync(path.join(OUT, 'assets', s, file), data); }
  return file;
}
const props = T.props.map((p, i) => {
  const [kind, x, y, w, d, color, label] = p, hexes = E.covers(p).map(q => [q.x, q.y]);
  const pts = hexes.map(h => P(h[0], h[1])), cx = pts.reduce((a, q) => a + q[0], 0) / pts.length, cz = pts.reduce((a, q) => a + q[1], 0) / pts.length;
  const cover = coverOf(kind), strength = strengthOf(kind);
  const turned = kind === 'car' && d > w; // one car mesh serves both ways round
  const mw = turned ? d : w, md = turned ? w : d, off = pts.map(q => turned ? [-(q[1] - cz), q[0] - cx] : [q[0] - cx, q[1] - cz]);
  let key = [kind, mw + 'x' + md, (color || '').replace('#', ''), (label || '').toLowerCase().replace('#', '')].filter(Boolean).join('_');
  if (kind === 'hedge' && d > 1) key += y & 1 ? '_oddrow' : '_evenrow';
  const whole = new Bake();
  seedOf(key);
  if (kind === 'water') off.forEach(([a, b]) => { const g = new THREE.CircleGeometry(.5774, 6, Math.PI / 6); g.rotateX(-Math.PI / 2); whole.add(g, '#5f9fb8', a, .01, b); });
  else if (kind === 'hedge') off.forEach(([a, b]) => PROPS.hedge(whole, a, b, 1, 1));
  else PROPS[kind](whole, 0, 0, mw, md, color, label);
  const mesh = { whole: write(key + '_whole', whole) };
  if (strength !== 'solid') {
    const cols = colorsOf(whole);
    if (strength === 'tough') { seedOf(key + 'h'); mesh.hurt = write(key + '_hurt', hurtCopy(whole, cols)); }
    seedOf(key + 'b');
    const flat = () => HAND[kind] && kind !== 'board' ? HAND[kind](off, cols, color) : debris(off, cols);
    if (cover === 'tall') { mesh.broken = write(key + '_broken', HAND[kind] ? HAND[kind](off, cols, color) : rubble(off, cols)); seedOf(key + 'd'); mesh.debris = write(key + '_debris', debris(off, cols)); }
    else mesh.broken = write(key + '_broken', flat());
  }
  return { id: 'p' + (i + 1), kind, x, y, w, d, hexes, position: [r3(cx), 0, r3(cz)], rotationDeg: turned ? 90 : 0, cover, strength, explodes: kind === 'pump', ...(color ? { color } : {}), ...(label ? { label } : {}), mesh };
});

// ground: one letter a hex, water included
const LEGEND = { '.': 'grass', r: 'road', w: 'walk', p: 'path', l: 'lot', d: 'dirt', v: 'drive', k: 'deck', s: 'sand', '~': 'water' };
const letter = Object.fromEntries(Object.entries(LEGEND).map(([a, b]) => [b, a]));
const wet = new Set(); for (const p of T.props) if (p[0] === 'water') for (const c of E.covers(p)) wet.add(c.x + ',' + c.y);
const ground = Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_, x) => letter[wet.has(x + ',' + y) ? 'water' : T.ground(x, y)]).join(''));

// where a tower's helpers arrive: the game takes open hexes within 3 walking steps, farthest first
const reinforcements = E.robots(S).filter(u => u.type === 'tower').map((u, i) => ({ tower: 't' + (i + 1), hexes: E.reach(S, u, 3).sort((a, b) => b.d - a.d || a.y - b.y).slice(0, 3).map(q => [q.x, q.y]) }));

const at = (x, y) => { const q = P(x, y); return [r3(q[0]), 0, r3(q[1])]; };
const decor = [['canopy', 9.7, 11, 'roof on two posts over the pumps, 9 wide, 2.4 high. Blocks nothing'], ['bike', 26, 36, 'lying on the grass'], ['bike', 7, 30, 'lying on the grass']]
  .concat([[26, 22], [37, 21], [35, 19], [30, 38], [32, 38]].map(([x, y]) => ['cone', x, y, 'traffic cone']))
  .map(([kind, x, y, note], i) => ({ id: 'd' + (i + 1), kind, position: at(x, y), rotationDeg: 0, note }));

const level = {
  formatVersion: 1, id: 'maple-street', name: T.name, idea: T.idea,
  grid: { type: 'hex-rows', width: W, height: H, shiftedRows: 'odd', hexWidth: 1, rowStep: 0.866, feetPerHex: 5 },
  goal: { type: 'wreck-towers', need: 2 },
  groundLegend: LEGEND, groundColors: Object.fromEntries((src.match(/const COL = \{([^}]*)\}/)[1].match(/\w+: '#[0-9a-f]{6}'/g)).map(t => t.split(/: |'/).filter(Boolean))), ground, props, decor,
  heroStart: Object.fromEntries(Object.entries(T.heroes).map(([k, [x, y]]) => [k, { x, y }])),
  guardGroups: Object.entries(T.groups).map(([id, rs]) => ({ id, alsoWakes: [], robots: rs.map(([type, x, y]) => ({ type, x, y })) })),
  towers: T.towers.map((t, i) => ({ id: 't' + (i + 1), name: t.name, x: t.x, y: t.y, health: E.get(S, 'r' + (i + 1)).max })),
  supplies: T.items.map((s, i) => ({ id: 's' + (i + 1), kind: s.kind, x: s.x, y: s.y })),
  reinforcements,
  landmarks: T.places.map(([name, x, y]) => ({ name, x, y }))
};
const compact = JSON.stringify(level, null, 1).replace(/\[\s+(-?[\d.]+),\s+(-?[\d.]+)(?:,\s+(-?[\d.]+))?\s+\]/g, (m, a, b, c) => '[' + [a, b, c].filter(v => v !== undefined).join(', ') + ']');
fs.writeFileSync(path.join(OUT, 'level.json'), compact + '\n');
console.log('Wrote', OUT, '|', props.length, 'props |', made.size, 'meshes per set');
