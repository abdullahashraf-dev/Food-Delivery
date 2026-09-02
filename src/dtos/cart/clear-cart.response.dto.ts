import '../../docs/extend-zod';
import { z } from 'zod';
import { CartItemResponseDto } from './cart-item.response.dto';

export const ClearCartResponseDto = z
  .object({
    message: z.string().openapi({ example: 'Cart cleared successfully' }),
    cart: z.object({
      items: z.array(CartItemResponseDto),
      subtotal: z.number(),
    }),
  })
  .openapi('ClearCartResponse');

export type ClearCartResponseDto = z.infer<typeof ClearCartResponseDto>;
