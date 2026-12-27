#!/bin/sh
# Compiles the forge. Needs zig (pip install ziglang). The result is checked in, so normal builds don't need this.
cd "$(dirname "$0")/.."
python3 -m ziglang cc -target wasm32-wasi -O3 -ffast-math -mexec-model=reactor -Wl,--strip-all -Wl,--export-memory \
  -Wl,-z,stack-size=65536 -o src/forge/forge.wasm src/forge/forge.c
