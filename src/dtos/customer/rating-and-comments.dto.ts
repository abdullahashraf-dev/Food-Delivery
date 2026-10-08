import '../../docs/extend-zod';
import { z } from 'zod';
import { RATING_ERRORS } from '../../errors';

export const RatingAndCommentsDto = z
  .object({
    orderId: z.coerce
      .number({ error: RATING_ERRORS.INVALID_ORDER_ID })
      .int(RATING_ERRORS.INVALID_ORDER_ID)
      .min(1, RATING_ERRORS.INVALID_ORDER_ID)
      .openapi({ example: 1 }),
    rating: z.coerce
      .number({ error: RATING_ERRORS.INVALID_RATING })
      .int(RATING_ERRORS.INVALID_RATING)
      .min(1, RATING_ERRORS.INVALID_RATING)
      .max(5, RATING_ERRORS.INVALID_RATING)
      .openapi({ example: 5 }),
    comment: z
      .string({ error: RATING_ERRORS.INVALID_COMMENT })
      .trim()
      .max(1000, RATING_ERRORS.INVALID_COMMENT)
      .nullish()
      .openapi({ example: 'Great food and fast delivery' }),
  })
  .openapi('RatingAndComments');

export type RatingAndCommentsDto = z.infer<typeof RatingAndCommentsDto>;
