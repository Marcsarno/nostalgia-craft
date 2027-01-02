# Uprising: Rogue Operators (working title)

Written Jan 1, 2027 for the Claude Code chat that builds the game. The design doc holds the full plan; where they differ, go by Marc's newest word.

- Design doc: https://claude.ai/artifact/Gu8MMDyEakpUTA5ZjADRg9 (start with "Where it stands now")
- Playable test fight: https://claude.ai/artifact/QwvxkU9Da4xXvjcdZaMjsd

## The game
- Browser co-op for Marc, Dave, Aaron and Chris as themselves ten years from now. Chip upgrades, hacked helper robots, real streets, fixed angled camera from above. Phone and PC mixed, voice with mute, light enough for an older iPhone.
- Turns: everyone plans at once, then watches it play out. Friends' plans are visible; the outcome is a surprise.
- One polished hour, a campaign played once. Marc writes the story.
- Classes, locked to each guy: Dave Bulwark, Aaron Override, Chris Tracker, Marc Anchor.
- 3 energy a turn. A short free move. Attacks always hit. Robots mark the squares they will hit. A buddy can pick up a knocked-out hero.
- Join with a four-letter code. Marc's own PC hosts through Tailscale, his own website is the way in. Test that link first on Monday, Jan 4. None of it is tested.

## Cards and balance
- Only Slay the Spire cards for now, renamed as believable tech. They are locked. Made-up cards, Dave's shove included, may come back later.
- Balance through the robots, and tell Marc results before changing anything.
- Goal: health saved over a run of about five boards is the difficulty. Regular play almost dies but still wins. Bad card picks can lose. Always picking the worst must lose.
- Robots follow Slay the Spire's mini bosses: Hauler is Gremlin Nob, Trimmer is Byrdonis, Grabber is Lagavulin, Leaper is Sentry.
- Power box: 4 energy near it, back to 3 once it's lost.
- Neighbor: not in every fight, maybe only the final one. Losing the neighbor loses the match. Marc wants to see the layout first: how far, a door the robots must break, ways to block them.
- Bots: in test-fight, `node bots.js lot|street|dock smart|regular|random|worst 20`; read bots.js for the five-in-a-row run.
- Newest result (Jan 1, 12:51 PM), five in a row without the neighbor, from 154 team health: smart finished 20 of 20 runs with about 125 left, regular 78 of 80 with about 45, random 0 of 40, worst 0 of 20. That is the balance Marc asked for. Regular play still loses the power box nearly every time. The side street now has nothing to protect and starts without the Leaper.

