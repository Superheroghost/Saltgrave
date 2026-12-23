# Saltgrave: handoff

Written 23 December 2026, brought up to date the same afternoon. Everything is on `main` in the private repo `Superheroghost/Saltgrave`. Nothing is uncommitted.

## The goal, in the owner's words

- A full 2D soulslike **metroidvania**, "as large as hk / silksong", with expansive, stunning regions.
- "Near perfect visual design and effects", with lore. Keep improving until it is.
- **Everything handcrafted**, above all the rooms. No generated rooms.
- **Main game only**, no side modes. **No soundtrack for now.**
- **Every sound goes through Earshot.**
- Saves can be written to a file on the PC and loaded back.
- Do not ask questions; decide and build.

## Where it stands (counted by the tests)

316 rooms, 24 regions, 47 boss fights, 96 foes, 33 weapons, 101 charms, 23 arts, 272 notes, 37 characters, 103 lamps, 64 cats, 5 endings.

| Checked | Result |
| --- | --- |
| Solver over every room (`world.cjs`) | Every room, item and way reached; nothing stuck |
| Real player repeating the solver's moves (`prove.sh`) | 72,502 of 72,983 (99.3%) after five rounds; in every round everything was still reachable without the missed moves. It never reaches zero misses, so it ends with code 2 |
| Room layout (`rooms.cjs`) | Clean. Seven rooms with a deliberate exception are listed in the test as `SEEN` |
| Every room looked at as a picture (`pano.cjs`) | All 51 sheets; since then three indoor rooms were given roofs and seven floating blocks were given chains or legs |
| Lords fought by the bot (`lords.cjs`, all 47, 8 fights per skill on this build; the Moon and the Last Caravan 16 after a last change) | A careful player wins most fights, a careless one usually half or fewer. Hardest for a careful player: Halloran, Carillon, Tailor and Tallow, about half. The Moon: 12, 11 and 7 of 16 for careful, middling and careless |
| Warnings (`fair.cjs`, `hazard.cjs`) | No blow, shot or hazard with under .27 s of warning (`hazard.cjs` clean four times in a row), except follow-up blows inside a chain that one roll covers. Its fights are random, so **run it several times**: one clean run proves little |
| Salt lost to a lord (`wake.cjs`), breakable things (`smash.cjs`), menus (`nav.cjs`, `ui.cjs`) | Pass |
| Random player (`monkey.cjs`: any key or pretend gamepad, any room, sound on) | 128 rooms on the last build without a fault, 480 before it. Repeat a run with its seed |
| Walking out of a corner past a lord (`corner.cjs`, both walls of 47 arenas) | 0 of 94 caged, out within .9 s. A lord gives way only between its blows. Win rates of all lords afterwards .86/.80/.51, before .86/.78/.53 |
| Gamepad button held as a menu closes (`pad.cjs`) | 13 checks pass with a pretend pad; no real controller tried |
| Attacks, weapons, arts, charms, saves, story, crown choice (`play.cjs`) | Pass |

**Not proven:** no person has played it or listened to it. Everything about feel, fairness, pacing and beauty is judged from pictures and a bot.

## What is left, in the order I would do it

### 1. Have a person play it
This matters more than anything below. Watch someone play the first hour without helping. Write down where they get lost, where they die unfairly, and where they stop. Then fix that before adding anything. Check these in particular:
- Jump, roll, parry and hit feel. None has been tuned by hand.
- Whether the first thirty minutes teach enough. `teach()` in `js/main.js` holds the prompts.
- Whether the route is clear with 24 regions open to each other.
- A gamepad and a touch screen. Both are wired in and neither has been tried on real hardware.

