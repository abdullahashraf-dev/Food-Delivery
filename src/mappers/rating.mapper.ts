import { OrderRatingResponseDto } from '../dtos';
import { OrderRatingResult } from '../types/rating';

export const toOrderRating = (rating: OrderRatingResult): OrderRatingResponseDto => ({
  ratingId: rating.ratingId,
  customerId: rating.customerId,
  orderId: rating.orderId,
  restaurantId: rating.restaurantId,
  rating: rating.rating,
  comment: rating.comment,
  createdAt: rating.createdAt.toISOString(),
});
