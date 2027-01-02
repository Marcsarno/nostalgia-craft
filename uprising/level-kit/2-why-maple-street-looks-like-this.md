# Why Maple Street looks like this

Each reason is marked **[Research]** (published advice, sources at the end), **[Marc]** (his own wish), **[Judgement]** (our call, not tested with people) or **[Measured]** (run on the map data). Coordinates are `x,y` hexes. Open `pictures/maple/00-plan-with-hex-numbers.png` beside this.

![plan](pictures/maple/00-plan-with-hex-numbers.png)
![whole map](pictures/maple/01-whole-map.jpg)

## The idea
One real corner of a small town, at one scale (a house 8 hexes wide, a street 6 rows).

```
 gas station  |  town park             |  hardware store, lumber yard behind
 ------------- Main Street, blocked by a crashed bus -------------
 two homes    |  Maple Ave (start)     |  diner and its lot, one more home
 --------------------------- Elm Street ---------------------------
```
- **[Marc]** Hexes. Big landscapes, lots of variety, "a world that's lived in", real streets and houses, not "a bunch of rocks". A walk costs a point. An earlier small map was boring: everyone stayed in the middle.
- **[Judgement]** So: 64 by 44, three towers that pull left, up and right, and each district has its own look and its own kind of fight.
- **[Research 3]** Three ways forward with gaps between them: west through the homes, north up Maple Ave, east through the diner lot.

## Numbers **[Measured]**
- Tall cover on 12% of hexes, low on 10%. From an open hex, cover is 0.7 steps away on average (worst 6, far bottom-right corner).
- Walk from the start: park tower 28 steps, gas 36, lumber 42. Tower to tower: gas-park 17, park-lumber 23, gas-lumber 41.
- 28 guards in 9 groups. Nobody wakes before you move.

## Start: Maple Ave south end (x 24-40, y 38-43)
![start](pictures/maple/02-start-maple-ave.jpg)
- Heroes: Aaron 29,41, Marc 30,40, Dave 32,40, Chris 34,41. Your truck (tall) 24-26,41.
- A roadblock of barriers at 29,38 31,38 33,38. **[Judgement]** Something to hide behind from the first step; says "the town is closed".
- No supplies, no explosives, no guard in the way.

## Maple Avenue (x 29-34, y 26-37)
- A moving truck left across the road (29-32,33), tall. **[Research 4]** Long straight streets are disliked; break the road. It also hides the first guards from the start. **[Measured]**
- Cars at 29,28-30 and 34,34-36, crates 28,34 and 33,32, a barrier 32,27: cover in a zigzag, one walk apart. **[Research 1, 6]**
- Group **maple** (sentinels 31,30 32,30, relay 30,29), 10 steps from the start. **[Judgement]** A small first fight that teaches the rules.

## West homes (x 0-27, y 26-38)
![homes](pictures/maple/07-homes-back-yards.jpg)
- Two houses (2-9,31-35 and 16-23,31-35), a driveway with a car beside each. Front hedges (y36) and picket fences (y37): low cover facing Elm.
- Back yards full of life: shed, washing line, vegetable beds, paddling pool, trampoline, grill, picnic table, trees. **[Marc]** lived-in. **[Judgement]** Each is also cover.
- Board fences along y26 (tall), with gates at x 5-7, 17-19 and 27; one divides the yards (13,27-28). **[Research 4]** They cut the view from Main Street; the gates are the choices.
- Group **yardsWest**: sentinel 18,30, ranger 10,29. Aid 3,30 and battery 23,28 tucked off the straight route. **[Judgement]** A side trip that pays.

## Main Street (y 19-24)
![main](pictures/maple/06-main-street-bus.jpg)
- Crashed school bus 27-33,21 (tall), a car against it, barriers, skid marks and cones. **[Judgement]** The landmark: it says what happened and splits the road in two.
- Parked and abandoned cars both sides, about every 10 hexes; a green van 14-16,22 (tall). **[Research 1]** Cover on both sides of a road is what makes crossing it possible.
- Group **bus** (barricade 31,20, patrol 36,20, sentinel 26,20, relay 29,19) waits behind the bus. **[Judgement]** The gate fight: go round either end, or take the side districts first.

