import '../../docs/extend-zod';
import { z } from 'zod';

export const AddCartItemResultDto = z
  .object({
    cartItemId: z.number().int(),
    cartId: z.number().int(),
    restaurantId: z.number().int(),
    itemId: z.number().int(),
    quantity: z.number().int(),
    price: z.string(),
    totalPrice: z.string(),
  })
  .openapi('AddCartItemResult');

export const AddCartItemResponseDto = z
  .object({
    guestToken: z.uuid(),
    cartId: z.number().int(),
    item: AddCartItemResultDto,
  })
  .openapi('AddCartItemResponse');

export type AddCartItemResponseDto = z.infer<typeof AddCartItemResponseDto>;
