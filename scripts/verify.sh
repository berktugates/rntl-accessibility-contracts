#!/usr/bin/env bash
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
temp="$(mktemp -d)"
trap 'rm -r "$temp"' EXIT
(cd "$root/package" && npm test)
cp -R "$root/fixture/." "$temp/"
mkdir -p "$temp/vendor"
npm pack "$root/package" --ignore-scripts --pack-destination "$temp/vendor"
cd "$temp"
node "$root/scripts/pin-fixture-tarball.cjs"
npm ci --ignore-scripts --legacy-peer-deps --no-audit --no-fund
node -e 'const p=require("@gymgyme/rntl-accessibility-contracts"); if(typeof p.assertAccessibilityContracts!=="function") process.exit(1)'
node --input-type=module -e 'import {assertAccessibilityContracts,AccessibilityContractError} from "@gymgyme/rntl-accessibility-contracts"; if(typeof assertAccessibilityContracts!=="function"||typeof AccessibilityContractError!=="function") process.exit(1)'
npm test
npm run test:types

