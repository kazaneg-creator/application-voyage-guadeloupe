#!/usr/bin/env bash
# Met en ligne la version publique : copie le dossier public/ (tel qu'il est commité sur main) dans la branche gh-pages.
# GitHub Pages sert ensuite cette branche (Settings → Pages → Branch : gh-pages, dossier / (root)).
set -euo pipefail
cd "$(dirname "$0")"
git diff --quiet -- public || { echo "public/ a des modifications non commitées : commitez-les d'abord."; exit 1; }
git branch -f gh-pages "$(git subtree split --prefix public HEAD)"
git push -f origin gh-pages
echo "gh-pages à jour"
