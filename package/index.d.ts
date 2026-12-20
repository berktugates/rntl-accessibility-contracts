export type AccessibilityState = Readonly<{
  disabled?: boolean | undefined;
  selected?: boolean | undefined;
  checked?: boolean | 'mixed' | undefined;
  busy?: boolean | undefined;
  expanded?: boolean | undefined;
}>;

export interface AccessibilityContract {
  readonly id: string;
  readonly role: string;
  readonly name: string;
  readonly state?: AccessibilityState;
}

export interface AccessibilityQueries {
  queryAllByRole(role: string, options: { name: string } & AccessibilityState): readonly unknown[];
}

export interface AccessibilityContractFailure {
  readonly id: string;
  readonly code: 'identity' | 'state';
  readonly message: string;
}

export declare class AccessibilityContractError extends Error {
  constructor(scenario: string, failures: readonly AccessibilityContractFailure[]);
  readonly failures: readonly AccessibilityContractFailure[];
}

export declare function assertAccessibilityContracts(
  queries: AccessibilityQueries,
  contracts: readonly AccessibilityContract[],
  options?: { readonly scenario?: string },
): void;

