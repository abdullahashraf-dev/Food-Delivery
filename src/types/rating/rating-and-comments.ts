export interface RatingAndCommentsInput {
  orderId: number;
  rating: number;
  comment?: string | null;
}

export interface CreateRatingData {
  userId: number;
  restaurantId: number;
  orderId: number;
  rating: number;
  comment: string | null;
}

export interface RatingAndCommentsResult {
  ratingId: number;
  customerId: number;
  orderId: number;
  restaurantId: number;
  rating: number;
  comment: string | null;
  createdAt: Date;
  created: boolean;
}
