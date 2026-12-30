# Light: the twelve words, and what each of them is here

**There are two rounds of this.** The first (below) draws everything on the page. The second, a day later, took the same twelve words through the graphics chip: read "The lens" further down for what the game normally shows now. The first round is what a phone without WebGL 2, or one that can't keep up, still gets.

The owner's list of 28 December 2026: procedural noise, normal maps, roughness, ambient occlusion, HDRI sky, soft shadows, planar reflection, subsurface scattering, particles, volumetric light, motion blur, colour grade. Everything below came with the build after 12. The game still draws on a plain 2D canvas: the heavy work is done while baking (or once, when something first appears), and what is drawn in every frame are finished pictures. That keeps it working in every WebView and measurable without a graphics card.

There are three places where light is made. A change belongs in the first of them that can do it.

1. **The forge** (`src/forge/forge.c`): figures, relics, cores, buttons. Baked here, and the same code forges grafts on the phone.
2. **The arenas** (`tools/arena.c` for floors, `tools/arenas.py` for skies): baked only. `b_<arena>_p` (upright duel) and `_l` (sideways) have a map of their floor beside them (`n_...`); `_v` stands behind the menus, `_u` is its sky, sharper, for the start screen upright, `_h` that of `_l` for a duel sideways, `_s` a strip for the road.
3. **The table** (`src/game/12c-light.js`): what the arena does to whoever stands in it, while playing.

| Word | In the forge | In the arenas | On the table |
|---|---|---|---|
| Procedural noise | `gnoise()` gives a value and its slope at once; stains, wear and polish come from it. Nothing is a photo or a texture file | stone, moss, clouds, rust | fog (`mist()`), smoke (`puffPic()`) |
| Normal maps | `FN_`: small relief for each kind of surface (rock, scales, muscle, metal, bone, cloth, chitin), plus `tilted()`: every scale leans a little differently | the slope of every stone, saved in `n_*.webp` (red across, green towards you) | `poolPic()` reads that map: a burning creature lights the edges of the stones that face it |
| Roughness | per material, and it wanders (`Fine.rv`); wet film as a second, smoother mirror (`Fine.wet`) | per arena (`L_` in `arena.c`): rain, damp, polish; blue in the map says how well a spot mirrors | the mirror images follow that blue channel |
| Ambient occlusion | `open_()`: six cones, which also say where the open side is; hollows take on the colour of their walls | in the floor's own cracks | `contact()` under every foot |
| HDRI sky | `heaven()`: a sky in high range with the dead sun, two lamps and the horizon, blurred for eight degrees of roughness (`around()`), and a soft one for light from everywhere (`ambient()`) | the floor mirrors the very sky that is painted above it | – |
| Soft shadows | `soft()`: sharp near what throws them, soft further away | towers throw lanes of light (`gap`) | `castShadow()`: the outline of the frame that is showing, blurred with height, falling away from the sun |
| Planar reflection | – | water shows the skyline, the lamps and the corona | `floorMirror()` (wet floor), `glassMirror()` (black glass of the altars), `rivalFloor()` |
| Subsurface scattering | `thru`: light that enters flesh, horn and leaves comes out on the other side; wings have veins (`q[23]`) | – | – |
| Particles | – | – | `airFront()`: spores, embers, ash, rain, snow, motes, one kind per arena, worked out from the clock alone; `smoke()` where something lands or dies; over the road clouds: their shadow, and mist in the colour of that region's air (`clouds()`) |
| Volumetric light | `C[59]`, the light of the dead sun round the edge | `shafts()` past the towers | `airBack()`: beams that breathe, fog that drifts |
| Motion blur | – | – | `drawLit()` with `v`: a fading trail, and the frame drawn out along its way (`smearOf()`) |
| Colour grade | `film()`: one curve and a little more colour | `GRADE`: shadows and lights lean to two colours in each arena | `suit()`: whoever stands there wears the arena's light: a burning edge on the side of the sun, its colour in the shadows |

## How much of it
`LQ()` says how much a phone gets: 3 the lens, 2 everything the page can draw by itself, 1 without weather, beams, fog and mirror images, 0 as plain as build 12. Settings call it "Effects: Full, Rich, Some, Plain" (without the lens "Full, Some, Plain"). Nine frames through the lens are timed to the end (`lensProbe()`, kept in `SET.lb` until the next version), not before the eightieth and none that brought a new picture to the chip: while everything is still being unpacked every phone looks slow. With "Less movement" the lens's clock stands still: clouds, fog and flames are there but don't move. In a duel `pace()` has the last word: a phone that takes more than 21.5 ms a frame gets the lighter lens first (`SET.ln=2`: fewer lights and shadows, the picture at 0.72 of its sharpness under numbers that stay sharp), then 2, then 1, and only then a coarser page. A choice made by hand (`SET.lqm`) stays.

