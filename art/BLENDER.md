# Blender for what is baked beforehand: a trial (29 December 2026)

The owner sent a course by Rhino (@0xRhinoX), "How to Make Anything in 3D With Claude and Blender", and asked whether it helps. One rival, the Deep Bishop, was built that way and put into a real duel. Nothing of this is in the game: it lies on the side branch `blender-trial` and waits for the owner's word.

## What the course says, and what it means here
| The course | Here |
|---|---|
| Decide where a shape comes from: what you could measure with a ruler is code, what you'd have to sculpt is not. People built from code "look like a toy robot" | True of our people: tube limbs, one egg mask on many rivals, robes that are slabs. The monsters hold up |
| Numbers before geometry, one part at a time, a render after every change | How the forge is worked already |
| Buildings and streets: ask for a generator, not for ten houses | Next candidate: the skylines of the twelve arenas |
| Animation: things that put themselves together | Engines when they are finished, a boss's arrival |
| Characters: a 3D generator (Tripo, Hunyuan3D) makes the shape | Not used: an outside service, unclear rights, and nothing the phone could graft. A sculpted body under CC0 does it |
| Blender's window through MCP; export to Unity, Unreal, Roblox, printers | Not needed |

**The limit:** any two creatures can be grafted, and the phone draws the result itself, with the forge. So creatures stay with the forge, and Blender is for what is only ever baked: rivals, arenas, engines, chests, cores. The player's binder wears things and is forged on the phone too.

## Setting it up (no window, no graphics card)
```
python3.13 -m venv v && . v/bin/activate && pip install bpy OpenEXR scikit-image scipy pillow     # Blender 5.3.1 as a module, seconds
pip download --no-deps anny==0.6.2 && unzip -q anny-*.whl -d /tmp/mh                               # MakeHuman's body in anny/data/mpfb2: CC0 (its LICENSE.md)
export MH=/tmp/mh/anny/data OUT=/tmp/blender
python tools/blender/bishop_dress.py        # robe, then mantle: 7 minutes (fast: one)
python tools/blender/bishop.py res=1152 spp=56 && python tools/blender/cell.py $OUT/b2.exr www/gfx gulp
```
Only the data of that package is read, as text; its code never runs. Never render the body without clothes: only face and hands go into the picture.

- `body.py` loads the body: 1,258 shape controls (age, muscle, weight, cheeks, jaw, fingers), 163 bones, a reach for a point (`reach`), hands that close (`curl`).
- `stage.py` is the forge's stage: same camera (20 degrees round, 7 down), same lamps, same film, so both kinds of figures can stand side by side.
- `parts.py`: tubes, rings, thorns; materials that also write how smooth something is and what light comes through; fish scales and embroidery as pictures.
- `cell.py` makes the game's two pictures out of Blender's layers. The second one (`g_*.webp`) comes exact from the normals, depth and glow. In `rivals.json` only `gx` changed (.432, so his sceptre keeps clear of the name plate).

## Measured
- Render: 3.6 minutes a picture at 1152 px and 56 samples on two cores, four pictures a rival. Cloth: 1 to 7 minutes. So about 20 minutes a rival, 16 hours for all 47.
- Files: 163 + 47 KB, today's Bishop has 184 + 43. Frame time doesn't change: it's the same kind of picture.
- In the arena a rival is about a hundred pixels high, and the gain is modest there. At a boss's arrival, on the rival's page and in a result it's night and day.

## What went wrong once
- Robe and mantle falling together end up inside each other: one after the other, and what has fallen carries what falls next. The mantle starts as a flat brim above the shoulders.
- A thickened cloth has its lining outside when the faces run the wrong way round.
- A short bar at the foot of the fork made a cross: a ring sits there now.
- Lamps of the strength they have in other renderers burn out to white here: 3 to 9.

## If it goes on
1. Bosses first (12), then the other 35 rivals, each with a body, a pose and clothes of its own; four poses each (breathing in, struck, beaten) by bending the finished figure.
2. A generator for the buildings of the twelve skylines.
3. Engines that put themselves together, as a strip of pictures.
4. Credits: MakeHuman (CC0 asks for none, but they've earned it).
