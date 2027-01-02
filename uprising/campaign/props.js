// Every thing that can stand in a level. Sizes in meters. The rules and the 3D view both read this.
// h: low (halves shots from that side), tall (stops them), none (just looks). hp 0 = can't be broken.
// falls: tips over, away from the blow, and hurts whoever it lands on. boom: blows up. balls: bowling balls roll out. spray: water. zap: sparks hurt whoever is next to it.
(function (G) {
const P = {};
const add = (h, list) => { for (const [id, name, w, d, hp, x] of list) P[id] = Object.assign({ id, name, w, d, hp, h }, x || {}); };
add('tall', [
  ['Arcade-Cabinet', 'Arcade game', .9, 1, 14, { zap: 1 }], ['Pallet-Rack', 'Storage rack', 2.3, .9, 18, { falls: 1 }], ['Trophy-Cabinet', 'Trophy case', 2.2, .8, 14, { falls: 1 }],
  ['Prize-Counter', 'Prize counter', 2.7, 1.2, 22], ['Photo-Booth', 'Photo booth', 2.2, 1.4, 20], ['Giant-Pin-Display', 'Giant pins', 2.6, 1, 18, { falls: 1 }], ['Party-Partition', 'Party wall', 2.6, .6, 12],
  ['Server-Cabinet', 'Server rack', .9, 1, 16, { falls: 1, zap: 1 }], ['Cooling-Cabinet', 'Cooling unit', 1.8, 1, 20], ['Roll-Cage', 'Roll cage', .9, .8, 12], ['Mobile-Tool-Wall', 'Tool wall', 1.8, .7, 14],
  ['Display-Rack', 'Robot rack', 2.9, .9, 16], ['Inspection-Pod', 'Inspection pod', 1.8, 1.3, 22, { zap: 1 }], ['Charging-Lockers', 'Charging lockers', 2.4, 1, 22, { zap: 1 }], ['Robot-Shipping-Case', 'Robot crate', 1.7, 1.3, 24],
  ['Parcel-Lockers', 'Parcel lockers', 3.9, 1.1, 30], ['Community-Notice-Board', 'Notice board', 3.4, .9, 14], ['Bus-Shelter', 'Bus stop', 3.4, 1.4, 18], ['Service-Van', 'Van', 2.2, 4.8, 30, { boom: 12 }],
  ['Waste-Truck', 'Garbage truck', 2.6, 6.3, 60, { boom: 14 }], ['Forklift', 'Forklift', 1.4, 2.4, 26, { boom: 10 }], ['Guest-Lockers', 'Lockers', 2.6, .7, 18], ['Towel-Kiosk', 'Towel stand', 2.5, 1.2, 14], ['Tube-Rack', 'Pool rings', 2.6, 1.1, 12],
  ['Vinyl-Fence', 'Fence', 4, .35, 10, { cz: -.05 }], ['Yard-Shed', 'Shed', 3, 2.6, 30], ['Water-Feature-Wall', 'Fountain wall', 3, 1, 24, { spray: 1 }], ['Pool-Equipment-Enclosure', 'Pool pump house', 3, 1.3, 24], ['SUV', 'SUV', 2.1, 4.7, 28, { boom: 12 }],
  ['Loading-Door', 'Loading door', 3.8, .8, 0], ['Display-Dock', 'Assembly ring', 2.9, 2.9, 0], ['AI-Hologram', 'The Core', 2.7, 2.7, 0],
  ['Coastal-Ranch', 'House', 12.6, 7.8, 0, { cz: -.5 }], ['Mediterranean', 'House', 12.6, 7.8, 0, { cz: -.5 }], ['Duplex', 'House', 12.6, 7.8, 0, { cz: -.5 }], ['Modern-Ranch', 'House', 12.6, 7.8, 0, { cz: -.5 }], ['Solar-Villa', 'House', 12.6, 7.8, 0, { cz: -.5 }],
  ['wall', 'Wall', 0, 0, 0]]);
add('low', [
  ['AC-Unit', 'AC unit', 1.1, 1.1, 14, { zap: 1 }], ['Air-Handler', 'Air handler', 1.9, 1.1, 20], ['Backup-Power-Cabinet', 'Battery bank', 2.1, .9, 18, { boom: 10 }], ['Power-Cabinet', 'Power box', 1.8, 1, 18, { boom: 10 }],
  ['Ball-Rack', 'Ball rack', 1.2, .5, 8, { balls: 1 }], ['Ball-Return', 'Ball return', .7, 1.5, 12, { balls: 1 }], ['Bench-Planter', 'Bench', 2.5, 1.1, 14], ['Body-Shell-Crate', 'Shell crate', 1.9, .7, 14], ['Bowling-Seats', 'Seats', 1.8, .8, 10],
  ['Box-Pallet', 'Boxes', 1.2, 1, 8], ['Bulk-Cargo-Bin', 'Cargo bin', 1.7, 1.3, 16], ['Cable-Spools', 'Cable spools', 1.9, 1.3, 20], ['Cable-Storage-Reel', 'Cable reel', 1.6, 1.1, 18], ['Cargo-Totes', 'Totes', .5, .4, 6],
  ['Clipped-Hedge', 'Hedge', 2.7, .9, 10], ['Console-Desk', 'Desk', 3.2, 1.4, 14], ['Corner-Booth', 'Booth', 2.3, 2, 16], ['Decorative-Rocks', 'Rocks', 2.3, 1.4, 36], ['Dispatch-Partition', 'Partition', 2.7, .5, 10],
  ['Equipment-Screen', 'Screen', 2.6, .5, 10], ['Electric-Pickup', 'Pickup', 2.2, 5.3, 28, { boom: 12 }], ['Sedan', 'Car', 2.1, 4.5, 24, { boom: 12 }], ['Golf-Cart', 'Golf cart', 1.5, 2.5, 16, { boom: 8 }], ['Glass-Partition', 'Glass wall', 3.2, .2, 5],
  ['Hedge-Planter', 'Planter', 2.9, 1.3, 16], ['Hurricane-Shutters', 'Shutters', 1.7, .8, 10], ['Hydrant', 'Hydrant', .6, .6, 8, { spray: 1 }], ['Lane-Divider-Bench', 'Bench', 2.2, .8, 12], ['Lifeguard-Storage', 'Pool chest', 1.3, .8, 10],
  ['Maintenance-Drawer-Bank', 'Drawers', 2, .9, 16], ['Nested-Totes', 'Totes', 1, .8, 8], ['Operator-Island', 'Control desk', 3.2, 1.2, 16, { zap: 1 }], ['Packing-Station', 'Packing bench', 1.9, .8, 12], ['Pallet-Jack', 'Pallet jack', 1.5, .7, 10],
  ['Pallet-Stack', 'Pallets', 1.4, 1.1, 10], ['Parts-Cart', 'Parts cart', 1.5, .6, 8], ['Parts-Conveyor', 'Conveyor', 2.3, .9, 16], ['Tote-Conveyor', 'Conveyor', 2.3, .9, 16], ['Patio-Set', 'Patio set', 2.6, 1.3, 8], ['Quality-Check-Station', 'Scanner', 2.8, 1.7, 18, { zap: 1 }],
  ['Road-Barrier', 'Barrier', 2, .6, 6], ['Safety-Fence', 'Mesh fence', 2.2, .4, 8], ['Score-Console', 'Score screen', .9, .6, 8, { zap: 1 }], ['Shoe-Rack', 'Shoe rack', 1.8, .6, 10], ['Tool-Cabinet', 'Tool box', .9, .6, 10], ['Trash-Bins', 'Trash cans', 1.5, .8, 6],
  ['Tropical-Planter-Wall', 'Planter wall', 3.6, 1.1, 24], ['Workbench', 'Workbench', 1.9, .9, 12], ['Wrapped-Furniture', 'Wrapped sofa', 1.6, 1.2, 10], ['Status-Kiosk', 'Kiosk', .8, .8, 10, { zap: 1 }], ['Cabana', 'Cabana', 2.8, 2.2, 12], ['Hand-Truck', 'Hand truck', .7, .7, 6],
  ['Bicycle', 'Bike', 1.6, .5, 4], ['Pool-Lounger', 'Lounger', 1.6, .8, 4], ['Robot-Arm', 'Robot arm', 1.1, .9, 0], ['Live-Oak', 'Oak', 1, 1, 30], ['Gumbo-Limbo', 'Tree', 1, 1, 30], ['Coconut-Palm', 'Palm', .6, .6, 20], ['Royal-Palm', 'Palm', .6, .6, 20], ['Palm-Tree', 'Palm', .6, .6, 20],
  ['barrier', 'Light Wall', 1.4, .4, 10], ['lowwall', 'Low wall', 0, 0, 0]]);
add('none', [['Mailbox'], ['Stop-Sign'], ['Streetlight'], ['Traffic-Light'], ['Basketball-Hoop'], ['Croton'], ['Bougainvillea'], ['Sea-Grape'], ['Lawn-Robot'], ['Ball-and-Pins'], ['Lane-Module'], ['Screened-Pool'], ['Water-Slide']].map(a => [a[0], a[0].replace(/-/g, ' '), 0, 0, 0]));
// Built in code (game/build.js), to fill what the kits don't have: rooms, furniture and things that blow up.
add('tall', [
  ['Wall', 'Wall', 1.5, .2, 14, { cell: 1, panel: 1 }], ['Bookcase', 'Bookcase', 1.4, .5, 10, { falls: 1 }], ['Wardrobe', 'Wardrobe', 1.4, .7, 14, { falls: 1 }], ['Fridge', 'Fridge', .9, .9, 16, { falls: 1 }], ['Vending', 'Vending machine', 1.1, .9, 16, { falls: 1, zap: 1 }],
  ['Pillar', 'Pillar', .9, .9, 50], ['Container', 'Container', 2.5, 5.6, 60], ['Hedge-Wall', 'Tall hedge', 2.8, .8, 14], ['Coolant-Tank', 'Coolant tank', 1.3, 1.3, 20, { spray: 1, falls: 1 }], ['Rack-Row', 'Server row', 1.1, 2.5, 24, { falls: 1, zap: 1 }], ['Laser-Wall', 'Laser tag wall', 2.8, .3, 12]]);
add('low', [
  ['Window', 'Window', 1.5, .2, 5, { cell: 1, panel: 1 }], ['Studs', 'Stud wall', 1.5, .2, 5, { cell: 1, panel: 1 }], ['Rail', 'Railing', 1.5, .2, 6, { cell: 1, panel: 1 }], ['Sofa', 'Sofa', 2.6, .9, 10], ['Armchair', 'Armchair', .95, .9, 8], ['Coffee-Table', 'Coffee table', 1.2, .7, 4], ['Dining-Table', 'Table', 2.5, 1, 8], ['Bed', 'Bed', 1.6, 2.2, 12],
  ['Counter', 'Counter', 1.5, .7, 12], ['Stove', 'Gas stove', .95, .75, 12, { boom: 9 }], ['TV', 'TV', 1.5, .5, 6, { zap: 1 }], ['Grill', 'Gas grill', 1.1, .7, 8, { boom: 9 }], ['Jersey', 'Concrete block', 1.5, .5, 30], ['Drums', 'Fuel drums', 1.1, 1, 8, { boom: 12 }], ['Generator', 'Generator', 1.4, .9, 14, { boom: 10, zap: 1 }],
  ['Pool-Table', 'Pool table', 2.5, 1.3, 14, { balls: 1 }], ['Air-Hockey', 'Air hockey', 2.4, 1.2, 12, { zap: 1 }], ['Bar', 'Bar', 1.5, .8, 14], ['Diner-Table', 'Table', 1.1, 1.1, 6], ['Crates', 'Crates', 1.3, 1.1, 10], ['Planter-Bed', 'Flower bed', 2.6, .9, 14], ['Cable-Tray', 'Cable box', 2.5, .7, 12, { zap: 1 }], ['Pipes', 'Pipes', 2.6, .7, 18], ['Stage-Light', 'Spotlight', .8, .8, 6, { zap: 1 }]]);
add('none', [['Doorway'], ['Rug'], ['Plant-Pot'], ['Stool'], ['Cone']].map(a => [a[0], a[0].replace(/-/g, ' '), 0, 0, 0]));
G.PROPS = P; if (typeof module !== 'undefined') module.exports = P;
})(typeof window !== 'undefined' ? window : globalThis);
