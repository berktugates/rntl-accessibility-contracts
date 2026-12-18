#!/usr/bin/env bash
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
temp="$(mktemp -d)"
trap 'rm -r "$temp"' EXIT
(cd "$root/package" && npm test)
# Reuse fixture sources and lockfile, not locally installed dependencies or old packs.
for entry in "$root"/fixture/* "$root"/fixture/.[!.]* "$root"/fixture/..?*; do
  if [[ ! -e "$entry" && ! -L "$entry" ]]; then continue; fi
  case "${entry##*/}" in
    node_modules|vendor) continue ;;
  esac
  cp -R "$entry" "$temp/"
done
mkdir -p "$temp/vendor"
npm pack "$root/package" --ignore-scripts --pack-destination "$temp/vendor"
cd "$temp"
node "$root/scripts/pin-fixture-tarball.cjs"
npm ci --ignore-scripts --legacy-peer-deps --no-audit --no-fund
node -e 'const p=require("@gymgyme/rntl-accessibility-contracts"); if(typeof p.assertAccessibilityContracts!=="function") process.exit(1)'
node --input-type=module -e 'import {assertAccessibilityContracts,AccessibilityContractError} from "@gymgyme/rntl-accessibility-contracts"; if(typeof assertAccessibilityContracts!=="function"||typeof AccessibilityContractError!=="function") process.exit(1)'
npm test
npm run test:types

