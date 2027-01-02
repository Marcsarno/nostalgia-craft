# How the robots think

Code: `campaign/ai.js`. Test board: `robot-brains/` (pick a situation, play it, tap a robot to see what it weighed up).
Checks: `node campaign/tools/smart.js` (33 staged situations, each re-rolled many times), `node campaign/tools/habits.js <level> <seed> <fights>` (how robots spend their rounds in a real level).

## The idea

Two layers. The group shares what it has seen, decides who goes first, and limits how many robots gang up on one hero. Then each robot scores every spot it can reach with every attack on every target, and picks by weighted luck from the ones that score close to the best. The dice are rolled at the start of the round, so the forecast shown to players stays true.

## Marc's questions

| Situation | What they do |
|---|---|
| A robot is flanked | Shooters and medics leave the spot and say so. Melee robots care much less. |
| Healthy hero close, weak hero far | The sniper goes for the weak one. A fighter stays on the near one, since running past means a free hit and losing the attack. |
| Two heroes equally far and equally healthy | Close to a coin flip. Otherwise: who is alone, who has no cover, who hurt it last. |
| A hero runs around cover | They go to the last place anyone saw the hero, from both ends of the wall. They never see through walls. |
| A hero runs away | They cut the corner, and about half the time split to two sides. |
| Cover nearby | Shooters move from cover to cover. If nothing useful happens for a few rounds they grow impatient and cross the open. |
| A hero camps in cover | They break the cover, walk around it, or shove the hero out of it. |
| Getting in position for an ability | The shove is lined up with rocks, walls or red ground. The smasher looks for something to throw. The shield robot leads, and a medic often follows right behind it. Nobody shoots a car with a friend beside it unless it is worth it. |
| The last one or two standing | Most of the time one runs to wake the next group. |
| Straight lines? | No. Each robot has its own preferred side and a small wobble in its route. |
| Random? | A little. Personality (bold, careful, sly) and luck among good choices. Never a pointless move. |

## What other games taught us

- XCOM scores every tile by flanks, distance and number of targets, then picks an ability by weighted luck. [MCV on the GDC 2013 talk](https://www.mcvuk.com/development-news/gdc-13-inside-x-coms-hidden-movement/)
- XCOM 2's Long War mod gives each enemy type its own weights, spreads teammates out, and caps how many engage at once on easy. [Its settings file](https://raw.githubusercontent.com/long-war-2/lwotc/master/LongWarOfTheChosen/Config/XComAI.ini)
- Zero Company gives enemy groups clear habits: some dig in, some are hungry for flanks, some ignore cover. [Enemies](https://wiki.zerocommand.gg/mechanics/enemies), [combat](https://starwarszerocompanygame.wiki/combat/) (fan wikis)
- Into the Breach scores moves, then picks at random from the best. [Design notes](https://docs.google.com/document/d/1OPRNzAVQNgPtP35HzhV2ZzEqE1eCdXbWA7lEZXDdMHQ/mobilebasic)
- Halo: if it isn't totally obvious, it's too subtle. Testers also called tougher enemies smarter. [GDC 2002 talk](https://halo.bungie.org/misc/gdc.2002.haloai/talk.html?page=1)
- F.E.A.R. has no real flanking plan. Flanking comes from valuing cover, and spoken lines make it look like teamwork. [Jeff Orkin's paper](https://pages.cs.wisc.edu/~dyer/cs540/handouts/gdc2006_orkin_jeff_fear.pdf)
- Gears Tactics plans the order enemies act in, so their moves set each other up. [Game Developer](https://www.gamedeveloper.com/design/how-ai-helps-achieve-tactical-clarity-in-gears-tactics)
- The Division 2 treats enemy roles as a puzzle you solve together. [Game Developer](https://www.gamedeveloper.com/design/designing-the-enemy-ai-of-the-division-2)

## Things people forget

1. Smart behavior nobody notices is wasted. Say it out loud: "Flanked! Moving!", "Breaking your cover!"
2. Enemies that see through walls feel like cheating.
3. An enemy that dies at once never gets to look smart.
4. Always picking the best move makes them easy to read. Picking at random makes them look broken. Choose among good ones.
5. Who goes first matters: break cover, then shoot.
6. Everybody on one hero is efficient and no fun. Limit it.
7. Cowards are boring. Patience has to run out.
8. Don't hurt your own side by accident.
9. What the forecast shows must be what happens.
10. The map does half the work. Robots can't use cover that isn't there. Tenpin Lanes needed benches and ball racks along the lanes.

## Known limits

- In real levels shooters still end about half to two thirds of the rounds where they can be seen in the open. Many of those are shots worth taking, but it may still be too much.
- Robots still sometimes hurt each other, mostly with explosions in the warehouse and factory.
- Difficulty has not been re-tuned for these robots.
