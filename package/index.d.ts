export type AccessibilityState = Readonly<{
  disabled?: boolean | undefined;
  selected?: boolean | undefined;
  checked?: boolean | 'mixed' | undefined;
  busy?: boolean | undefined;
  expanded?: boolean | undefined;
}>;

interface ContractIdentity {
  readonly id: string;
  readonly role: string;
  readonly name: string;
}

export interface AccessibilityContract extends ContractIdentity {
  readonly presence?: 'present' | undefined;
  readonly state?: AccessibilityState | undefined;
}

export interface AbsentAccessibilityContract extends ContractIdentity {
  readonly presence: 'absent';
  readonly state?: undefined;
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
  contracts: readonly (AccessibilityContract | AbsentAccessibilityContract)[],
  options?: { readonly scenario?: string | undefined },
): void;

