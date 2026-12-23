# Saltgrave

A 2D soulslike metroidvania. Double-click **Play Saltgrave.cmd**, or open **Saltgrave.html** in any modern browser. It is one offline file: nothing to install, nothing sent anywhere.

You wash up on the Low Shore, drowned but not finished. One connected coast, twenty-four regions, 316 rooms, forty-seven boss fights and five endings. Lamps save, heal and spend your salt. Fall, and your salt waits where you fell. Movement powers taken from lords open doors you passed long ago.

| Action | Keyboard and mouse | Gamepad |
| --- | --- | --- |
| Walk | A / D or arrows | Left stick or D-pad |
| Jump (hold for height) | Space or W | A |
| Roll; dash in the air once you can | Shift | B |
| Light attack | J or left click | X |
| Heavy attack (hold to charge; in the air, plunge) | K or right click | Y |
| Parry | L, Q or middle click | LB |
| Flask | E or R | RB |
| Art, when the blue bar is full | F or U | RT |
| Use item / next item | C / X | LT / D-pad up |
| Use, talk, rest; with jump, drop through a ledge | S | D-pad down |
| Map / gear | M or Tab / I | Back / Start |
| Pause | Esc or P | Start |

Every key can be changed in Settings. A white star means the blow can be parried. A red cross means get out of the way. Break the gold bar and strike the diamond for a critical hit.

## Saves

Three slots, saved in the browser as you play. **Save to file** (title screen or Settings) puts every slot in a `.json` file in your Downloads folder. **Load from file** brings it back on this computer or another one, and replaces what is in the three slots now.

See `HANDOFF.md` for what is left to do.

## Changing it

- `js/map1.js` to `map9.js`: every room, written by hand in tiles.
- `js/story.js`, `story2.js`, `story3.js`: notes, characters, shops, endings. `js/items.js`, `items2.js`: weapons, charms, arts. `js/foes*.js`, `bosses*.js`: attacks as lists of steps.
- `js/stage.js`: what stands in each arena. `js/gallery.js`: journal portraits and the painted endings. `js/icons.js`: item emblems.
- `node build.cjs` packs everything into `Saltgrave.html`. `sh tests/check.sh` checks the code and builds.
- `node tests/items.cjs` checks the tables: doors that do not match, things placed twice or never, map overlaps, and the counts.
- `node tests/world.cjs` walks every room with the game's own collision code. `sh tests/prove.sh` then repeats those moves with the real player, forbids any it could not repeat, and solves again.
- `node tests/play.cjs` tests attacks, weapons, saves, the crown choice and the story. `node tests/lords.cjs` has a bot fight the lords. `node tests/memory.cjs` and `perf.cjs` watch memory and frame time on the graphics card.
- `node tests/fair.cjs` and `hazard.cjs` time the warning before every blow, shot and hazard. `rooms.cjs` looks for badly placed things. `wake.cjs`, `smash.cjs` and `nav.cjs` test dropped salt, breakable things and the menus by keyboard.
- `node tests/pano.cjs` draws every whole room, `look.cjs room@.5` a moment of play, `folk.cjs` every character, `regalia.cjs` every lord and foe, `levels.cjs` every sound's delay and level, `monkey.cjs` a player who presses anything, `vista.cjs` the great sight of every region, `arms.cjs` every lord's own shots, `corner.cjs` walking out of corners, `pad.cjs` a pretend gamepad.
- `node tests/sheet.cjs rooms`, `sheet.cjs bosses` and `menus.cjs` take pictures.
- Every sound is an Earshot recording (`tools/earshot*.json`). To redo one batch: `earshot make --spec tools/earshot2.json -o rendered2 --format wav --sprite sfx`, then `node build.cjs --sounds`. `js/voices.js` says who uses which voice.
- `v1` is the earlier boss-rush version, still playable.
