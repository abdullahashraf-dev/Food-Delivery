export interface CreateOrderRatingData {
  userId: number;
  restaurantId: number;
  orderId: number;
  rating: number;
  comment: string | null;
}

export interface RateDeliveredOrderInput {
  orderId: number;
  rating: number;
  comment?: string | null;
}

export interface OrderRatingResult {
  ratingId: number;
  customerId: number;
  orderId: number;
  restaurantId: number;
  rating: number;
  comment: string | null;
  createdAt: Date;
}
