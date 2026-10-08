import '../../docs/extend-zod';
import { z } from 'zod';

export const RatingAndCommentsResponseDto = z
  .object({
    ratingId: z.number().int().openapi({ example: 1 }),
    customerId: z.number().int().openapi({ example: 1 }),
    orderId: z.number().int().openapi({ example: 1 }),
    restaurantId: z.number().int().openapi({ example: 1 }),
    rating: z.number().int().openapi({ example: 5 }),
    comment: z.string().nullable().openapi({ example: 'Great food and fast delivery' }),
    createdAt: z.string().openapi({ example: '2026-10-08T12:00:00.000Z' }),
    created: z.boolean().openapi({ example: true }),
  })
  .openapi('RatingAndCommentsResponse');

export type RatingAndCommentsResponseDto = z.infer<typeof RatingAndCommentsResponseDto>;
