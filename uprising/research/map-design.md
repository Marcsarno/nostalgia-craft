# Map design notes (Jan 1, 2027)

Two research passes over XCOM and Zero Company (plus Gears Tactics). Distances read off screenshots are estimates. No top-down map of a Zero Company fight was found.

## What good maps do
1. Cover always has more cover within one walk of it. https://vigaroeentertainment.blogspot.com/2021/11/xcom-2-analysis-map-overview.html
2. Designers plan three things: spacing, how much cover, and sight lines. https://media.gdcvault.com/gdc2018/presentations/Hess_Brian_PlotAndParcel.pdf
3. Three ways forward, with gaps joining them. XCOM's Bar map wraps them round one building. https://ufopaedia.org/index.php/Bar_(EU2012)
4. Long straight streets are disliked; something big should break the road. https://steamcommunity.com/app/200510/discussions/0/1640912849409551642/
5. Tall cover about twice as high as low, so it reads from above. https://noonan.design/gamedev/blocktober-gears-tactics/
6. Main ways at least two people wide. https://www.splashdamage.com/news/blocktober-gears-tactics/
7. Show a rocket a full player turn ahead. https://kotaku.com/how-to-make-short-work-of-gears-tactics-frustrating-fi-1843197624
8. Mark where new enemies arrive, and don't send endless waves. https://steamcommunity.com/app/2075800/discussions/0/590688141302680432/

## Our street, "The block"
An original layout. Road up the middle with crashed cars, a van breaking the sight line, yards on both sides, four houses in a zigzag. Measured with `node map-check.js block sq`:
- 15% tall, 11% low. Every open square is at most 3 steps from something to hide behind (2 on hexes).
- About half of all shots within 9 squares have a clear line. On the old street it was nearly all of them (98%, hexes).
- No gun robot can shoot a hero from where it starts.
- Weak spot: the heroes' starting row is open for its full 16 squares.
