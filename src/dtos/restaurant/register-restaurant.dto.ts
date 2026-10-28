import '../../docs/extend-zod';
import { z } from 'zod';
import { AUTH_ERRORS, RESTAURANT_ERRORS } from '../../errors';

const ownerObject = z
  .object({
    fullName: z
      .string({ error: AUTH_ERRORS.INVALID_FULL_NAME })
      .trim()
      .min(1, AUTH_ERRORS.INVALID_FULL_NAME)
      .max(225, AUTH_ERRORS.INVALID_FULL_NAME)
      .openapi({ example: 'Sara Owner' }),
    phoneNumber: z
      .string({ error: AUTH_ERRORS.INVALID_PHONE_NUMBER })
      .trim()
      .min(1, AUTH_ERRORS.INVALID_PHONE_NUMBER)
      .max(30, AUTH_ERRORS.INVALID_PHONE_NUMBER)
      .openapi({ example: '+970599111111' }),
    password: z
      .string({ error: AUTH_ERRORS.INVALID_PASSWORD })
      .min(8, AUTH_ERRORS.INVALID_PASSWORD)
      .openapi({ example: 'password' }),
    email: z
      .email(AUTH_ERRORS.INVALID_EMAIL)
      .trim()
      .optional()
      .nullable()
      .openapi({ example: 'owner@restaurant.local' }),
  })
  .openapi('RegisterRestaurantOwner');

const restaurantObject = z
  .object({
    name: z
      .string({ error: RESTAURANT_ERRORS.INVALID_NAME })
      .trim()
      .min(1, RESTAURANT_ERRORS.INVALID_NAME)
      .max(225, RESTAURANT_ERRORS.INVALID_NAME)
      .openapi({ example: 'Falafel King' }),
    email: z
      .email(AUTH_ERRORS.INVALID_EMAIL)
      .trim()
      .optional()
      .nullable()
      .openapi({ example: 'hello@falafel.local' }),
    phone: z
      .string()
      .trim()
      .max(30)
      .optional()
      .nullable()
      .openapi({ example: '+970599111112' }),
    logoUrl: z
      .url({ error: RESTAURANT_ERRORS.INVALID_LOGO_URL })
      .openapi({ example: 'https://cdn.example.com/logo.png' }),
    bannerUrl: z
      .url({ error: RESTAURANT_ERRORS.INVALID_BANNER_URL })
      .openapi({ example: 'https://cdn.example.com/banner.png' }),
    latitude: z
      .number({ error: RESTAURANT_ERRORS.INVALID_COORDINATES })
      .min(-90, RESTAURANT_ERRORS.INVALID_COORDINATES)
      .max(90, RESTAURANT_ERRORS.INVALID_COORDINATES)
      .openapi({ example: 31.9539 }),
    longitude: z
      .number({ error: RESTAURANT_ERRORS.INVALID_COORDINATES })
      .min(-180, RESTAURANT_ERRORS.INVALID_COORDINATES)
      .max(180, RESTAURANT_ERRORS.INVALID_COORDINATES)
      .openapi({ example: 35.2347 }),
  })
  .openapi('RegisterRestaurantPlace');

export const RegisterRestaurantDto = z
  .object({
    owner: ownerObject,
    restaurant: restaurantObject,
  })
  .openapi('RegisterRestaurant');

export type RegisterRestaurantDto = z.infer<typeof RegisterRestaurantDto>;
