# Claymash: notes for working on this repo

- A card duel with three lanes: both sides lay cards (the rival's under cloths), any two creatures can be mashed, one button slams. The user loved a simplified Facebook card duel of the early 2010s and asked for an own, original game with that quick feel: keep it simple to play, keep names, creatures, cards and art original (nothing from any existing card game), and keep adding ideas of its own.
- Edit in `src/`, never `www/index.html` (generated). `node tools/build.js` assembles it: `src/game/*.js` in name order inside one IIFE (opened in `00-core.js`, closed in `99-end.js`), `src/styles/*.css`, the fonts, the frame data in `art/meta/*.json` and the sculptor (`src/clay/*.js` + `clay.wasm`) as a worker. `--page` writes `dist/index.html` for the claude.ai artifact.
- Before pushing: `node tools/build.js && node tools/rules-check.js && node tools/browser-check.js`, and after changing a screen `node tools/tour.js <w> <h> <out> rest` at 320 568, 390 844, 568 320 and 844 390 (it reports covered buttons, things off the screen, notes on numbers); look at the pictures.

## Rules (01 to 07, no screen needed)
- `slam(D,ev)` in `02-duel.js` plays one round and writes events; `13-show.js` has one small scene per event type (`SHOW`). A new effect needs: data and text (`01-cards.js`), the rule, an event the show knows, a check in `tools/rules-check.js` (it fails when something has no check), and a value in `KEEP`/`val` if the opponent should understand it.
- Order in a slam: cloths off, clay bonuses, tools that move creatures, then per lane tools, mixes, tricks (both sides' first tricks, then second ones), then the clashes left to right, then the end of the round. Timing words: `up` = cloth comes off, `slam` = every slam.
- Random numbers inside a duel come from `rnd(D)` only. Duels are saved as JSON after every card.
- A pot cracks at two thirds and one third (one more card next round); from round nine the lamp goes out. A winner is dented by half of what it squashed.
- `newSide` takes `bonus` to override the clay bonus and `md` for modifiers (glazes and rivals share them). `tame` rivals only fill empty plates (Pip).
- Dares (`04b-dares.js`): a beaten rival has three, over one, two and three flames (`DARES[id]`, won ones are bits in `META.dr[id]`). A dare is one more entry in `RULES`: `set(o,r)` changes the duel before it starts (always through `bend()`), `end(X)` works after a round, and what forbids a card goes in `barred()` (it returns the reason, which the player reads). `hotter()` gives the rival's strength per flame, `lv` in a rule moves the opponent's level. A new dare also needs a line in `DARETIP`, how to fill a deck for it (`DFIT` in `15-screens.js`) and a check. One-sided rules that take something from the player were nearly unwinnable (2-6%): make them count for both sides. Milestones in `MILES`.
- Visitors (`04c-visitors.js`, screens in `15d-window.js`): three a night, worked out from the date alone (`visitors(day)`), so everybody meets the same ones; only their pot and level follow the player (`VPOT`, `VLV`, `VTUNE` per rule). From Plunk on. The seven creatures with `v:1` come only from them: `CK` is all creatures, `CB` the ones in the studio (use `CB` for prizes, bags, night offers, puzzles), `CV` the visitors'. All three beaten: one becomes a fired card (`vkeep`). No streaks and no penalty for a missed day.
- Tricks of two creatures are joined by `knead()` (four at most; `double` is spent there). Show them with `trickLines()` / `trickShort()`, which say a repeated trick once.
- Friend codes: one letter per card out of `IDX` (studio creatures, then tools). Never reorder that list; anything new gets two characters (`!` and a letter), so old codes keep working (`rules-check.js` holds one).

## Look
- Paper is for reading, clay is for pressing: paper panels (`.pap`, `paper()`), clay buttons (`.b` + colour, `.o` round) from baked pictures, numbers in clay digits (`drawNum`, `pill`). Bagel Fat One for names and numbers, Rubik for text. Drawn icons only (`ICO`), no emoji and no symbols from fonts. Sentence case, no all-caps.
- Every room's table contrasts with the clay that lives there (lavender for Moss, mint for Sugar, pale brick for Ember, teal for Volt, wine for Stone, wood for Gloom). Check a new room by looking at its own creatures on it.
- Nothing may cover anything: hints are a speech bubble beside the rival plus a ghost of the move (`LESSON`, add new ones at the end: they are remembered by index), floating notes look for a free place (`tag()`, obstacles in `V.notes`), the lane notes keep clear of the numbers, screens clear toasts. `toastSpot()` puts a message where nothing has to be read: the bar at the top of a screen, above an open paper, the rival's corner in a duel, the night sky at home. During a slam the player's row moves down (`lean`) so the clash has room.
- `layout()` in `12-table.js` places everything for both orientations; use `Q`, `plateAt`, `toolAt`, never fixed numbers.
- A phone held sideways (`flat()`, at most 520 px high) gets its own arrangement: results in two columns (`.rside`), the way through the long night in the top bar, choices side by side (`.ch`). The tour reports `below the edge` when the next button needs scrolling: fix that rather than relying on it.
- Cards are drawn once at the hand's size and scaled (`cardArt`, `CARDC`); under 80 px they leave the words out. The background is a plain copy (`copyBG`): scaling it every frame cost half the frame.
- `V.balls` holds the mashes being kneaded, `V.ball` the newest; SLAM and undo wait for it. Anything that awaits a tween must check that `G` is still the same duel afterwards (`resetView()` drops the tweens and everything on the table).
- `V.hurry` plays busy slams faster (a slam should take 5 to 8 seconds), holding a finger down faster still.

## Clay
- `src/clay/clay.c` draws signed distance fields; `02*-animals.js` (49 bodies with `build` and a `token` that sticks onto others), `03-kits.js` and `03b-kits.js` (each creature's element), `04-things.js` (tools, pots, `WEAR`), `05-props.js`. `figure(parts,pose,{wear,tokens})` joins any of them. Hats sit on `a.hat||a.top`.
- Single creatures are baked strips (`www/gfx/c_*.webp`: i0 i1 i3 shut hit ow at 320 px); everything else is sculpted by the worker (`fig()`), kept in memory (34) and in IndexedDB (`OVEN`; raise `OVEN.v` when the sculpting code changes). Without WebAssembly the first creature stands in.
- A rival made of parts instead of a baked picture is `o.who={parts,wear}` (visitors, friends).
- The player's lump is `me`, or `me:moss` when painted (`mePart()`).

## Balance (numbers from the build of 26 December 2026)
- Story, player level 2 (`tools/story.js --runs 80 --upto 5` and `--runs 40` for the rest): first-try wins 100/100/83/74% in the first room, 75-95% in rooms two to four (bosses and the two hardest 50-60%), 55-88% in five to seven, 58/68/43% in the last. About 1.4 tries a rival. A beginner who only fills empty plates (`--lv n`) wins 100/93/64/39/40% of the first tries, and needs three for the first boss. After two losses the rival's sheet offers a thicker pot (+2500).
- Long night: level 2 wins 5 duels on average, 15% reach morning. Dares with a finished collection and a deck filled for each: 75/57/37% over one, two and three flames (`tools/flames.js --n 16`); a deck that doesn't fit wins a `need_` dare 0-20% of the time, a suited one 40-66%.
- Visitors (`tools/visitors.js --days 20`): about 82% for the first, 66% for the second and 58% for the third with a deck filled for the rule, much the same from room one to eight. Hardest rules: giant, thin, two; easiest: wipe, apart.
- The visitors' seven creatures win 48-53% in random decks (`tools/sim.js --mode cards`). Decks built around them against three-flame rivals without a dare: 45-73%, a plain filled deck 49%, an old Moss deck 69%; the 73% is three fired creatures with Overload four times each, which takes 40 flames.
- What moves a win rate: cards per round (one more is about 40 points), then the opponent's level (about 10 points a step), then clay bonuses; the pot size hardly does. Rivals with several fired creatures are far stronger than their pot suggests.
- One giant creature is not the best plan (33% against a sharp bot), three small ones neither (14%).

## Inside claude.ai
- `15c-cloud.js`: with `window.claude` the game is kept in the player's private part of the artifact's database (`data/users/<id>/game`) and pictures are saved through `downloads`. Everywhere else it does nothing.

## Releases
- Pushing to `main` releases: Android APK (version = run number) and GitHub Pages. Raise the cache name in `www/sw.js` when files in `www/gfx` or `www/music` change (CI stamps it with the run number).
