const { createHash } = require('node:crypto');
const { readFileSync, writeFileSync } = require('node:fs');

const name = '@gymgyme/rntl-accessibility-contracts';
const archive = 'vendor/gymgyme-rntl-accessibility-contracts-0.1.0.tgz';
const lockPath = 'package-lock.json';
const lock = JSON.parse(readFileSync(lockPath, 'utf8'));
const dependency = lock.packages?.['']?.dependencies?.[name];
const entry = lock.packages?.['node_modules/' + name];

if (lock.lockfileVersion !== 3 ||
    dependency !== 'file:./' + archive ||
    entry?.resolved !== 'file:' + archive ||
    !entry.integrity?.startsWith('sha512-')) {
  throw new Error('Expected the local contracts tarball in the fixture lockfile');
}

// Only this disposable lockfile changes. Registry dependencies stay pinned.
entry.integrity = 'sha512-' + createHash('sha512')
  .update(readFileSync(archive))
  .digest('base64');
writeFileSync(lockPath, JSON.stringify(lock, null, 2) + '\n');
