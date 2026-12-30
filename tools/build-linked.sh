#!/bin/sh
# tools/src/Linked.elm を linked.js にする（失敗したら古い linked.js を残さない）
cd "$(dirname "$0")" && rm -f linked.js && ${ELM:-elm} make src/Linked.elm --optimize --output=linked.js >&2
