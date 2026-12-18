import type { AccessibilityContract, AccessibilityState } from '@gymgyme/rntl-accessibility-contracts';

const state: AccessibilityState = { checked: 'mixed', busy: false };
const contract = { id: 'calendar', name: 'Calendar', role: 'checkbox', state } satisfies AccessibilityContract;
void contract;
// @ts-expect-error accessibility state keys must match the supported API
const invalid: AccessibilityState = { disable: true };
void invalid;

