export const CUSTOMER_ERRORS = {
  NOT_FOUND: 'Customer not found',
  ACCOUNT_DEACTIVATED: 'Account is deactivated',
  ORDERS_IN_PROGRESS: 'Account cannot be deactivated while an order is in progress',
  EMPTY_PROFILE_UPDATE: 'At least one profile field is required',
} as const;
