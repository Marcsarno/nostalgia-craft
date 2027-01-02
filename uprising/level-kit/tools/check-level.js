#!/usr/bin/env node
// Checks a level export. Plain Node, no installs:  node check-level.js path/to/level-folder
// PASS = fine. WARN = allowed, but say why in notes.md. FAIL = must be fixed before sending.
'use strict';
const fs = require('fs'), path = require('path');
const dir = process.argv[2];
if (!dir) { console.log('Use: node check-level.js path/to/level-folder'); process.exit(2); }
let fails = 0, warns = 0;
const say = (t, m) => { if (t === 'FAIL') fails++; if (t === 'WARN') warns++; console.log(t.padEnd(5) + m); };
const list = (a, n) => a.slice(0, n || 6).join('; ') + (a.length > (n || 6) ? '; and ' + (a.length - (n || 6)) + ' more' : '');
const group = (t, title, items) => { if (items.length) say(t, title + ' (' + items.length + '): ' + list(items)); };
const done = () => { console.log('\n' + (fails ? 'NOT READY: ' : 'OK TO SEND: ') + fails + ' fail, ' + warns + ' warn'); process.exit(fails ? 1 : 0); };

let L;
try { L = JSON.parse(fs.readFileSync(path.join(dir, 'level.json'), 'utf8')); } catch (e) { say('FAIL', 'level.json cannot be read: ' + e.message); done(); }

// ---- 1. the shape of the file, against schema/level.schema.json (the parts of JSON Schema it uses) ----
const schemaFile = [path.join(__dirname, '../schema/level.schema.json'), path.join(__dirname, 'level.schema.json')].find(fs.existsSync);
const bad = [];
if (schemaFile) {
  const root = JSON.parse(fs.readFileSync(schemaFile, 'utf8'));
  const check = (v, s, at) => {
    if (s.$ref) s = root.$defs[s.$ref.split('/').pop()];
    const type = Array.isArray(v) ? 'array' : v === null ? 'null' : Number.isInteger(v) ? 'integer' : typeof v;
    if (s.type && !(s.type === type || s.type === 'number' && type === 'integer')) return bad.push(at + ' should be ' + s.type + ', is ' + type);
    if (s.const !== undefined && v !== s.const) bad.push(at + ' should be ' + s.const);
    if (s.enum && !s.enum.includes(v)) bad.push(at + ' is "' + v + '", allowed: ' + s.enum.join(', '));
    if (s.minimum !== undefined && v < s.minimum) bad.push(at + ' is below ' + s.minimum);
    if (s.pattern && typeof v === 'string' && !new RegExp(s.pattern).test(v)) bad.push(at + ' "' + v + '" has the wrong form');
    if (type === 'array') { if (s.minItems && v.length < s.minItems) bad.push(at + ' needs at least ' + s.minItems); if (s.maxItems && v.length > s.maxItems) bad.push(at + ' has too many'); if (s.items) v.forEach((x, i) => check(x, s.items, at + '[' + i + ']')); }
    if (type === 'object') { for (const k of s.required || []) if (!(k in v)) bad.push(at + ' is missing "' + k + '"'); for (const k in v) { if (s.properties && s.properties[k]) check(v[k], s.properties[k], at + '.' + k); else if (typeof s.additionalProperties === 'object') check(v[k], s.additionalProperties, at + '.' + k); } }
  };
  check(L, root, 'level');
  if (bad.length) { group('FAIL', 'level.json does not match the schema', bad); done(); }
  say('PASS', 'level.json matches the schema');
} else say('WARN', 'schema file not found, shape not checked');

// ---- 2. the map itself ----
const W = L.grid.width, H = L.grid.height, K = (x, y) => y * W + x, inb = (x, y) => x >= 0 && y >= 0 && x < W && y < H;
const DIRS = [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]];
const qOf = p => p.x - (p.y - (p.y & 1)) / 2, ahead = (p, d, i) => { const y = p.y + d[1] * i; return { x: qOf(p) + d[0] * i + (y - (y & 1)) / 2, y }; };
const around = p => DIRS.map(d => ahead(p, d, 1)).filter(n => inb(n.x, n.y));
const dist = (a, b) => { const q = qOf(a) - qOf(b), r = a.y - b.y; return Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r)); };
const name = p => p.id + ' ' + p.kind + ' at ' + p.x + ',' + p.y;

