# The Warehouse: the drawn blocks

A grid of 3 by 3 blocks, each 12 by 8. Two opposite corners are always loading docks.

One sign is one hex. Every second row of the finished map sits half a hex to the right. Signs for every level: `#` wall, `o` window (low cover, you can shoot and climb through), `x` open stud wall (low), `=` railing (low), `+` doorway, `~` water, `-` taken up by the thing beside it, `1` room for a robot pod, space = the level's own ground, `.` `,` `:` `;` = other floors. The `|` at the end of each row only marks the edge.

**Three aisles**
```
 r   r   r  |
 -   -   -  |
 r       r  |
 -   B   -  |
     r   r  |
 r   -   -  |
 -   r      |
     -   P  |
```
`r` Storage rack (Pallet-Rack, tall, 2 hexes down), `B` Boxes (Box-Pallet, low, 1 hex), `P` Pallets (Pallet-Stack, low, 1 hex)

**Staggered walls of racks**
```
            |
 R-R-R-     |
          B |
    P       |
     R-R-R- |
 B          |
            |
      b     |
```
`R` Storage rack (Pallet-Rack, tall, 2 hexes across), `B` Boxes (Box-Pallet, low, 1 hex), `P` Pallets (Pallet-Stack, low, 1 hex), `b` Cargo bin (Bulk-Cargo-Bin, low, 1 hex)

**Bent belt**
```
            |
 T-T-T-     |
        t   |
        - C |
  P     t   |
        -   |
    T-T-    |
            |
```
`T` Conveyor (Tote-Conveyor, low, 2 hexes across), `t` Conveyor (Tote-Conveyor, low, 2 hexes down), `C` Roll cage (Roll-Cage, tall, 1 hex), `P` Pallets (Pallet-Stack, low, 1 hex)

**Office**
```
 ##o#oo##+# |
 #w.......# |
 o.a...c..o |
 #........# |
 +..L..w..# |
 #......w.+ |
 ##+#oo#### |
            |
```
`w` Counter (Counter, low, 1 hex), `a` Armchair (Armchair, low, 1 hex), `c` Table (Diner-Table, low, 1 hex), `L` Bookcase (Bookcase, tall, 1 hex)

**Containers**
```
            |
  H---      |
  ----  h-  |
        --  |
  X     --  |
        --  |
   H---   D |
   ----     |
```
`H` Container (Container, tall, 4 long, 2 wide), `h` Container (Container, tall, 4 long, 2 wide, up and down), `X` Crates (Crates, low, 1 hex), `D` Fuel drums (Drums, low, 1 hex)

**Cage**
```
            |
  ===+====  |
  =D     =  |
  =      +  |
  +   G  =  |
  =     X=  |
  ====+===  |
            |
```
`D` Fuel drums (Drums, low, 1 hex), `G` Generator (Generator, low, 1 hex), `X` Crates (Crates, low, 1 hex)

**Islands**
```
            |
  PB     S- |
  B         |
       O    |
     O      |
         BP |
 S-       B |
            |
```
`P` Pallets (Pallet-Stack, low, 1 hex), `B` Boxes (Box-Pallet, low, 1 hex), `S` Cable spools (Cable-Spools, low, 2 hexes across), `O` Pillar (Pillar, tall, 1 hex)

**Packing tables**
```
            |
 K K K      |
        d-  |
 k k k      |
       O    |
  C    K K K|
  C         |
       k k  |
```
`K` Packing bench (Packing-Station, low, 1 hex), `d` Partition (Dispatch-Partition, low, 2 hexes across), `k` Packing bench (Packing-Station, low, 1 hex), `O` Pillar (Pillar, tall, 1 hex), `C` Roll cage (Roll-Cage, tall, 1 hex)

**Loading dock 1**
```
  y--  y--  |
  ---  ---  |
            |
   B   j    |
         O  |
   b     X  |
            |
            |
```
`y` Van (Service-Van, tall, 3 long, 2 wide), `B` Boxes (Box-Pallet, low, 1 hex), `j` Pallet jack (Pallet-Jack, low, 1 hex), `O` Pillar (Pillar, tall, 1 hex), `b` Cargo bin (Bulk-Cargo-Bin, low, 1 hex), `X` Crates (Crates, low, 1 hex)

**Loading dock 2**
```
 H---   y-- |
 ----   --- |
            |
  f-  O     |
            |
     P  b   |
            |
            |
```
`H` Container (Container, tall, 4 long, 2 wide), `y` Van (Service-Van, tall, 3 long, 2 wide), `f` Forklift (Forklift, tall, 2 hexes across), `O` Pillar (Pillar, tall, 1 hex), `P` Pallets (Pallet-Stack, low, 1 hex), `b` Cargo bin (Bulk-Cargo-Bin, low, 1 hex)

## Stand-ins
So the same thing doesn't stand there ten times, the game swaps these after the map is made. Each stand-in takes the same hexes and gives the same cover. A name twice comes up twice as often.

- Pallet-Rack -> Rack-Boxes, Rack-Wrapped, Rack-Bins
- Packing-Station -> Packing-Station, Packing-Station, Gaylord, Packing-Station, Sack-Pallet
- Box-Pallet -> Box-Stack, Gaylord, Box-Pallet, Sack-Pallet
- Pallet-Stack -> Pallet-Stack, Paper-Bale, Box-Stack
- Drums -> Drum-Pallet
- Counter -> Office-Desk, File-Cabinets, Office-Desk
- Bookcase -> Lockers
- Tote-Conveyor -> Belt-Line, Belt-Line-2
- Jersey -> Jersey, Paper-Bale
