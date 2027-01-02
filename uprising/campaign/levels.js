// The five levels. x counts hexes, y counts rows, angles in degrees. ground() is what the floor is painted as.
(function (G) {
const node = typeof module !== 'undefined', K = node ? require('./rules.js') : G.Rules; const L = [];
const row = (k, x, y, n, step, r, dy) => Array.from({ length: n }, (_, i) => [k, x + i * step, y + i * (dy || 0), r || 0]);
// Help for the robots depends on how the four are doing: more when you're strong, none when you're nearly done.
const mood = S => { const f = K.fit(S); return f > .66 ? 2 : f > .36 ? 1 : 0; };
const left = (S, tag) => S.units.filter(u => u.tag === tag && !u.gone).length;
const fighting = S => S.units.filter(u => !u.hero && !u.gone && !u.still).length;

// ---------------------------------------------------------------- 1. A street you know. Learn cover, cars that blow up, fences that break.
L.push({ id: 'street', name: 'Maple Street', n: 1, mood: 'day', w: 34, h: 22,
  tag: 'Clear the street', brief: 'Robots are going door to door. Work your way down the street and wreck every one.',
  tips: ['Stand beside something low and shots from that side do half. Every half it eats wears it down.', 'Cars blow up. Keep them between the robots and you, not under you.'],
  starts: [[3, 11], [1, 10], [1, 13], [3, 13]],
  ground: (x, y) => y <= 6 ? 'lawn' : y === 7 || y === 14 ? 'walk' : y < 14 ? 'road' : x > 20 && x < 31 && y > 15 ? 'deck' : 'mow',
  props: [
    ['Solar-Villa', 5, 3.5], ['Duplex', 16.6, 3.5], ['Coastal-Ranch', 28.2, 3.5],
    ['Vinyl-Fence', 10.7, 5, 0], ['AC-Unit', 10.5, 2], ['Trash-Bins', 11, 7], ['Vinyl-Fence', 22.3, 5, 0], ['AC-Unit', 22.5, 2], ['Mailbox', 8.6, 7.4], ['Mailbox', 24.6, 7.4],
    ['Sedan', 7, 9, 90], ['Golf-Cart', 6, 13, 78], ['Trash-Bins', 3.5, 14.4, 180], ['Road-Barrier', 9.5, 11, 90],
    ['SUV', 13, 12, 84], ['Electric-Pickup', 14.2, 9, 90], ['Road-Barrier', 11.5, 9], ['Service-Van', 19.2, 11, 62], ['Hydrant', 17, 7], ['Sedan', 24.5, 9, 96], ['Sedan', 24, 13, 88], ['Road-Barrier', 21.5, 8, 20], ['Road-Barrier', 27.2, 11, 90], ['Golf-Cart', 29, 9, 110], ['Waste-Truck', 31.2, 12.5, 40],
    ['Clipped-Hedge', 5, 16], ['Clipped-Hedge', 7.2, 16], ['Patio-Set', 4, 19], ['Live-Oak', 9, 19], ['Community-Notice-Board', 12, 16], ['Bench-Planter', 9.5, 21], ['Hedge-Planter', 13.5, 19], ['Lifeguard-Storage', 16, 21], ['Bus-Shelter', 17, 15.4, 180], ['Towel-Kiosk', 17.5, 18.4], ['Tropical-Planter-Wall', 15, 17, 0],
    ['Cabana', 21.5, 20, 0], ['Pool-Lounger', 21, 17, 0], ['Tube-Rack', 28.5, 20.4], ['Lifeguard-Storage', 30.5, 18], ['Pool-Equipment-Enclosure', 31.5, 16, 0], ['Hedge-Planter', 20.4, 15.9], ['Clipped-Hedge', 25, 15.9], ['Clipped-Hedge', 27, 15.9], ['Decorative-Rocks', 1.5, 17], ['Coconut-Palm', 31, 20], ['Royal-Palm', 19, 20],
    ['Streetlight', 9, 7.3], ['Streetlight', 20, 7.3], ['Streetlight', 26, 14.6, 180], ['Stop-Sign', 1, 7.3], ['Mailbox', 12.8, 7.4], ['Bicycle', 20.8, 7], ['Basketball-Hoop', 33, 7, 270], ['Croton', 12.4, 20], ['Bougainvillea', 6.6, 20.8], ['Sea-Grape', 33, 17] ],
  water: [[[23, 17], [24, 17], [25, 17], [26, 17], [22, 18], [23, 18], [24, 18], [25, 18], [26, 18], [27, 18], [23, 19], [24, 19], [25, 19], [26, 19]]],
  bots: [['sentinel', 10, 10, 1, 3], ['sentinel', 11, 13, 1, 3], ['relay', 15, 11, 1, 3], ['sentinel', 12, 8, 1, 3], ['patrol', 21, 13, 2, 3], ['sentinel', 20, 9, 2, 3], ['sentinel', 18, 14, 2, 3], ['ranger', 23, 7, 2, 3], ['relay', 22, 9, 2, 3], ['breaker', 27, 13, 3, 3], ['sentinel', 28, 15, 3, 3], ['relay', 30, 10, 3, 3], ['patrol', 26, 8, 3, 3], ['ranger', 32, 10, 3, 3], ['sentinel', 29, 7, 3, 3]],
  items: [['aid', 13, 20], ['power', 11, 3], ['aid', 32, 9]],
  onRound(S, log) { if (S.round === 5 && mood(S)) { K.later(S, 'sentinel', 33, 9); if (mood(S) > 1) K.later(S, 'sentinel', 33, 11); } },
  won: S => !fighting(S) && !S.coming.length && S.round > 5 || !fighting(S) && !S.coming.length && S.round > 0 });

// ---------------------------------------------------------------- 2. Slippery lanes, racks full of bowling balls, robots crawling out where the pins were.
L.push({ id: 'bowl', name: 'Tenpin Lanes', n: 2, mood: 'neon', w: 30, h: 22,
  tag: 'Wreck the 3 robot pods', brief: 'They put robot pods where the pins used to be. Each pod keeps sending robots until you wreck it.',
  tips: ['The lanes are slick: whatever gets knocked onto one slides twice as far.', 'Hit a ball rack and the balls roll away from you, through whoever is there.'],
  starts: [[14, 20], [12, 21], [17, 21], [15, 21]], slick: (x, y) => y <= 7 && x >= 4 && x <= 25,
  ground: (x, y) => y <= 7 && x >= 4 && x <= 25 ? 'lane' : 'carpet',
  walls: [[-.3, -.4, 30.3, -.4, 'tall'], [-.25, 0, -.25, 21, 'tall'], [30.25, 0, 30.25, 21, 'tall']],
  props: [
    ...[5.5, 8.5, 11.5, 14.5, 17.5, 20.5, 23.5].map(x => ['Lane-Module', x, 3.4]),
    ['Lane-Divider-Bench', 7, 5.2, 90], ['Ball-Rack', 10, 4, 90], ['Lane-Divider-Bench', 13, 5.2, 90], ['Ball-Rack', 16, 4, 90], ['Lane-Divider-Bench', 19, 5.2, 90], ['Ball-Rack', 22, 4, 90], ['Lane-Divider-Bench', 24.6, 5.2, 90], ['Ball-Return', 7, 8.2], ['Ball-Return', 13, 8.2], ['Ball-Return', 19, 8.2], ['Ball-Return', 24.8, 8.2], ['Score-Console', 10, 8], ['Score-Console', 16, 8], ['Score-Console', 22, 8],
    ['Bowling-Seats', 5, 10], ['Bowling-Seats', 8.5, 10], ['Bowling-Seats', 11.5, 10], ['Bowling-Seats', 17.5, 10], ['Bowling-Seats', 20.5, 10], ['Bowling-Seats', 24, 10],
    ['Ball-Rack', 14.5, 11], ['Ball-Rack', 6.8, 12], ['Ball-Rack', 22.5, 12],
    ['Corner-Booth', 1.6, 3.6, 90], ['Corner-Booth', 1.6, 7, 90], ['Corner-Booth', 27.9, 3.6, 270], ['Corner-Booth', 27.9, 7, 270],
    ['Giant-Pin-Display', 14.6, 14], ['Lane-Divider-Bench', 10.5, 14], ['Lane-Divider-Bench', 19, 14], ['Trophy-Cabinet', 11.3, 17], ['Trophy-Cabinet', 18, 17],
    ...row('Arcade-Cabinet', 1, 13, 4, 1, 0), ...row('Arcade-Cabinet', 2.5, 16, 4, 1, 180), ...row('Arcade-Cabinet', 1, 19, 4, 1, 0), ['Corner-Booth', 8, 19.6], ['Ball-Rack', 7, 15],
    ['Party-Partition', 23.25, 14, 90], ['Party-Partition', 23.25, 16, 90], ['Photo-Booth', 27.6, 12.6], ['Corner-Booth', 26, 16], ['Shoe-Rack', 22, 18.4], ['Prize-Counter', 27, 19.4], ['Corner-Booth', 20.6, 20.4], ['Ball-Rack', 24, 21], ['Hedge-Planter', 14.6, 17.6] ],
  machines: [['Inspection-Pod', 8, 2, 0, { name: 'Robot pod', hp: 30, tag: 'pod', about: 'Sends out a robot every other round until it’s wrecked.' }], ['Inspection-Pod', 14, 2, 0, { name: 'Robot pod', hp: 30, tag: 'pod', about: 'Sends out a robot every other round until it’s wrecked.' }], ['Inspection-Pod', 20, 2, 0, { name: 'Robot pod', hp: 30, tag: 'pod', about: 'Sends out a robot every other round until it’s wrecked.' }]],
  bots: [['sentinel', 12, 12, 1, 1], ['patrol', 17, 12, 1, 1], ['relay', 15, 9, 1, 1], ['sentinel', 15, 12, 1, 1], ['sentinel', 9, 13, 1, 1], ['barricade', 3, 11, 2, 0], ['ranger', 4, 9, 2, 0], ['patrol', 2, 9, 2, 0], ['breaker', 26, 10, 3, 3], ['sentinel', 25, 9, 3, 3], ['relay', 26, 8, 3, 3], ['ranger', 25, 11, 3, 3]],
  items: [['aid', 2, 21], ['power', 28, 16], ['aid', 27, 10], ['power', 1, 9]],
  onRound(S, log) { if (S.round % 2 || !S.round) return; const pods = S.units.filter(u => u.tag === 'pod' && !u.gone), m = mood(S), n = m === 2 ? pods.length : m === 1 ? Math.min(2, pods.length) : Math.min(1, pods.length); if (fighting(S) > 10) return; for (const p of pods.slice(0, n)) K.later(S, ['sentinel', 'relay', 'sentinel', 'patrol'][(S.round / 2 + p.x) % 4 | 0], p.x, p.y + 2, { how: 'pod' }); },
  won: S => !left(S, 'pod') });

// ---------------------------------------------------------------- 3. Aisles of tall racks you can tip over. Three crates on a timer.
const crate = (t, r) => ({ name: 'Crate ' + r, hp: 34, tag: 'crate', type: t, about: 'Opens in round ' + r + '. Wreck it first and what’s inside never gets up.' });
L.push({ id: 'ware', name: 'The Warehouse', n: 3, mood: 'cool', w: 32, h: 22,
  tag: 'Stop the shipment', brief: 'Three crates are about to open. Wreck them before they do, or fight what’s inside. Then clear the floor.',
  tips: ['Storage racks tip over, away from whoever hits them. Mind who’s on the other side.', 'Forklifts blow up.'],
  starts: [[3, 19], [1, 18], [2, 21], [4, 21]],
  ground: (x, y) => 'floor', walls: [[-.3, -.4, 32.3, -.4, 'tall'], [-.25, 0, -.25, 21, 'tall'], [32.25, 0, 32.25, 21, 'tall']],
  props: [
    ['Loading-Door', 6, 0], ['Loading-Door', 14, 0], ['Loading-Door', 22, 0], ['Loading-Door', 28.5, 0],
    ...row('Pallet-Rack', 7, 17, 3, 1.55), ...row('Pallet-Rack', 7, 13, 3, 1.55), ...row('Pallet-Rack', 3, 9, 3, 1.55), ...row('Pallet-Rack', 15, 15, 3, 1.55), ...row('Pallet-Rack', 13, 6, 3, 1.55), ...row('Pallet-Rack', 22, 17, 3, 1.55), ...row('Pallet-Rack', 21, 12, 3, 1.55), ...row('Pallet-Rack', 23, 7, 3, 1.55),
    ...row('Tote-Conveyor', 12.5, 10, 4, 1.5), ['Forklift', 20.5, 9.4, 40], ['Forklift', 12, 19, 100], ['Box-Pallet', 5, 15], ['Box-Pallet', 6, 20], ['Box-Pallet', 3, 13], ['Pallet-Stack', 11, 15], ['Roll-Cage', 13, 13], ['Roll-Cage', 2, 15], ['Packing-Station', 17, 19], ['Packing-Station', 19, 19], ['Bulk-Cargo-Bin', 15, 21], ['Cargo-Totes', 21, 20], ['Box-Pallet', 24, 20], ['Box-Pallet', 25, 20], ['Pallet-Jack', 28, 19], ['Wrapped-Furniture', 29.5, 15], ['Wrapped-Furniture', 27, 14], ['Cable-Spools', 9, 7], ['Bulk-Cargo-Bin', 7, 4], ['Box-Pallet', 10, 3], ['Box-Pallet', 11, 3], ['Pallet-Stack', 17, 3], ['Nested-Totes', 19, 5], ['Box-Pallet', 20, 3], ['Hand-Truck', 25, 4], ['Box-Pallet', 27, 4], ['Roll-Cage', 30, 9], ['Roll-Cage', 30, 10], ['Dispatch-Partition', 1.5, 6], ['Box-Pallet', 18, 12], ['Nested-Totes', 27, 10], ['Body-Shell-Crate', 20.4, 15] ],
  machines: [['Robot-Shipping-Case', 15, 3, 0, crate('breaker', 4)], ['Robot-Shipping-Case', 29, 12, 270, crate('barricade', 6)], ['Robot-Shipping-Case', 28, 2, 0, crate('bulwark', 8)]],
  bots: [['sentinel', 9, 15, 1, 2], ['patrol', 12, 17, 1, 3], ['sentinel', 7, 18, 1, 3], ['relay', 10, 14, 1, 3], ['sentinel', 5, 11, 2, 1], ['sentinel', 3, 7, 2, 1], ['relay', 8, 10, 2, 2], ['ranger', 16, 12, 3, 3], ['patrol', 18, 8, 3, 3], ['sentinel', 15, 8, 3, 2], ['barricade', 24, 14, 4, 3], ['relay', 26, 15, 4, 3], ['ranger', 25, 9, 4, 3], ['breaker', 20, 5, 5, 2], ['sentinel', 22, 4, 5, 2], ['sentinel', 17, 5, 5, 2]],
  items: [['aid', 1, 11], ['power', 10, 5], ['aid', 30, 20], ['power', 18, 21], ['aid', 31, 6]],
  onRound(S, log) { for (const u of S.units) if (u.tag === 'crate' && !u.gone && S.round >= +u.name.slice(6)) { const t = { 4: 'breaker', 6: 'barricade', 8: mood(S) ? 'bulwark' : 'breaker' }[+u.name.slice(6)]; u.gone = 1; log.push({ t: 'open', id: u.id, x: u.x, y: u.y }); const r = K.spawn(S, t, u.x, u.y, { fresh: 1, group: 0 }); if (r) log.push({ t: 'spawn', id: r.id, x: r.x, y: r.y, how: 'crate' }); } },
  won: S => !left(S, 'crate') && !fighting(S) && S.round > 1 });

// ---------------------------------------------------------------- 4. Moving belts, robot arms that hit anyone, and the ring that builds them.
const belt = (x, y) => y === 13 && x >= 3 && x <= 28 ? 0 : y === 8 && x >= 3 && x <= 28 ? 3 : -1;
L.push({ id: 'factory', name: 'The Robot Factory', n: 4, mood: 'works', w: 32, h: 22,
  tag: 'Wreck the assembly ring', brief: 'This is where they’re made. The ring is shielded while its two power boxes stand.',
  tips: ['Belts carry whoever stands on them 2 hexes at the end of the round. Robots too.', 'The yellow arms swing at anyone beside them. Throw something at them.'],
  starts: [[15, 20], [13, 21], [18, 21], [16, 21]], belt,
  ground: (x, y) => belt(x, y) >= 0 ? 'belt' : 'plate', walls: [[-.3, -.4, 32.3, -.4, 'tall'], [-.25, 0, -.25, 21, 'tall'], [32.25, 0, 32.25, 21, 'tall']],
  props: [
    ...row('Display-Rack', 3, 1, 3, 2.2), ...row('Display-Rack', 24.5, 1, 3, 2.2), ['Inspection-Pod', 12, 1], ['Inspection-Pod', 20, 1],
    ['Robot-Arm', 7, 10], ['Robot-Arm', 13, 11, 90], ['Robot-Arm', 19, 11, 270], ['Robot-Arm', 25, 10, 180],
    ['Workbench', 10, 15], ['Workbench', 12, 15], ['Workbench', 20, 15], ['Workbench', 22, 15], ['Parts-Cart', 16, 15], ['Mobile-Tool-Wall', 5, 15.4], ['Mobile-Tool-Wall', 27, 15.4], ['Quality-Check-Station', 15.7, 17.7], ['Parts-Conveyor', 9, 18.4], ['Parts-Conveyor', 23, 18.4], ['Tool-Cabinet', 11, 20], ['Tool-Cabinet', 21, 20], ['Display-Rack', 4, 19], ['Display-Rack', 28, 19], ['Body-Shell-Crate', 2, 16], ['Body-Shell-Crate', 30, 17], ['Safety-Fence', 7, 20.6], ['Safety-Fence', 25, 20.6],
    ['Parts-Cart', 4, 11], ['Charging-Lockers', 1.5, 9], ['Charging-Lockers', 30.5, 11], ['Body-Shell-Crate', 10, 10.6], ['Body-Shell-Crate', 22, 10.6], ['Workbench', 16, 11], ['Parts-Cart', 28, 11], ['Safety-Fence', 11, 6], ['Safety-Fence', 13, 6], ['Safety-Fence', 19, 6], ['Safety-Fence', 21, 6], ['Hedge-Planter', 9, 4], ['Hedge-Planter', 23, 4], ['Status-Kiosk', 14, 7], ['Status-Kiosk', 18, 7], ['Roll-Cage', 2, 5], ['Roll-Cage', 30, 5], ['Tool-Cabinet', 7, 6], ['Tool-Cabinet', 25, 6], ['Box-Pallet', 29, 14], ['Box-Pallet', 2, 13] ],
  machines: [['Display-Dock', 16, 3, 0, { name: 'Assembly ring', hp: 80, tag: 'ring', about: 'Builds a robot every other round. Shielded while a power box stands.' }], ['Power-Cabinet', 5, 4, 0, { name: 'Power box', hp: 30, tag: 'box', about: 'Shields the assembly ring. Blows up.' }], ['Power-Cabinet', 27, 4, 0, { name: 'Power box', hp: 30, tag: 'box', about: 'Shields the assembly ring. Blows up.' }]],
  bots: [['sentinel', 12, 17, 1, 1], ['sentinel', 20, 17, 1, 1], ['relay', 16, 13, 1, 1], ['patrol', 7, 17, 2, 0], ['breaker', 5, 13, 2, 0], ['ranger', 3, 7, 2, 0], ['patrol', 25, 17, 3, 3], ['barricade', 27, 13, 3, 3], ['ranger', 29, 7, 3, 3], ['bulwark', 16, 9, 4, 1], ['relay', 14, 5, 4, 1], ['sentinel', 18, 5, 4, 1], ['sentinel', 14, 16, 1, 1]],
  items: [['aid', 1, 20], ['aid', 31, 20], ['power', 8, 2], ['power', 24, 3], ['aid', 16, 6]],
  init(S) { for (const u of S.units) if (u.tag === 'ring') u.safe = 1; },
  onDead(S, u, log) { if (u.tag === 'box' && !left(S, 'box')) for (const r of S.units) if (r.tag === 'ring') { r.safe = 0; log.push({ t: 'note', id: r.id, s: 'Shield down' }); } },
  onRound(S) { if (S.round % 2 === 0 && left(S, 'ring') && fighting(S) < 10) { const m = mood(S); K.later(S, ['sentinel', 'patrol', 'relay', 'breaker'][(S.round / 2) % 4], 15, 6, { how: 'ring' }); if (m > 1) K.later(S, 'sentinel', 17, 6, { how: 'ring' }); } },
  onEnd(S, log) { carry(S, log, this.belt); arms(S, log); },
  won: S => !left(S, 'ring') });
function carry(S, log, belt) { for (const u of S.units) { if (u.gone || u.still || u.out) continue; const d = belt(u.x, u.y); if (d < 0) continue; const path = [[u.x, u.y]]; for (let i = 0; i < 2; i++) { const m = K.go(u, d, 1); if (!K.free(S, m.x, m.y)) break; u.x = m.x; u.y = m.y; path.push([m.x, m.y]); } if (path.length > 1) { log.push({ t: 'ride', id: u.id, path }); if (u.aim) { u.aim = null; u.step--; } } } }
function arms(S, log) { S.props.forEach((p, i) => { if (p.k !== 'Robot-Arm') return; const c = p.cells[0]; if (!c) return; for (const u of S.units.slice()) if (!u.gone && !u.still && !u.down && !u.out && !u.asleep && K.dist(u, c) === 1) { log.push({ t: 'arm', i, to: u.id }); K.hurt(S, u, 6, log, { by: 'arm', from: null }); return; } }); }

// ---------------------------------------------------------------- 5. The AI itself. First its power, then whatever it climbs into.
L.push({ id: 'core', name: 'The Server Room', n: 5, mood: 'core', w: 30, h: 22,
  tag: 'Cut its power', brief: 'This is it. The Core is safe while its three battery banks run. Take them out and see what it does next.',
  tips: ['Red floor means something lands there at the end of the next round.', 'Server racks fall over, and they spark.'],
  starts: [[14, 20], [12, 21], [17, 21], [15, 21]],
  ground: (x, y) => 'tile', walls: [[-.3, -.4, 30.3, -.4, 'tall'], [-.25, 0, -.25, 21, 'tall'], [30.25, 0, 30.25, 21, 'tall']],
  props: [
    ...row('Server-Cabinet', 4, 6, 3, 1), ...row('Server-Cabinet', 23, 6, 3, 1), ...row('Server-Cabinet', 7, 10, 3, 1), ...row('Server-Cabinet', 20, 10, 3, 1), ...row('Server-Cabinet', 4, 15, 3, 1), ...row('Server-Cabinet', 23, 15, 3, 1), ...row('Server-Cabinet', 10, 18, 2, 1), ...row('Server-Cabinet', 18, 18, 2, 1),
    ['Cooling-Cabinet', 1.4, 9.5, 90], ['Cooling-Cabinet', 28.4, 9.5, 90], ['Glass-Partition', 11, 5], ['Glass-Partition', 18.4, 5], ['Console-Desk', 10.5, 2], ['Console-Desk', 19, 2], ['Operator-Island', 14.7, 15.4, 180], ['Hedge-Planter', 9.5, 13], ['Hedge-Planter', 20, 13], ['Hedge-Planter', 12.3, 17], ['Hedge-Planter', 17.5, 16.6], ['Equipment-Screen', 6.5, 12.6], ['Equipment-Screen', 23, 12.6], ['Air-Handler', 2, 18], ['Air-Handler', 27.5, 18], ['Maintenance-Drawer-Bank', 7.5, 19.6], ['Maintenance-Drawer-Bank', 21.7, 19.6], ['Cable-Storage-Reel', 1.6, 13], ['Cable-Storage-Reel', 27.8, 13], ['Bench-Planter', 14.5, 18.4], ['Glass-Partition', 7, 3], ['Glass-Partition', 22.5, 3], ['Equipment-Screen', 11.5, 11], ['Equipment-Screen', 18, 11] ],
  machines: [['AI-Hologram', 15, 8, 0, { name: 'The Core', hp: 60, tag: 'core', about: 'The AI. Safe while a battery bank runs.' }], ['Backup-Power-Cabinet', 3, 3, 0, { name: 'Battery bank', hp: 32, tag: 'bank', about: 'Keeps the Core safe. Blows up.' }], ['Backup-Power-Cabinet', 26, 3, 0, { name: 'Battery bank', hp: 32, tag: 'bank', about: 'Keeps the Core safe. Blows up.' }], ['Backup-Power-Cabinet', 15, 3, 0, { name: 'Battery bank', hp: 32, tag: 'bank', about: 'Keeps the Core safe. Blows up.' }]],
  bots: [['sentinel', 12, 14, 1, 1], ['patrol', 18, 14, 1, 1], ['relay', 15, 11, 1, 1], ['barricade', 5, 11, 2, 0], ['ranger', 4, 8, 2, 0], ['breaker', 24, 11, 3, 3], ['ranger', 25, 8, 3, 3], ['patrol', 14, 5, 4, 1], ['sentinel', 17, 5, 4, 1]],
  items: [['aid', 1, 20], ['aid', 28, 20], ['power', 8, 7], ['power', 21, 7], ['aid', 1, 6], ['aid', 28, 6]],
  init(S) { for (const u of S.units) if (u.tag === 'core') u.safe = 1; },
  onDead(S, u, log) { if (u.tag === 'bank' && !left(S, 'bank') && !S.mem.boss) { S.mem.boss = 1; for (const r of S.units) if (r.tag === 'core') { r.gone = 1; log.push({ t: 'boss', id: r.id, x: r.x, y: r.y }); S.zones = S.zones.filter(z => z.by !== r.id); const w = K.spawn(S, 'warden', r.x, r.y, { fresh: 1, group: 0, boss: 1 }); if (w) log.push({ t: 'spawn', id: w.id, x: w.x, y: w.y, how: 'boss' }); } } },
  onRound(S, log) { const c = S.units.find(u => u.tag === 'core' && !u.gone); if (c && S.round > 1) { const T = K.up(S).slice().sort((a, b) => K.dist(a, c) - K.dist(b, c)); const h = T[S.round % T.length]; if (h) { S.zones = S.zones.concat({ x: h.x, y: h.y, r: 1, by: c.id, at: S.round }); } if (S.round % 3 === 0 && fighting(S) < 9) { K.later(S, mood(S) > 1 ? 'patrol' : 'sentinel', 13, 9, { how: 'core' }); if (mood(S)) K.later(S, 'sentinel', 17, 9, { how: 'core' }); } } },
  onEnd(S, log) { const c = S.units.find(u => u.tag === 'core' && !u.gone); if (!c) return; const Z = S.zones.filter(z => z.by === c.id); S.zones = S.zones.filter(z => z.by !== c.id); for (const z of Z) { log.push({ t: 'strike', id: c.id, x: z.x, y: z.y }); K.boom(S, z, z.r, Math.round(12 * S.hit), log, { by: c.id, cover: 14 }); } },
  onCall(S, r, log) { const m = mood(S); if (fighting(S) > 6) return; K.later(S, 'sentinel', r.x - 2, r.y + 1, { how: 'core' }); if (m) K.later(S, m > 1 ? 'patrol' : 'relay', r.x + 2, r.y + 1, { how: 'core' }); },
  won: S => !!S.mem.boss && !S.units.some(u => u.type === 'warden' && !u.gone) });
L.forEach(K.addLevel); G.Levels = L; if (node) module.exports = L;
})(typeof window !== 'undefined' ? window : globalThis);
