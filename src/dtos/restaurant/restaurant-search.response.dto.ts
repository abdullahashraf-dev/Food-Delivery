import '../../docs/extend-zod';
import { z } from 'zod';
import { RestaurantResponseDto } from './restaurant.response.dto';

export const RestaurantSearchResponseDto = z
  .object({
    restaurants: z.array(RestaurantResponseDto),
    page: z.number().int().openapi({ example: 1 }),
    limit: z.number().int().openapi({ example: 15 }),
    total: z.number().int().openapi({ example: 1 }),
  })
  .openapi('RestaurantSearchResponse');

export type RestaurantSearchResponseDto = z.infer<typeof RestaurantSearchResponseDto>;
