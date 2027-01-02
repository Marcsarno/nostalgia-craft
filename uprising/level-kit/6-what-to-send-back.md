# What to send back

One zip, **`Uprising-Level-<name>.zip`** (15 MB at most), containing one folder:

```
Uprising-Level-<name>/
  level.json          the map
  assets/phone/*.glb  models for phones
  assets/pc/*.glb     models for PC (may be the same files)
  preview/*.png       at least one top-down plan and one angled view
  notes.md            why things are where they are
```
Nothing else: no game code, no source art, no other people's files. For assets only (no level), send a level.json that places each of your props once, so the checker can test them, and say so in notes.md.

Copy the shape of `example-level/`. The formal rules are in `schema/level.schema.json`. Then run `node tools/check-level.js your-folder`.

## level.json, field by field
| Field | Meaning |
|---|---|
| `formatVersion` | 1 |
| `id`, `name`, `idea` | short id (`maple-street`), title, one line on the idea |
| `grid` | `{type:"hex-rows", width, height, shiftedRows:"odd", hexWidth:1, rowStep:0.866, feetPerHex:5}` |
| `goal` | `{type:"wreck-towers", need:2}`; anything else: `type:"other"` plus `description` |
| `groundLegend` | one letter -> ground name |
| `groundColors` | ground name -> color (optional) |
| `ground` | `height` strings, each `width` letters long: the ground of every hex |
| `props[]` | see below |
| `decor[]` | things with no footprint (cones, bikes, a roof over pumps): `id, kind, position, rotationDeg, mesh?, note` |
| `heroStart` | `dave, aaron, chris, marc`, each `{x,y}` |
| `guardGroups[]` | `{id, alsoWakes:[group ids], robots:[{type,x,y}]}`. A group always wakes together. `alsoWakes` is a new idea, not in the game: leave it empty unless needed |
| `towers[]` | `{id, name, x, y, health}` (30) |
| `supplies[]` | `{id, kind, x, y}`; kind `aid` (first aid) or `cell` (battery) |
| `reinforcements[]` | `{tower, hexes:[[x,y],...]}`: where called robots arrive. The game currently picks them itself (3 steps from the tower) |
| `landmarks[]` | `{name, x, y}`: named places |

Robot types: `sentinel, relay, ranger, patrol, breaker, barricade, bulwark`.

### One prop
```json
{ "id": "p6", "kind": "car", "x": 8, "y": 12, "w": 3, "d": 1,
  "hexes": [[8,12],[9,12],[10,12]],
  "position": [-22.75, 0, -8.227], "rotationDeg": 0,
  "cover": "low", "strength": "tough", "explodes": false, "color": "#b5433a",
  "mesh": { "whole": "car_3x1_b5433a_whole.glb", "hurt": "car_3x1_b5433a_hurt.glb", "broken": "car_3x1_b5433a_broken.glb" } }
```
- `x,y` is the west-most hex of the first row; `hexes` is the full list of blocked hexes and must match.
- `position` is the middle of those hexes in world units (`5-asset-rules.md`).
- `cover`: `none`, `low`, `tall`. Every prop blocks walking.
- `strength`: `solid`, `tough`, `light`. `explodes`: true only on tough props.
- `mesh`: `whole` always; `broken` for tough and light; `debris` for tough tall; `hurt` optional. Names are looked for in both `assets/phone/` and `assets/pc/`.
- `kind` may be new (`shelf`, `crane`). Reuse the game's kinds where you can.

## notes.md (keep it short)
Per area: what it is for, the ways in, where cover and guards are and why, what you're unsure about, and one line for each checker WARN.

## About the example
`example-level/` was written by `tools/export-maple-street.js` from the game's own data. Layout, units, towers and supplies are exact. `strength` and `explodes` are the proposal. Whole models come from the game's drawing code (the game uses cruder automatic variation for some, so tiny differences are possible). Rubble is new. Not in it: road paint, lawn tufts, and the scenery past the map edge.
