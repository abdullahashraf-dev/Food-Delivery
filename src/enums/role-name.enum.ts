export const RoleName = {
  ADMIN: 'admin',
  SUPER_ADMIN: 'super_admin',
  CUSTOMER: 'customer',
  RESTAURANT_ADMIN: 'restaurant_admin',
} as const;

export type RoleName = (typeof RoleName)[keyof typeof RoleName];
