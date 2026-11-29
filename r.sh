#!/data/data/com.termux/files/usr/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
CLI=node_modules/@remotion/cli/remotion-cli.js

case "${1:-render}" in
  studio)
    exec node "$CLI" studio src/index.ts --port 3000
    ;;
  render)
    ID="${2:-Tes}"
    OUT="${3:-out/${ID}.mp4}"
    mkdir -p out
    exec node "$CLI" render src/index.ts "$ID" "$OUT" --concurrency=${CONC:-8}
    ;;
  still)
    ID="${2:-Tes}"
    FRAME="${3:-0}"
    mkdir -p out
    exec node "$CLI" still src/index.ts "$ID" "out/${ID}-${FRAME}.png" --frame="$FRAME"
    ;;
  *)
    echo "pakai: ./r.sh studio | render [id] [out] | still [id] [frame]"
    ;;
esac
