# How the robots think

The code is `code/ai.js`. Robots follow the same rules as the heroes: they walk, hop, hide, take free hits, and only know what one of them has seen.

## The robots
| Robot | Job | Health | Walk | Reach | Moves (damage before the level multiplier) |
|--|--|--|--|--|--|
| **Sentinel** | Fighter | 20 | 5 | beside | Punch 6, Shove 4 (rests 2) |
| **Relay** | Medic | 18 | 5 | 7 | Zap 6, Repair +9 |
| **Ranger** | Sniper | 18 | 5 | 14 | Take aim, Snipe 15, Sidearm 5 (reach 3) |
| **Patrol** | Flanker | 30 | 6 | 4 | Scattergun 9, Breach 5 (rests 1) |
| **Breaker** | Smasher | 42 | 5 | beside | Crush 11, Wrecking blow 9 (rests 2), Hurl 9 (reach 6) (rests 2) |
| **Barricade** | Shield | 38 | 4 | beside | Chainsaw 5 x2, Shield wall +8 (rests 1) |
| **Bulwark** | Giant | 85 | 3 | beside | Lock on (rests 2), Rocket 16, Stomp 12 |
| **Warden** | Boss | 230 | 4 | beside | Lock on (rests 2), Rocket rain 14, Charge 15 (rests 1), Call for help (rests 4) |
"Rests 2" means it can't use that move for the next 2 rounds.

- **Sentinel, fighter.** 2 more damage for each friend also standing beside you. Shoves you out of cover, or into something hard for 5 more.
- **Relay, medic.** Keeps 5 to 7 hexes away, repairs 9.
- **Ranger, sniper.** Aims for one round (red line), then hits very hard. Get out of sight, shove it, or hit it hard enough to lose a limb, and the shot is gone.
- **Patrol, flanker.** Walks around your cover. If it can't, Breach does 20 to the cover itself.
- **Breaker, smasher.** Walks straight through low cover. Throws nearby objects, cars too.
- **Barricade, shield.** Halves everything from the front, and protects whoever stands behind it. Its shield wall gives friends within 2 block 8.
- **Bulwark, giant.** Marks the ground red. A round later a rocket lands there. Can be shoved only 1 hex.
- **Warden, the boss.** Marks two heroes at once, three when it's below half health. Charges 7. Calls for help.

## By level
| | Maple Street | Tenpin Lanes | The Warehouse | The Robot Factory | The Server Room |
|--|--|--|--|--|--|
| Health multiplier | x1.25 | x1.2 | x1.4 | x1.3 | x1.35 |
| Damage multiplier | x2.5 | x2.2 | x2.6 | x2.4 | x2.8 |
| How smart (1 = always near the best move) | 0.7 | 0.8 | 0.9 | 0.95 | 1 |
| Robots allowed to go for one hero before others look elsewhere | 2 | 2 | 2 | 3 | 3 |
| Sentinel: health / hardest hit (Punch) | 25 / 15 | 24 / 13 | 28 / 16 | 26 / 14 | 27 / 17 |
| Relay: health / hardest hit (Zap) | 23 / 15 | 22 / 13 | 25 / 16 | 23 / 14 | 24 / 17 |
| Ranger: health / hardest hit (Snipe) | 23 / 38 | 22 / 33 | 25 / 39 | 23 / 36 | 24 / 42 |
| Patrol: health / hardest hit (Scattergun) | 38 / 23 | 36 / 20 | 42 / 23 | 39 / 22 | 41 / 25 |
| Breaker: health / hardest hit (Crush) | 53 / 28 | 50 / 24 | 59 / 29 | 55 / 26 | 57 / 31 |
| Barricade: health / hardest hit (Chainsaw) | 48 / 13 x2 | 46 / 11 x2 | 53 / 13 x2 | 49 / 12 x2 | 51 / 14 x2 |
| Bulwark: health / hardest hit (Rocket) | 106 / 40 | 102 / 35 | 119 / 42 | 111 / 38 | 115 / 45 |
| Warden (boss): health / hardest hit (Charge) | - | - | - | - | 311 / 42 |

## One round of thinking
**The team first.**
1. They share what they know. If nobody sees you, they remember where you were, look there, and after a while hear roughly where you went. **They never cheat through walls.**
2. With one or two left, one may run to fetch a sleeping group within 16 hexes (shown as "Runs for help").
3. They act in a useful order: break cover first, then shove, then shoot, then punch, then repair.

**Then each robot.** It looks at every hex it can reach, with every move it has, on everyone it could hit, and scores it:
| Counts for | Counts against |
|--|--|
| Damage done. Half if you're in cover there | How hard you could hit it on that hex (snipers and medics care a lot, giants not at all) |
| Finishing someone off | Standing next to things that explode or tip over, belts, robot arms |
| Hitting someone already weak | Standing in a red zone |
| A spot where your cover doesn't count | Walking away from you and taking the free hit |
| Standing on the far side of you from a friend | Bunching up with friends |
| Shoving you into something, into a red zone, or away from friends | Too many robots already going for the same hero |
| You're alone, or you're the one who hurt it last | You were just helped up this round |
| Blowing up the car you're hiding behind | Hitting its own friends with that explosion |

Then it picks among the best few with a bit of luck. Early levels have more luck, so they slip up more.

**Nobody in reach?** It works out a good spot to fight from, two or three walks away, and goes there from cover to cover. Robots in a group lean to different sides, so they don't come in a line. The longer nothing happens, the braver they get.

**Character.** Each robot is bold, careful or sly. Hurt ones hang back near a medic. When the heroes are doing badly, all of them push.

**They talk,** so you can read them: "Out you come!", "No cover from here!", "Breaking your cover!", "Going around", "Behind me!"

## What this asks of a map
- **Two ways around every strong spot,** or the Patrol has nothing to do and you can camp.
- **Cover a few hexes apart along every way in,** because careful robots stop moving when there's none.
- **Something breakable in front of hiding places.** Solid cover that can't be flanked kills a fight.
- **Loose objects near Breakers,** or they can only walk.
- **A few long views, with a break in them.** You need somewhere to step out of a sniper's line.
- **Hard things behind where people fight.** Shoves and throws are half the fun.
- **Room for the giant.** Gaps of 2 or more where it stands.

## How it's tested
`code/tools/smart.js` puts robots in 33 staged situations, 60 times each. 31 pass. The two that don't:
- A Breaker that can't reach you throws something 75% of the time (goal 90%). Otherwise it walks.
- With the same start, its paths end in 4 different places (goal 5).
