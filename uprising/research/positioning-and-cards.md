# Making where you stand matter

Research and suggested rules for the four-player game, January 1, 2027. Planning only; nothing is built.

**How to read it:** facts have a link. **[Idea]** marks my own suggestion. **[Marc]** marks something only Marc decides. Every number in the rules is a starting point for testing.

## The short answer

Where you stand matters when the robots show their hits first, and those hits can be stepped out of, blocked or turned on another robot. Cards then become the ways to change the map before the hits land.

Dodging alone isn't enough, though. Into the Breach's makers first had enemies attack only the player's fighters, and it was too easy, because "all the mechs needed to do was to walk away". About two years in, they made the enemies go after buildings, which can't move ([Game Developer](https://www.gamedeveloper.com/design/reimagining-failure-in-strategy-game-design-in-i-into-the-breach-i-)).

So the fight needs something on the street that can't run. That's what makes shoving a robot better than just stepping aside.

The rules that do the work:

1. Robots show which squares they'll hit before anyone plans.
2. Some hits are aimed at something that can't move.
3. Shove a robot and its hit moves with it, so robots can hit each other.
4. Shots stop at the first thing in the way, so a car is cover with no dice.
5. Plans always play out in the same four steps: set up, move, shove, hit. Then the robots go.

## What Into the Breach does

**Board and length.** An 8 by 8 board, three fighters and about five turns a battle. PC Gamer's reviewer still often spent 30 minutes on one, because each turn takes so much thought ([PC Gamer](https://www.pcgamer.com/into-the-breach-review/)).

**Hits are shown first.** Designer Justin Ma called marked attacks a "core mechanic", with little left to chance, so that a loss feels like the player's own fault ([Game Developer](https://gamedeveloper.com/game-platforms/road-to-the-igf-subset-games-i-into-the-breach-i-)).

**Shoving beats damage.** Ma says the side effect of pushing nearby squares "is usually more impactful" than an attack's damage ([same interview](https://gamedeveloper.com/game-platforms/road-to-the-igf-subset-games-i-into-the-breach-i-)). Pushing an enemy can redirect its attack ([PC Gamer](https://www.pcgamer.com/into-the-breach-review/)). A developer who rebuilt the system describes the trick: store a direction, not a target, so the attack fires from wherever the enemy ends up ([Godot forum](https://forum.godotengine.org/t/into-the-breach-style-tactics-in-gdscript-rules-as-events-previews-on-a-cloned-board-and-attacks-that-move-when-pushed/146380)).

**Shots stop at the first thing.** The Firefly's shot hits the first object in its line, so you can put something in the way ([enemy design write-up](https://gist.github.com/ssteinbach/8780b0112a58a19f8154ae2061bb33fc)).

**Terrain is simple.** Water drowns most enemies, a mountain blocks and takes two hits to destroy, and smoke stops whoever is in it from attacking ([Gamepressure](https://www.gamepressure.com/into-the-breach/combat/z1aa78)).

**Small numbers.** Matthew Davis wanted board-game numbers, where going from 1 to 2 really matters ([talk notes](https://stevelilleyschool.blogspot.com/2019/04/gdc-2019-talks-into-breach-and-dead.html)).

**Clear before clever.** Ma: "we would sacrifice cool ideas for the sake of clarity every time." A short animation of what a weapon does worked far better than text ([Game Developer](https://gamedeveloper.com/design/-i-into-the-breach-i-dev-on-ui-design-sacrifice-cool-ideas-for-the-sake-of-clarity-every-time-)).

### Things people say that aren't quite right

- **"Nothing ever misses."** Nearly true. Attacks always land, but a building has a 15% chance to shrug off a hit, which can grow to 40%, or 49% with the right pilots ([wiki](https://intothebreach.fandom.com/wiki/Grid_Power)). The luck only ever helps you. Some players still dislike it as a dice roll in a game without dice ([Steam](https://steamcommunity.com/app/590380/discussions/0/1694919808733113547)).
- **"The enemies are smart."** They're simple on purpose, as the next section shows.
- **"There's no randomness."** Enemies choose at random among their best moves, and some map details vary ([programmer's notes](https://docs.google.com/document/d/1OPRNzAVQNgPtP35HzhV2ZzEqE1eCdXbWA7lEZXDdMHQ/mobilebasic)).
- **"It's about dodging."** It's about protecting, as the makers found out.

## How its enemies think

The best source is a write-up by the game's only programmer ([Into the Breach AI](https://docs.google.com/document/d/1OPRNzAVQNgPtP35HzhV2ZzEqE1eCdXbWA7lEZXDdMHQ/mobilebasic)).

- **Choosing:** an enemy lists every square it can reach and everything it could hit from there. For 95% of them, a fighter is worth 5 points, a building 5, and hitting its own side costs 2. It picks at random from the top choices.
- **No teamwork:** "Enemies don't care what other enemies are doing." That's why you can trick them into hitting each other.
- **Fair positions:** they avoid the edges, where they'd be hard to push, and avoid fire, pits and squares already marked by another enemy.
- **Difficulty:** mostly the number of enemies. One extra can turn a hard turn into an impossible one. Easier settings pick the second-best move more often.

**Order:** street dangers, then fire, then enemies in a numbered order you can see, then friendly helpers, then new arrivals ([wiki](https://intothebreach.fandom.com/wiki/Tips_and_tricks)).

**Arrivals:** the square is marked a turn ahead. Anything standing on it blocks the arrival and takes 1 damage ([Gamepressure](https://www.gamepressure.com/into-the-breach/combat/z1aa78)). Block too often and up to six can arrive at once later ([wiki](https://intothebreach.fandom.com/wiki/Tips_and_tricks)).

**Each type is one problem.** The Beetle charges in a line. The Firefly shoots in a line. The Scorpion grabs you so you can't walk away until one of you is pushed. The Psion doesn't attack but makes the others tougher ([enemy list](https://www.ludo.guide/guide/into-the-breach/veks), [design write-up](https://gist.github.com/ssteinbach/8780b0112a58a19f8154ae2061bb33fc)).

**Bosses are a known enemy made bigger.** The Firefly boss shoots two ways. The Scorpion boss grabs everyone beside it ([enemy list](https://www.ludo.guide/guide/into-the-breach/veks)). Davis warns against one you can't move: "it's not fun at all" ([Game Developer](https://www.gamedeveloper.com/design/reimagining-failure-in-strategy-game-design-in-i-into-the-breach-i-)).

**What carries over to hacked robots:** nearly all of it. Simple programming you can learn and then exploit suits a hacked helper even better than an alien bug. **[Idea]**

## Games that already mix cards and positioning

| Game | What it adds | With friends? |
|---|---|---|
| Fights in Tight Spaces | Energy cards, small rooms, enemies you can trick into hitting each other | [No](https://store.steampowered.com/app/1265820/Fights_in_Tight_Spaces/) |
| Knights in Tight Spaces | The same, with a party that shares one deck | [No](https://store.steampowered.com/app/2315400/Knights_in_Tight_Spaces/) |
| Alina of the Arena | Cards on hexes; "dupe your enemies into attacking each other" | [No](https://store.steampowered.com/app/1668690/Alina_of_the_Arena/) |
| StarVaders | Movement is on the cards; 98% positive on Steam | [No](https://store.steampowered.com/app/2097570/) |
| Hellcard | Near and far slots around each hero, everyone plays at once | [Yes, three](https://store.steampowered.com/app/1201540/HELLCARD/) |
| Hellcard II | The same with four heroes, planned for early 2027 | [Yes, four](https://allthings.how/hellcard-ii-gameplay-monster-placement-and-four-player-co-op/) |
| Grid Gladiators | Cards on a grid, everyone at once, joined by room code; April 2027 | [Yes, four](https://store.steampowered.com/app/3521010/Grid_Gladiators/) |
| Shadowstone | Skills and positioning; its director calls it "more like a chess game rather than a card game" | [Yes, four](https://www.pcgamer.com/games/roguelike/tactical-roguelite-shadowstone-is-more-like-chess-rather-than-a-card-game/) |

I didn't find one that puts all of it together: cards, marked squares, shoving, and four friends who plan at once and then watch. That doesn't prove there isn't one. Grid Gladiators looks closest, but it isn't out, and its page doesn't mention shoving.

## What people liked and didn't

**Liked**

- Tricking enemies into each other. PC Gamer says there is "simply nothing more satisfying" than shoving someone into gunfire in Fights in Tight Spaces ([review](https://www.pcgamer.com/fights-in-tight-spaces-review)).
- Shoves as rescue tools. Its designer says they "will get you out of scrapes" better than a big kick ([Epic interview](https://store.epicgames.com/news/how-fights-in-tight-spaces-blends-turn-based-tactics-with-the-action-of-john-wick?lang=hu)).
- Plans going wrong, when it's funny. In the co-op robot board game Mechs vs. Minions, failure is "such a delight to observe" ([Space-Biff](https://spacebiff.com/2016/12/23/mechs-v-minions)).

**Didn't like**

- **Bad draws.** Too much luck is the top complaint in a [digest of player reviews](https://vaporlens.app/app/1265820/fights_in_tight_spaces.md) of Fights in Tight Spaces. That's a machine-made summary, so treat it as a hint. It's a good argument for the free move and a shove you can always use.
- **Unclear aiming.** The same digest mentions it, and a Knights player lost a healthy hero because they missed that an enemy could push ([Steam](https://steamcommunity.com/app/2315400/discussions/0/596269063005597239)).
- **Dead cards.** Sharing one deck across a party meant draws nobody could use ([same thread](https://steamcommunity.com/app/2315400/discussions/0/596269063005597239)). Separate decks, as planned here, avoid that.
- **A puzzle with one right answer.** Some Into the Breach players were bored for that reason ([Steam](https://steamcommunity.com/app/590380/discussions/0/3472856471949383587)). It matters more in co-op, because the quickest thinker ends up telling everyone what to do.
- **Long co-op tactics nights.** A PC Gamer writer got through two maps in about two and a half hours in Wargroove ([PC Gamer](https://www.pcgamer.com/co-op-and-turn-based-tactics-just-dont-mix/)).

**One person bossing everyone:** the usual fixes are private information and a time limit ([Meeple Mountain](https://www.meeplemountain.com/articles/benching-the-quarterback-how-to-deal-with-alpha-players-in-co-op-games/)). Private hands already give you the first.

## Four people planning at once

The closest match is **Atlas Reactor** (2016), a four-against-four game where everyone planned at once and then watched.

- **A fixed order.** Every turn played out as prep, dash, blast, move: traps and shields first, then dodges, then attacks with knockback, then walking ([Wikipedia](https://en.wikipedia.org/wiki/Atlas_Reactor)). Nobody won by clicking first.
- **You saw your friends' plans.** Icons showed where teammates were about to go, and one writer said that made planning easier ([MassivelyOP](https://massivelyop.com/2016/10/04/atlas-reactor-launch-impressions-who-should-step-into-this-eclectic-pvp-arena/)).
- **A short clock.** 20 seconds by Wikipedia's account, 30 by MassivelyOP's, where the writer found it enough but short when learning a character.

**When a shove spoils a plan:** the board game RoboRally shows both sides. Being shoved off course is the joke, and with three or more players it's "really satisfyingly chaotic". It's also a lot to track ([Shut Up & Sit Down](https://www.shutupandsitdown.com/?p=3145)).

**Does order matter?** Yes, a lot. It should depend on the kind of card, never on who tapped first. **[Idea]**

## Suggested rules

All of this is **[Idea]** unless it's marked. Already decided: energy cards, a short free move, plan then watch, four fixed heroes. Leaning, not final: attacks always hit. Dave's shove is the biggest, from Marc's own words on the call.

### The street

- **8 by 8 squares**, lined up with the screen and not turned into a diamond. On an iPhone 11 held upright that's about 50 points a square, which a thumb can hit. That's my arithmetic, not a test.
- **Three or four robots at once**, and **five rounds** a fight.
- At about a minute to plan and 25 seconds to watch, a fight is about 7 minutes. Four fights leave around half of the hour for story.

### One round

1. **Robots move and mark.** Each shows an arrow, the squares it will hit, the damage, and a number for its place in line.
2. **Everyone plans at once.** Your steps and cards show as a faint outline on your friends' screens. You can undo until you lock in.
3. **Watch, always in this order:**
   - **Set up:** marks, shields, traps, drones
   - **Move:** everyone's steps
   - **Shove:** robots and friends get pushed
   - **Hit:** damage
4. **Robots act**, in the numbered order.
5. **New robots arrive** on squares marked a round earlier. Anything standing there blocks it and takes 1 damage.

If two cards fall in the same step, go in hero order. That order is on screen and moves along by one each round.

*For the design doc:* this replaces its earlier suggestion of a speed on every card. Four steps do the same job with less to read.

### What cards do to positions

- **Free move:** 2 squares, every turn.
- **Shove:** pushes straight away from you. Everyone starts with a 1-square shove. **Dave's goes up to 2, or 3 if he got hit last round.** That fits a class that swings back harder when hurt.
- **The hit goes with the robot.** It keeps its direction and fires from the new square.
- **Bump:** shove a robot into something solid and both take 2. That equals a basic hit, so shoving is never a wasted card.
- **Cards follow their target.** If a friend moved your robot, you still hit it if it's in reach. If not, you hit the nearest one. With nobody in reach, you brace and block 2.
- **Friends never hurt friends.** You can shove a friend out of a red square for free. The mischief comes from sending a robot's aim somewhere new.

### Cover without dice

- Robot shots stop at the **first thing in the line**. Stand behind a car and the car takes it.
- That makes Dave cover as well. He can step into the line and take the hit for the house.
- There are no percentages and no half cover.

### What can break

- **Fences and bins:** 1 hit.
- **Cars:** 2 hits, then they're gone and so is your cover.
- **The objective:** a few hits over the whole fight. It's different on each map, as the next part explains. Into the Breach keeps this number small so that it never stops mattering ([Game Developer](https://www.gamedeveloper.com/design/reimagining-failure-in-strategy-game-design-in-i-into-the-breach-i-)).

### A different objective on every map

**Decided by Marc on January 1:** each map gets its own thing to protect, and losing it can leave you weaker for the rest of the fight. His examples are a mobile power box that runs Dave's exoskeleton or everyone's tech, and a person the robots go after. What he likes is having "a real reason to run and engage".

**The risk:** weaker heroes lose more, which makes them weaker again. Designer David Sirlin calls that a slippery slope, where "falling behind causes you to fall even further behind", and the ending is settled long before the fight is over. He likes the limited kind, where "there is a cap on how far you can slip and the effect is temporary" ([Sirlin](https://sirlin.net/articles/slippery-slope-and-perpetual-comeback)). His examples are games between rivals, but the cap fits here too.

**Rules that keep it hard and not hopeless [Idea]**

1. **Say the price first.** Before the fight, show what you lose if the objective goes down.
2. **One setback, once.** It doesn't stack, and it ends with the mission, as Marc confirmed.
3. **Take an extra, never the basics.** Everyone keeps the free move and a 1-square shove, and I'd keep the normal 3 points too. Marc is still weighing a drop to 2; see the power box below.
4. **Losing it isn't losing the fight.** You can still win, just with a worse ending.
5. **Ease off somewhere else.** The robots that wanted the objective now come after you, which is already harder. So no more robots arrive in the next round.
6. **Leave a way back.** It costs something, so it's a real choice.

**Example 1: the power box**

From Marc, January 1: it works like a special Wi-Fi for your tech. In range you have **4 points instead of 3**. If it's blown up you lose the extra one, "or maybe even worse, maybe you're down to two". It only counts in the mission you're in. How far you drop is still open. **[Marc]**

The rest is **[Idea]**:

- **In range means within 2 squares** when the round starts, so your points are fixed before you plan. The range shows as a glow on the street.
- **Why the range is good:** the extra point pulls everyone close to the thing the robots want. Bunching up is just what the Sweeper punishes, so standing there is a real choice.
- **It can take 3 hits.** A hero beside it can roll it 1 square, but gives up their free move to do it.
- **The way back:** two heroes stand beside it and spend 1 point each. It restarts with 1 hit left, once per fight.

**How far should you drop?**

| | Points each | The four of you together | What it does to a turn |
|---|---|---|---|
| Box running, all in range | 4 | 16 | Dave can shove big, hit and guard |
| Drop to 3 | 3 | 12 | A normal turn. You miss the extra, but every plan still works |
| Drop to 2 | 2 | 8 | Dave's big shove costs 2, so it's his whole turn. Nobody can shove, hit and guard |

Dropping to 3 costs a team that was all in range a quarter of its points. Dropping to 2 costs half, and it's a third less than a fight that never had a box. That's the slippery slope: you need more shoves just when you can afford fewer, and restarting the box would take half of two people's turns.

**What I'd do:** drop to 3. If that turns out too soft, try a jolt, where everyone has 2 points for the next round only and then 3. It hurts like Marc's harsher version, but it ends. The bots can compare all three.

**Example 2: the person**

- **What they do:** walk 1 square a round toward a safe door, along a path you can see. They can't dodge, but a friend can shove them out of a red square.
- **If a robot reaches them:** it grabs them and heads for the edge of the street, 2 squares a round. Now it's a chase, and a shove makes it let go.
- **If it gets away:** you lose something in the story and not your strength, like the help that person would have given you later.

Switching between these two kinds of loss keeps the maps different. The box makes the fight harder, and the person changes the story.

**For the bots:** take the objective away in round two and finish the fight. If the team wins less than about half as often as usual, the setback is too big. If the win rate barely moves, nobody will bother protecting it. Half is my starting guess.

### Four robots, one trick each

The names are placeholders.

| Robot | Goes after | Hit | How you use it |
|---|---|---|---|
| **Nailer**, a builder | The objective, or else the nearest hero | Shoots in a line, 2 damage | Put something in the way, or turn it on another robot |
| **Loader**, from a warehouse | The nearest hero | Charges in a line until it hits something, 3 damage | Step aside and let it crash into a friend of its own |
| **Minder**, a care robot | The nearest hero standing alone | Grabs: you can play cards but not walk, 2 damage | A friend has to shove one of you free |
| **Sweeper**, a street cleaner | The biggest group of heroes | Spins: hits all four squares beside it, 2 damage | Shove it in among the other robots |

The Minder punishes standing alone and the Sweeper punishes bunching up, so together they keep everyone moving. Start with the Nailer and Loader, then add one new type per fight.

**Boss:** a Nailer that shoots in all four directions. It's heavy, so every shove on it moves it one square less. Dave can do it alone, and any two friends can do it by shoving together in the same round, so it's never impossible to move.

### Heroes and the map

- **Dave, Bulwark:** the longest shove, and he's walking cover.
- **Aaron, Override:** turns a robot's arrow to point another way, and drops a drone that blocks one hit.
- **Chris, Tracker:** traps a square, and friends shove robots into it. Marks a target so every hit on it does 1 more.
- **Marc, Anchor:** gives a friend 2 extra squares or swaps places with them.

Each hero changes the map in a different way, and each needs the others for the best result.

## One round, played through

I ran this round through a small script to check that the rules give this result. The picture is in the same folder: `positioning-example-round.png`.

**What everyone sees**

- The **Loader** (B5) will charge right, into Aaron at D5. It goes first.
- The **Nailer** (E3, 4 health) will shoot up, into the house at E8. It goes second.
- The **Minder** (G3) has grabbed Chris at G2. It goes third.
- A new robot will arrive at C3.

**What the four of you plan**, with 3 energy each

- **Aaron:** drops a drone on C3, steps from D5 to C6, hits the Loader, guards.
- **Dave:** shoves the Nailer 2 squares, from E3 to E5 (costs 2), guards.
- **Chris:** can't walk, but marks the Nailer, shoots it, and shoots the Minder.
- **Marc:** walks to F3, shoves the Minder off Chris, hits it, guards.

**What happens**

1. Chris's mark lands and the drone drops.
2. Aaron and Marc move.
3. The Nailer slides into the Loader's path. The Minder slides to H3 and lets go of Chris.
4. Chris's shot takes the Nailer down to 1.
5. The Loader charges, crashes into the Nailer and wrecks it. The Nailer never gets to shoot.
6. The Minder grabs at empty air, and the drone blocks the new robot.

The house is safe, and nobody is hurt.

**Why it needed everyone**

- If someone else had shoved the Nailer, it would have gone only 1 square, missed the Loader's path and shot the house.
- If Aaron hadn't moved, the Loader would have hit him and the Nailer would have shot the house.
- If Marc had skipped his shove, Chris would have taken 2.

## Left out to keep it simple

Height and rooftops, which way you're facing, half cover, sight lines, fire, smoke, exploding cars, doors and going indoors, robots that heal, push chains, and attacks that lob over cover. Exploding cars are the first one I'd bring back.

## What the gray box and bots should test first

**With friends, in plain blocks**

1. Is stepping aside plus one shove fun with only the Nailer and the Loader? If not, nothing else will fix it.
2. Can everyone say what a robot will do within a few seconds of looking, on the oldest phone?
3. How long does planning take with no clock? Then try 60 seconds.
4. When a friend's shove changes your plan, do you laugh or groan?
5. Is one person calling every move?

**With bots**

1. Four bots that only step aside. If they win, the robots need more targets that can't move.
2. Four bots that only attack and never shove. They should usually lose.
3. Does any deal of cards and robots leave no way to avoid losing the objective in round one?
4. Fights with and without Dave, since his shove is the strongest move here.
5. Two heroes picking the same square, two shoves on one robot, and shoves at the edge of the street.

## Marc's decisions

1. **What can't run?** Answered January 1: a different objective on each map, like a mobile power box or a person. Whether robots also shoot at a neighbor's house is for later.
2. **How much do you see before you lock in?** Answered January 1: your friends' plans, meaning where they'll move, who they'll attack and what they'll do. How it all turns out stays a surprise. My addition is a warning when two plans clash. **[Idea]**
3. **How far do you drop when the power box goes?** **[Marc]** To 3 points, or to 2. I'd pick 3, with the one-round jolt to 2 as the harder version to test.

Attacks that always hit fit these rules very well, since the luck is already in the cards you're dealt.

## What I couldn't check

- I read write-ups and interviews. I didn't watch the makers' full talk or play any of these games.
- Turn order, boss and arrival details come from fan wikis and guides, not from the makers.
- No source gave a tested number for four people planning on phones. Those times are guesses until the gray box.
