# React Native accessibility contracts v0.1.0 (release candidate)

`package/` contains the library and its Node adapter tests. `fixture/` is a
pinned independent consumer that installs the packed release, not the source.

From the repository root, run the same checks as GitHub CI (verified on Node 24
and npm 11):

```sh
bash scripts/verify.sh
```

The script runs the library's unit tests, packs the library, and installs the
archive into a temporary copy of the locked fixture. It then checks both
JavaScript entry points, runs the React Native integration tests, and checks
the TypeScript declarations. By default, it doesn't write the archive into your checkout.

## Try it in an existing React Native project

Use a project that already has a compatible `@testing-library/react-native`
version (`^14.1.1`). From this repository's root, export the tested tarball into
your app and install it as a development dependency:

```sh
app=/absolute/path/to/your-react-native-app
(
  set -e
  trial="$(mktemp -d)"
  trap 'rm -rf -- "$trial"' EXIT

  VERIFIED_TARBALL="$trial/package.tgz" bash scripts/verify.sh
  digest="$(node -p '
    const hash = require("node:crypto").createHash("sha256");
    hash.update(require("node:fs").readFileSync(process.argv[1])).digest("hex");
  ' "$trial/package.tgz")"
  archive="gymgyme-rntl-accessibility-contracts-0.1.0-$digest.tgz"

  mkdir -p "$app/vendor"
  cp "$trial/package.tgz" "$app/vendor/$archive"
  cd "$app"
  npm install --save-dev "./vendor/$archive"
)
```

The filename includes the archive’s SHA-256 so another source trial does not
overwrite the tarball referenced by an existing `file:` dependency and lockfile.
Keep the referenced tarball in `vendor/` for repeat installs. Remove it only
after dropping the trial dependency or when it is no longer referenced by any
checkout you need to reinstall.
See [the package README](package/README.md) for an example. These commands do
not publish the package.

The appointment fixture tests Turkish and English press → submitting → confirmation semantics with the
real React Native Testing Library JS test renderer; layout changes should pass.
A failure case demonstrates combined missing-name and wrong-state diagnostics.

No simulator, real device, VoiceOver or TalkBack was used. These opt-in contracts
are not an audit or compliance scanner, and do not examine all controls.
See RELEASE.md for first-release setup and ISC license details. The verification command does not publish anything, and the fixture contains no real app or patient data.

