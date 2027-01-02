# Breakable environment

**This is a PROPOSAL. Nothing breaks in the game yet.** The game code treats every prop as permanent. Design your assets for it anyway, so they are ready.

## Three strengths
- **solid**: never breaks. Ground, main bodies of houses and shops, trees, rocks, water, the crashed bus, shipping containers.
- **tough**: takes about **20 damage** (a hero's basic hit is about 6 to 9, so two or three hits). Cars, vans, dumpsters, crates, sheds, sections of wall, shop fronts.
- **light**: breaks from any hit, or when a unit is thrown or runs through it. Fences, hedges, barricades, benches, bins, sign posts.

## What breaking does
- **Tall -> low cover (rubble) -> open ground.**
- **Low cover -> open ground**, with small debris units walk over.
- Rubble still blocks walking, like any low cover. Debris doesn't.

## The meshes
Same origin and footprint for all of them.
| File | When | Height |
|---|---|---|
| `whole` | always | tall 1.15+, low about 0.5-0.9 |
| `hurt` | optional, tough only: damaged but same cover | as whole |
| `broken` | every tough and light prop. Tall: waist-high rubble. Others: flat debris | rubble 0.4-0.8; debris under 0.15 |
| `debris` | tough tall props only: the second break | under 0.15 |

## Explodes (optional tag)
Gas pumps, propane tanks, maybe parked cars. Damage to everything within **2 hexes**. Keep them few (6 at most), easy to spot, and never beside the heroes' start. How much damage is not decided. In the example only the two gas pumps explode.

## Level rules that follow
- No fight may depend on one breakable piece.
- After everything breakable is gone, solid cover is still within reach on every route.
- Breaking should open new routes (a fence or wall between yards).

## Every prop in the game now
Footprint is width x depth in hexes. Cover is from the code; strength is the proposal.
| Prop | Footprint | Cover | Strength | Turns into |
|---|---|---|---|---|
| home (house) | 8x5 | tall | solid | - |
| store (gas, diner, hardware) | 9x4, 10x4 | tall | solid (a separate shop-front piece could be tough) | - |
| bus (crashed) | 7x1 | tall | solid | - |
| container (also the moving truck) | 4x1 | tall | solid | - |
| tree | 1x1 | low | solid | - |
| rock | 1x1 | low | solid | - |
| bandstand | 4x3 | low | solid | - |
| water | 4x1, 6x1 | none | solid | - |
| board fence | 1x2 to 1x5, 5x1 to 9x1 | tall | tough | low rubble, then debris |
| van | 3x1 | tall | tough | low wreck, then debris |
| truck (lumber) | 1x4 | tall | tough | low wreck and planks, then debris |
| shed | 2x2 | tall | tough | low rubble, then debris |
| freezer (ice box) | 1x1 | tall | tough | low rubble, then debris |
| car | 3x1 or 1x3 | low | tough | debris (maybe explodes) |
| dumpster | 2x1 | low | tough | debris |
| crate | 1x1, 2x1 | low | tough | debris |
| lumber stack | 3x2 | low | tough | scattered planks |
| pool (paddling) | 3x2 | low | tough | flat wet debris |
| pump | 1x1 | low | tough, **explodes** | debris |
| hedge | 2x1 to 4x1, 1x3, 1x4 | low | light | debris |
| fence (picket) | 3x1, 4x1 | low | light | debris |
| barrier | 1x1 | low | light | debris |
| bench | 2x1 | low | light | debris |
| picnic table | 2x1 | low | light | debris |
| trash bin | 1x1 | low | light | debris |
| swing, slide, climbing frame | 3x1, 2x1 | low | light | debris |
| laundry line | 3x1 | low | light | debris |
| vegetable bed | 2x1 | low | light | debris |
| trampoline | 2x2 | low | light | debris |
| grill | 1x1 | low | light | debris |
| lamp post | 1x1 | none | light | debris |
| sign (on a pole) | 1x1 | none | light | debris |
| mailbox, post box, hydrant | 1x1 | none | light | debris |
| cone, bicycle, pump roof | none (decoration) | none | - | - |

Broken versions of six kinds (plus board fence and pump) are hand-made in `example-level/` as examples: `pictures/maple/13-example-props.jpg`. The others there are automatic rubble, only so the example is complete. Do better.

![props](pictures/maple/13-example-props.jpg)

Open questions for Marc: do robot shots damage the cover they are shot through? How much does an explosion do?
