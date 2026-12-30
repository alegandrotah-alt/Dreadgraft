# The bosses come out of Blender (since 30 December 2026)

The owner sent a course by Rhino (@0xRhinoX), "How to Make Anything in 3D With Claude and Blender". One rival, the Deep Bishop, was built that way as a trial; then the owner said "with everything you learned … update the game", and the bosses followed, thirteen of them. Their scripts lie in `tools/blender/`, one per boss, on top of a shared toolbox.

## Who makes what
- **What you could measure with a ruler is code, what you'd have to sculpt is not.** People built from simple shapes look like action figures: tube limbs, one mask for everybody, robes like slabs. They get MakeHuman's body and cloth that really falls.
- **Creatures stay with the forge.** Any two can be grafted, and the phone draws the result itself. Blender is for what is only ever baked: bosses, later perhaps the other 35 rivals, buildings, engines.
- Not used from the course: AI 3D generators (an outside service, unclear rights), Blender's window through MCP, exports to other engines.

## Setting it up (no window, no graphics card)
```
python3.13 -m venv v && . v/bin/activate && pip install bpy OpenEXR scikit-image scipy pillow     # Blender 5.3.1 as a module, seconds
pip download --no-deps anny==0.6.2 && unzip -q anny-*.whl -d /tmp/mh                               # MakeHuman's body in anny/data/mpfb2: CC0 (its LICENSE.md)
export MH=/tmp/mh/anny/data OUT=/tmp/blender
python tools/blender/bishop.py dress fast res=576 spp=10            # a look in a minute (pose=i0|i1|hit|ow|all)
tools/blender/all.sh bishop                                         # at full size, about ten minutes, then into www/gfx and art/frames/rivals.json
```
Only the data of that package is read, as text; its code never runs. Never render the body without clothes: face, hands and what they wear go into the picture. Adults only (`human(age=0)` is 25 years).

