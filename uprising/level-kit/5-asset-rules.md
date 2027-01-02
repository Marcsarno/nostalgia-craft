# Asset rules

## Units and scale
- **1 unit = one hex, center to center = 5 feet = 1.52 m.** Model in units. (From metres: multiply by 0.658.)
- Rows of hexes are 0.866 apart. A hex is 1.0 wide flat side to flat side (east-west) and 1.155 tip to tip (north-south): points face north and south.
- Characters are drawn a bit bigger than true scale so they read on a phone: heroes **1.29 to 1.40** tall, most robots about **1.35**, the Bulwark about **2.1**.

| Thing (as in the game) | Size in units |
|---|---|
| Door | 0.66 wide x 1.15 high |
| Car | 2.84 long x 1.06 wide x 1.0 high |
| Van | about 2.9 long x 1.1 wide x 1.8 high |
| House (8x5 hexes) | 8.2 x 4.2, walls 1.55, roof top about 2.8 |
| Shop | walls 1.9 plus roof units |
| Board fence | 1.2 high |
| Shipping container | 1.73 high |
| Picket fence / barrier / crate / bench | 0.55 / 0.55 / 0.6 / 0.75 high |
| Hedge | about 0.8 high |
| Tree | about 2.4 high, thin trunk |

## Axes, origin, footprint
- glTF standard: **Y up**. **+X is east** (map x). **+Z is south**, toward the camera (map y).
- A building's front faces **+Z**. A long thing (car, bench, fence) runs along **X**, a car's headlights at **+X**.
- **Origin: on the ground, at the middle of the footprint hexes** (the average of their centres).
- Hex to world: `X = x - width/2 + 0.25 + (y odd ? 0.5 : 0)`, `Z = (y - height/2 + 0.5) * 0.866`.
- A "w x d" prop covers hexes x..x+w-1 on rows y..y+d-1. Because rows shift, a 1-wide line going south zigzags. Keep the mesh inside its hexes.
- `rotationDeg` turns about Y, counter-clockwise seen from above. A car running north-south uses 90.
- All `whole`, `hurt`, `broken`, `debris` of one prop share origin and footprint.

## Budgets (per model file; the checker uses these)
| Footprint | Phone triangles / KB | PC triangles / KB |
|---|---|---|
| 1-2 hexes | 500 / 50 | 1,200 / 150 |
| 3-8 hexes | 800 / 100 | 2,500 / 300 |
| 9+ hexes | 2,500 / 250 | 7,000 / 700 |

- Whole level, all props together: **phone 100,000, PC 300,000** at most. Maple Street's own props total about 36,000. Typical: car 444, hedge of 3 about 100, house 590.
- For comparison: robots are about 4,000 triangles, heroes 7,000 to 10,000 (planned as "about 10,000").
- Textures: none needed (vertex colors). If used: one small color-swatch PNG inside the GLB, **8 pixels high at most** (the game shows such swatches without blurring), at most 64 wide for phone, 256 for PC.

## GLB requirements
- GLB 2.0, one file per stage. Triangles only.
- **No Draco, no meshopt, no quantized attributes** (positions, normals, UVs, colors all 32-bit float).
- 1 material if you can, 2 at most. Rough, not metal. No transparency.
- Vertex colors go in `COLOR_0`. **glTF stores them as linear color**: convert the hex colors below from sRGB.
- Flat faces: give each face its own corners so facets stay crisp.
- No lights, cameras, animations, skins, outside files or data URIs. Apply all transforms (no moved or scaled nodes).
- The game merges all still props into one mesh to stay fast on old phones, so simple one-material models matter.
- Note: the game does not load prop model files yet (it builds props in code). Your GLBs will be wired in later.

## Names
Lower case, digits, `_` and `-` only: `<kind>_<w>x<d>_<extra>_<stage>.glb`, e.g. `car_3x1_red_whole.glb`, `car_3x1_red_broken.glb`. Same name in `assets/phone/` and `assets/pc/` (the files may be identical).

## Look
Low-poly, hard flat cuts, visible facets, warm light, soft purple shadows. Reference: `pictures/reference/09-burger-place.jpg` (the standard). Bold shapes that read at 34 pixels a hex. No photo textures, no fine detail thinner than 0.04 units. Don't paint shadows into models.

**Light in the game:** sky light cream `#fff3e6` over purple-grey `#8f7fb0` (0.66); sun `#ffe2b8` (0.78) from the south-west, high. Background `#57505f`.

## Palette (read from the code)
| Use | Colors |
|---|---|
| Ground | grass `#8fae56`, road `#8a808a`, sidewalk `#dccfbf`, parking lot `#a69ba1`, path `#d8cab8`, dirt `#bda27d`, drive `#c9beb6`, deck `#b98f66`, sand `#e0c68e`, water `#5f9fb8` |
| Road paint | yellow `#f0c04a`, white `#f1e9df` |
| Car paint | `#b5433a` `#d9d4c8` `#3f7d88` `#c79a4e` `#54779f` `#77a0b0` `#f1ede4` `#8a6f9a` `#4f8a6b`; glass `#39404f`, tires `#26252d`, rust `#8a5a3c` |
| House walls / roofs | `#8fa9bd` `#d8b98a` `#9db08c` `#c9967f` / `#6d4f5b` `#5f6b62` `#7a4f4a` `#5f5a66` |
| Shops | `#4f8ea8` (gas) `#b8664f` (hardware) `#c8453a` (diner); trim `#f6efe2`, lit window `#ffd98a` |
| Wood | `#b0835c` `#a87b55` `#b98d66` `#8a6242`; crate `#b98a55` `#8f6639`; lumber `#d9b27a` `#cfa468` `#e0bd88` |
| Green | hedge `#6f9a3f` `#5f8a3a` `#7ba647`; autumn leaves `#d99a3a` `#c98430` `#e6ad4a`; trunk `#7a5340` |
| Metal and accents | `#4a4755` `#5b5863` `#b9b6bd`, red `#c8352b`, yellow `#f2c14e`, orange `#e8722c` |
