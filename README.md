# Saltgrave

A 2D soulslike metroidvania. Double-click **Play Saltgrave.cmd**, or open **Saltgrave.html** in any modern browser. It is one offline file: nothing to install, nothing sent anywhere.

You wash up on the Low Shore, drowned but not finished. One connected coast, sixteen regions, twenty-three lords. Lamps save, heal and spend your salt. Fall, and your salt waits where you fell. Movement powers taken from lords open doors you passed long ago.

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

## Changing it

- `js/map1.js`, `map2.js`, `map3.js`: every room, written by hand in tiles.
- `js/story.js`: notes, characters, shops, endings. `js/items.js`: weapons, charms, arts. `js/foes.js`, `bosses.js`, `bosses2.js`: attacks as lists of steps.
- `node build.cjs` packs everything into `Saltgrave.html`.
- `node tests/world.cjs` walks the whole world with the game's own collision code and lists anything that cannot be reached. `node tests/play.cjs` tests attacks, weapons, saves and the story. `node tests/lords.cjs` has a bot fight every lord. `node tests/sheet.cjs rooms` photographs every room.
- Every sound is an Earshot recording (`tools/earshot*.json`). To redo one batch: `earshot make --spec tools/earshot2.json -o rendered2 --format wav --sprite sfx`, then `node build.cjs --sounds`.
- `v1` is the earlier boss-rush version, still playable.
