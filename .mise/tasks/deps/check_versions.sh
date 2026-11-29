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
  "@ruckc/truss-ui"
  "qrcode"
)

echo "Package | Current | Latest"
echo "--- | --- | ---"

for pkg in "${packages[@]}"; do
  # Get version from package.json
  current=$(grep "\"$pkg\":" package.json | sed -E 's/.*"([^"]+)": "([^"]+)".*/\2/' | tr -d '^')
  if [ -z "$current" ]; then
    # Try searching in devDependencies too
    current=$(grep "\"$pkg\":" package.json | sed -E 's/.*"([^"]+)": "([^"]+)".*/\2/' | tr -d '^')
  fi
  
  latest=$(npm view "$pkg" version 2>/dev/null)
  if [ $? -eq 0 ]; then
    echo "$pkg | ${current:-unknown} | $latest"
  else
    echo "$pkg | ${current:-unknown} | error"
  fi
done
