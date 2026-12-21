# Contributing

Use Node 24.24.0 to match CI. From the repository root, you can test changes to assertion logic and diagnostics without installing dependencies:

```sh
node --test package/tests/*.test.cjs
```

To iterate on one case, pass part of its test name:

```sh
node --test --test-name-pattern 'ignoring layout' package/tests/contracts.test.cjs
```

Choose the regression test that matches the change:

- For invalid contract inputs or grouped failure diagnostics, add a Node test under `package/tests/`. Keep the caller-owned contract IDs in assertions.
- For behavior that depends on React Native Testing Library, such as visibility or within-query scope, add a case under `fixture/` using the real renderer. The Node stubs cannot confirm how RNTL interprets those semantics.
- For changes to public types, add a case to `fixture/type-contract.ts`. The fixture checks both ordinary and exact optional property types.

Before asking for review, run `bash scripts/verify.sh` if you can. It installs public dependencies into a temporary fixture and tests the packed artifact, rather than resolving back to source. It does not publish the package. In the PR, say which command passed and which checks you did not run. Renderer integration tests do not exercise native accessibility or screen readers.
