# Release checklist

Intended package: `@gymgyme/rntl-accessibility-contracts@0.1.0`.
Intended GitHub repository: `berktugates/rntl-accessibility-contracts`.
ISC license is in `LICENSE` and `package/LICENSE`; package metadata specifies ISC.

## Before the first public version

1. Verify repository and package ownership; run `bash scripts/verify.sh`.
2. If npm reports the scoped package does not exist, Trusted Publisher settings cannot yet be configured. The npm owner can bootstrap by signing in interactively with `npm login --auth-type=web`, then staging the tested tarball using `npm stage publish ./path-to/gymgyme-rntl-accessibility-contracts-0.1.0.tgz --access public`. A first stage can create a publicly visible placeholder. Ask before this external step; never add credentials to CI.
3. The npm owner must inspect and approve the staged release interactively. The staged artifact is not an approved release until then.
4. For future releases, set required reviewers and a main-only restriction on GitHub's `npm-release` environment, then configure npm Trusted Publisher for this repository, `npm-stage.yml`, that environment, and stage permission only. This workflow never approves or directly publishes a version.

`.github/workflows/ci.yml` and the verification job have read-only repository permissions and no OIDC token permission. Only the stage job can request OIDC; it is manual, waits for verification and needs the protected release environment. The workflow contains no npm token inputs or secrets. Keep the repository and workflow in sync with npm settings. Do not dispatch it before these controls are verified.

## Verify a locally rebuilt tarball

A tarball rebuilt on another computer can have a different SHA-256 even when
the packaged files match. A different hash does not establish that the
contents match; check the files against the exact release commit instead.

From a trusted checkout of the release commit, with Python 3.8 or later:

```sh
python3 scripts/verify-archive.py /path/to/the-package.tgz
```

If the release commit predates this script, run the script from a trusted
checkout that has it and add `--package-dir /path/to/release-checkout/package`.

The check requires exactly the six expected regular files, compares each byte,
and never unpacks files to disk. If it fails, stop and investigate before
staging. This is only a local content check, not proof that an archive is the
same artifact. Keep the existing SHA-256 check for the artifact passed between
CI jobs.

The appointment fixture runs only in the React Native JS test renderer; it is not a device, assistive technology, or compliance audit.
