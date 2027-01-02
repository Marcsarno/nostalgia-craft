# Maple Street: the drawn blocks

Houses and yards are 12 by 10, road pieces 12 by 6. The map is three columns: a block, a road piece, a block. Fronts always face the road.

One sign is one hex. Every second row of the finished map sits half a hex to the right. Signs for every level: `#` wall, `o` window (low cover, you can shoot and climb through), `x` open stud wall (low), `=` railing (low), `+` doorway, `~` water, `-` taken up by the thing beside it, `1` room for a robot pod, space = the level's own ground, `.` `,` `:` `;` = other floors. The `|` at the end of each row only marks the edge.

**House 1**
```
 h-  g  h-  |
 ##o#+##o## |
 #KKV,#B..# |
 o,,,,+-..o |
 #,T-,#..W# |
 ##+####+## |
 +.S-..c..+ |
 #.....t..# |
 #o##+##o## |
  h- :  h-  |
```
`h` Hedge (Clipped-Hedge, low, 2 hexes across), `g` Gas grill (Grill, low, 1 hex), `K` Counter (Counter, low, 1 hex), `V` Gas stove (Stove, low, 1 hex), `B` Bed (Bed, low, 2 hexes down), `T` Table (Dining-Table, low, 2 hexes across), `W` Wardrobe (Wardrobe, tall, 1 hex), `S` Sofa (Sofa, low, 2 hexes across), `c` Coffee table (Coffee-Table, low, 1 hex), `t` TV (TV, low, 1 hex)

**House 2**
```
 A   h-  p  |
 ##o#+##o## |
 #B.#...S-# |
 #-.+.....o |
 ##+#.c.C.# |
 #L.......+ |
 o..#,,K,,# |
 #..+,T-V,# |
 ##o##+##o# |
  h-  :  b  |
```
`A` AC unit (AC-Unit, low, 1 hex), `h` Hedge (Clipped-Hedge, low, 2 hexes across), `p` Palm (Coconut-Palm, low, 1 hex), `B` Bed (Bed, low, 2 hexes down), `S` Sofa (Sofa, low, 2 hexes across), `c` Coffee table (Coffee-Table, low, 1 hex), `C` Armchair (Armchair, low, 1 hex), `L` Bookcase (Bookcase, tall, 1 hex), `K` Counter (Counter, low, 1 hex), `T` Table (Dining-Table, low, 2 hexes across), `V` Gas stove (Stove, low, 1 hex), `b` Bike (Bicycle, low, 1 hex)

**House 3**
```
 ###o###    |
 #B..#K## n-|
 #-..+,,+   |
 o..W#V,#q- |
 ##+######o#|
 #..S-.#.L.#|
 +.....+...+|
 #C.c..#T-.#|
 ##o##+##o##|
  h-  :   h-|
```
`B` Bed (Bed, low, 2 hexes down), `K` Counter (Counter, low, 1 hex), `n` Flower bed (Planter-Bed, low, 2 hexes across), `W` Wardrobe (Wardrobe, tall, 1 hex), `V` Gas stove (Stove, low, 1 hex), `q` Patio set (Patio-Set, low, 2 hexes across), `S` Sofa (Sofa, low, 2 hexes across), `L` Bookcase (Bookcase, tall, 1 hex), `C` Armchair (Armchair, low, 1 hex), `c` Coffee table (Coffee-Table, low, 1 hex), `T` Table (Dining-Table, low, 2 hexes across), `h` Hedge (Clipped-Hedge, low, 2 hexes across)

**House 4**
```
 h-  Z-   g |
     --     |
 ###o##+### |
 #B.#.....# |
 o-.+..T-.o |
 #..#K...V# |
 ##+##o+#o# |
  :    :  p |
 n-:  n:  h-|
   :   :    |
```
`h` Hedge (Clipped-Hedge, low, 2 hexes across), `Z` Shed (Yard-Shed, tall, 2 hexes across), `g` Gas grill (Grill, low, 1 hex), `B` Bed (Bed, low, 2 hexes down), `T` Table (Dining-Table, low, 2 hexes across), `K` Counter (Counter, low, 1 hex), `V` Gas stove (Stove, low, 1 hex), `p` Palm (Coconut-Palm, low, 1 hex), `n` Flower bed (Planter-Bed, low, 2 hexes across)

