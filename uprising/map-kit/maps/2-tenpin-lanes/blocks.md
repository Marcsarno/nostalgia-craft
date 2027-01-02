# Tenpin Lanes: the drawn blocks

Side rooms are 8 by 14 and sit left and right of the lanes. Corner rooms are 12 by 9 and sit below them. The lobby is 12 by 9 in the middle. The lanes, ball tracks and seats are placed by code (see `code/levels.js`).

One sign is one hex. Every second row of the finished map sits half a hex to the right. Signs for every level: `#` wall, `o` window (low cover, you can shoot and climb through), `x` open stud wall (low), `=` railing (low), `+` doorway, `~` water, `-` taken up by the thing beside it, `1` room for a robot pod, space = the level's own ground, `.` `,` `:` `;` = other floors. The `|` at the end of each row only marks the edge.

**Side room: snack bar**
```
########|
#KKyKF,#|
#,,,,,,+|
#,,,,,,#|
#,,tt,,o|
#1,,,,,o|
#,CcsC,#|
#......#|
#S.....#|
#S..T..+|
#......#|
#.T...T#|
#......#|
###+####|
```
`K` Cook line (Cook-Line, tall, 1 hex), `y` Fryer (Fryer, low, 1 hex), `F` Fridge (Fridge, tall, 1 hex), `t` Steel table (Prep-Table, low, 1 hex), `C` Front counter (Front-Counter, low, 1 hex), `c` Front counter (Till-Counter, low, 1 hex), `s` Snack case (Snack-Case, low, 1 hex), `S` Soda machine (Soda-Bar, tall, 1 hex), `T` Table (Diner-Table, low, 1 hex)

**Side room: arcade**
```
########|
#RwR.aa#|
#-.-...#|
#......+|
#d.....#|
#d.AA..o|
#..mm..o|
#d....u#|
#d.1...#|
#......+|
#.i-...#|
#....vv#|
#....--#|
##+#####|
```
`R` Racing game (Racing-Game, tall, 2 hexes down), `w` Claw machine (Claw-Machine, tall, 1 hex), `a` Arcade game (Arcade-Cabinet, tall, 1 hex), `d` Arcade game (Arcade-Cabinet, tall, 1 hex), `A` Arcade game (Arcade-Cabinet, tall, 1 hex), `m` Arcade game (Arcade-Cabinet, tall, 1 hex), `u` Pinball (Pinball, low, 1 hex), `i` Air hockey (Air-Hockey, low, 2 hexes across), `v` Skee-ball (Skee-Ball, tall, 2 hexes down)

**Side room: restrooms**
```
########|
#q....Q#|
#q.....#|
#q.....+|
#..ss..#|
#q.SS..#|
#......#|
###BJ.##|
#q.....#|
#q.1...+|
#......#|
#q.ss.Q#|
#......#|
####+###|
```
`q` Stall (Toilet-Stall, tall, 1 hex), `Q` Sinks (Sink-Row, low, 1 hex), `s` Sinks (Sink-Row, low, 1 hex), `S` Sinks (Sink-Row, low, 1 hex), `B` Broken wall (Broken-Wall, low, 1 hex), `J` Rubble (Rubble, low, 1 hex)

**Side room: pin workshop**
```
########|
#j-j-..#|
#......+|
#......#|
#.E-..L#|
#.....L#|
#X.....o|
#X..T-.o|
#......#|
#......+|
#.tt.1.#|
#......#|
#D...X.#|
###+####|
```
`j` Storage rack (Rack-Boxes, tall, 2 hexes across), `E` Pin machine (Pinsetter, tall, 2 hexes across), `L` Lockers (Lockers, tall, 1 hex), `X` Boxes (Box-Stack, low, 1 hex), `o` Desk (Office-Desk, low, 1 hex), `T` Ball track (Ball-Track, low, 2 hexes across), `t` Steel table (Prep-Table, low, 1 hex), `D` Fuel drums (Drums, low, 1 hex)

**Corner room: party room**
```
##+##oo##+##|
#..........#|
#.P-...P-..#|
#..........+|
#g....f-...#|
#.......1.H#|
#.P-.......#|
#....G-..g.#|
############|
```
`P` Party table (Party-Table, low, 2 hexes across), `g` Balloons (Balloons, no cover, 1 hex), `f` Photo booth (Photo-Booth, tall, 2 hexes across), `H` High table (High-Table, low, 1 hex), `G` Giant pins (Giant-Pin-Display, tall, 2 hexes across)

