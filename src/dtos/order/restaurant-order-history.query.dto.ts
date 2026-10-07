import '../../docs/extend-zod';
import { z } from 'zod';
import { OrderStatus } from '../../enums';
import { ORDER_ERRORS } from '../../errors';

export const RestaurantOrderHistoryQueryDto = z.object({
  status: z
    .enum(
      [
        OrderStatus.PENDING,
        OrderStatus.CONFIRMED,
        OrderStatus.PREPARING,
        OrderStatus.ON_THE_WAY,
        OrderStatus.DELIVERED,
        OrderStatus.CANCELED,
        OrderStatus.FAILED,
      ],
      { error: ORDER_ERRORS.INVALID_STATUS },
    )
    .optional()
    .openapi({
      description: 'Filter by order status',
      example: OrderStatus.DELIVERED,
      param: { name: 'status', in: 'query' },
    }),
  page: z.coerce
    .number({ error: ORDER_ERRORS.INVALID_PAGE })
    .int(ORDER_ERRORS.INVALID_PAGE)
    .min(1, ORDER_ERRORS.INVALID_PAGE)
    .default(1)
    .openapi({
      description: 'Page number',
      example: 1,
      param: { name: 'page', in: 'query' },
    }),
  limit: z.coerce
    .number({ error: ORDER_ERRORS.INVALID_LIMIT })
    .int(ORDER_ERRORS.INVALID_LIMIT)
    .min(1, ORDER_ERRORS.INVALID_LIMIT)
    .max(100, ORDER_ERRORS.INVALID_LIMIT)
    .default(20)
    .openapi({
      description: 'Page size (max 100)',
      example: 20,
      param: { name: 'limit', in: 'query' },
    }),
});

export type RestaurantOrderHistoryQueryDto = z.infer<typeof RestaurantOrderHistoryQueryDto>;
