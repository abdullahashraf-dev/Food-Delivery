export type UpdateOrderStatusActor =
  | { type: 'restaurant'; restaurantId: number }
  | { type: 'driver'; driverId: number };

export interface UpdateOrderStatusInput {
  actor: UpdateOrderStatusActor;
  orderId: number;
  status: string;
}
