# Saltgrave: handoff

Written 23 December 2026, at commit `ce3fef2`. Everything is on `main` in the private repo `Superheroghost/Saltgrave`. Nothing is uncommitted.

## The goal, in the owner's words

- A full 2D soulslike **metroidvania**, "as large as hk / silksong", with expansive, stunning regions.
- "Near perfect visual design and effects", with lore. Keep improving until it is.
- **Everything handcrafted**, above all the rooms. No generated rooms.
- **Main game only**, no side modes. **No soundtrack for now.**
- **Every sound goes through Earshot.**
- Saves can be written to a file on the PC and loaded back.
- Do not ask questions; decide and build.

## Where it stands (counted by the tests)

316 rooms, 24 regions, 47 boss fights, 96 foes, 33 weapons, 101 charms, 23 arts, 272 notes, 37 characters, 100 lamps, 64 cats, 5 endings.

| Checked | Result |
| --- | --- |
| Solver over every room | All 316 reached; no item or exit missed |
| Real player repeating the solver's moves | 72,350 of 72,832 (99.3%); solved again without the missed ones |
| Foe attacks, weapons, arts, charms, saves, story, crown choice | Pass on the final build |
| Every lord attack | Passed before the last boss number changes, not rerun since |
| Memory over all rooms | Levels off, about 1.2 to 1.5 GB for the whole browser |

**Not proven:** no person has played it or listened to it. Everything about feel, fairness, pacing and beauty is judged from pictures and a bot.

## What is left, in the order I would do it

### 1. Have a person play it
This matters more than anything below. Watch someone play the first hour without helping. Write down where they get lost, where they die unfairly, and where they stop. Then fix that before adding anything. Check these in particular:
- Jump, roll, parry and hit feel. None has been tuned by hand.
- Whether the first thirty minutes teach enough. `teach()` in `js/main.js` holds the prompts.
- Whether the route is clear with 24 regions open to each other.
- A gamepad and a touch screen. Both are wired in and neither has been tried on real hardware.

### 2. Known faults and doubts
- **Moving platforms.** Nearly all moves the real player could not repeat are around them. Rooms with the most: `gear1` (419), `opera6` (310), `vesp6` (298), `opera7` (295), `vesp12` (205), `gear6` (162), `orch8` (159), `gear10` (101). Play these by hand. The replay test freezes platforms, so some misses are the test's fault, but not certainly all.
- **Smoothness.** `tests/smooth.cjs` showed 2 to 6% late frames. Standing still was as bad as running and the PC was at 100% CPU, so the cause is unknown. Rerun on an idle PC. The painted-tile size (`TILE = 400` in `js/paint.js`) and the painting ahead of the camera were kept without a clean measurement.
- **`tests/prove.sh` never reaches zero.** Each round forbids the missed moves and the solver finds new ones. It stops after five rounds with 482 misses. It also ends with exit code 1 even when every round is good; its last line needs a proper exit.
- **Lamps.** They were thinned from 170 to 100 by script. Lamps next to lords were kept, but some rooms are more than two rooms from one. Check the long walks by hand.
- **Lords not fought by the bot since hearts were weakened:** Archivist, White Stag, Astronomer, Tallow, Gale and other lords of tier 6 and below. The change only affects players with more than 8 hearts, so the risk is small.
- **The bot carries about 12 hearts at most.** A player who finds all 75 is much stronger than anything tested. The same goes for the strongest charm combinations: 101 charms have been tried one at a time, never together.
- **New Game+** has only been checked to start.

### 3. Pictures
- **Clothes for the characters.** Many of the 37 people share the same hooded body. The plan was one hand-drawn outfit each: goggles and apron for Hale, a top hat of shells for Pell, map tubes for Marguerite, a flower crown for Nettle, a peaked cap for Edda, and so on. It needs one hook in `drawMan` (`js/foes.js`) that calls `L.hat` after `drawHead`; `L.fin` for the body already exists. The owner stopped this step, so **ask before doing it**.
- **Lords still sharing a plain body:** Astronomer, Threnody, Halloran, Left and Right, Oarne, Sweep, Carillon, Strings, Minute, Mirage. Give each a drawing or finery of their own, as `js/stage.js` does for La Sommersa and the White Stag.
- **More movement in the world.** Grass and cloth that react to the player, things that break, small animals that flee, water that splashes where you step.
- **Each region should have two or three rooms people remember.** Many rooms are good platforms with good props. Few have one big idea of their own.
- **Plain menus:** the lamp, level, shop, smith and map-seller screens are still text on dark. Put the person or place behind them, as the endings do.
- **Attack effects** for the 24 newer lords mostly reuse the same shapes.
- **Outside eyes.** Have a reviewer with no knowledge of the project score about eight fixed frames next to stills from the best 2D games, and fix the lowest score first.

### 4. Sound
- The 65 newer foes and 24 newer lords share **16 sound cues** between them. Each lord should have its own voice, hit and death, and each foe its own warning sound. Make them with Earshot (`tools/earshot*.json`, then `node build.cjs --sounds`).
- Each region has a background bed, but few small sounds of its own.
- Listen to the whole mix by ear.
- The soundtrack is on hold until the owner asks for it.

### 5. Size and depth
- **Compared with Hollow Knight, this is broad but shallow.** The count of rooms is large. The depth of each one is not, and that is where the next work should go, not into more regions.
- 96 foes, against the 100+ I promised. At least four more, ideally with movement no other foe has.
- Only five movement powers for 24 regions. Two or three more would open up new kinds of room and give the later regions a reason to be revisited.
- More secrets: hidden rooms, false walls, shortcuts that loop back to a lamp.
- More quests that change the world. Most of the 37 people talk and react, but few ask for anything.
- Lord variety: a second form with new attacks for the main story lords.
- The older regions have 9 to 14 rooms each and the newer ones 14 to 15. `storm` (9) is the smallest.

### 6. Reach
- Text size, colour-blind safe warnings (parry and dodge are marked by shape as well as colour already), and reduced flashing in Settings.
- Only tested in Chrome and its test build. Try Firefox and Safari.
- The page at claude.ai cannot save files to the PC. Use the version on the PC, or give that page the downloads capability.
- A real desktop app with its own save folder, if the owner wants to give it to other people.

## How to work on it

- Source is in `js/`, packed by `node build.cjs` into `Saltgrave.html`. All files share one scope, so **two top-level names must never match**. `sh tests/check.sh` catches that and builds; run it after every change.
- A new source file has to be added in the same place in both `build.cjs` and `tests/check.sh`.
- Rooms are written in tiles of 40 px in `js/map1.js` to `map9.js`. `js/room.js` explains each field. Keep jumps to a rise of 3 and a gap of 4 tiles unless the room needs a power.
- Each lord's strength is `m` (damage) and `h` (health) in `LORDS`. After changing one, run `node tests/lords.cjs name,name`.
- After changing rooms: `node tests/items.cjs`, then `node tests/world.cjs` (about 95 seconds from cold), then `sh tests/prove.sh` in the background.
- Before calling anything finished: `node tests/play.cjs`, a few parts at a time.
- `node tests/sheet.cjs rooms id,id`, `sheet.cjs bosses`, `menus.cjs` and `shot.cjs` take pictures. **Look at them.** Most faults were found this way.
- The tests borrow Playwright from `F:/ViperSafe Site/node_modules` and use fixed paths to this folder. They will not run on another PC until those are changed.
- Do not trust a passing test that has never failed. The crown bug, where a mashed attack ended the game as Morrow died, was only found by pressing real keys.