### 2. Known faults and doubts
- **Smoothness is not settled.** Headless Chromium alone costs 15 to 19 ms a frame here, so `perf.cjs`, `hitch.cjs` and `smooth.cjs` cannot show small losses. An old-against-new run was mixed: one test showed the new pictures costing a few ms more, a profile showed no difference. Measure on a real screen.
- **New Game+** was far too easy (the careless bot won everything). Early regions now rise toward the late ones, the first crossing is the big step and growth stops at the seventh. At the seventh crossing (8 fights per skill) a careful player beat Crownless, Morrow and the Regulator 7 or 8 times and the Moon 3 times (before the Moon's last strengthening and before ground shocks were eased); a careless one almost never wins.
- **75 hearts and the best damage charms** win nearly everything in the first game in under a minute. That is the reward for finding it all, but it has only been tried with one set of charms.
- **No sound has been heard by anyone.** All were made and levelled by number. Earshot can listen (its extra is installed), but its two models, about 1.1 GB to download and 2.2 GB on C:, are not there; C: had 21 GB free.

### 3. Pictures
- **Clothes for the characters** are done: `js/clothes.js` holds one hand-drawn outfit each, in four layers (behind, body, over the arm, hat), and what they hold. `node tests/folk.cjs` draws everyone with their portrait. Sister Ibb, Nettle and Wick keep the same clothes when you meet them again; Ansel and Tobit change.
- **One great sight per region.** `js/vistas.js` draws something colossal behind one room in each of the 24 regions (a hand holding a lantern, a swinging bell, a whale, a wicker man), always moving a little; the camera draws back there. `VAT` places each so that no tower or roof hides its face. `node tests/vista.cjs [rooms] [tag]` photographs them. They add 2 to 25% to the drawing time of those rooms in software rendering; not measured on a real graphics card.
- **Lords and foes are dressed.** `js/regalia.js` holds clothes and armour for 31 lords, `js/livery.js` for 49 common foes, in the same four layers as the characters. Foes are kept plainer than lords on purpose, so rank reads. `node tests/regalia.cjs` draws the lords, `node tests/regalia.cjs "" foes` the foes.
- **More movement in the world.** Done: grass that parts, animals that flee, barrels, crates, jars, baskets, pumpkins and books that break. Cloth moves as you pass, and footfalls throw up water, snow or leaves.
- **Each region should have two or three rooms people remember.** Many rooms are good platforms with good props. Few have one big idea of their own.
- **Menus and play display** were rebuilt (`js/hud.js`, `js/menus.js`). Each keeper's screen shows their portrait.
- **Attack effects:** each lord sheds something of its own while swinging (`SHED` in `js/voices.js`: pages, petals, cogs, wax, coins), and a struck body chips into what it is made of (`CHIPS`). `js/arms.js` gives 36 lords shots of their own look (book towers, briars, pumpkins, candles): add a lord to `ARMS`. Only the look changes; position, size, timing and the warning ring stay in `js/combat.js`, and a pale halo keeps every shot readable on dark ground. `node tests/arms.cjs` photographs them all.
- **Outside eyes.** Have a reviewer with no knowledge of the project score about eight fixed frames next to stills from the best 2D games, and fix the lowest score first.

### 4. Sound
- Every take starts on its first real sound: `audio.trim()` cuts the silence at load, because MP3 padding differs by browser (blows used to land 45 to 145 ms late). `node tests/levels.cjs` measures delay and level of every take.
- `js/voices.js`: calls for lords and foes, and `STUFF`, what each body is made of, which picks the sound of a hit and a death. Every warning still shares one chime, on purpose, so it is always recognised.
- `node build.cjs --sounds` packs only sounds the code plays. A new batch goes in `tools/earshotN.json` and `renderedN`, and `renderedN` is added to the list in `build.cjs`.
- Each region has a background bed and three to five small sounds of its own (`CALLS` in `js/main.js`).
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
- Larger text and softer flashes are in Settings. Warnings are marked by shape as well as colour.
- Only tested in Chrome and its test build. Try Firefox and Safari.
- The page at claude.ai cannot save files to the PC. Use the version on the PC, or give that page the downloads capability.
- A real desktop app with its own save folder, if the owner wants to give it to other people.

## How to work on it

- Source is in `js/`, packed by `node build.cjs` into `Saltgrave.html`. All files share one scope, so **two top-level names must never match**. `sh tests/check.sh` catches that and builds; run it after every change.
- A new source file has to be added in the same place in both `build.cjs` and `tests/check.sh`.
- Rooms are written in tiles of 40 px in `js/map1.js` to `map9.js`. `js/room.js` explains each field. Keep jumps to a rise of 3 and a gap of 4 tiles unless the room needs a power.
- Each lord's strength is `m` (damage) and `h` (health) in `LORDS`. After changing one, run `node tests/lords.cjs name,name`.
- After changing rooms: `node tests/items.cjs`, then `node tests/world.cjs` (about 95 seconds from cold), then `sh tests/prove.sh` in the background.
- Rooms by eye: `node tests/pano.cjs` draws every whole room (36 s), `node tests/look.cjs room@.5` draws a moment of play, 12 to a sheet. Layout by rule: `node tests/rooms.cjs`.
- Bot options: `RUNS=8`, `NG=2`, `BUILD=glass+full` in front of `node tests/lords.cjs`. The last word on lord strength is `TUNE` at the end of `js/bosses3.js`.
- **Never open a window.** All tests use the bundled headless Chromium.
- Before calling anything finished: `node tests/play.cjs`, a few parts at a time.
- `node tests/sheet.cjs rooms id,id`, `sheet.cjs bosses`, `menus.cjs` and `shot.cjs` take pictures. **Look at them.** Most faults were found this way.
- The tests borrow Playwright from `F:/ViperSafe Site/node_modules` and use fixed paths to this folder. They will not run on another PC until those are changed.
- Do not trust a passing test that has never failed. The crown bug, where a mashed attack ended the game as Morrow died, was only found by pressing real keys.
