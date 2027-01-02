# How a map gets built

No two games have the same map, but nothing is random noise either. The idea comes from XCOM 2: fixed plots, swapped pieces.

## The steps
1. **The level has a fixed skeleton.** A street with a road down the middle; twelve bowling lanes; a 3 by 3 grid of warehouse blocks; two belts that cut the factory in three; four server halls around a round floor.
2. **Hand-drawn blocks fill it.** They're in `maps/<level>/blocks.md`. Blocks get picked, mirrored and sometimes flipped.
3. **The board gets cleared** around the heroes' start and around every target.
4. **It gets measured as a place to fight in** and graded out of 100 (below). Five boards are made this way (nine for the bowling alley) and the best is kept.
5. **Small changes.** Up to 110 times: add or remove one object, keep it if the grade goes up. Not in the bowling alley, which was rebuilt as a real place and keeps exactly what was drawn.
6. **Robots take their places by role.** Snipers get the long views, medics stand behind something tall, Breakers stand near something that explodes, flankers and fighters beside cover. Never in view of the start.
7. **Supplies get hidden**, off the shortest way, in different rooms, 12 or more hexes apart where possible.
8. **Stand-ins get dealt out**, so the same desk doesn't stand there six times.

## What gets measured, and the targets
| What | Target | Why |
|--|--|--|
| Open hexes you can reach | 98.5% or more | No dead pockets |
| Open hexes right beside cover | 45 to 74% | Less feels naked. More means you never have to choose |
| Cover within 2 hexes | 96% or more | Always somewhere to go |
| Clear shots between two spots 3 to 9 apart | 42 to 64% | Lower and guns are useless, higher and walls mean nothing |
| Of those shots, halved by cover | 24 to 40% | Angles matter, but flanking has to work |
| Spots with a clear view of 10 hexes | 30 to 80% | Snipers need some lanes, not all of them |
| A second, separate way to the target | at most 1.7 times as long | Going around must be a real choice |

## What I learned making them
- **A measured board can still be a silly place.** Step 5 knows about cover, not about bedrooms. That's how a vegetable bed ended up beside a bed.
- **A realistic place can be a bad fight.** Marc's feedback on the first bowling alley: "you need room to walk". Real places put furniture along the walls and leave one path. Fights need gaps every few hexes.
- **What worked best was the second bowling alley:** start from how the real building works, then tear holes in it where the fight needs them. The torn-out stretch of each ball track is the way across. The other four maps should be rebuilt like that.
- **Concept pictures are for style only,** not for layouts.
- **The goal must pull people apart.** With everything in the middle, four heroes stand in a clump and the map doesn't matter.

## Rules for a believable room
- Nothing within one hex of a door, on either side.
- Beds, counters, fridges, shelves and machines back onto a wall.
- Hedges outside, stoves in kitchens, pillars on a grid.
- Cover comes in groups that make sense, like a staged row of pallets, never as one loose box.
- Anything that has to repeat needs two or three looks.
- Main ways are at least 2 hexes wide. One-hex gaps only as a sneaky side way.

## How it's seen
From above at an angle, turned about 30 degrees, and players can turn it. During attacks the camera drops low behind the fighter, so things also have to hold up close. It has to work on a phone held upright, so a room should read at a glance.
