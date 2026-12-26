const { test } = require('node:test');
const assert = require('node:assert/strict');
const { runInNewContext } = require('node:vm');
const { AccessibilityContractError, assertAccessibilityContracts } = require('../index.cjs');

function fixture(...elements) {
  return {
    queryAllByRole(role, { name, ...state }) {
      return elements.filter(el => !el.hidden && el.role === role && el.name === name &&
        Object.entries(state).every(([key, value]) => el.state[key] === value));
    },
  };
}
const button = { role: 'button', name: 'Kaydet', state: { disabled: true, busy: true } };
const contract = { id: 'editor.save', role: 'button', name: 'Kaydet', state: { disabled: true, busy: true } };
const run = (...elements) => assertAccessibilityContracts(fixture(...elements), [contract],
  { scenario: 'editor/saving/tr-TR' });

test('passes the named states while ignoring layout and style', () => {
  assert.doesNotThrow(() => run(button));
  assert.doesNotThrow(() => run({ ...button, style: { padding: 40 }, layout: { width: 160 } }));
});
test('failures name the changed role or translated label by stable ID', () => {
  assert.throws(() => run({ ...button, role: 'link' }), /editor.save.*found 0/);
  assert.throws(() => run({ ...button, name: 'Save' }), /editor.save.*found 0/);
});
test('all requested states must match, including false and mixed', () => {
  assert.throws(() => run({ ...button, state: { disabled: true, busy: false } }),
    /editor\/saving\/tr-TR[\s\S]*disabled=true, busy=true/);
  assert.doesNotThrow(() => assertAccessibilityContracts(
    fixture({ role: 'checkbox', name: 'Options', state: { checked: 'mixed', disabled: false } }),
    [{ id: 'options', role: 'checkbox', name: 'Options', state: { checked: 'mixed', disabled: false } }]
  ));
});
test('duplicates fail even when only one duplicate has the right state', () => {
  assert.throws(() => run(button, { ...button, state: { disabled: false, busy: false } }),
    /editor.save.*found 2/);
});
test('aggregates distinct failures, excludes hidden elements, and preserves error codes', () => {
  assert.throws(() => assertAccessibilityContracts(
    fixture({ ...button, hidden: true }, { role: 'checkbox', name: 'Terms', state: { checked: false } }),
    [contract, { id: 'terms.accept', role: 'checkbox', name: 'Terms', state: { checked: true } }]
  ), err => err instanceof AccessibilityContractError &&
    JSON.stringify(err.failures.map(({ id, code }) => [id, code])) ===
      JSON.stringify([['editor.save', 'identity'], ['terms.accept', 'state']]));
});
test('rejects duplicate IDs and misspelled state keys without silently weakening checks', () => {
  assert.throws(() => assertAccessibilityContracts(fixture(button), [contract, contract]), /Duplicate/);
  assert.throws(() => assertAccessibilityContracts(fixture(button), [
    { ...contract, state: { disable: true } },
  ]), /Invalid accessibility state/);
});


test('accepts stable query results without relying on renderer object identity', () => {
  const query = fixture(button);
  assert.doesNotThrow(() => assertAccessibilityContracts({
    queryAllByRole: (...args) => query.queryAllByRole(...args).map(el => ({ ...el })),
  }, [contract]));
});

test('rejects empty, malformed contract IDs with a clear error', () => {
  assert.throws(() => assertAccessibilityContracts(fixture(button), [
    { ...contract, id: '   ' },
  ]), /requires a non-empty id, role and name/);
  assert.throws(() => assertAccessibilityContracts(fixture(button), [
    { ...contract, id: 42 },
  ]), /requires a non-empty id, role and name/);
});

test('treats explicitly undefined optional states as omitted', () => {
  const calls = [];
  const queries = {
    queryAllByRole(role, options) {
      calls.push(options);
      return fixture(button).queryAllByRole(role, options);
    },
  };
  assertAccessibilityContracts(queries, [
    { ...contract, state: { disabled: true, busy: undefined } },
    { ...contract, id: 'only-undefined', state: { expanded: undefined } },
  ]);
  assert.deepEqual(calls, [
    { name: 'Kaydet' },
    { name: 'Kaydet', disabled: true },
    { name: 'Kaydet' },
  ]);
  assert.throws(() => assertAccessibilityContracts(queries, [
    { ...contract, state: { disable: undefined } },
  ]), /Invalid accessibility state disable/);
});

test('reads state records from another realm and null-prototype state records', () => {
  for (const state of [
    runInNewContext('({ disabled: true, busy: true })'),
    Object.assign(Object.create(null), contract.state),
  ]) {
    assert.doesNotThrow(() => assertAccessibilityContracts(fixture(button), [{ ...contract, state }]));
    assert.throws(() => assertAccessibilityContracts(
      fixture({ ...button, state: { disabled: true, busy: false } }),
      [{ ...contract, state }]
    ), /disabled=true, busy=true/);
  }
});

test('does not accept arrays, dates or class instances as state records', () => {
  for (const state of [[], new Date(), runInNewContext('new Date()'), new (class State {})()]) {
    assert.throws(() => assertAccessibilityContracts(fixture(button), [{ ...contract, state }]),
      /State must be an object/);
  }
  const state = Object.assign(Object.create(null), { disabld: true });
  assert.throws(() => assertAccessibilityContracts(fixture(button), [{ ...contract, state }]),
    /Invalid accessibility state disabld/);
});

test('absence ignores hidden matches but reports exposed matches alongside missing controls', () => {
  const absent = { ...contract, presence: 'absent', state: undefined };
  assert.doesNotThrow(() => assertAccessibilityContracts(fixture({ ...button, hidden: true }), [absent]));
  assert.throws(() => assertAccessibilityContracts(fixture(button, button), [
    absent, { id: 'editor.cancel', role: 'button', name: 'Cancel' },
  ]), err => err instanceof AccessibilityContractError &&
    err.failures.length === 2 &&
    err.failures[0].code === 'identity' &&
    err.failures[0].message === 'Expected no button named "Kaydet"; found 2.' &&
    err.failures[1].id === 'editor.cancel');
});

test('invalid presence and state on an absent contract fail before querying', () => {
  const queries = { queryAllByRole() { assert.fail('queried before validation'); } };
  assert.throws(() => assertAccessibilityContracts(queries, [
    contract, { id: 'bad', role: 'alert', name: 'Done', presence: 'missing' },
  ]), /Invalid presence for contract bad/);
  assert.throws(() => assertAccessibilityContracts(queries, [
    { ...contract, presence: 'absent' },
  ]), /An absent contract cannot specify state: editor.save/);
});
