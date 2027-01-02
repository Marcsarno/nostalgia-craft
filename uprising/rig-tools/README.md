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

## Heroes and their weapons

Marc's hero weapons (two packs, PC and mobile, January 2). The files are his own, unchanged: `street-test/gear/pc`, `gear/mobile` and `rig-viewer/gear`.

- `fit-dump.py <fitted .blend> <out name> <body mesh>` and `fit-extra.py <fitted Aaron .blend> <out .json>` read Marc's fitted scenes: body, grips and weapon places. `aaron-match.npz` pairs the points of his Aaron with ours.
- `python3 hold.py <that folder> <weapon GLB folder> <out folder> <plain rigs> [heroes]`: puts each weapon where Marc fitted it, closes the fingers round the grip and bends the arms to it. Where an arm can't reach (Dave, past his belly) it looks for the nearest place it can. Writes the posed hero for the street game, the changed rig (Aaron without his painted goggles and old pack, Marc without his old left forearm) and `hold.json`.
- `hold.json`: which joint each weapon follows, finger turns, the ready pose, and where the left hand belongs. `rig-viewer/gear.js` uses it. The weapon places in the street game are in the `GEAR` table of `street-test/board.js`.
- Dave: Hammer, which turns into the Energy Shotgun (Charge Morph). Aaron: Arc Pistol, Drone Backpack, Lift Goggles, Sensor Drone. Chris: Precision Pulse, Tracker on the belt. Marc: Fist, Energy Blade or Pulse Cannon in place of the left forearm.

## January 2 fix: legs, hips, knees

Marc saw wide-legged walking, Dave's seat swinging and his own pelvis folding. Causes, so nobody brings them back:

- The heroes were modelled with their legs apart and the rig took that as "straight down". Now `rig.py` measures the spread and takes it out (`inw`), and `moves.py` lines up every source figure's legs the same way.
- The hip joints were 25 cm too far forward on Dave and 12 cm too far back on Marc. Their depth is now set by hand from slices through the body (`hz`).
- Hips blend into thighs like on the Mixamo figure, lower at the back (`fold`) and softer (`bw`). Knee pads and straps copy the weights of the trousers under them.
- Standing pose: feet under the hips (`stand`). Walking or running with a two-handed weapon keeps both hands on it (`carry` in `rig-viewer/gear.js`).
- `SIZE` in `hold.py`: pistol 1.35 times, rifle 1.3 times Marc's original size, as he asked.
- Heads (`jaw`, `coll` in `rig.py`): everything above a slanted line from under the chin to the nape is head, and only the throat bends. Splitting by height alone left every chin on the neck and stretched the mouths.
- Dave's straps were never joined to his shirt at the shoulders; `rig.py` sews the six slots shut.

## January 2, hands and hammer

Marc asked: wrists that don't break, arms that don't bend in non-human ways, no cheats, Yola's moves where we can. So:

- **Check first:** `node rig-tools/joints.js` measures elbows, forearms, wrists and upper arms in every frame of every weapon move, against what the recorded people do on the plain Mixamo figure, and the sharpest change of speed. Anything above about 15 cm is a snap. Looking at pictures is not enough: wrists bent 117 degrees looked fine inside a glove.
- viewer.js: the animation player skips joints whose recorded value did not change, so corrections piled up on them. `f.clean` puts them back first. Any page that plays clips and then corrects joints needs this.
- gear.js `human`: puts a hand on its grip with a real arm (elbow folds one way, the forearm carries the turn, the wrist stays in range) and stays near the recording. `G.solve` solves a whole move as one motion, once, on first use, because frame by frame the elbow jumped between two good answers.
- Guns: the barrel is level in the recorded aim (`G.level`), the hands follow. `RELOAD` is the path of the left hand over the gun, with a small energy cell as the magazine.
- Hammer: `G.ATTACKS` lists Yola's bat swing (Home run), chop (Overhead) and low slash (Side slash). The path is read from the normal-sized figure, where both hands really hold the handle, and fitted to Dave's short arms and belly by `node rig-tools/swings.js`, which writes `rig-viewer/gear/swings.json`. Run it again after changing an attack or Dave's hold.
- Marc punches with Yola's boxing moves (already left-handed) and swings the blade with two mirrored Mixamo axe moves. The Quaternius sword and punch moves jump and twist the forearm too far, so they are no longer on the buttons.
- hold.py: gun grips lean forward (`GUN.up`), the trigger finger is searched for, Aaron's left hand has its own hold for aiming, and his forehead has no painted goggles left under the real ones.
