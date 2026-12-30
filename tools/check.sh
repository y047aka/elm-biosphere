#!/bin/sh
# 前に起きた不具合が戻っていないかと、「資料」の作り直し忘れを確かめる（問題があれば終了コード 1）
cd "$(dirname "$0")" && rm -f check.js && ${ELM:-elm} make src/Check.elm --optimize --output=check.js >&2 \
  && node build-library.js --check && node run-check.js
