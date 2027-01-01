# Five boards in a row, with card picks (Jan 1, 2027)

Computer players only. The street five times, on hexes, all four plans locked in and then played by kind. Health carries over. After each board every hero takes one of three offered cards, without thinking hard about it. Marc's hero is only offered the multiplayer cards anyone can find. Health is for all four together, out of 154.

| Robots | Regular player finished | Health left after board 1 / 5 | Random player finished |
|---|---|---|---|
| Never grow, no card picks | 12 of 12 | 150 / 131 | 18 of 18 |
| Never grow, card picks | 12 of 12 | 148 / 128 | 18 of 18 |
| 15% more health and damage each board, plus one more robot | 12 of 12 | 148 / 107 | 7 of 18 |
| 30% more, plus one more robot | 12 of 12 | 151 / 75 | 2 of 18 |
| 50% more, plus one more robot | 11 of 12 | 152 / 64 | 1 of 18 |

- The regular player still has no fight that feels risky at 15%. At 50% it runs out of rounds rather than health (20 rounds on board 5), so bigger numbers mostly make fights longer.
- Growth this steep loses the power box every time from board 3 on.
- Picks made almost no difference to health, because robots that never grow were not a threat in the first place.

Run it: `node bots.js run regular 4 '{"set":"coop","turns":true,"grid":"hex","picks":1,"grow":[0.15,0.15,1]}'`. Nothing here is switched on in the game.
