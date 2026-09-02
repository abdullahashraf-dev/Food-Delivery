import '../../docs/extend-zod';
import { z } from 'zod';

export const CartItemResponseDto = z
  .object({
    itemId: z.number().int().openapi({ example: 1 }),
    name: z.string().openapi({ example: 'Smash Burger' }),
    price: z.number().openapi({ example: 12.5 }),
    quantity: z.number().int().openapi({ example: 2 }),
    totalPrice: z.number().openapi({ example: 25 }),
  })
  .openapi('CartItemResponse');

export type CartItemResponseDto = z.infer<typeof CartItemResponseDto>;
