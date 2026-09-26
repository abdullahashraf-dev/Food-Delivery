export const DeactivateAccountOutcome = {
  MISSING: 'missing',
  ALREADY: 'already',
  BLOCKED: 'blocked',
  DEACTIVATED: 'deactivated',
} as const;

export type DeactivateAccountOutcome =
  (typeof DeactivateAccountOutcome)[keyof typeof DeactivateAccountOutcome];

export interface DeactivateAccountPersistence {
  outcome: DeactivateAccountOutcome;
}

export interface DeactivateAccountResult {
  customerId: number;
  isActive: false;
  alreadyDeactivated: boolean;
}
