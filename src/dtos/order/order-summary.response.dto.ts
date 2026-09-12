import '../../docs/extend-zod';
import { z } from 'zod';
import { CartItemResponseDto } from '../cart/cart-item.response.dto';

export const OrderSummaryResponseDto = z
  .object({
    restaurantId: z.number().int().openapi({ example: 1 }),
    items: z.array(CartItemResponseDto),
    subtotal: z.number().openapi({ example: 25 }),
    serviceFees: z.number().openapi({ example: 0 }),
    totalAmount: z.number().openapi({ example: 25 }),
  })
  .openapi('OrderSummaryResponse');

export type OrderSummaryResponseDto = z.infer<typeof OrderSummaryResponseDto>;
