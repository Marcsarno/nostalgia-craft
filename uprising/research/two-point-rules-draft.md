# Two-point fight: rules (Jan 1, 2027)

Built in `street-test` (Menu > Rules). The earlier rules are still there to compare. Checks: `node duo-test.js`. Bot fights: `node duo-bots.js`.

## Both sides
- Two points a turn, five new cards for heroes. Hits never miss. Block lasts one round.
- Close-up attacks include a run of up to 6 squares; you choose which open side to stand on.
- A separate walk is 5 squares. Costs 1 point, or one free walk a round (being compared).
- Leaving someone you're beside gives them a free hit of 6. Robots too.
- Low cover (car, hedge, fence) between shooter and target halves the shot, never a miss. Houses and the van block shots completely.
- 3-cost cards cost 2 points, once a fight. Slay the Spire 2 numbers otherwise.

## Robots (Slay the Spire 2 health and damage, not lowered)
| Ours | From | Health | Moves |
|---|---|---|---|
| Marksman, gun | Crossbow Raider | 18-21 | Reload (block 3), then 14. The order isn't in the data; reload first is our pick |
| Gunner, guns | Seapunk | 44-46 | 11, then 2 x4, then block 7 and +1 |
| Brawler, close-up | Byrdonis | 81-84 | Rocket 17 on red ground, then 3 x3. +1 every round |

They walk 5 and shoot 7, or run up 11 and punch. Normal attacks hit one hero.

## Bot fights, move costs a point or is free (Jan 1)
New map, 8 robots then 4 more, random decks, 28 fights a line. Health left is out of 154. "Regular" misjudges and picks one move in four at random.

| Board | Player | Walk | Won | Health left | Rounds | Attacked, then walked off |
|---|---|---|---|---|---|---|
| Squares | regular | 1 point | 79% | 42 | 10.3 | 16% |
| Squares | regular | free | 86% | 62 | 9.4 | 60% |
| Squares | sharp | 1 point | 93% | 72 | 9.4 | 5% |
| Squares | sharp | free | 100% | 99 | 8.4 | 24% |
| Hexes | regular | 1 point | 64% | 30 | 9.3 | 14% |
| Hexes | regular | free | 82% | 51 | 9.3 | 64% |
| Hexes | sharp | 1 point | 89% | 58 | 8.9 | 4% |
| Hexes | sharp | free | 100% | 91 | 8.3 | 23% |

With 5 robots then 2 more, the bots won all 40 fights on squares either way.

## Open
- Walk: 1 point or free. Squares or hexes.
- Energy-giving cards still give 2, which is a whole turn's worth here.

## Decided by Marc (Jan 1)
Hexes, and a walk costs 1 point. No more bot fights until he says so. The big map's extra rules are in `map-design.md`.
