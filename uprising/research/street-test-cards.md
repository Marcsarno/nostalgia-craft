# Slay the Spire 2 cards in the street test

Checked Jan 1, 2027. In that game's co-op, each player has their own deck, built from the normal character cards mixed with cards that only appear in multiplayer. Our decks copy that mix.

Sources:
- All single-player cards (May 2026 list, CC BY 4.0): https://huggingface.co/datasets/t22000t/slay-the-spire-2-cards, saved here as slay-the-spire-2-cards.csv
- The first game's cards: https://huggingface.co/datasets/t22000t/slay-the-spire-1-cards, saved as slay-the-spire-1-cards.csv
- Newer multiplayer cards, v0.108 patch notes: https://spire-codex.com/news/1836506165569491
- All 37 multiplayer-only cards, v0.110: https://sts2-calculator.com/multiplayer-cards/
- Drone (orb) numbers: https://sts2-calculator.com/orbs

Ours, not theirs: names, reach in squares, giving to a friend only within 6, and that cards which hand out cards or energy happen at once while everything else waits for all four to lock in. The newest list wins where sources differ (Blade Symphony costs 2, The Ball grows by 10).

## Dave

| Copies | Our name | Their card | Cost | What it does | Multiplayer only |
|---|---|---|---|---|---|
| 3 | Knuckle | Strike | 1 | 6 damage, next to you |  |
| 3 | Plating | Defend | 1 | Block 5 |  |
| 1 | Rig Slam | Bash | 2 | 8 damage, then it takes 50% more for 2 rounds |  |
| 1 | Body Check | Body Slam | 1 | Damage equal to your block |  |
| 1 | Jaw Breaker | Uppercut | 2 | 13 damage. This round it takes 50% more and hits 25% weaker |  |
| 1 | Hot Plating | Flame Barrier | 2 | Block 12. Robots that hit you this round take 4 |  |
| 1 | Lend Armor | Demonic Shield | 0 | Lose 1 health. Give a friend block equal to your block. Once a fight | yes |
| 1 | Fire Up | Blaze | 2 | A friend hits for 5 more, all fight | yes |
| 1 | Big Target | Tank | 1 | All fight: robots hurt you 50% more, and your friends 50% less | yes |
| 1 | Outrage | Outrage | 0 | 9 damage. Everyone gets a copy of this card in their used pile | yes |
| 1 | Take the Hit | Intercept | 1 | Block 9. Attacks on one friend hit you instead this round | yes |

## Aaron

| Copies | Our name | Their card | Cost | What it does | Multiplayer only |
|---|---|---|---|---|---|
| 3 | Zap Shot | Strike | 1 | 6 damage, up to 6 away |  |
| 3 | Static Field | Defend | 1 | Block 5 |  |
| 1 | Burn Out | Dualcast | 1 | Use up 1 drone: 8 damage twice, random robots |  |
| 1 | Drone Strike | Ball Lightning | 1 | 7 damage, and a drone goes up |  |
| 1 | Laser Pointer | Beam Cell | 0 | 3 damage. It takes 50% more this round |  |
| 1 | Shield Drone | Cold Snap | 1 | 6 damage, and a shield drone goes up |  |
| 1 | Energy Surge | Energy Surge | 1 | You and everyone still to go get 2 energy. Once a fight | yes |
| 1 | Power Cell | Ignition | 1 | A friend gets 1 more energy every round. Once a fight | yes |
| 1 | Shield Net | Hibernate | 2 | 2 shield drones up. This round they block for all of you | yes |
| 1 | Free Hits | One for All | 1 | All fight: everyone’s attacks that cost 0 do 3 more | yes |
| 1 | Huddle Up | Huddle Up | 1 | You and everyone still to go draw 2 cards. Once a fight | yes |

## Chris

| Copies | Our name | Their card | Cost | What it does | Multiplayer only |
|---|---|---|---|---|---|
| 3 | Rifle Shot | Strike | 1 | 6 damage, up to 9 away |  |
| 3 | Dig In | Defend | 1 | Block 5 |  |
| 1 | Jam | Neutralize | 0 | 3 damage. Its next hit is 25% weaker |  |
| 1 | Virus Dart | Deadly Poison | 1 | 5 damage before it acts, then 4, 3, 2, 1 |  |
| 1 | Low Kick | Leg Sweep | 2 | Block 11. A robot beside you hits 25% weaker for 2 rounds |  |
| 1 | Big Game Shot | Predator | 2 | 15 damage. Next round you get 2 more cards |  |
| 1 | Knives for All | Blade Symphony | 2 | You and everyone still to go get 2 free throwing knives | yes |
| 1 | Toxic Tips | Concoct | 0 | This round, a friend’s hits also give 3 virus | yes |
| 1 | Smoke Cover | Fade | 0 | This round, a friend’s blocks give 6 more. Stays in your hand until used | yes |
| 1 | Flanking | Flanking | 2 | This round, a robot takes double from everyone else’s attacks | yes |
| 1 | Lurker | Sneaky | 2 | All fight: you get 1 block each time a friend attacks | yes |

## Marc

| Copies | Our name | Their card | Cost | What it does | Multiplayer only |
|---|---|---|---|---|---|
| 3 | Metal Jab | Strike | 1 | 6 damage, next to you |  |
| 3 | Guard Up | Defend | 1 | Block 5 |  |
| 1 | Lift | Lift | 1 | Give a friend block 11 | yes |
| 1 | Rally | Rally | 2 | Block 12 for all four of you | yes |
| 1 | Beacon of Hope | Beacon of Hope | 2 | All fight: when you get block on your turn, friends get half as much | yes |
| 1 | Coordinate | Coordinate | 1 | This round, a friend hits for 5 more | yes |
| 1 | Mimic | Mimic | 1 | Get block equal to a friend’s block. Once a fight | yes |
| 1 | Gang Up | Gang Up | 1 | 5 damage, and 5 more for each time a friend attacked it this round | yes |
| 1 | Tag Team | Tag Team | 2 | 11 damage. The next attack a friend plays on it happens twice | yes |
| 1 | The Ball | The Ball | 1 | 10 damage. Then it goes to a random friend and does 10 more next time | yes |
| 1 | Knockdown | Knockdown | 3 | 10 damage. This round it takes double from everyone else | yes |
