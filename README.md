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
mkdir -p "$app/vendor" &&
  VERIFIED_TARBALL="$app/vendor/gymgyme-rntl-accessibility-contracts-0.1.0.tgz" bash scripts/verify.sh &&
  (cd "$app" && npm install --save-dev ./vendor/gymgyme-rntl-accessibility-contracts-0.1.0.tgz)
```

The `file:` dependency is relative to the app. Keep the tarball in `vendor/`
for future installs, or remove the dependency when you finish the trial.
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

