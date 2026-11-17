import '../../docs/extend-zod';
import { z } from 'zod';
import { RATING_ERRORS } from '../../errors';

export const RateDeliveredOrderDto = z
  .object({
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
  .openapi('RateDeliveredOrder');

export type RateDeliveredOrderDto = z.infer<typeof RateDeliveredOrderDto>;