**Yard: Building site**
```
  X    r-  X|
 xx;xxxx;xx |
 x;;;x;;;;x |
 x;X;;;;D;x |
 ;;;;x;;;;; |
 xx;xx;xxxx |
 x;;;;;x;;x |
 x;G;;;;;X; |
 xxx;xx;xxx |
   J    J   |
```
`X` Crates (Crates, low, 1 hex), `r` Cable spools (Cable-Spools, low, 2 hexes across), `D` Fuel drums (Drums, low, 1 hex), `G` Generator (Generator, low, 1 hex), `J` Concrete block (Jersey, low, 1 hex)

**Yard: Pool**
```
 H- p  H- H-|
            |
 u- ~~~~~ i |
 -- ~~~~~   |
    ~~~~~ i |
 a  ~~~~~   |
     ~~~ R- |
 p          |
   q-  m-  p|
 H- ::  H-  |
```
`H` Tall hedge (Hedge-Wall, tall, 2 hexes across), `p` Palm (Coconut-Palm, low, 1 hex), `u` Cabana (Cabana, low, 2 hexes across), `i` Lounger (Pool-Lounger, low, 1 hex), `a` Pool chest (Lifeguard-Storage, low, 1 hex), `R` Pool rings (Tube-Rack, tall, 2 hexes across), `q` Patio set (Patio-Set, low, 2 hexes across), `m` Rocks (Decorative-Rocks, low, 2 hexes across)

**Yard: Garden**
```
 H- H-  H-  |
    Z-   p  |
 n- --  N-  |
       n-  H|
 H   O     -|
 - n-   n-  |
      m-    |
 N-  n-   p |
   p     H- |
 h-  ::  h- |
```
`H` Tall hedge (Hedge-Wall, tall, 2 hexes across), `Z` Shed (Yard-Shed, tall, 2 hexes across), `p` Palm (Coconut-Palm, low, 1 hex), `n` Flower bed (Planter-Bed, low, 2 hexes across), `N` Bench (Bench-Planter, low, 2 hexes across), `O` Oak (Live-Oak, low, 1 hex), `m` Rocks (Decorative-Rocks, low, 2 hexes across), `h` Hedge (Clipped-Hedge, low, 2 hexes across)

**Yard: Picnic lawn**
```
 f-- f-- f--|
 g     O    |
   q-     n-|
 Z-   Q-    |
 --       p |
    m-  q-  |
 H-         |
    n-  H- g|
  p      :  |
 h-  h- ::h-|
```
`f` Fence (Vinyl-Fence, tall, 3 hexes across), `g` Gas grill (Grill, low, 1 hex), `O` Oak (Live-Oak, low, 1 hex), `q` Patio set (Patio-Set, low, 2 hexes across), `n` Flower bed (Planter-Bed, low, 2 hexes across), `Z` Shed (Yard-Shed, tall, 2 hexes across), `Q` Planter wall (Tropical-Planter-Wall, low, 2 hexes across), `p` Palm (Coconut-Palm, low, 1 hex), `m` Rocks (Decorative-Rocks, low, 2 hexes across), `H` Tall hedge (Hedge-Wall, tall, 2 hexes across), `h` Hedge (Clipped-Hedge, low, 2 hexes across)

**Road 1**
```
 e z  k  e  |
  Y--  U--  |
  ---  ---  |
            |
     I--    |
 j   ---  e |
```
`e` Mailbox (Mailbox, no cover, 1 hex), `z` Streetlight (Streetlight, no cover, 1 hex), `k` Hydrant (Hydrant, low, 1 hex), `Y` Car (Sedan, low, 3 long, 2 wide), `U` SUV (SUV, tall, 3 long, 2 wide), `I` Pickup (Electric-Pickup, low, 3 long, 2 wide), `j` Trash cans (Trash-Bins, low, 1 hex)

