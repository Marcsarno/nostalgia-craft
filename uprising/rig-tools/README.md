# Hero rigs

Run from this folder with Python 3.13, `bpy` 5.3.1, numpy, scipy and PIL. Results go to `rig/v2/`.

- `python3 rig.py marc` (or dave, aaron, chris): takes the T-pose hero from `../heroes`, swaps both hands for one new five-finger hand mirrored left and right, adds the 65-joint Mixamo skeleton (exact mirror, names `mixamorig:...`), paints weights (4 joints a point at most), finds the closest arms-down pose that touches nothing. Writes `marc.glb` (standing still, used by the street game, color picture beside it) and `marc-rig.glb` (skeleton, used by the viewer).
- `python3 moves.py`: turns clips from Mixamo, Yola and Quaternius files into one shared set that fits all four heroes. Hip heights are in units of each hero's own hip height.
- `python3 cmp.py`: compares the same clips on Yola and a Mixamo figure. That is how her hanging head (24 degrees) was found and taken out.
- `python3 figure.py`: the Mixamo figure for the viewer.
- `node measure.js "Mixamo|Run"`: arm points inside the body, and sole height, for each hero.

Source figures and clips (`rig/ref`, `yola`, `lab`) and the viewer's `mixamo.glb` and `moves.glb` are not in this repository, because it is public and they are other people's files. They are in the private viewer page.

## Robots and their weapons

- `python3 -I arm.py <Marc's PC weapon folder> <out folder> relay` (or ranger, patrol, breaker, bulwark, barricade): takes the posed robot from Marc's fitted scene, simplifies it to 4,000 triangles with one color sheet, and writes where the weapon sits. Those places are the `GEAR` table in `street-test/board.js`; the weapons are his own files, unchanged, in `street-test/gear/pc` and `gear/mobile`.
- Relay: Pulse Pistol. Ranger: Sniper Rifle. Patrol: Scattergun. Breaker: Hydraulic Crusher. Barricade: Chainsaw and Riot Shield. Bulwark: Chest Cannon. Sentinel has none.
- Not used yet: Rotary Cannon, Plasma Cannon, Flamethrower, Drone Launcher and Scout, Arc Rifle, Railgun, Grenade Launcher, Support Rifle, Missile Pod, Laser Turret, Mortar Backpack, Drone Hive, Tesla Coils, Demolition Drill, Grappling Launcher, and the Bulwark truck.
