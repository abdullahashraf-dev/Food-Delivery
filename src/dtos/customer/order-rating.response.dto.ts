import '../../docs/extend-zod';
import { z } from 'zod';

export const OrderRatingResponseDto = z
  .object({
    ratingId: z.number().int().openapi({ example: 1 }),
    customerId: z.number().int().openapi({ example: 4 }),
    orderId: z.number().int().openapi({ example: 12 }),
    restaurantId: z.number().int().openapi({ example: 1 }),
    rating: z.number().int().min(1).max(5).openapi({ example: 5 }),
    comment: z.string().nullable().openapi({ example: 'Great food and fast delivery' }),
    createdAt: z.iso.datetime().openapi({ example: '2026-10-07T12:00:00.000Z' }),
  })
  .openapi('OrderRatingResponse');

export type OrderRatingResponseDto = z.infer<typeof OrderRatingResponseDto>;