**Road 2**
```
 z  d-   e  |
    >       |
  E v--  Y--|
  - ---  ---|
  -     <   |
 e  J  k  z |
```
`z` Streetlight (Streetlight, no cover, 1 hex), `d` Bus stop (Bus-Shelter, tall, 2 hexes across), `e` Mailbox (Mailbox, no cover, 1 hex), `>` Barrier (Road-Barrier, low, 1 hex), `E` Car (Sedan, low, 3 hexes down), `v` Van (Service-Van, tall, 3 long, 2 wide), `Y` Car (Sedan, low, 3 long, 2 wide), `<` Barrier (Road-Barrier, low, 1 hex), `J` Concrete block (Jersey, low, 1 hex), `k` Hydrant (Hydrant, low, 1 hex)

**Road 3**
```
  e  j   z  |
 J > J  G   |
  r-   D  > |
 <    X     |
   J  > J X |
 z   e    k |
```
`e` Mailbox (Mailbox, no cover, 1 hex), `j` Trash cans (Trash-Bins, low, 1 hex), `z` Streetlight (Streetlight, no cover, 1 hex), `J` Concrete block (Jersey, low, 1 hex), `>` Barrier (Road-Barrier, low, 1 hex), `G` Generator (Generator, low, 1 hex), `r` Cable spools (Cable-Spools, low, 2 hexes across), `D` Fuel drums (Drums, low, 1 hex), `<` Barrier (Road-Barrier, low, 1 hex), `X` Crates (Crates, low, 1 hex), `k` Hydrant (Hydrant, low, 1 hex)

**Road 4**
```
 z  N-  e   |
   Q-  N-   |
 y-  OQ-  E |
  N-  N-  - |
   Q-  y- - |
  k   e   z |
```
`z` Streetlight (Streetlight, no cover, 1 hex), `N` Bench (Bench-Planter, low, 2 hexes across), `e` Mailbox (Mailbox, no cover, 1 hex), `Q` Planter wall (Tropical-Planter-Wall, low, 2 hexes across), `y` Golf cart (Golf-Cart, low, 2 hexes across), `O` Oak (Live-Oak, low, 1 hex), `E` Car (Sedan, low, 3 hexes down), `k` Hydrant (Hydrant, low, 1 hex)

**Road 5**
```
 e   z   j  |
 w---   Y-- |
 ----   --- |
    <       |
 U-- > J D  |
 ---  k   e |
```
`e` Mailbox (Mailbox, no cover, 1 hex), `z` Streetlight (Streetlight, no cover, 1 hex), `j` Trash cans (Trash-Bins, low, 1 hex), `w` Garbage truck (Waste-Truck, tall, 4 long, 2 wide), `Y` Car (Sedan, low, 3 long, 2 wide), `<` Barrier (Road-Barrier, low, 1 hex), `U` SUV (SUV, tall, 3 long, 2 wide), `>` Barrier (Road-Barrier, low, 1 hex), `J` Concrete block (Jersey, low, 1 hex), `D` Fuel drums (Drums, low, 1 hex), `k` Hydrant (Hydrant, low, 1 hex)

## Stand-ins
So the same thing doesn't stand there ten times, the game swaps these after the map is made. Each stand-in takes the same hexes and gives the same cover. A name twice comes up twice as often.

- Counter -> Sink-Counter, Counter
- Dining-Table -> Kitchen-Island, Dining-Table, Dining-Table
- Clipped-Hedge -> Fence-Pair, Clipped-Hedge, Raised-Garden, Fence-Pair, Clipped-Hedge
- Planter-Bed -> Planter-Bed, Raised-Garden
- Crates -> Crates, Brick-Pallet, Dog-House
- Jersey -> Cement-Mixer, Brick-Pallet, Jersey, Saw-Table
- Cable-Spools -> Lumber-Stack, Cable-Spools
- Bookcase -> Bookcase, Garage-Shelf, Bookcase
