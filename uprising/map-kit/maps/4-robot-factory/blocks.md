# The Robot Factory: the drawn blocks

Three bands of floor with two belts between them. Each block is 12 by 7. The ring hall is always top middle and the start always bottom middle.

One sign is one hex. Every second row of the finished map sits half a hex to the right. Signs for every level: `#` wall, `o` window (low cover, you can shoot and climb through), `x` open stud wall (low), `=` railing (low), `+` doorway, `~` water, `-` taken up by the thing beside it, `1` room for a robot pod, space = the level's own ground, `.` `,` `:` `;` = other floors. The `|` at the end of each row only marks the edge.

**Part lines**
```
            |
  p   p   p |
  - A - A - |
  p   p   p |
  -   -   - |
            |
   c     t  |
```
`p` Conveyor (Parts-Conveyor, low, 2 hexes down), `A` Robot arm (Robot-Arm, low, 1 hex), `c` Parts cart (Parts-Cart, low, 1 hex), `t` Tool box (Tool-Cabinet, low, 1 hex)

**Tanks**
```
            |
    kk      |
   k  k  D  |
    k       |
  i-   i-   |
            |
 J       J  |
```
`k` Coolant tank (Coolant-Tank, tall, 1 hex), `D` Fuel drums (Drums, low, 1 hex), `i` Pipes (Pipes, low, 2 hexes across), `J` Concrete block (Jersey, low, 1 hex)

**Control room**
```
 ##o##+#oo# |
 #.....K..# |
 +..L-....+ |
 #........# |
 o...W..L-o |
 ##+#oo##+# |
            |
```
`K` Kiosk (Status-Kiosk, low, 1 hex), `L` Charging lockers (Charging-Lockers, tall, 2 hexes across), `W` Workbench (Workbench, low, 1 hex)

**Robot racks**
```
            |
 R-R-  R-R- |
            |
  E     E   |
            |
 R-  R-R-   |
            |
```
`R` Robot rack (Display-Rack, tall, 2 hexes across), `E` Shell crate (Body-Shell-Crate, low, 1 hex)

**Cage**
```
  ===+====  |
  = D    =  |
  =      +  |
  +   G  =  |
  =      =  |
  ====+===  |
            |
```
`D` Fuel drums (Drums, low, 1 hex), `G` Generator (Generator, low, 1 hex)

**Wall with two doors**
```
            |
   W    W   |
 ##o+#oo+## |
            |
  X   A  X  |
            |
    f-  f-  |
```
`W` Workbench (Workbench, low, 1 hex), `X` Crates (Crates, low, 1 hex), `A` Robot arm (Robot-Arm, low, 1 hex), `f` Mesh fence (Safety-Fence, low, 2 hexes across)

**Scanners**
```
  Q-        |
       Q-   |
 O          |
   T T T    |
          O |
   Q-       |
       c    |
```
`Q` Scanner (Quality-Check-Station, low, 2 hexes across), `O` Pillar (Pillar, tall, 1 hex), `T` Tool wall (Mobile-Tool-Wall, tall, 1 hex), `c` Parts cart (Parts-Cart, low, 1 hex)

**Ring hall (always there)**
```
  F      F  |
 W-      -W |
   H-  H-   |
            |
 O   A  A O |
   t    K   |
  f-    f-  |
```
`F` Mesh fence (Safety-Fence, low, 2 hexes down), `W` Workbench (Workbench, low, 1 hex), `H` Planter (Hedge-Planter, low, 2 hexes across), `O` Pillar (Pillar, tall, 1 hex), `A` Robot arm (Robot-Arm, low, 1 hex), `t` Tool box (Tool-Cabinet, low, 1 hex), `K` Kiosk (Status-Kiosk, low, 1 hex), `f` Mesh fence (Safety-Fence, low, 2 hexes across)

## Stand-ins
So the same thing doesn't stand there ten times, the game swaps these after the map is made. Each stand-in takes the same hexes and gives the same cover. A name twice comes up twice as often.

- Display-Rack -> Shelf-Pair, Shelf-Pair-2, Display-Rack, Shelf-Pair-3
- Parts-Conveyor -> Belt-Line, Belt-Line-2
- Workbench -> Workbench, Control-Panel, Parts-Bin
- Coolant-Tank -> Charge-Bay, Coolant-Tank
- Safety-Fence -> Safety-Fence, Guard-Pair
- Jersey -> Control-Panel, Parts-Bin, Guard-Rail
- Crates -> Parts-Bin, Crates
- Pipes -> Pipe-Pair
