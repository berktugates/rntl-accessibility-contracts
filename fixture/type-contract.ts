import { assertAccessibilityContracts } from '@gymgyme/rntl-accessibility-contracts';
import type { AbsentAccessibilityContract, AccessibilityContract, AccessibilityState } from '@gymgyme/rntl-accessibility-contracts';

const state: AccessibilityState = { checked: 'mixed', busy: false };
const contract = { id: 'calendar', name: 'Calendar', role: 'checkbox', state } satisfies AccessibilityContract;
void contract;
// @ts-expect-error accessibility state keys must match the supported API
const invalid: AccessibilityState = { disable: true };
void invalid;


const maybeDisabled = (value: boolean | undefined): AccessibilityState => ({ disabled: value });
void maybeDisabled;
// @ts-expect-error mixed is supported only for checked
const invalidDisabled: AccessibilityState = { disabled: 'mixed' };
void invalidDisabled;

const missingAlert = { id: 'confirmation', role: 'alert', name: 'Done', presence: 'absent' } satisfies AbsentAccessibilityContract;
void missingAlert;
// @ts-expect-error state is only defined on present contracts
const invalidAbsence: AbsentAccessibilityContract = { ...missingAlert, state: { busy: true } };
void invalidAbsence;

interface AppContract extends AccessibilityContract {
  readonly flow: string;
}
const appContract: AppContract = { ...contract, flow: 'booking' };
assertAccessibilityContracts({ queryAllByRole: () => [] }, [appContract, missingAlert]);

const assertWithOptionalInputs = (state: AccessibilityState | undefined, scenario: string | undefined) => {
  const maybeState: AccessibilityContract = { ...contract, state };
  const maybeOptions = { scenario };
  const queries = { queryAllByRole: () => [] };
  assertAccessibilityContracts(queries, [maybeState, { ...missingAlert, state: undefined }], maybeOptions);
  // @ts-expect-error a scenario must still be a string when supplied
  assertAccessibilityContracts(queries, [maybeState], { scenario: 1 });
};
void assertWithOptionalInputs;
