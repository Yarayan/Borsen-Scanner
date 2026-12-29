#!/bin/bash
# Lädt das Sprachmodell in acht Teilen gleichzeitig von Docker Hub und prüft die Prüfsumme. Aufruf: lade.sh <Zieldatei>
set -euo pipefail
cd "$(dirname "$0")"; M=${MODELL:-./modell.json}; lies(){ node -p "JSON.parse(require('fs').readFileSync('$M','utf8')).$1"; }; R=$(lies repo); S=$(lies sha256); B=$(lies bytes); N=8
[ -s "$1" ] && echo "$S  $1" | sha256sum -c --quiet && { echo "Modell liegt schon bereit"; exit 0; }
T=$(curl -sf --retry 3 "https://auth.docker.io/token?service=registry.docker.io&scope=repository:$R:pull" | node -p "JSON.parse(require('fs').readFileSync(0,'utf8')).token")
mkdir -p "$(dirname "$1")"; rm -f "$1"; truncate -s "$B" "$1"; G=$(( (B + N - 1) / N )); P=()
teil(){ local a=$(( $1 * G )) e=$(( ($1 + 1) * G - 1 )); (( e < B )) || e=$(( B - 1 ))
  for v in 1 2 3; do curl -sfL --speed-limit 200000 --speed-time 20 -r "$a-$e" -H "Authorization: Bearer $T" "https://registry-1.docker.io/v2/$R/blobs/sha256:$S" | dd of="$2" bs=1M seek="$a" oflag=seek_bytes conv=notrunc iflag=fullblock status=none && return 0; sleep 2; done; return 1; }
for i in $(seq 0 $((N - 1))); do teil "$i" "$1" & P+=($!); done; for p in "${P[@]}"; do wait "$p" || { rm -f "$1"; echo "Modell nicht vollständig geladen"; exit 1; }; done
echo "$S  $1" | sha256sum -c --quiet || { rm -f "$1"; echo "Prüfsumme des Modells stimmt nicht"; exit 1; }
echo "Modell geladen, $((B / 1000000)) MB in $SECONDS s"
