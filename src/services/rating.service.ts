import { OrderStatus } from '../enums';
import { AppError, RATING_ERRORS } from '../errors';
import { Rating } from '../models';
import { ratingRepository } from '../repositories/rating.repository';
import { RatingAndCommentsInput, RatingAndCommentsResult } from '../types/rating';
import { orderService } from './order.service';
import { requireActiveCustomer } from './require-active-customer';

export class RatingService {
  async ratingAndComments(
    customerId: number,
    input: RatingAndCommentsInput,
  ): Promise<RatingAndCommentsResult> {
    const customer = await requireActiveCustomer(customerId);
    const order = await orderService.getOrderDetails(customerId, input.orderId);

    if (order.status !== OrderStatus.DELIVERED) {
      throw AppError.conflict(RATING_ERRORS.ORDER_NOT_DELIVERED);
    }

    const existing = await ratingRepository.findByOrderId(order.orderId);

    if (existing) {
      existing.rating = input.rating;

      if (input.comment !== undefined) {
        existing.comment = input.comment;
      }

      const updated = await ratingRepository.update(existing);

      return this.toResult(updated, customerId, false);
    }

    const created = await ratingRepository.create({
      userId: customer.userId,
      restaurantId: order.restaurantId,
      orderId: order.orderId,
      rating: input.rating,
      comment: input.comment ?? null,
    });

    return this.toResult(created, customerId, true);
  }

  private toResult(
    rating: Rating,
    customerId: number,
    created: boolean,
  ): RatingAndCommentsResult {
    return {
      ratingId: rating.ratingId,
      customerId,
      orderId: rating.orderId,
      restaurantId: rating.restaurantId,
      rating: rating.rating,
      comment: rating.comment,
      createdAt: rating.createdAt,
      created,
    };
  }
}

export const ratingService = new RatingService();
