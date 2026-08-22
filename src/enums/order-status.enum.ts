export const OrderStatus = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  ON_THE_WAY: 'onTheWay',
  DELIVERED: 'delivered',
  CANCELED: 'canceled',
  FAILED: 'failed',
} as const;

export type OrderStatus = (typeof OrderStatus)[keyof typeof OrderStatus];