const rows = L.ground.length !== H ? ['there are ' + L.ground.length + ' rows, the grid says ' + H] : L.ground.map((r, y) => r.length !== W ? 'row ' + y + ' is ' + r.length + ' long' : [...r].some(c => !(c in L.groundLegend)) ? 'row ' + y + ' uses a letter not in groundLegend' : null).filter(Boolean);
if (rows.length) group('FAIL', 'ground', rows); else say('PASS', 'ground: ' + W + ' by ' + H + ' hexes, every hex has a type');

const taken = new Map(), out = [], over = [], ids = new Set(), odd = [];
for (const p of L.props) {
  if (ids.has(p.id)) odd.push('two props called ' + p.id); ids.add(p.id);
  for (const [x, y] of p.hexes) {
    if (!inb(x, y)) { out.push(name(p)); continue; }
    if (taken.has(K(x, y))) over.push(name(p) + ' and ' + taken.get(K(x, y)).id + ' both use ' + x + ',' + y);
    taken.set(K(x, y), p);
  }
  if (p.explodes && p.strength !== 'tough') odd.push(name(p) + ' explodes but is not "tough"');
}
group('FAIL', 'props off the map', out); group('FAIL', 'props overlapping', over); group('FAIL', 'prop problems', odd);
if (!out.length && !over.length) say('PASS', L.props.length + ' props, all on the map, none overlapping');

const heroes = Object.entries(L.heroStart).map(([id, p]) => ({ id, x: p.x, y: p.y }));
const robots = [].concat(...L.guardGroups.map(g => g.robots.map(r => ({ ...r, group: g.id }))));
const units = heroes.map(h => ({ n: 'hero ' + h.id, ...h })).concat(robots.map(r => ({ n: r.type + ' (' + r.group + ')', x: r.x, y: r.y })), L.towers.map(t => ({ n: t.name, x: t.x, y: t.y })));
const places = units.concat(L.supplies.map(s => ({ n: s.kind + ' supply', x: s.x, y: s.y })));
const wall = places.filter(u => !inb(u.x, u.y) || taken.has(K(u.x, u.y))).map(u => u.n + ' at ' + u.x + ',' + u.y);
const stacked = units.filter((u, i) => units.findIndex(v => v.x === u.x && v.y === u.y) !== i).map(u => u.n + ' at ' + u.x + ',' + u.y);
const towerIds = new Set(L.towers.map(t => t.id)), lost = L.reinforcements.filter(r => !towerIds.has(r.tower) || r.hexes.some(([x, y]) => !inb(x, y) || taken.has(K(x, y)))).map(r => r.tower);
const marks = L.landmarks.filter(m => !inb(m.x, m.y)).map(m => m.name);
const gnames = L.guardGroups.map(g => g.id), nogroup = [].concat(...L.guardGroups.map(g => (g.alsoWakes || []).filter(w => !gnames.includes(w))));
group('FAIL', 'things inside a prop or off the map', wall); group('FAIL', 'two units on one hex', stacked); group('FAIL', 'reinforcement hexes that are blocked, off the map, or for an unknown tower', lost); group('FAIL', 'landmarks off the map', marks); group('FAIL', 'alsoWakes names unknown groups', nogroup);
if (!wall.length && !stacked.length) say('PASS', heroes.length + ' heroes, ' + robots.length + ' guards in ' + L.guardGroups.length + ' groups, ' + L.towers.length + ' towers, ' + L.supplies.length + ' supplies, all on open ground');
if (L.towers.length < L.goal.need) say('FAIL', 'the goal needs ' + L.goal.need + ' towers, there are ' + L.towers.length);
if (robots.length < 16 || robots.length > 40) say('WARN', robots.length + ' guards. Maple Street has 28');

// ---- 3. walking ----
const walk = (from, blocked) => { const d = new Array(W * H).fill(-1), q = [...from]; for (const p of from) if (inb(p.x, p.y)) d[K(p.x, p.y)] = 0;
  for (let i = 0; i < q.length; i++) for (const n of around(q[i])) if (!blocked(K(n.x, n.y)) && d[K(n.x, n.y)] < 0) { d[K(n.x, n.y)] = d[K(q[i].x, q[i].y)] + 1; q.push(n); } return d; };
