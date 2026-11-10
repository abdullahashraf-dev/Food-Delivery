import '../../docs/extend-zod';
import { z } from 'zod';
import { RestaurantStatus } from '../../enums';

export const RestaurantResponseDto = z
  .object({
    restaurantId: z.number().int().openapi({ example: 1 }),
    name: z.string().openapi({ example: 'Falafel King' }),
    email: z.string().nullable().openapi({ example: 'hello@falafel.local' }),
    phone: z.string().nullable().openapi({ example: '+970599111112' }),
    logoUrl: z.string().openapi({ example: 'https://cdn.example.com/logo.png' }),
    bannerUrl: z.string().openapi({ example: 'https://cdn.example.com/banner.png' }),
    latitude: z.number().openapi({ example: 31.9539 }),
    longitude: z.number().openapi({ example: 35.2347 }),
    status: z
      .enum([
        RestaurantStatus.OPEN,
        RestaurantStatus.BUSY,
        RestaurantStatus.PAUSE,
        RestaurantStatus.CLOSED,
      ])
      .openapi({ example: RestaurantStatus.OPEN }),
    isActive: z.boolean().openapi({ example: true }),
    averageRating: z.string().nullable().openapi({ example: null }),
    createdAt: z.string().openapi({ example: '2026-10-27T10:00:00.000Z' }),
  })
  .openapi('RestaurantResponse');

export type RestaurantResponseDto = z.infer<typeof RestaurantResponseDto>;