## The toolbox (`kit.py`)
- `Person(stand, sex, age, muscle, weight, more)`: a body in a pose. `face`, `hands`, `eyes`, `shell` (a garment that fits: the faces it covers, pushed outwards), `trace` (a line on the face), `tips`, `bones` (a hand of nothing but bones).
- `Fall`: garments that fall (`robe`, `sleeve`, `mantle`, `drape`), one stage after the other; `fallen()` keeps the result in `$OUT/<figure>.npz`, so everything after it takes seconds. After changing a garment say `dress`. Cloth that was looked at and found good lies in `cloth/`, and final renders use exactly that: with finer cloth the Oracle's mantle slid off a shoulder, and only the finished picture showed it.
- Stuffs: `metal` (wear on the edges, rust, `heat`), `gilt`, `cloth` (with a worked `trim`), `leather`, `patchwork`, `skin`, `bone`, `stone`, `wood`, `porcelain`, `leafy`, `smoky`, `blaze`, `coal`, `fire`, `glassy`, `jelly`. Each also writes how smooth it is and what light comes through, for the game's second picture.
- Shapes: `sculpt` (a formula turned into a skin, as the forge thinks, for skulls and smoke), `loft`, `lathe`, `slab`, `block`, `plate`-like `lay`, `lames`, `chain`, `coil`, `bolt`, `branch`, `thorns`, `foliage`, `strands`, `plume`.
- **Four poses from one build:** `show(J, poses=...)` bends the finished figure. Everything has a group: `body`, `head`, `R`/`L` an arm, `Rh`/`Lh` a hand and what it holds, `>Rh>Lh` a thing between two that move apart (`cord`), `still`. `ALT[name,pose]` gives a part another shape for one pose (the fingers of The Hands), `ONLY` shows something in one pose only (the cracks in the Template's face). In `ow` everything that glows goes dark.
- `what(x,y,at,half)`: which part is that, at this spot of the picture?

## The bosses
| Rival | Script | The idea |
|---|---|---|
| Mother Bramble | bramble | a forest has grown through somebody, and she let it: bark, antlers of living wood, a coat of dead leaves |
| The Deep Bishop | bishop | drowned and still at it: fish scales, a lure, a beard of needles |
| Baron Suture | suture | "three fit in a skin": a second pair of arms, two masks sewn on, a needle like a sword |
| The Stoker | stoker | a furnace that got up; when he is beaten the fire is out |
| Lady Tempest | tempest | stands in her own storm: rods for a crown, coils, marks of lightning on her face |
| The Bulwark | bulwark | a fortress that walks: keep, towers, the door of a vault |
| The Dust Queen | dust | a cracked mask, a cage of ribs, a light where her heart was |
| The Wheelwright | wheelwright | he hasn't slept since the king died: harnessed to the ring like an ox, his own beard is the belt that drives it. Beaten, he falls asleep |
| The Hands | hands | they cradle a core, clutch it, let it go: their last words |
| The Watchspire | watchspire | an iron bird on a derrick, a lighthouse lamp for an eye |
| The Juggernaut | juggernaut | an iron skull on a train, a plough of blades for a jaw |
| The Smoke Oracle | oracle | a hood with nobody in it, and in the black mirror the way you die |
| The Template | template | no face of its own, a rack of the ones it gives away |

## In the game
- `r_<id>.webp` (four poses of 576 px) and `g_r_<id>.webp` as for every rival; `bl:1` in `rivals.json` says the picture came from here, and `tools/bake.js` leaves it alone. `t` there is the free part above the head (`cell.crown()`, smoke left out): on a phone held sideways the name lies above the rival, and a crown, a wheel or a funnel used to disappear behind it.
- `big_<id>.webp`: standing and striking at 1152 px, only for the arrival (`bigSrc`, `bossArrives`), where a boss is drawn about 1,000 real pixels high. It's loaded with the duel and dropped after it. If it's missing, the small one does.
- Render: about 4 to 5 minutes a picture at 1152 px and 32 samples on two cores (more samples showed no difference).

## What went wrong once
- Robe and mantle falling together end up inside each other: one after the other, and what has fallen carries what falls next.
- A thickened cloth has its lining outside when the faces run the wrong way round.
- Parts of the body are chosen by where they are in the resting pose, and there the hands hang beside the hips: a skirt cut at the hips caught the hands too.
- Small pictures hide things: at 576 px nobody saw that two hands floated above their sleeves. One large trial picture of every figure before the long render.
- **One brightness all over makes a paper disc** out of a lamp, a flat colour makes a sticker out of an eye. `fire()` is hottest in the middle and takes on its colour towards the edge; the eyes of the Hands are one ball with fibres, a rim and a slit painted on it, under a wet coat.
- Smoke built from lumps looks like clay. Threads that twist round a line (`threads` in `oracle.py`) look like incense. From chimneys it is still rendered as lumps (`plume`), because they light up well, but `wisps()` in `cell.py` takes their outline away afterwards: thin at the rim, drifting past it, torn by swirls (`smoke=` in `WHO`, a seed). Without that the arena's light turned the outline into a glass bowl over the funnel. Not for threads: it breaks them into dots.
- A hand carries some of its forearm. Turned at the wrist as one piece, that slid out of the sleeve when a weapon was raised.
- Whatever leaves the picture is cut off in the game with a straight edge. Measure the free space of all four poses, don't trust the resting one.
- Smoke through the lens: it was lit as a body where it was dense and as background where it was thin, with a line between. It has no depth in the second picture now (`cell.py` knows it by the light it lets through, .71 to .84), so it is nobody's body.
- The list of bosses is `boss:1` in `04-story.js` and `04e-chapter2.js`, not anybody's memory: the thirteenth was found by the check for the other twelve.
- A garment that hugs a body has no folds, and the body's own net is too coarse to carve them: `refined()` works the smoothing in first, then they can be pushed out.
- A grid of bars across one long slit grins. Two slits that run down to the middle under a heavy brow glare.
- Lamps of the strength they have in other renderers burn out to white here: 3 to 9. Heat only where the fire is: whole pipes that glow look like plastic.
- **Signs and faces that happen by themselves:** a bar at the foot of a fork, a slit with a bar across, four bolts round a hub (crosses); a ring in a pointed arch; a jagged line on a card; a half-hidden disc that looked like a crescent; two claws that met as a moustache; a row of vents that grinned; a brown face among the Baron's trophies. Look at every one with a stranger's eyes.

## If it goes on
1. The other 35 rivals, each with a body, a pose and clothes of its own.
2. A generator for the buildings of the twelve skylines.
3. Engines that put themselves together, as a strip of pictures.
