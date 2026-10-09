import '../../docs/extend-zod';
import { z } from 'zod';
import { CartItemResponseDto } from './cart-item.response.dto';

export const CartResponseDto = z
  .object({
    restaurantId: z
      .number()
      .int()
      .nullable()
      .openapi({ example: 1, description: 'Restaurant the cart is locked to, null when empty' }),
    items: z.array(CartItemResponseDto),
    subtotal: z.number().openapi({ example: 25 }),
  })
  .openapi('CartResponse');

export type CartResponseDto = z.infer<typeof CartResponseDto>;
