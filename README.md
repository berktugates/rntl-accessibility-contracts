# React Native accessibility contracts v0.1.0 (release candidate)

`package/` contains the library and its Node adapter tests. `fixture/` is a
pinned independent consumer that installs the packed release, not the source.

## Try it from GitHub without a React Native app

Use Git, Bash, Node 24 and npm 11. No Metro server, emulator, device, or
npm account is needed. npm needs network access for the fixture's public
dependencies.

```sh
trial="$(mktemp -d)" &&
  git clone --depth 1 https://github.com/berktugates/rntl-accessibility-contracts.git "$trial/contracts" &&
  git -C "$trial/contracts" rev-parse HEAD &&
  (cd "$trial/contracts" && bash scripts/verify.sh)
```

The printed commit identifies the exact source you tried. Verification packs that
checkout and installs the tarball into a temporary React Native test fixture. It
runs unit and integration tests, checks both JavaScript entry points, and
type-checks the fixture. It does not install or publish anything to your app or
an npm account. You can delete the temporary checkout when finished.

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
The [retry example](fixture/appointment.test.tsx) checks that a failed request
exposes an error alert and re-enables the form, retrying removes the stale alert,
and confirmation appears only after the retry succeeds. It keeps the retry
pending with a controlled promise instead of relying on a fixed delay.

No simulator, real device, VoiceOver or TalkBack was used. These opt-in contracts
are not an audit or compliance scanner, and do not examine all controls.
See RELEASE.md for first-release setup and ISC license details. The verification command does not publish anything, and the fixture contains no real app or patient data.

