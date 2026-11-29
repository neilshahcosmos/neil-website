#!/usr/bin/env bash
# One-time setup for a new codespace (run automatically by devcontainer.json).
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."

echo "==> Python packages for the space-art tool"
sudo apt-get update -qq
sudo apt-get install -y -qq python3-numpy python3-scipy python3-pil >/dev/null

echo "==> Node packages for the main site"
(cd garden && npm install --no-audit --no-fund)
[[ -f package.json ]] && npm install --no-audit --no-fund

# The movie-poster token: copy the Codespaces secret into garden/.env
# (which git ignores), the same place it lives on the desktop.
if [[ -n "${TMDB_TOKEN:-}" && ! -f garden/.env ]]; then
  printf 'TMDB_TOKEN=%s\n' "${TMDB_TOKEN}" > garden/.env
  echo "==> TMDB token added to garden/.env"
elif [[ ! -f garden/.env ]]; then
  echo "   (No TMDB_TOKEN secret set: the site works, movie posters are just skipped.)"
fi

chmod +x ./*.sh
echo "==> Ready."
