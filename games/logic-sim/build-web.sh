#!/usr/bin/env bash
# Build the browser version of the logic-sim.exe and copy it into the /code/ site
# Run `source /c/emsdk/emsdk_env.sh` in this terminal first!

set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")"

emcmake cmake -S . -B build-web -G Ninja -DCMAKE_BUILD_TYPE=Release
cmake --build build-web

OUT=../../garden/public/code/play/logic-sim
mkdir -p "$OUT"
cp build-web/index.html build-web/index.js build-web/index.wasm "$OUT"/
echo "==> Finished copying to garden/public/code/play/logic-sim!"
