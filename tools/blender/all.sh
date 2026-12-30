#!/usr/bin/env bash
# renders the bosses at full size and puts them into the game: tools/blender/all.sh [figure ...]     (about a quarter of an hour each on two cores; art/BLENDER.md says how to set Blender up)
# The cloth comes out of cloth/: what was looked at and found good. After changing a garment run the figure once with `dress`, look at it, and store $OUT/<figure>.npz there
# OUT: where the big pictures go. The first three poses are 1152 px, for the arrival shows them large; beaten is only ever seen small
cd "$(dirname "$0")"; export OUT="${OUT:-/tmp/blender}"
for f in ${@:-bramble bishop suture stoker tempest bulwark dust hands watchspire juggernaut oracle template}; do
  python $f.py pose=i0,i1,hit res=1152 spp=48 out=F_$f | grep "seen\|Error"; python $f.py pose=ow res=576 spp=96 out=F_$f | grep "seen\|Error"
done
python sheets.py all; echo "now: node tools/build.js, and a new cache name in www/sw.js"
