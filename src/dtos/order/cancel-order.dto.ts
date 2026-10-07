import '../../docs/extend-zod';
import { z } from 'zod';

export const CancelOrderDto = z
  .object({
    reason: z.string().trim().max(500).optional().openapi({ example: 'Changed my mind' }),
  })
  .openapi('CancelOrder');

export type CancelOrderDto = z.infer<typeof CancelOrderDto>;

export const CancelActorOpenApiHeaders = z
  .object({
    'x-customer-id': z.string().optional().openapi({
      example: '1',
      description: 'Customer id (required for customer-initiated cancellations)',
    }),
    'x-restaurant-id': z.string().optional().openapi({
      example: '1',
      description: 'Restaurant id (required for restaurant-initiated cancellations)',
    }),
  })
  .openapi('CancelActorHeaders');
