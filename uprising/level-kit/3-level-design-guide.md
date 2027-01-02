# Level design guide

Rules of thumb from the research and from measuring Maple Street. The checker tests the ones marked (checked).

## Size and shape
- About **64 by 44 hexes**. 48 by 32 is the smallest worth making.
- Three districts or more that look and fight differently, plus roads that join them.
- Three ways out of the start, with gaps linking them, so a player can change their mind.
- The goal pulls in different directions. Towers 20 to 60 steps from the start (checked), 15 or more apart.

## Cover
- Open hex to nearest cover: average about 1 step, worst 4 or less (checked).
- About 12% of hexes tall and 10% low (checked loosely: 14 to 32% together).
- Next cover within one walk (5), in every direction people will go.
- Both sides of any road need cover.
- Tall reads as tall (1.15 units up, most are 1.5 or more). Low reads waist high (about 0.5 to 0.9).
- Every piece is a real thing that belongs there. A car in a drive, not a block in a lawn.
- Every fight has at least 3 pieces near it, one of them unbreakable (checked).
- With everything breakable gone there is still solid cover along every route (checked).

## Widths and gaps
- Main ways at least 2 hexes wide, 3 or more where guards stand. Gaps in fences 2 to 3.
- One-hex gaps only as a clever side way.
- Leave room beside things for a throw or a run-up: a robot needs a free hex to be attacked from.
- Put some walls behind where robots stand, so throwing one into it pays.

## Sight
- Guns reach 7 to 11, eyes 12. Aim for straight open runs of **24 or less**, broken by something tall (checked). Maple Street fails this.
- Offset tall things across a road so no row stays clear.
- Nothing important within 3 rows north of a tall building (the camera can't see it well).
- No guard within 9 hexes in view of the start; better none within 12 (checked).

## Guards, supplies, towers
- 25 to 30 guards in 7 to 10 groups of 2 to 4. First group small and about 10 steps out.
- Groups 10 or more hexes apart, so one wake doesn't become three. Hide them behind tall things.
- Mix: mostly sentinels, guns behind cover with a lane, one bulwark at the hardest spot.
- 4 or 5 first aid and 3 or 4 batteries, mostly a few steps off the straight route.
- Beside each tower leave 3 open hexes where new robots can arrive, and keep them visible.

## Pacing: about 12 minutes
A guess to start from, not tested:
| Minutes | What happens |
|---|---|
| 0-2 | Walk out (no robots near, so double walks), first small fight |
| 2-5 | Choose a way; a middle fight with a supply |
| 5-8 | First tower. It falls, the nearest group comes |
| 8-12 | Push to the second tower, the hardest fight, with new arrivals behind |

## Landmarks and lived-in detail
- One thing you can see from far off in each district (bus, bandstand, sign with words).
- Each place tells a small story: a car with its place in the drive, washing out, a bike on the grass, skid marks before the crash.
- Carry the town past the edge of the map (the game draws extra houses and trees there). List yours as `decor`.
- Small flat detail can go anywhere. Anything standing on a hex blocks it.

## Ideas for levels 2 to 5 (ideas only: Marc writes the story, nothing here is decided)
- **2. Strip mall and burger place:** big lot, drive-through lane curving round the building, patio tables that break, a huge sign. (See the reference picture.)
- **3. Convenience store and loading docks:** aisles as rows of breakable shelves, coolers, a back alley. Indoor walls need a see-through view; ask first.
- **4. Building site or freight yard:** containers making a maze, crane, propane tanks, fences you smash to open shortcuts.
- **5. The source:** a school or warehouse grounds holding the robots' control hub, wide approach, two gates. Marc has said the last fight "maybe" includes a neighbor to protect; that is not in this format yet, so describe it in `notes.md`.
