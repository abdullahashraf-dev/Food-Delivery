import '../../docs/extend-zod';
import { z } from 'zod';
import { CART_ERRORS } from '../../errors';

export const GUEST_CART_TOKEN_HEADER = 'x-guest-cart-token';

const guestCartToken = z
  .uuidv4({ error: CART_ERRORS.GUEST_TOKEN_INVALID })
  .openapi({ description: 'Guest cart session token' });

export const GuestCartHeadersDto = z.object({
  guestToken: z
    .string({ error: CART_ERRORS.GUEST_TOKEN_REQUIRED })
    .pipe(z.uuidv4({ error: CART_ERRORS.GUEST_TOKEN_INVALID })),
});

export type GuestCartHeadersDto = z.infer<typeof GuestCartHeadersDto>;

export const OptionalGuestCartHeadersDto = z.object({
  guestToken: z.uuidv4({ error: CART_ERRORS.GUEST_TOKEN_INVALID }).optional(),
});

export type OptionalGuestCartHeadersDto = z.infer<typeof OptionalGuestCartHeadersDto>;

export const GuestCartTokenOpenApiHeaders = z.object({
  [GUEST_CART_TOKEN_HEADER]: guestCartToken,
});

export const OptionalGuestCartTokenOpenApiHeaders = z.object({
  [GUEST_CART_TOKEN_HEADER]: guestCartToken.optional(),
});
