import '../../docs/extend-zod';
import { z } from 'zod';
import { RESTAURANT_ERRORS } from '../../errors';

export const RecommendedRestaurantsQueryDto = z.object({
  limit: z.coerce
    .number({ error: RESTAURANT_ERRORS.INVALID_RECOMMENDED_LIMIT })
    .int(RESTAURANT_ERRORS.INVALID_RECOMMENDED_LIMIT)
    .min(1, RESTAURANT_ERRORS.INVALID_RECOMMENDED_LIMIT)
    .max(20, RESTAURANT_ERRORS.INVALID_RECOMMENDED_LIMIT)
    .default(10)
    .openapi({
      description: 'Number of restaurants (default 10, max 20)',
      example: 10,
      param: { name: 'limit', in: 'query' },
    }),
});

export type RecommendedRestaurantsQueryDto = z.infer<typeof RecommendedRestaurantsQueryDto>;
