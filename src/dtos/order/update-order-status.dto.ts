import '../../docs/extend-zod';
import { z } from 'zod';

export const UpdateOrderStatusDto = z
  .object({
    status: z
      .enum(['confirmed', 'preparing', 'onTheWay', 'delivered'])
      .openapi({ example: 'preparing' }),
  })
  .openapi('UpdateOrderStatus');

export type UpdateOrderStatusDto = z.infer<typeof UpdateOrderStatusDto>;

export const UpdateOrderStatusActorHeaders = z
  .object({
    'x-restaurant-id': z.string().optional().openapi({
      example: '1',
      description: 'Restaurant id (required for restaurant transitions)',
    }),
    'x-driver-id': z.string().optional().openapi({
      example: '1',
      description: 'Delivery driver id (required for driver transitions)',
    }),
  })
  .openapi('UpdateOrderStatusActorHeaders');
