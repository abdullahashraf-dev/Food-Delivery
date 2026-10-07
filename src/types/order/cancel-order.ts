export type CancelActor = { type: 'customer'; customerId: number } | { type: 'restaurant'; restaurantId: number };

export interface CancelOrderInput {
  actor: CancelActor;
  orderId: number;
  reason?: string;
}
