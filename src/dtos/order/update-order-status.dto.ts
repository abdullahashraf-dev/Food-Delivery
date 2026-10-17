import '../../docs/extend-zod';
import { z } from 'zod';
import { OrderStatus } from '../../enums';
import { ORDER_ERRORS } from '../../errors';

export const UpdateOrderStatusDto = z
  .object({
    status: z
      .enum(
        [
          OrderStatus.CONFIRMED,
          OrderStatus.PREPARING,
          OrderStatus.ON_THE_WAY,
          OrderStatus.DELIVERED,
        ],
        { error: ORDER_ERRORS.INVALID_STATUS },
      )
      .openapi({ example: OrderStatus.PREPARING }),
  })
  .openapi('UpdateOrderStatus');

export type UpdateOrderStatusDto = z.infer<typeof UpdateOrderStatusDto>;