**Corner room: pool room**
```
##+##oo##+##|
#..........#|
#.I-...i...#|
#......-...+|
#H.........#|
#.hhhh.1.I-#|
#..........#|
#.ZkkZ..H.V#|
############|
```
`I` Pool table (Pool-Table, low, 2 hexes across), `i` Pool table (Pool-Table, low, 2 hexes down), `H` High table (High-Table, low, 1 hex), `h` Bar (Bar, low, 1 hex), `Z` Soda machine (Soda-Bar, tall, 1 hex), `k` Bookcase (Bookcase, tall, 1 hex), `V` Vending machine (Vending, tall, 1 hex)

**Corner room: laser tag**
```
##+######+##|
#;;;;;;;;;;#|
#;;z-;;Z;;;#|
#;;;;;;-;;;+|
#;Z;;c;;;;;#|
#;-;;;1;z-;#|
#;;;l;;;;Z;#|
#;;;z-;;;-c#|
############|
```
`z` Laser tag wall (Laser-Wall, tall, 2 hexes across), `Z` Laser tag wall (Laser-Wall, tall, 2 hexes down), `c` Crates (Crates, low, 1 hex), `l` Spotlight (Stage-Light, low, 1 hex)

**Corner room: diner**
```
##+##oo##+##|
#..........#|
#......T...#|
#.T........+|
#.....1..T.#|
#,CcsC.....#|
#,,,,,,....#|
#,KKyF.b-b-#|
############|
```
`T` Table (Diner-Table, low, 1 hex), `C` Front counter (Front-Counter, low, 1 hex), `c` Front counter (Till-Counter, low, 1 hex), `s` Snack case (Snack-Case, low, 1 hex), `K` Cook line (Cook-Line, tall, 1 hex), `y` Fryer (Fryer, low, 1 hex), `F` Fridge (Fridge, tall, 1 hex), `b` Booth (Bowler-Booth, low, 2 hexes across)

**Corner room: offices**
```
##+####+####|
#....#.....#|
#.O..o..O..#|
#....#.....+|
#....+.1...#|
#FO..#...O.#|
#F...#cA...#|
#..KK#....K#|
############|
```
`O` Desk (Office-Desk, low, 1 hex), `o` Desk (Office-Desk, low, 1 hex), `F` File cabinets (File-Cabinets, low, 1 hex), `c` Coffee table (Coffee-Table, low, 1 hex), `A` Armchair (Armchair, low, 1 hex), `K` Bookcase (Bookcase, tall, 1 hex)

**Lobby 1**
```
............|
.MMMMM..g-..|
............|
.CcCCc......|
............|
..u-...h-.w.|
............|
............|
##ooDDDDoo##|
```
`M` Shoe wall (Shoe-Wall, tall, 1 hex), `g` Giant pins (Giant-Pin-Display, tall, 2 hexes across), `C` Front counter (Front-Counter, low, 1 hex), `c` Front counter (Till-Counter, low, 1 hex), `u` Bench (Bench-Planter, low, 2 hexes across), `h` Planter (Hedge-Planter, low, 2 hexes across), `w` Claw machine (Claw-Machine, tall, 1 hex), `D` Glass doors (Aisle-Door, low, 1 hex)

**Lobby 2**
```
............|
.q-...MMMM..|
............|
......CcCC..|
.r..........|
..h-....u-.w|
............|
............|
##ooDDDDoo##|
```
`q` Trophy case (Trophy-Cabinet, tall, 2 hexes across), `M` Shoe wall (Shoe-Wall, tall, 1 hex), `C` Front counter (Front-Counter, low, 1 hex), `c` Front counter (Till-Counter, low, 1 hex), `r` Shoe rack (Shoe-Rack, low, 1 hex), `h` Planter (Hedge-Planter, low, 2 hexes across), `u` Bench (Bench-Planter, low, 2 hexes across), `w` Claw machine (Claw-Machine, tall, 1 hex), `D` Glass doors (Aisle-Door, low, 1 hex)

**Lobby 3**
```
............|
..g-....f-..|
............|
...eCcCe..w.|
............|
.h-....u-...|
............|
............|
##ooDDDDoo##|
```
`g` Giant pins (Giant-Pin-Display, tall, 2 hexes across), `f` Photo booth (Photo-Booth, tall, 2 hexes across), `e` Front counter (Counter-End, low, 1 hex), `C` Front counter (Front-Counter, low, 1 hex), `c` Front counter (Till-Counter, low, 1 hex), `w` Claw machine (Claw-Machine, tall, 1 hex), `h` Planter (Hedge-Planter, low, 2 hexes across), `u` Bench (Bench-Planter, low, 2 hexes across), `D` Glass doors (Aisle-Door, low, 1 hex)

## Stand-ins
So the same thing doesn't stand there ten times, the game swaps these after the map is made. Each stand-in takes the same hexes and gives the same cover. A name twice comes up twice as often.

- Arcade-Cabinet -> Arcade-Cabinet, Claw-Machine, Arcade-Cabinet, Arcade-Cabinet
- Diner-Table -> Diner-Table, Diner-Table, High-Table
