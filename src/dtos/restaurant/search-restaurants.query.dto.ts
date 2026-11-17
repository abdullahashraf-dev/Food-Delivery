import '../../docs/extend-zod';
import { z } from 'zod';
import { RESTAURANT_ERRORS } from '../../errors';

export const SearchRestaurantsQueryDto = z.object({
  name: z
    .string({ error: RESTAURANT_ERRORS.INVALID_NAME })
    .trim()
    .min(1, RESTAURANT_ERRORS.INVALID_NAME)
    .openapi({
      description: 'Restaurant name to search for',
      example: 'Falafel',
      param: { name: 'name', in: 'query' },
    }),
  page: z.coerce
    .number({ error: RESTAURANT_ERRORS.INVALID_PAGE })
    .int(RESTAURANT_ERRORS.INVALID_PAGE)
    .min(1, RESTAURANT_ERRORS.INVALID_PAGE)
    .default(1)
    .openapi({
      description: 'Page number',
      example: 1,
      param: { name: 'page', in: 'query' },
    }),
  limit: z.coerce
    .number({ error: RESTAURANT_ERRORS.INVALID_LIMIT })
    .int(RESTAURANT_ERRORS.INVALID_LIMIT)
    .min(1, RESTAURANT_ERRORS.INVALID_LIMIT)
    .max(50, RESTAURANT_ERRORS.INVALID_LIMIT)
    .default(15)
    .openapi({
      description: 'Page size (default 15, max 50)',
      example: 15,
      param: { name: 'limit', in: 'query' },
    }),
});

export type SearchRestaurantsQueryDto = z.infer<typeof SearchRestaurantsQueryDto>;
