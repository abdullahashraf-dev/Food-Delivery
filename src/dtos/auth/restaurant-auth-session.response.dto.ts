import '../../docs/extend-zod';
import { z } from 'zod';

export const RestaurantAuthSessionResponseDto = z
  .object({
    accessToken: z.string().openapi({ example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' }),
    refreshToken: z.string().openapi({ example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' }),
    tokenType: z.literal('Bearer').openapi({ example: 'Bearer' }),
    expiresIn: z.number().int().openapi({ example: 900 }),
    restaurantId: z.number().int().openapi({ example: 1 }),
  })
  .openapi('RestaurantAuthSessionResponse');

export type RestaurantAuthSessionResponseDto = z.infer<typeof RestaurantAuthSessionResponseDto>;
