export const UserTypeName = {
  ADMIN: 'admin',
  CUSTOMER: 'customer',
  RESTAURANT_USER: 'restaurant_user',
} as const;

export type UserTypeName = (typeof UserTypeName)[keyof typeof UserTypeName];
