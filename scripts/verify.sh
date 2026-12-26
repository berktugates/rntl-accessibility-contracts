#!/usr/bin/env bash
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
verified_tarball="${VERIFIED_TARBALL:-}"
if [[ -n "$verified_tarball" ]]; then
  if [[ "$verified_tarball" != /* || "$verified_tarball" == */ ||
        -d "$verified_tarball" || ( -e "$verified_tarball" && ! -f "$verified_tarball" ) ]]; then
    printf 'VERIFIED_TARBALL must be an absolute file path.\n' >&2
    exit 1
  fi
  output_dir="$(dirname -- "$verified_tarball")"
  if [[ ! -d "$output_dir" ]]; then
    printf 'VERIFIED_TARBALL parent directory does not exist: %s\n' "$output_dir" >&2
    exit 1
  fi
fi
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
node --input-type=module <<'NODE'
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { AccessibilityContractError, assertAccessibilityContracts } from '@gymgyme/rntl-accessibility-contracts';
const require = createRequire(import.meta.url);
const cjs = require('@gymgyme/rntl-accessibility-contracts');
assert.equal(typeof assertAccessibilityContracts, 'function');
assert.equal(cjs.assertAccessibilityContracts, assertAccessibilityContracts);
assert.equal(cjs.AccessibilityContractError, AccessibilityContractError);
assert.throws(() => cjs.assertAccessibilityContracts({ queryAllByRole: () => [] }, [
  { id: 'fixture.submit', role: 'button', name: 'Submit' },
]), error => error instanceof AccessibilityContractError && error.failures[0]?.id === 'fixture.submit');
NODE
npm test
npm run test:types
if [[ -n "$verified_tarball" ]]; then
  cp -- "$temp/vendor/gymgyme-rntl-accessibility-contracts-0.1.0.tgz" "$verified_tarball"
fi
