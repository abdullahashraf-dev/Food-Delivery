import { z } from 'zod';
import { CART_ERRORS } from '../../errors';

export const EditCartItemDto = z.object({
  quantity: z.coerce
    .number({ error: CART_ERRORS.INVALID_QUANTITY })
    .int(CART_ERRORS.INVALID_QUANTITY)
    .min(0, CART_ERRORS.INVALID_QUANTITY),
});

export type EditCartItemDto = z.infer<typeof EditCartItemDto>;