- **The still layer** (`lightBG()`, `V.still`): one copy of the background holds everything that doesn't move: the light that falls on the floor, one fan of beams, altars, shadows, mirror images, the shadow of the big button. A frame copies it and draws who breathes. Each thing in it has a key with its place and a box (`want`, `box`); when a key changes, only the boxes concerned are painted anew. Whoever has just moved is drawn with their own shadow (`underFig()`) until they have stood there for a quarter of a second (`stands()`). In arenas where something moves under the altars (`openFloor()`) altars and shadows stay out of it. The start screen has the same (`V.homeS`).
- Many lights or much smoke at once are added up on a small sheet and laid over once (`layPools()`, `drawFlares()`, `drawSmoke()`): eight lights laid down one by one took 33 ms, on a sheet 4.
- Before a slam everybody is dressed for every pose, one picture in every other frame (`dress()`), so no blow waits for it.
- During a slam the air holds its breath (`airK()`): the blows have the stage, and the frame gets the time. Weather and smoke never lie on a number.
- The clouds over the road are two pictures of 512 by 256 per region that the page moves (`waySky()`), and only the regions near what you see have them. As a moving background in the stylesheet each region would have been painted at full size: tens of megabytes a piece on a phone.
- Everything worked out from a frame is kept in `SUITS`, at most 40 MB, oldest first out. `dropLight()` empties all of it: call it when the size, the arena or the amount changes.
- `FM()` is the floor map that belongs to the screen that shows, `EDGE()` where that floor ends, `LK()` the arena. The duel and the start screen each have their own.
- The sun's place is worked out from the picture (`SKYP`): when the composition of a picture changes, change it there too, or the beams come from nowhere.

## What it costs
Measured in this container (no graphics card, 390 by 844 at 2.5), build 12 against this one, both at the same moments: a duel that stands still 17.5 and 18.8 ms a frame, the start screen 8.9 and 11.3, real slams 14.6 and 18.9 (half of the frames), 16.5 and 24.8 (nine in ten). The first draft took 24.5 in a slam, with frames of 90. A phone's graphics chip does these copies in passing, but a WebView without one exists.
A graft's first picture takes 0.5 seconds instead of 0.4. Then, when nobody waits for anything and one worker stays free, all six are forged again at 384 (`finer()`, only with four cores and full light).

## Things that went wrong once
- `soft()`: the well-known formula for soft shadows gives 0 when the distance more than doubles between two steps. That put dark patches on everything flat (the big button looked like camouflage).
- A comment put into the middle of a long line of C or Python swallows the rest of the line. A failed build leaves the old `.wasm` in place, so read what the compiler says.
- Fine relief has to fade with polish: on marble it turned into leather, on glass into waves.
- The burning edge of `suit()` also lay on the zone where a rival's bust fades out, and looked like a pale plank at the waist. Busts get none there, and what shows through while they fade is themselves upside down (`rivalFloor()`), not the bright haze.
- A pool of light that reaches the horizon ended there like cut with a knife. `poolPic()` lets it get lost in the haze.
- A busy sky in a rough surface sparkles. Rough things see the blurred sky (`soft` in `arenas.py`).
- `mirrorOf()` once drew outside its own picture, and nobody missed it, because the floors mirror the sky by themselves. `browser-check.js light` looks whether shadow, mirror image and lit figure have something in them.
- A figure cut off by the edge of its cell shows as a straight edge: `fit()` steps back when something reaches out of its window, rivals get wider cells (`near`, `w` in the frame data: how big they stand there, wings left aside). `bake.js` says when a picture touches its edge.
- Signs: the book among the engines had a five-pointed star in a ring for three builds, and two rivals carried a gold wheel with eight spokes. Both have seven thorns now, one for each bloodline. The vault's wheel had five spokes, the sign of Iron was a cross on a shield and that of the Void a crescent with a dot, all three since they were drawn. Now it's seven handles, two chevrons and the rim of the dead sun. Look at every sign at the size it has on a phone as well: a wheel with five spokes is a star in a circle there.


# The lens (second round, 29 December 2026: "use the 12 words again, push it as far as you can")

`src/game/12d-lens.js`. The world and what you read are apart now: the background that stands still (`V.still`, `V.homeS`) and a clear sheet with everything that moves (`LENS.wx`, drawn by the same code as before) go to the graphics chip as two pictures, and the page's own canvas above it (`cx`, clear) holds only numbers, cards, buttons and messages. So nothing you read is ever blurred, bent or tinted. A screen is drawn by `drawDuel(c,h)` and `drawMenu(c,h)`: `c` the world, `h` what you read; without the lens both are the page.

**The second picture.** Beside every sheet of figures lies `g_<name>.webp`, grey, one byte a point: which way each spot faces (two tiles), how smooth it is, how near, how much it glows, how much light comes through (`relief()` in `forge.c`; the phone makes it for grafts as well). A cell n wide is 3n high there. `lensCap()` notes where a figure stands in this frame, and the program `gbuf` lays them out as one picture of the table. The figure's true outline comes from the clear sheet (alpha above .52: its glow is not its body), an altar's from `lensPlates()`.

