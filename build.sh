#!/usr/bin/env bash
# Reconstruit l'application à partir des sources de src/.
#   ./build.sh          → app/index.html (page web)
#   ./build.sh pwa      → + build/pwa (version installable) et public/ (version publique)
#   ./build.sh zip      → + guadeloupe-pwa.zip
set -euo pipefail
cd "$(dirname "$0")"
cp src/index.before_hours.html app/index.html
python3 src/hours_patch.py img >/dev/null
python3 src/base_patch.py | tail -1
python3 src/ld_fallback.py app/index.html
python3 src/sans_crochets.py app/index.html
if [[ "${1:-}" == pwa || "${1:-}" == zip ]]; then
  rm -rf build/pwa && mkdir -p build && cp -r pwa build/pwa && cp -r app/img build/pwa/img
  python3 src/pwa_patch.py
  python3 src/public_patch.py
fi
if [[ "${1:-}" == zip ]]; then
  (cd build && rm -f ../guadeloupe-pwa.zip && cp -r pwa guadeloupe-pwa && zip -qr ../guadeloupe-pwa.zip guadeloupe-pwa && rm -rf guadeloupe-pwa)
  echo "zip ok"
fi