## Art
- The burger place picture (pictures/09-burger-place.jpg) is the standard: hard flat cuts, warm light, soft purple shadows.
- Heroes come from Tripo, about 10,000 triangles each, in heroes/. They face +X, arms out, one color picture each. Scale by height: Marc 74.7, Chris 73, Dave 72, Aaron 69 inches. Rigged on January 1: rig-tools/ makes the rigs, rig-viewer/ shows them (https://claude.ai/artifact/2yA7K9oXr2N19RWBTKNnFq, private). Mixamo joint names, exact mirror, five fingers, 122 shared moves. The street game uses the standing versions, without animation for now.
- Marc rated his 10 of 10 from far and 9 up close. heroes/marc.glb is the cleaned-up version (9,153 triangles): Tripo had given him six fingers on each hand, now five, and his eyelids, lips and ears are fixed. test-fight/heroes still holds the older one; the street game showed it too until the rigged heroes went in. Check the other three for extra fingers and the same small mistakes. Dave's leg braces are lumpy at the hips and mostly missing from behind.
- He likes visible flat squares. No gray-box characters. No animation until the fights are fun.
- New Tripo builds and paid pictures need his yes. He makes pictures with the generator in his After Wedding Quest chat.

## The campaign (campaign/, January 2): the current game
- Private page: https://claude.ai/artifact/8ioAjZKX7x8rK54cdUG9Zh . Five levels: neighborhood, bowling alley, warehouse, robot factory, server room with the Warden. Health carries over; between levels each hero patches up or improves a card.
- rules.js, cards.js, ai.js, maps.js, levels.js, run.js (TUNE holds the difficulty), bot.js are the game without pictures; game/ is the screen. Both the page and the tests use the same files.
- Boards are drawn fresh from a seed, graded for cover, sightlines and routes, then improved (maps.js). tools/maps.js prints the grades.
- Tests: tools/check.js (rules), tools/smart.js (robots in staged situations), tools/balance.js 16 average (whole runs), tools/trial.sh (one level at a time).
- Computer-played runs: average won 11 of 16 with 38% health left; sloppy 1 of 12, level one 62% left; sharp 12 of 12 with 60%. People have not played it yet.
- First play by Marc (January 2): hard, controls clunky, and he couldn't tell that attacks run up. Since then: tap a robot first and the cards that can hit it lift up with the real damage; a card shows every run-up; an attack can take a walk first by itself (2 actions); the camera frames the robots that matter; the computer friends play sharp. One sloppy player with three sharp friends: 14 of 16, 47% left (was 12 of 16, 33%, with average friends).
- Animations are with another AI. New clips go in the MOVES table of tools/bake.js. The baked .moves files and source clips are not in this public repo.
- Not built: playing from four devices. The screen is ready for it (every plan is a shared list of actions); it needs a small relay.

## Maple Street (street-test, January 1): the older test
- Goal: five levels in about an hour, won with about 25% health left. This is level one: 64 by 44 hexes, fog, sleeping guards, three towers, wreck any two. Each hero has his own move. Knocked down once: a friend helps him up for 1 point; twice: 2 points, back at 25%; third time he is out.
- Bots on the current numbers: regular won 20 of 22, usually 9 to 20 rounds, about half health left; sharp won 6 of 6, about 55% left. So it is still easier than the 25% goal. Knobs in engine.js: hitX (1.35 in town), fitHigh, fitLow.
- Robots are Marc's seven. They carry his modular weapons (see rig-tools/README.md), the simpler set on phones. In the rig viewer they have skeletons and moves (rig-tools/robots.py); in the street game they still stand still.

## Class kits (class-kits, January 1): proposed, not locked in, not in the game
- cards.js holds all four kits, the cut cards and team-up ideas. Marc marks each Keep, Change or Cut on the private page and pastes his picks.
- His rules: every kit fun on its own, no "marking a target", Chris easiest, others can be more complex, a mix of basics and interesting cards, deck not too big or small. Recipe: 12 cards, 6 basic, 4 special, 1 heal, 1 big, plus one own move every round and the save rule.
- Heroes get their own weapons, made by Marc. Never put the robots' weapons on them.
- His level kit (January 2): Levels-Complete.zip in his Dropbox, 122 models in a light and a full version (homes, roads, cars, pool, bowling alley, factory, warehouse, server room), 28 with a breaking version. He said it is fine to fill gaps, match colors and fix sizes. Not used in a map yet.
- His hero weapons are in the street game and the rig viewer since January 2 (see rig-tools/README.md). In the street game they only change the look; Dave always holds the hammer and Marc the fist. The kits page was changed to fit them: Dave's shield cards became Brace and Boomstick, Marc got Hot Blade and Full Charge. All untested, waiting for his picks.
- He wants breakable environments; another AI makes levels from level-kit/.

## Still open
Login and multiplayer, levels 2 to 5, whether health carries between levels, whether Marc's class may use Regent cards. Phone upright or sideways. The neighbor fight's layout. Whether the Leaper stays. The oldest phone the four will play on. Whether a pick-up costs a point. Story, tone and the final name. The fight hasn't been tried on a real iPhone.

## How Marc works
He watches his usage, so keep runs short and explain in plain words. Show him results even when you don't like them.

## What's in this page's files
test-fight/ (source; game.html is its index.html), heroes/ (full-quality Tripo models), pictures/, portraits/ (the four friends' drawn faces), research/ (positioning and arena notes). Full-size originals of the pictures are in Marc's Claude Duet files.