| Word | What it is through the lens |
|---|---|
| Procedural noise | one tile of noise (`lensNoise()`) makes fog, hot air, ripples, drifting clouds, the flames of the sun, water running down, film grain, all from the clock |
| Normal maps | every point of every figure and of the floor answers every light, in every frame |
| Roughness | GGX highlights from the smoothness in the second picture; rain makes everybody smoother in streaks |
| Ambient occlusion | as before (`contact()`, the forge); bodies also darken the water they stand in |
| HDRI sky | the arena's own picture, blurred by roughness (`textureLod`), lies in whatever is polished; light is worked out brighter than a screen (0 to 4) and brought back by one curve |
| Soft shadows | the first six lights throw shadows from up to nine bodies, softer the further they reach, over floor and figures |
| Planar reflection | the program `mir` draws everybody upside down below the line they stand on (`mb`), so mirror images move, jump and burn with them; the floor's slope and the rain bend them |
| Subsurface scattering | `thr`, how much light comes through: wings and leaves light up when a fire or the sun stands behind them |
| Particles | weather and sparks are worked out on the chip from a number and the clock (`air`, `burst`): ten times as many, near ones blurred, sparks bounce on the floor; each lot lights its surroundings |
| Volumetric light | beams streamed out of the bright parts of the picture (`sky`, `rays`), stopped by whoever stands in them; fog takes the colour of what burns in it (`mist`) |
| Motion blur | as before (`drawLit()`), and every blow sends a ring through the picture that bends it (`lensWave()`) |
| Colour grade | shadows and lights lean to two colours in each arena (`GRADES`), exposure closes after a flash, bright light burns out softly, vignette, grain |

What went beyond the list, and could go further:
- **Surfaces**: a clear coat over chitin, flesh and lacquer, a film of oil on dark steel, brushed metal (`coat`, `film`, `brush` in the materials), and bodies lit by their own fire (`VIEW.gi`).
- **Depth**: `lensTilt()` follows the way the phone is held (`deviceorientation`), a finger that drags, and otherwise breathes. The floor shears, whoever stands on it goes along (`tilted()`, `PXAT()`), three rows of buildings slide past each other, bodies turn a little (their outline never moves). Far things are a little out of focus.
- **A living sky** (`sky()` in the picture's program): clouds drift, windows go out and on, the ring of the black sun burns, far lightning in two arenas. It reads `s_<arena>_<kind>.webp` (`skyMap()` in `arenas.py`): red how near, green what burns, blue where clouds are.
- **Heat**: air shimmers over whatever burns; marks on the floor glow, cool down and stay (`drawScar()`).
- **Music**: `hear()` listens to it, and fires, beams and the sun go with the beat.
- **A stage** (`lensStage()`, `sink()`): for a boss, an engine, an apex and its chains the table leaves the sheet, and whoever steps out gets four lights of their own. Words of such a moment go to `h`. A glow behind them has to stay thin there (below half): whatever is denser counts as somebody's body, and a boss once stood in a halo made of blocks.
- **Cards** (`12e-cards.js`): the big card on a card's page is a small window with a program of its own. `cardArt(..., 'back' | 'top')` gives the layers.
- **Buildings**: `tools/horizon.js` forges the towers, furnaces, trees and ruins of the skylines (`src/forge/06b-horizon.js`, never on the phone) into `/tmp/horizon`, and `arenas.py` sets them into the haze, with creatures turned to stone (`T(layer,'=golem',...)`). Order: creatures, then `node tools/horizon.js 1100`, then `python3 tools/arenas.py` (about 25 minutes).

Rules for it:
- Whatever is drawn on `LENS.wx` and has a second picture calls `lensCap()` or `thingCap()`; whatever is read goes to `h`. Never lay a dark sheet over `LENS.wx`: it has the alpha of a body, and then everything around a figure counts as figure (square halos). Darkness is a number for the program: `dk` and `dm`, `sink()`, `LENS.band`.
- With the lens on `suit()`, pools, beams, fog bands and `floorMirror()` are not used, and `dress()` fetches second pictures instead.
- Along an outline a point takes the light of the side it belongs to: light is worked out at half the size, and mixing both sides gave steps like stairs.
- `texture()` picks its sharpness from the neighbouring points. Where the place jumps (an angle that wraps round, a tile) that shows as a line: use `textureLod(...,0.)`.
- In this container a program stands in for the chip (SwiftShader), and the game then stays on 2. `window.__lens=1` before the page loads and `SET.lq=3;SET.lqm=1` ask for the lens; `browser-check.js lens` does. How fast it is on a phone can't be measured here at all.
- Look at every sign and outline again after something is baked: this time a shield had an upright with a bar across it, a ring stood behind three heads, a seam had turned our own sign into a letter, two thumbs had grown together into the cowl of a famous hero, and a hydra's heads looked like anything but heads.