const blockedNow = k => taken.has(k), d0 = walk(heroes, blockedNow);
const beside = (d, p) => Math.min(...around(p).map(n => d[K(n.x, n.y)]).filter(v => v >= 0), 1e9);
const unreach = places.filter(u => !heroes.some(h => h.x === u.x && h.y === u.y) && inb(u.x, u.y) && d0[K(u.x, u.y)] < 0 && beside(d0, u) === 1e9).map(u => u.n);
group('FAIL', 'cannot be reached on foot from the start', unreach);
if (!unreach.length) say('PASS', 'start, towers, guards and supplies are all reachable: ' + L.towers.map(t => t.name + ' ' + (beside(d0, t) + 0) + ' steps').join(', '));
const far = L.towers.filter(t => { const s = beside(d0, t); return s < 20 || s > 60; }).map(t => t.name + ' ' + beside(d0, t));
group('WARN', 'towers very near (under 20 steps) or very far (over 60) from the start', far);
let shut = 0; for (let k = 0; k < W * H; k++) if (!taken.has(k) && d0[k] < 0) shut++;
if (shut) say('WARN', shut + ' open hexes are walled off from the start');

// ---- 4. cover ----
const all = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!taken.has(K(x, y))) all.push({ x, y });
const coverSpots = test => { const out = []; for (const p of L.props) if (p.cover !== 'none' && test(p)) for (const [x, y] of p.hexes) out.push({ x, y }); return out; };
const stepsTo = spots => { const d = new Array(W * H).fill(999), q = []; for (const s of spots) if (inb(s.x, s.y)) { d[K(s.x, s.y)] = 0; q.push(s); }
  for (let i = 0; i < q.length; i++) for (const n of around(q[i])) if (d[K(n.x, n.y)] === 999) { d[K(n.x, n.y)] = d[K(q[i].x, q[i].y)] + 1; q.push(n); } return d.map(v => Math.max(0, v - 1)); };
const measure = (d, cells) => { let sum = 0, worst = 0, at = null; for (const p of cells) { const v = d[K(p.x, p.y)]; sum += v; if (v > worst) { worst = v; at = p; } } return { avg: sum / cells.length, worst, at }; };
if (!coverSpots(() => true).length) say('FAIL', 'there is no cover at all');
if (!coverSpots(p => p.strength === 'solid').length) say('FAIL', 'there is no solid cover: everything can be broken');
if (fails && !coverSpots(p => p.strength === 'solid').length) done();
const m1 = measure(stepsTo(coverSpots(() => true)), all);
say(m1.avg > 2 ? 'FAIL' : m1.avg > 1.2 || m1.worst > 4 ? 'WARN' : 'PASS', 'steps to the nearest cover: average ' + m1.avg.toFixed(1) + ', worst ' + m1.worst + (m1.at ? ' at ' + m1.at.x + ',' + m1.at.y : '') + ' (good: average about 1, worst 4 or less)');
const tall = L.props.filter(p => p.cover === 'tall').reduce((n, p) => n + p.hexes.length, 0), low = L.props.filter(p => p.cover === 'low').reduce((n, p) => n + p.hexes.length, 0), pct = v => Math.round(v / (W * H) * 100);
say(pct(tall) + pct(low) < 14 || pct(tall) + pct(low) > 32 ? 'WARN' : 'PASS', 'hexes with tall cover ' + pct(tall) + '%, low cover ' + pct(low) + '% (Maple Street: 12% and 10%)');

