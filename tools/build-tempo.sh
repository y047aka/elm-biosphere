#!/bin/sh
# tools/src/Tempo.elm を tempo.js にする（失敗したら古い tempo.js を残さない）
cd "$(dirname "$0")" && rm -f tempo.js && ${ELM:-elm} make src/Tempo.elm --optimize --output=tempo.js >&2
