# Weapon decks, proposal (January 1, 2027)

> **Replaced** by `../class-kits/cards.js` (January 1, 2027), after Marc asked for a simpler Chris, no target marking, and a mix of basic and interesting cards.

Built on Marc's "First playtest decks (spec)" PDF. Nothing here is built, tested or agreed yet. Numbers marked * are new guesses. Recipe (12 cards), save rule, hand of 5, 2 points and health stay as in the spec. Unmarked numbers are the spec's.

Main idea: each weapon is also the hero's build-up meter. Hammer glows with Rage, backpack holds the drones, scope paints the Mark, lights on the arm count spirit.

## Dave: Energy Hammer and Door Shield (own move: Throw)
| Copies | Card | Was | Points | Effect |
|---|---|---|---|---|
| 4 | Hammer Swing | Piston Punch | 1 | 9 damage |
| 2 | Shield Up | Lock the Rig | 1 | Block 8. A friend beside you blocks 4* |
| 1 | Come Get Me | same | 1 | Block 10. Robots within 8 that are after a friend come for you |
| 1 | Shield Bash | Exo Knee | 1 | 7 damage, block as much |
| 1 | Ground Pound | same | 1 | 8 to every robot within 2. Rage counts on all of them (the engine already does this; say it on the card) |
| 1 | Exo Kick | same | 1 | 9 damage, flies back 6, 8 more to both if it hits something |
| 1 | Walk It Off | Self-Repair | 1 | Heal 12, once a level |
| 1 | Home Run | Wrecking Ball | 2 | 18 damage, flies back 4, 8 more if it hits something. Saved: 24 |

## Aaron: Drone Backpack and Arc Pistol (own move: Drone)
| Copies | Card | Was | Points | Effect |
|---|---|---|---|---|
| 4 | Arc Shot | Zap Shot | 1 | 8 damage, 6 away |
| 1 | Static Field | 2 copies | 1 | Block 8 |
| 1 | Recall | new, for one Static Field | 1 | Block 5*, and 5* more for each drone that flies home |
| 1 | Chain Arc | Jumper Pulse | 1 | 5 damage, jumps to 2 more robots |
| 1 | Glitch | same | 0* | 3* damage, it takes 50% more this round (was 1 point, 6 damage, little used) |
| 1 | Hard Reboot | same | 1 | 5 damage, it hits for 10 less |
| 1 | Overtime | same | 1 | Each drone shoots twice now |
| 1 | Patch Drone | same | 1 | You or a friend heals 4 for 3 rounds, once a level |
| 1 | Take Over | Override (already his class name) | 2 | It attacks the nearest robot. Saved: also takes 50% more |

## Chris: Long-range Sniper, knife and trip wire (own move: Mark)
| Copies | Card | Was | Points | Effect |
|---|---|---|---|---|
| 3 | Rifle Shot | same | 1 | 8 damage, 9 away |
| 1 | Cut and Run | Hunting Knife, 2 copies | 1 | 8* damage beside you, then back off 3* with no free hit |
| 1 | Trip Wire | new, for one knife | 1 | Within 5*. The first robot to cross takes 8* and stops |
| 1 | Dig In | same | 1 | Block 8 |
| 1 | First Blood | same | 1 | 7, or 14 if nothing has hurt it |
| 1 | Through and Through | One After Another | 1 | 8* to every robot in a straight line, 9* long (the old one matched Aaron's chain) |
| 1 | Oil Leak | Leaking Round | 1 | 5, then 3, 2, 1. Block doesn't stop the leak |
| 1 | Smoke Pop | same | 1 | Robots can't aim at you this round |
| 1 | Core Rip | same | 1 | 12 damage beside you, heal as much, once a level |
| 1 | Kill Shot | same | 2 | 20, only on a hurt robot, 11 away. Saved: 26 |

## Marc: Breaker Arm (own move: Your Turn)
Alone, Your Turn gives him block 6 and 3 more damage (the spec's idea).
| Copies | Card | Was | Points | Effect |
|---|---|---|---|---|
| 2 | Metal Jab | same | 1 | 9 damage |
| 2 | Cable Punch | Palm Blast | 1 | 8 damage, 6 away, and pulls it 2* closer |
| 2 | Guard Up | same | 1 | Block 8 |
| 1 | Reel In | Cover Me | 1 | Pull a friend within 6 to your side, no free hits. They block 8*. Or you block 8* |
| 1 | Hold It | Call the Target (same as Glitch) | 1 | 5* damage, 6* away, it can't move this round |
| 1 | One More Time | Warm-Up (name taken by another card) | 1 | 7 damage, 3 more every time |
| 1 | Anchor Slam | Shield Flash | 1 | 6 to every robot within 3, you and friends within 3 block 5 |
| 1 | Trauma Kit | same | 1 | You or a friend heals 12, once a level |
| 1 | Wind-Up Punch | Worth the Wait | 2 | 14, and 5 more for each round saved, up to 29 |

## New code
Save rule and the spec's own list, plus: Shield Up's friend block, Recall, Cut and Run's step back, Trip Wire, Through and Through's line, Cable Punch's pull, Reel In, Hold It. Pulls, Glitch and Hold It land before other hits. The Bulwark moves only 1 when pulled.

## Left for later levels
Tow Hook, Jackhammer, chain Wrecking Ball, Magnet Glove, Pop-up Turret, Tracker Bow, Throwing Knives, Scrap Shotgun, The Ball, Boomerang, Jumper Cables, Megaphone.