// after everything breakable is gone
const solidBlock = new Set(); for (const p of L.props) if (p.strength === 'solid') for (const [x, y] of p.hexes) solidBlock.add(K(x, y));
const gone = stepsTo(coverSpots(p => p.strength === 'solid')), afterAll = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!solidBlock.has(K(x, y))) afterAll.push({ x, y });
const after = measure(gone, afterAll), d1 = walk(heroes, k => solidBlock.has(k));
let routeWorst = 0, routeAt = '';
for (const t of L.towers) { // follow one shortest route back from the tower
  let c = around(t).filter(n => d1[K(n.x, n.y)] >= 0).sort((a, b) => d1[K(a.x, a.y)] - d1[K(b.x, b.y)])[0];
  while (c) { const v = gone[K(c.x, c.y)]; if (v > routeWorst) { routeWorst = v; routeAt = c.x + ',' + c.y + ' on the way to ' + t.name; }
    const here = d1[K(c.x, c.y)]; if (!here) break; c = around(c).find(n => d1[K(n.x, n.y)] === here - 1); }
}
say(routeWorst > 10 ? 'FAIL' : routeWorst > 5 || after.avg > 3 ? 'WARN' : 'PASS', 'with every breakable gone: solid cover is ' + after.avg.toFixed(1) + ' steps away on average; on the routes to the towers the worst is ' + routeWorst + (routeAt ? ' (at ' + routeAt + ')' : '') + ' (one walk is 5)');
const thin = L.guardGroups.filter(g => { const near = L.props.filter(p => p.cover !== 'none' && p.hexes.some(([x, y]) => g.robots.some(r => dist({ x, y }, r) <= 6))); return near.length < 3 || !near.some(p => p.strength === 'solid'); }).map(g => g.id);
if (thin.length) say('WARN', 'fights with under 3 pieces of cover, or none that is solid, within 6 hexes: ' + list(thin)); else say('PASS', 'every guard group has at least 3 pieces of cover near it, one of them solid');

// ---- 5. sight ----
const isTall = new Set(), hardTall = new Set(); for (const p of L.props) if (p.cover === 'tall') for (const [x, y] of p.hexes) { isTall.add(K(x, y)); if (p.strength === 'solid') hardTall.add(K(x, y)); }
const longest = set => { let best = 0, at = ''; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) for (const d of [DIRS[0], DIRS[1], DIRS[2]]) { let c = { x, y }, n = 0; while (inb(c.x, c.y) && !set.has(K(c.x, c.y))) { n++; c = ahead(c, d, 1); } if (n > best) { best = n; at = x + ',' + y + (d === DIRS[0] ? ' going east' : d === DIRS[1] ? ' going up-right' : ' going up-left'); } } return [best, at]; };
const [run, where] = longest(isTall), [run2] = longest(hardTall);
say(run > 24 ? 'WARN' : 'PASS', 'longest straight view: ' + run + ' hexes, from ' + where + ' (a hero sees 12, guns reach 7 to 11). With breakable walls gone: ' + run2);
const mid = p => [p.x + (p.y & 1) / 2, p.y * .866];
const hexAt = (px, py) => { const r = py / .866, q = px - r / 2; let a = Math.round(q), c = Math.round(r); const b = Math.round(-q - r), da = Math.abs(a - q), db = Math.abs(b + q + r), dc = Math.abs(c - r); if (da > db && da > dc) a = -b - c; else if (dc > db) c = -a - b; return { x: a + (c - (c & 1)) / 2, y: c }; };
const sees = (a, b) => { const [ax, ay] = mid(a), [bx, by] = mid(b), n = Math.ceil(Math.hypot(bx - ax, by - ay) * 2.5); for (let i = 1; i < n; i++) { const t = i / n, p = hexAt(ax + (bx - ax) * t + .011, ay + (by - ay) * t + .007); if (isTall.has(K(p.x, p.y)) && !(p.x === b.x && p.y === b.y)) return false; } return true; };
const seen = robots.map(r => ({ r, d: Math.min(...heroes.filter(h => dist(h, r) <= 12 && sees(h, r)).map(h => dist(h, r)), 99) })).filter(o => o.d <= 12);
const woke = seen.filter(o => o.d <= 9);
if (woke.length) say('FAIL', 'guards that wake before the first move (in view within 9): ' + list(woke.map(o => o.r.type + ' (' + o.r.group + ') ' + 'at ' + o.d)));
else if (seen.length) say('WARN', 'guards already in view at the start (10 to 12 hexes, not awake yet): ' + list(seen.map(o => o.r.type + ' (' + o.r.group + ') ' + 'at ' + o.d)));
else say('PASS', 'no guard is in view at the start');

// ---- 6. explosions ----
const boom = L.props.filter(p => p.explodes), dStart = p => Math.min(...p.hexes.map(([x, y]) => Math.min(...heroes.map(h => dist({ x, y }, h)))));
const near = boom.filter(p => dStart(p) <= 4);
if (near.length) say('FAIL', 'explosive props beside the start: ' + list(near.map(name)));
else say(boom.length > 6 ? 'WARN' : 'PASS', boom.length + ' explosive props, ' + (boom.length ? 'nearest is ' + Math.min(...boom.map(dStart)) + ' hexes from the start' : 'none near the start') + (boom.length > 6 ? ' (keep them few)' : ''));

