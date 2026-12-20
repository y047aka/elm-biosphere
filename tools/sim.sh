#!/bin/sh
# Usage: tools/sim.sh [strategy indexes...]
cd "$(dirname "$0")" && ${ELM:-elm} make src/Headless.elm --optimize --output=headless.js >/dev/null && node run-headless.js "$@"
