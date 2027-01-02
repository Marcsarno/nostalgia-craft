# Uprising level kit: start here

## What the game is
A turn-based tactics card game in a web browser, co-op for four friends (Dave, Aaron, Chris and Marc, playing themselves ten years from now) against hacked helper robots on real-looking streets. Phone (upright or sideways) and PC, and it has to run on older iPhones. Goal: **five levels, about an hour in all (about 12 minutes each), won with about 25% health left.** Level 1, Maple Street, exists and plays. Levels 2 to 5 do not.

## What we want from you
Level assets (low-poly models, with broken versions) and whole levels. You send back **one small zip, not the game**: `Uprising-Level-<name>.zip`. The exact contents are in `6-what-to-send-back.md`, and `example-level/` is a working one (the real Maple Street).

## Read in this order
1. `1-how-the-game-plays.md` - the rules that shape space.
2. `2-why-maple-street-looks-like-this.md` - the current map, place by place, with pictures.
3. `3-level-design-guide.md` - rules for new levels, and ideas for levels 2 to 5.
4. `4-breakable-environment.md` - the new breakable world (a proposal, not in the game yet).
5. `5-asset-rules.md` - scale, axes, budgets, file format, colors.
6. `6-what-to-send-back.md` and `schema/`.

Also: `game/` (a copy you can run: see `game/RUN-ME.txt`), `pictures/`, `research/`, `tools/`.

## Before you send anything
Run `node tools/check-level.js path/to/your-level-folder`. No installs. **No FAIL lines.** Explain every WARN in `notes.md`. If you cannot run code, say so in `notes.md` and list what you checked by hand.

## Hard limits
- Hex map, fixed camera, low-poly warm flat-cut look with soft purple shadows.
- Plain GLB files. No Draco, no meshopt, no quantized numbers, no outside files, no lights or cameras.
- Phone triangle and size budgets in `5-asset-rules.md` are limits, not targets.
- Your export zip: 15 MB at most.
- Use only the seven robot types and two supply kinds that exist. A new idea goes in `notes.md`, not in the data.

## What not to do
- Do not change rules, card numbers or the heroes. Do not send back game code.
- Do not use other people's models, textures, logos or brand names. Make your own.
- Do not make a small or symmetrical map, or an empty one with cover sprinkled evenly. Every piece should be something that belongs there.
- Do not rely on one breakable piece for any fight or route.
- Where a document and the game code disagree, **the code is right**. Tell us.

## Message for Marc to paste (attach the zip)
> I'm making a browser tactics game for me and three friends, and I want you to design level art and levels for it. The attached zip is the whole briefing. Unzip it and read START-HERE.md first, then the files in the order it lists. You have never seen this project, so don't guess: the rules and reasons are in there, and game/ is a copy you can run.
>
> First, tell me in a few short lines how you understand the game and what you'd make first, and ask me anything that's unclear. Then make [ONE LEVEL: say which, e.g. "level 2" / or "broken versions of the Maple Street props"]. Send back one zip named Uprising-Level-<name>.zip in the format in 6-what-to-send-back.md, after running tools/check-level.js on it. Keep your answers short and in plain words.