// ---- 7. model files ----
const glbInfo = file => {
  const b = fs.readFileSync(file);
  if (b.length < 20 || b.toString('ascii', 0, 4) !== 'glTF' || b.readUInt32LE(4) !== 2) throw new Error('not a GLB 2.0 file');
  if (b.readUInt32LE(8) !== b.length) throw new Error('length in the header is wrong (cut off?)');
  if (b.readUInt32LE(16) !== 0x4E4F534A) throw new Error('first chunk is not JSON');
  const j = JSON.parse(b.toString('utf8', 20, 20 + b.readUInt32LE(12))), problems = [];
  const ext = (j.extensionsUsed || []).concat(j.extensionsRequired || []);
  if (ext.some(e => /draco/i.test(e))) problems.push('Draco compression');
  if (ext.some(e => /meshopt/i.test(e))) problems.push('meshopt compression');
  if (ext.some(e => /quantization/i.test(e))) problems.push('quantized');
  if (ext.some(e => /lights/i.test(e))) problems.push('lights');
  if ((j.cameras || []).length) problems.push('cameras');
  if ((j.buffers || []).concat(j.images || []).some(x => x.uri)) problems.push('points to an outside file or data URI');
  if ((j.materials || []).length > 2) problems.push((j.materials || []).length + ' materials (2 at most)');
  if ((j.animations || []).length || (j.skins || []).length) problems.push('animation or skin');
  if ((j.nodes || []).some(n => n.matrix || n.translation || n.rotation || n.scale)) problems.push('a node is moved, turned or scaled (apply transforms first)');
  let tris = 0; const min = [1e9, 1e9, 1e9], max = [-1e9, -1e9, -1e9];
  for (const m of j.meshes || []) for (const p of m.primitives) {
    for (const [k, i] of Object.entries(p.attributes)) if (j.accessors[i].componentType !== 5126 && !problems.includes('attribute ' + k + ' is not float')) problems.push('attribute ' + k + ' is not float');
    const pos = j.accessors[p.attributes.POSITION]; if (!pos || !pos.min) throw new Error('no positions with min and max');
    if (p.mode !== undefined && p.mode !== 4) problems.push('not plain triangles');
    tris += (p.indices !== undefined ? j.accessors[p.indices].count : pos.count) / 3;
    for (let i = 0; i < 3; i++) { min[i] = Math.min(min[i], pos.min[i]); max[i] = Math.max(max[i], pos.max[i]); }
  }
  if (!tris) throw new Error('no triangles');
  return { tris, bytes: b.length, min, max, problems };
};
// triangle and size budgets by footprint: small (1 or 2 hexes), medium (3 to 8), large (9 or more)
const BUDGET = { phone: { tris: [500, 800, 2500], kb: [50, 100, 250] }, pc: { tris: [1200, 2500, 7000], kb: [150, 300, 700] } };
const missing = [], broken = [], format = [], budget = [], shape = [], needs = [], cache = new Map(), total = { phone: 0, pc: 0 };
const TALL_OK = /^(tree|bandstand|swing|slide|laundry|pump|sign|lamp)$/; // low or no cover in the game although something sticks up high
for (const p of L.props) {
  const m = p.mesh || {};
  if (!m.whole) needs.push(name(p) + ' has no "whole"');
  if (p.strength !== 'solid' && !m.broken) needs.push(name(p) + ' is ' + p.strength + ' but has no "broken"');
  if (p.strength === 'tough' && p.cover === 'tall' && !m.debris) needs.push(name(p) + ' is tough and tall but has no "debris"');
  for (const [stage, f] of Object.entries(m)) for (const set of ['phone', 'pc']) {
    const key = set + '/' + f, file = path.join(dir, 'assets', set, f);
    if (!cache.has(key)) {
      let info = null;
      if (!/^[a-z0-9_.-]+\.glb$/.test(f)) format.push(key + ': name must be lower case letters, digits, _ or -, ending .glb');
      if (!fs.existsSync(file)) missing.push(key); else try { info = glbInfo(file); } catch (e) { broken.push(key + ': ' + e.message); }
      cache.set(key, info);
      if (info) { for (const q of info.problems) format.push(key + ': ' + q);
        const size = p.hexes.length <= 2 ? 0 : p.hexes.length <= 8 ? 1 : 2;
        if (info.tris > BUDGET[set].tris[size]) budget.push(key + ' ' + info.tris + ' triangles (budget ' + BUDGET[set].tris[size] + ')');
        if (info.bytes > BUDGET[set].kb[size] * 1024) budget.push(key + ' ' + Math.round(info.bytes / 1024) + ' KB (budget ' + BUDGET[set].kb[size] + ')'); }
    }
    const info = cache.get(key); if (!info) continue;
    if (stage === 'whole') total[set] += info.tris;
    if (set !== 'phone') continue;
    const top = info.max[1];
    if (info.min[1] < -.1) shape.push(f + ' goes below the ground');
    if (stage === 'debris' && top > .15 || stage === 'broken' && p.cover !== 'tall' && top > .15) shape.push(f + ' is ' + top.toFixed(2) + ' high, open debris must stay under 0.15');
    if (stage === 'broken' && p.cover === 'tall' && (top < .4 || top > .8)) shape.push(f + ' is ' + top.toFixed(2) + ' high, low rubble should be 0.4 to 0.8');
    if ((stage === 'whole' || stage === 'hurt') && p.cover === 'tall' && top < 1.15) shape.push(f + ' is tall cover but only ' + top.toFixed(2) + ' high');
    if (stage === 'whole' && p.cover === 'low' && !TALL_OK.test(p.kind) && (top > 1.15 || top < .3)) shape.push(f + ' is low cover but ' + top.toFixed(2) + ' high');
    // does the mesh sit on its own hexes?
    const xs = p.hexes.map(([x, y]) => x - W / 2 + .25 + (y & 1) / 2), zs = p.hexes.map(([x, y]) => (y - H / 2 + .5) * .866);
    const turn = (p.rotationDeg || 0) * Math.PI / 180, c = Math.cos(turn), s = Math.sin(turn), cx = [], cz = [];
    for (const x of [info.min[0], info.max[0]]) for (const z of [info.min[2], info.max[2]]) { cx.push(p.position[0] + x * c + z * s); cz.push(p.position[2] - x * s + z * c); }
    const spill = Math.max(Math.min(...xs) - .5 - Math.min(...cx), Math.max(...cx) - Math.max(...xs) - .5, Math.min(...zs) - .58 - Math.min(...cz), Math.max(...cz) - Math.max(...zs) - .58);
    if (spill > .6 && !TALL_OK.test(p.kind)) shape.push(f + ' on ' + p.id + ' sticks ' + spill.toFixed(1) + ' hexes outside its footprint');
  }
  const xs = p.hexes.map(([x, y]) => x - W / 2 + .25 + (y & 1) / 2), zs = p.hexes.map(([, y]) => (y - H / 2 + .5) * .866), avg = a => a.reduce((n, v) => n + v, 0) / a.length;
  if (Math.hypot(p.position[0] - avg(xs), p.position[2] - avg(zs)) > .05) shape.push(p.id + ' position is not the middle of its hexes');
}
group('FAIL', 'breakable props missing a mesh name', needs); group('FAIL', 'meshes named but not in the folder', missing); group('FAIL', 'model files that do not open', broken); group('FAIL', 'model files in the wrong format', format);
group('WARN', 'over budget', budget); group('WARN', 'shape or placement', [...new Set(shape)]);
if (!needs.length && !missing.length && !broken.length && !format.length) say('PASS', cache.size + ' model files open, plain GLB, no compression. Whole-level triangles for props: phone ' + Math.round(total.phone / 1000) + 'k, PC ' + Math.round(total.pc / 1000) + 'k');
if (total.phone > 100000 || total.pc > 300000) say('WARN', 'that is a lot of triangles for one map (limit: phone 100k, PC 300k)');

if (!fs.existsSync(path.join(dir, 'notes.md'))) say('WARN', 'no notes.md saying why things are where they are');
if (!fs.existsSync(path.join(dir, 'preview')) || !fs.readdirSync(path.join(dir, 'preview')).some(f => /\.png$/.test(f))) say('WARN', 'no picture in preview/');
done();
