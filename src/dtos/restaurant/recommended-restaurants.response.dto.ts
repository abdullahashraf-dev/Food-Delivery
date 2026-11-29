import '../../docs/extend-zod';
import { z } from 'zod';
import { RestaurantResponseDto } from './restaurant.response.dto';

export const RecommendedRestaurantsResponseDto = z
  .object({
    restaurants: z.array(RestaurantResponseDto),
    limit: z.number().int().openapi({ example: 10 }),
  })
  .openapi('RecommendedRestaurantsResponse');

export type RecommendedRestaurantsResponseDto = z.infer<typeof RecommendedRestaurantsResponseDto>;
