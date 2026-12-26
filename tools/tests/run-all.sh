#!/usr/bin/env bash
# Tarmoq labining hamma sinovlari bir vaqtda: bash tools/tests/run-all.sh
cd "$(dirname "$0")/../.." || exit 1
for f in js/net/*.js js/oxu/*.js; do node --check "$f" || exit 1; done
d=$(mktemp -d); pids=(); names=()
for f in tools/tests/net-*.mjs tools/tests/sec-*.mjs; do n=$(basename "$f" .mjs); names+=("$n"); node "$f" > "$d/$n" 2>&1 & pids+=($!); done
bad=0; for i in "${!pids[@]}"; do wait "${pids[$i]}" || { bad=1; echo "--- ${names[$i]}"; tail -n 40 "$d/${names[$i]}" | cut -c1-420; }; done
for n in "${names[@]}"; do echo "$n: $(tail -n 1 "$d/$n")"; done
rm -rf "$d"; exit $bad
