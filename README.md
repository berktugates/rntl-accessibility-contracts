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
the TypeScript declarations. It doesn't write the archive into your checkout.

The appointment fixture tests Turkish and English press → submitting → confirmation semantics with the
real React Native Testing Library JS test renderer; layout changes should pass.
A failure case demonstrates combined missing-name and wrong-state diagnostics.

No simulator, real device, VoiceOver or TalkBack was used. These opt-in contracts
are not an audit or compliance scanner, and do not examine all controls.
See RELEASE.md for first-release setup and ISC license details. The verification command does not publish anything, and the fixture contains no real app or patient data.

