import '../../docs/extend-zod';
import { z } from 'zod';
import { CART_ERRORS } from '../../errors';

export const AddCartItemDto = z
  .object({
    itemId: z.coerce
      .number({ error: CART_ERRORS.INVALID_ITEM_ID })
      .int(CART_ERRORS.INVALID_ITEM_ID)
      .min(1, CART_ERRORS.INVALID_ITEM_ID)
      .openapi({ example: 1 }),
    restaurantId: z.coerce
      .number({ error: CART_ERRORS.INVALID_RESTAURANT_ID })
      .int(CART_ERRORS.INVALID_RESTAURANT_ID)
      .min(1, CART_ERRORS.INVALID_RESTAURANT_ID)
      .openapi({ example: 1 }),
    quantity: z.coerce
      .number({ error: CART_ERRORS.INVALID_ADD_QUANTITY })
      .int(CART_ERRORS.INVALID_ADD_QUANTITY)
      .min(1, CART_ERRORS.INVALID_ADD_QUANTITY)
      .openapi({ example: 1 }),
  })
  .openapi('AddCartItem');

export type AddCartItemDto = z.infer<typeof AddCartItemDto>;
