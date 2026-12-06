#!/usr/bin/env bash
# Build the static demo and publish it to the gh-pages branch (GitHub Pages).
set -euo pipefail
cd "$(dirname "$0")"
REPO_URL=$(git config --get remote.origin.url)
NEXT_PUBLIC_BASE_PATH=/college npm run build
touch out/.nojekyll
cd out
rm -rf .git
git init -q -b gh-pages
git add -A
git commit -q -m "Deploy demo $(date -u +%Y-%m-%dT%H:%MZ)"
git push -f "$REPO_URL" gh-pages
rm -rf .git