## Gas station (x 0-18, y 0-17), tower 15,7
![gas](pictures/maple/03-gas-station.jpg)
- Store at the back (2-10,2-5), two pumps (7,11 and 12,11) under a roof, parked cars, dumpster, crates, a tall sign, hedges along the front with a driveway gap.
- **[Judgement]** The open district: long shots, little cover in the middle, for Chris and robot guns.
- Group **gas**: ranger 13,8, breaker 9,9, sentinels 6,14 and 14,13. Aid 11,6 by the door.

## Town park (x 19-42, y 0-17), tower 31,11
![park](pictures/maple/04-park.jpg)
- Paths from four sides meet at a bandstand (29-32,6-8). Pond to the right (35-40,2-6): shoot over it, can't cross. Playground with sand to the left. Trees, benches, picnic tables, rocks.
- Hedges on the west and south edges with gaps. **[Research 6]** Main ways at least two hexes wide.
- **[Judgement]** All low cover and no walls: a fight where half damage and angles matter.
- Groups **park** (ranger 27,5, patrol 33,4, relay 34,12, sentinel 30,13) and **play** (sentinels 23,13 24,11). Battery 21,9, aid 38,9.

## Lumber yard (x 43-63, y 0-17), tower 54,8
![lumber](pictures/maple/05-lumber-yard.jpg)
- Hardware store faces Main (44-53,12-15). The yard behind is fenced: in by the gate off Main (x 54-58) or the gap from the park (43,5-7).
- Four lumber stacks in a grid, a loaded truck, shipping containers, crates.
- **[Judgement]** The hard one: the farthest, walls and corners, and the biggest robot. Group **yard**: bulwark 58,6, barricade 56,11, breaker 49,9, ranger 61,2. Aid 45,5, battery 62,14.

## Diner and east home (x 36-63, y 26-38)
![diner](pictures/maple/08-diner-lot.jpg)
![east](pictures/maple/09-east-yard.jpg)
- Diner on the corner (38-46,27-30) with an EAT sign, a lot with three parked cars, dumpster, picnic table. A hedge (x 50) with a gap, then a house whose yard backs on Main.
- **[Judgement]** The easy right-hand way: parked cars give clean lanes of cover. Groups **diner** (43,34 44,33 48,33) and **yardEast** (ranger 56,28, sentinel 59,30). Battery 49,28, aid 60,30.

## Still weak (please do better)
- **Long open lanes.** Only tall things block sight, so several rows run **clear across all 64 hexes** (for example rows 17-20, 23-26, 36-40, 42). The code comment says the bus, truck and fences "cut every long street"; they only cut a few rows. **[Measured]**
- **One guard is already in view** at the start (diner sentinel, 12 hexes). It is not awake. **[Measured]**
- **If everything breakable went**, part of the route to the gas station is 10 steps from solid cover (near 18,16). **[Measured, with the proposal]**
- The map's edges and the far bottom corners have nothing to do in them.
- Still too easy (computer players).
- Not tried on a real iPhone, or by the four friends.

## Sources
1. XCOM 2 map analysis: https://vigaroeentertainment.blogspot.com/2021/11/xcom-2-analysis-map-overview.html
2. Level design talk (spacing, amount of cover, sight lines): https://media.gdcvault.com/gdc2018/presentations/Hess_Brian_PlotAndParcel.pdf
3. XCOM Bar map, three ways: https://ufopaedia.org/index.php/Bar_(EU2012)
4. Players dislike long straight streets: https://steamcommunity.com/app/200510/discussions/0/1640912849409551642/
5. Tall cover about twice low cover: https://noonan.design/gamedev/blocktober-gears-tactics/
6. Main ways two people wide: https://www.splashdamage.com/news/blocktober-gears-tactics/
7. Warn a turn ahead of a rocket: https://kotaku.com/how-to-make-short-work-of-gears-tactics-frustrating-fi-1843197624
8. Mark where new enemies arrive, no endless waves: https://steamcommunity.com/app/2075800/discussions/0/590688141302680432/

These are copied from the project's research notes (XCOM points come from players, not its makers). The links were not re-opened for this kit.
