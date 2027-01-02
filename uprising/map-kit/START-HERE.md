# Uprising: the maps, the rules and why they are the way they are

Everything here comes from the game as it is on January 2, 2027.

## The game in five lines
Four friends (Dave, Aaron, Chris, Marc) fight hacked robots, together, in a browser, on phones and PCs. Turn-based, on hexes, with cards. Everyone plans at the same time, sees each other's plans, locks in, and then the round plays out. Five levels in a row, health carries over. Nearly everything in a level can be broken, tipped over or blown up, by both sides.

## Read in this order
1. `1-the-rules.md`: how a round works, cover, walking, knockdowns, what things do when they break.
2. `2-how-a-map-gets-built.md`: maps are put together from hand-drawn blocks, then measured and improved.
3. `3-the-five-maps.md`: each map, why it's built that way, and what isn't good enough yet.
4. `4-enemy-ai.md`: how the robots think, and what that asks of a map.
5. `5-cards-and-abilities.md`: every card of every hero, with upgrades.
6. `6-what-is-not-right-yet.md`: known problems, with numbers.

## The folders
| Folder | What's in it |
|--|--|
| `maps/<level>/layout-A, B, C` | Three real layouts of each level: `-plan.png` (labeled plan), `-game.jpg` (same one from above in the game), `.txt` (as letters), `.json` (every object and robot with its hex) |
| `maps/<level>/view-*.jpg` | Layout A the way players see it |
| `maps/<level>/blocks.md` | The hand-drawn blocks the level is made of. **This is what you'd change or add to** |
| `data/` | Cards and robots as data, and `things.csv`: all objects with size, cover, strength and what happens when they break |
| `pieces-being-made.md` | 61 new models that another chat is making for these levels |
| `code/` | The real rules, maps and AI. Runs with plain Node, no installs |

## How to read a plan
Purple = tall, blocks the view. Orange = low, you can shoot over it. Red outline = explodes. Dotted green = doorway. Blue circles = the heroes (D, A, C, M). Red circles = robots, with their group number. Black `$` = target. Blue-green floor in the factory = a moving belt. Green `+` = first aid (+8 health), yellow `*` = battery (one more action).
Robots: `s` Sentinel, `m` Relay (medic), `r` Ranger, `p` Patrol, `b` Breaker, `d` Barricade, `g` Bulwark (giant).
In the `.txt` files: `.` open, `o` low, `#` tall, `~` water.

## Try it yourself
```
cd code
node tools/draw-map.js 2 11 out      one board of level 2 as picture, letters and data (any seed number)
node tools/maps.js 2 10 show         ten boards measured as places to fight in
node tools/plausible.js 2 12         does it make sense as a place: blocked doors, repeats, wrong floors
node tools/check.js                  are all rules still right
node tools/balance.js                plays whole campaigns with computer players (slow)
```

## What to send back
One small zip:
- New or changed blocks, drawn with the same signs as in `blocks.md`, with a list of any new signs. Or the changed `code/levels.js`.
- `notes.md`: for each level, what you changed, why, and what you're unsure about.
- The output of `maps.js` and `plausible.js` for the levels you changed, before and after.

## Please don't
- Change card numbers, robot numbers or rules. Put ideas in `notes.md`.
- Copy a real building so closely that there's no room to fight. Realistic look, but laid out like a tactics level.
- Use an object that isn't in `things.csv` without saying so. New ones need a model; list name, size in meters, cover, and how it breaks.
- Trust a document over the code. If they disagree, the code is right. Tell us.

## Message to paste into the other chat
> This zip explains the maps, rules, enemy AI and cards of a co-op tactics game I'm making with friends. Unzip it, read START-HERE.md, then the files in the order it lists. Look at the plan pictures of all five maps. Don't guess: the real code is in code/ and it runs.
>
> First tell me, in a few short lines per level, what works and what doesn't about each map as a place to fight and as a believable place. Then tell me what you'd change first, and wait for my OK. Use short, plain words.
