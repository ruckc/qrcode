#!/usr/bin/env bash
#MISE description="Check latest versions of dependencies"

packages=(
  "@sveltejs/adapter-static"
  "@sveltejs/kit"
  "@types/qrcode"
  "svelte"
  "svelte-check"
  "typescript"
  "vite"
  "@ruckc/trust-ui"
  "qrcode"
)

for pkg in "${packages[@]}"; do
  latest=$(npm view "$pkg" version 2>/dev/null)
  if [ $? -eq 0 ]; then
    echo "$pkg: $latest"
  else
    echo "$pkg: error fetching version"
  fi
done
