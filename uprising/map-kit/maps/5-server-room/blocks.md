# The Server Room: the drawn blocks

Four halls of 9 by 12 in the corners, one round floor of 18 by 13 in the middle, and an entrance of 18 by 7 below it.

One sign is one hex. Every second row of the finished map sits half a hex to the right. Signs for every level: `#` wall, `o` window (low cover, you can shoot and climb through), `x` open stud wall (low), `=` railing (low), `+` doorway, `~` water, `-` taken up by the thing beside it, `1` room for a robot pod, space = the level's own ground, `.` `,` `:` `;` = other floors. The `|` at the end of each row only marks the edge.

**Hall: Server aisles**
```
#########|
#.......#|
#s..s..s#|
#-..-..-+|
#.......#|
#.s..s..o|
#.-..-..o|
#......t#|
#s..s...+|
#-..-..s#|
#......-#|
###+#####|
```
`s` Server row (Rack-Row, tall, 2 hexes down), `t` Cable box (Cable-Tray, low, 2 hexes across)

**Hall: Cooling**
```
#########|
#k...i-.#|
#...k...+|
#.i-....#|
#.....k.o|
#k..i-..o|
#......G#|
#.i-....#|
#....k..+|
#.X...i-#|
#.......#|
####+####|
```
`k` Coolant tank (Coolant-Tank, tall, 1 hex), `i` Pipes (Pipes, low, 2 hexes across), `G` Generator (Generator, low, 1 hex), `X` Crates (Crates, low, 1 hex)

**Hall: Offices**
```
#########|
#d-...L.#|
#....o..#|
#.D-.o..+|
#....o..#|
#m.d-...o|
#.......o|
#oo+ooo+#|
#..B-...+|
#L....d-#|
#.......#|
###+#####|
```
`d` Desk (Console-Desk, low, 2 hexes across), `L` Bookcase (Bookcase, tall, 1 hex), `D` Desk (Console-Desk, low, 2 hexes across), `m` Drawers (Maintenance-Drawer-Bank, low, 1 hex), `B` Bench (Bench-Planter, low, 2 hexes across)

**Hall: Server maze**
```
#########|
#S.S.S.c#|
#.......#|
#c.S.S.S+|
#......O#|
#S.S..c.o|
#.....r.o|
#c..S.S.#|
#...O...+|
#S.c..S.#|
#.......#|
####+####|
```
`S` Server rack (Server-Cabinet, tall, 1 hex), `c` Cooling unit (Cooling-Cabinet, tall, 1 hex), `O` Pillar (Pillar, tall, 1 hex), `r` Cable reel (Cable-Storage-Reel, low, 1 hex)

**Middle floor 1**
```
                  |
   H-  O  O  H-   |
                  |
  S            S  |
  S  g-    g-  S  |
                  |
  O   B-  B-   O  |
                  |
 e-  J  I-  J  e- |
                  |
   S  H-  H-  S   |
   S          S   |
                  |
```
`H` Planter (Hedge-Planter, low, 2 hexes across), `O` Pillar (Pillar, tall, 1 hex), `S` Server rack (Server-Cabinet, tall, 1 hex), `g` Glass wall (Glass-Partition, low, 2 hexes across), `B` Bench (Bench-Planter, low, 2 hexes across), `e` Screen (Equipment-Screen, low, 2 hexes across), `J` Concrete block (Jersey, low, 1 hex), `I` Control desk (Operator-Island, low, 2 hexes across)

**Middle floor 2**
```
                  |
   S  S    S  S   |
      O    O      |
  t-          t-  |
     J      J     |
  O            O  |
    g-      g-    |
  H-    O     H-  |
      e-  e-      |
  J           J   |
    B-  I-  B-    |
  S            S  |
                  |
```
`S` Server rack (Server-Cabinet, tall, 1 hex), `O` Pillar (Pillar, tall, 1 hex), `t` Cable box (Cable-Tray, low, 2 hexes across), `J` Concrete block (Jersey, low, 1 hex), `g` Glass wall (Glass-Partition, low, 2 hexes across), `H` Planter (Hedge-Planter, low, 2 hexes across), `e` Screen (Equipment-Screen, low, 2 hexes across), `B` Bench (Bench-Planter, low, 2 hexes across), `I` Control desk (Operator-Island, low, 2 hexes across)

**Entrance 1**
```
#######+++########|
..................|
..d-...I-...d-....|
..................|
..J...O....O...J..|
..................|
########oo########|
```
`d` Desk (Console-Desk, low, 2 hexes across), `I` Control desk (Operator-Island, low, 2 hexes across), `J` Concrete block (Jersey, low, 1 hex), `O` Pillar (Pillar, tall, 1 hex)

**Entrance 2**
```
####+########+####|
..................|
.B-..e-...e-..B-..|
..................|
...X..J....J..X...|
..................|
########oo########|
```
`B` Bench (Bench-Planter, low, 2 hexes across), `e` Screen (Equipment-Screen, low, 2 hexes across), `X` Crates (Crates, low, 1 hex), `J` Concrete block (Jersey, low, 1 hex)

## Stand-ins
So the same thing doesn't stand there ten times, the game swaps these after the map is made. Each stand-in takes the same hexes and gives the same cover. A name twice comes up twice as often.

- Server-Cabinet -> Server-Bank, Server-Open, Server-Bank, Server-Cabinet
- Bench-Planter -> Ring-Pair, Battery-Pair, Guard-Desk
- Hedge-Planter -> Pipe-Pair, Ring-Pair, Battery-Pair
- Coolant-Tank -> Chiller, Coolant-Tank
- Pipes -> Pipe-Pair
- Jersey -> Ring-Wall
- Bookcase -> Lockers
- Console-Desk -> Control-Desk, Console-Desk
