'use strict';

const stateKeys = ['disabled', 'selected', 'checked', 'busy', 'expanded'];
const objectConstructorSource = Function.prototype.toString.call(Object);

function isStateRecord(state) {
  if (state === null || typeof state !== 'object') return false;
  const prototype = Object.getPrototypeOf(state);
  if (prototype === null || prototype === Object.prototype) return true;
  if (Object.getPrototypeOf(prototype) !== null) return false;

  // A plain object from another realm has a different Object.prototype.
  const constructor = Object.getOwnPropertyDescriptor(prototype, 'constructor')?.value;
  return typeof constructor === 'function' &&
    Function.prototype.toString.call(constructor) === objectConstructorSource;
}

class AccessibilityContractError extends Error {
  constructor(scenario, failures) {
    super('Accessibility contracts failed' + (scenario ? ' (' + scenario + ')' : '') +
      ':\n' + failures.map(({ id, message }) => '  [' + id + '] ' + message).join('\n'));
    this.name = 'AccessibilityContractError';
    this.failures = failures;
  }
}

// Pass rendered screen/within bindings from React Native Testing Library.
function assertAccessibilityContracts(queries, contracts, { scenario = '' } = {}) {
  if (typeof queries?.queryAllByRole !== 'function') {
    throw new TypeError('Pass React Native Testing Library queries with queryAllByRole');
  }
  if (!Array.isArray(contracts) || contracts.length === 0) {
    throw new TypeError('Provide at least one accessibility contract');
  }

  const ids = new Set();
  const validated = [];
  for (const contract of contracts) {
    const { id, role, name, presence = 'present', state } = contract ?? {};
    if (![id, role, name].every((value) => typeof value === 'string' && value.trim())) {
      throw new TypeError('Every contract requires a non-empty id, role and name');
    }
    if (ids.has(id)) throw new TypeError('Duplicate accessibility contract ID: ' + id);
    ids.add(id);
    if (presence !== 'present' && presence !== 'absent') {
      throw new TypeError('Invalid presence for contract ' + id);
    }
    if (presence === 'absent' && state !== undefined) {
      throw new TypeError('An absent contract cannot specify state: ' + id);
    }
    if (state !== undefined && !isStateRecord(state)) {
      throw new TypeError('State must be an object for contract ' + id);
    }
    const filters = {};
    for (const [key, value] of Object.entries(state ?? {})) {
      if (!stateKeys.includes(key) ||
          (value !== undefined && typeof value !== 'boolean' &&
            !(key === 'checked' && value === 'mixed'))) {
        throw new TypeError('Invalid accessibility state ' + key + ' for contract ' + id);
      }
      if (value !== undefined) filters[key] = value;
    }
    validated.push({ id, role, name, presence, state: filters });
  }

  const failures = [];
  for (const { id, role, name, presence, state } of validated) {
    const target = role + ' named ' + JSON.stringify(name);
    const named = queries.queryAllByRole(role, { name });
    const absent = presence === 'absent';
    if (named.length !== (absent ? 0 : 1)) {
      failures.push({ id, code: 'identity', message: 'Expected ' + (absent ? 'no ' : 'one ') +
        target + '; found ' + named.length + '.' });
      continue;
    }
    const stateLabel = stateKeys.filter(key => Object.hasOwn(state, key))
      .map(key => key + '=' + state[key]).join(', ');
    if (stateLabel && queries.queryAllByRole(role, { name, ...state }).length !== 1) {
      failures.push({ id, code: 'state', message: 'Expected ' + target +
        ' with ' + stateLabel + '; no matching state.' });
    }
  }
  if (failures.length) throw new AccessibilityContractError(scenario, failures);
}

module.exports = { AccessibilityContractError, assertAccessibilityContracts };
