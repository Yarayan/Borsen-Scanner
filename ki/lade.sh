#!/bin/bash
# Lädt das Sprachmodell von Docker Hub und prüft die Prüfsumme. Aufruf: lade.sh <Zieldatei>
set -euo pipefail
cd "$(dirname "$0")"; R=$(node -p "require('./modell.json').repo"); S=$(node -p "require('./modell.json').sha256")
[ -s "$1" ] && echo "$S  $1" | sha256sum -c --quiet && { echo "Modell liegt schon bereit"; exit 0; }
T=$(curl -sf --retry 3 "https://auth.docker.io/token?service=registry.docker.io&scope=repository:$R:pull" | node -p "JSON.parse(require('fs').readFileSync(0,'utf8')).token")
mkdir -p "$(dirname "$1")"; curl -sfL --retry 3 -o "$1" -H "Authorization: Bearer $T" "https://registry-1.docker.io/v2/$R/blobs/sha256:$S"
echo "$S  $1" | sha256sum -c --quiet || { rm -f "$1"; echo "Prüfsumme des Modells stimmt nicht"; exit 1; }
echo "Modell geladen"
