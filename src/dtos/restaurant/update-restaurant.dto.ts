import '../../docs/extend-zod';
import { z } from 'zod';
import { RESTAURANT_ERRORS } from '../../errors';

const hasUpdateField = (value: {
  name?: string;
  logoUrl?: string;
  bannerUrl?: string;
  latitude?: number;
  longitude?: number;
}): boolean =>
  value.name !== undefined ||
  value.logoUrl !== undefined ||
  value.bannerUrl !== undefined ||
  value.latitude !== undefined ||
  value.longitude !== undefined;

export const UpdateRestaurantDto = z
  .object({
    name: z
      .string({ error: RESTAURANT_ERRORS.INVALID_NAME })
      .trim()
      .min(1, RESTAURANT_ERRORS.INVALID_NAME)
      .max(225, RESTAURANT_ERRORS.INVALID_NAME)
      .optional()
      .openapi({ example: 'Falafel King' }),
    logoUrl: z
      .url({ error: RESTAURANT_ERRORS.INVALID_LOGO_URL })
      .optional()
      .openapi({ example: 'https://cdn.example.com/logo.png' }),
    bannerUrl: z
      .url({ error: RESTAURANT_ERRORS.INVALID_BANNER_URL })
      .optional()
      .openapi({ example: 'https://cdn.example.com/banner.png' }),
    latitude: z
      .number({ error: RESTAURANT_ERRORS.INVALID_COORDINATES })
      .min(-90, RESTAURANT_ERRORS.INVALID_COORDINATES)
      .max(90, RESTAURANT_ERRORS.INVALID_COORDINATES)
      .optional()
      .openapi({ example: 31.9539 }),
    longitude: z
      .number({ error: RESTAURANT_ERRORS.INVALID_COORDINATES })
      .min(-180, RESTAURANT_ERRORS.INVALID_COORDINATES)
      .max(180, RESTAURANT_ERRORS.INVALID_COORDINATES)
      .optional()
      .openapi({ example: 35.2347 }),
  })
  .superRefine((value, ctx) => {
    if (!hasUpdateField(value)) {
      ctx.addIssue({
        code: 'custom',
        message: RESTAURANT_ERRORS.EMPTY_UPDATE,
      });
    }

    if ((value.latitude === undefined) !== (value.longitude === undefined)) {
      ctx.addIssue({
        code: 'custom',
        message: RESTAURANT_ERRORS.INVALID_COORDINATES,
        path: value.latitude === undefined ? ['latitude'] : ['longitude'],
      });
    }
  })
  .openapi('UpdateRestaurant');

export type UpdateRestaurantDto = z.infer<typeof UpdateRestaurantDto>;
