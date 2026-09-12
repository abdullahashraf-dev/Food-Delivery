import '../../docs/extend-zod';
import { z } from 'zod';
import { RESTAURANT_ERRORS } from '../../errors';

export const RestaurantIdParamsDto = z.object({
  restaurantId: z.coerce
    .number({ error: RESTAURANT_ERRORS.INVALID_ID })
    .int(RESTAURANT_ERRORS.INVALID_ID)
    .min(1, RESTAURANT_ERRORS.INVALID_ID)
    .openapi({
      description: 'Restaurant id',
      example: 1,
      param: { name: 'restaurantId', in: 'path' },
    }),
});

export type RestaurantIdParamsDto = z.infer<typeof RestaurantIdParamsDto>;
