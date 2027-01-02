# How the game plays (only what matters for space)

Numbers are read from the game code (`game/engine.js`, `game/board.js`), Maple Street's settings.

## The board
- Hexes. Rows run east-west; every **odd** row sits half a hex to the right. `x` counts east, `y` counts south. Maple Street is 64 by 44.
- One hex is 5 feet.
- **Every prop blocks walking**, even a lamp post or a mailbox. Units can't stand on props.

## A round
- Everyone plans at once, sees each other's plans, then watches. Order: walks, helping cards, blocks, attacks, walking away, then the robots.
- Each hero has **2 points** a round and 5 new cards. Each hero also has one move of their own every round.
- **Hits never miss.**

## Moving
- A **walk is 5 hexes for 1 point**. With **no robot (awake or asleep) within 8 hexes** it is 10.
- Friends can walk through each other. Nobody walks through a robot or a prop.
- A **close-up attack includes a run of up to 6 hexes** to any free side of the target.
- **Leaving a hex beside an enemy gives it a free hit of 6.** Once per enemy per round. Robots too.
- Robots walk 5. Close-up robots can walk plus run, 11.

## Reach
| Who | Reach |
|---|---|
| Dave, Marc | beside (after a run of 6). Dave can throw a robot 4 hexes |
| Aaron | 6 (Zap Shot). His drones see 8 and shoot 6 |
| Chris | 9 (Rifle Shot), 11 (Long Shot). Mark: 12 |
| Gun robots | 7 |
| Bulwark's rocket | 10; hits a hex and the six around it, shown a round ahead |

**The heroes' cards are being redone right now and are not in `game/` yet.** Design for these kinds of moves, which are planned whatever the final numbers:
- Dave throws robots into things, knocks them back 4, and may charge 6 hexes in a straight line through several robots.
- Chris shoots from far away (9 to 11), sometimes through a whole line of robots, and throws a grenade (everything within 2).
- Marc may fire his arm out 6 hexes and pull a robot or a friend to his side.
- Aaron puts drones down within 6 and can blow them up (everything within 2).

So leave straight runs, things to throw robots into, spots with a long view, and corners worth pulling someone out of.

## Cover and sight (this is the part that decides your design)
- **Tall** things (houses, shops, bus, vans, containers, sheds, board fences, the freezer, the lumber truck) **block sight and shots completely**. Robots and heroes do not.
- **Low** things (cars, hedges, picket fences, barriers, benches, crates, trees, and most else) do **not** block sight. A shot at someone does **half damage** if they stand beside a low (or tall) prop that is on the side the shot comes from: within about 37 degrees of the straight line. So one prop covers about a fifth of all directions; two or three around you cover much more.
- Cover does nothing against a shooter who is right beside you, or against the rocket.
- No cover at all: lamp, water, sign post, mailbox, hydrant, post box. You can shoot across water but not walk over it.
- A line that only grazes the edge of a tall hex still passes.
- **Walls are weapons.** A robot thrown or knocked into something takes damage (8 for a throw, 6 for a knock), and so does a hero knocked back.

## Fog
- A hero sees **12 hexes**, through low things, not through tall ones. Seeing any part of a prop shows all of it. Places seen before stay dimmed. Robots show only while in view. Towers always show.

## Guards
- Robots stand in **groups** and do nothing until woken.
- A group wakes when a hero is **within 9 hexes and in plain view** of one of them at the start of a round, or one of them is hit.
- When a tower falls, the nearest sleeping group wakes and comes.

## Robots (Maple Street numbers)
| Type | Health | What it does |
|---|---|---|
| sentinel | 9-12 | small, comes in packs, punches 6 |
| relay | 10-13 | gun, small shots, marks a hero to take more |
| ranger | 13-15 | gun, reloads one round, big shot 18 the next |
| patrol | 31-32 | gun, mid damage |
| breaker | 22-26 | close-up, knocks you back 2 |
| barricade | 28-32 | shields robots within 2 of it |
| bulwark | 57-59 | big, rocket, then punches; grows stronger |

## Towers and winning
- Three signal towers, **30 health** each. **Wreck any two** to win.
- The towers take turns calling: every third round one of them (every second round once a tower is down), unless 14 robots are already awake. The new ones arrive next round on open hexes within 3 steps of the tower. A hero standing on an arrival hex holds that robot back one round.
- What arrives is stronger when the heroes are healthy and weaker when they are hurt.

## Heroes
- Health: Dave 46, Aaron 32, Chris 36, Marc 40.
- Knocked down: a friend runs up (6) and picks them up for 1 point; the second time 2 points; back at a quarter health. Third time they are out.
- Supplies on the ground: **first aid** (+12 health), **battery** (+2 points next round). You get them by ending a walk or run on that hex. Hidden until seen.

## Camera and screens
- Fixed angle, looking **north and down**. It never turns. About 48 degrees below level on a wide screen, 62 on an upright phone. Lens 28 degrees.
- So you see the **south faces** of things, and a house hides about **3 rows behind (north of) it**. The Cover button can make tall things see-through.
- Zoomed-in view: phone upright about **11 hexes across, 19 rows deep** (34 pixels a hex); phone sideways 11 by 12; PC about 21 by 16. There is also a whole-map view and a small overview map.
- Pictures: `pictures/maple/10` to `12`.

## Length
Computer players finish Maple Street in 9 to 20 rounds, with about half their health (project notes, not re-run for this kit). The aim is 25%, so it is still too easy. The clock stops at 60 rounds.
