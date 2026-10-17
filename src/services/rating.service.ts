import { OrderStatus } from '../enums';
import { AppError, RATING_ERRORS } from '../errors';
import { ratingRepository } from '../repositories/rating.repository';
import { OrderRatingResult, RateDeliveredOrderInput } from '../types/rating';
import { orderService } from './order.service';

export class RatingService {
  async rateDeliveredOrder(
    customerId: number,
    userId: number,
    input: RateDeliveredOrderInput,
  ): Promise<OrderRatingResult> {
    const order = await orderService.getOrderDetails(customerId, input.orderId);

    if (order.status !== OrderStatus.DELIVERED) {
      throw AppError.conflict(RATING_ERRORS.ORDER_NOT_DELIVERED);
    }

    const existing = await ratingRepository.findByOrderAndCustomer(order.orderId, userId);

    if (existing) {
      throw AppError.conflict(RATING_ERRORS.ALREADY_RATED);
    }

    const created = await ratingRepository.create({
      userId,
      restaurantId: order.restaurantId,
      orderId: order.orderId,
      rating: input.rating,
      comment: input.comment ?? null,
    });

    return {
      ratingId: created.ratingId,
      customerId,
      orderId: created.orderId,
      restaurantId: created.restaurantId,
      rating: created.rating,
      comment: created.comment,
      createdAt: created.createdAt,
    };
  }
}

export const ratingService = new RatingService();
