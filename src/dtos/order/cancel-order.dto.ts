import '../../docs/extend-zod';
import { z } from 'zod';

export const CancelOrderDto = z
  .object({
    reason: z.string().trim().max(500).optional().openapi({ example: 'Changed my mind' }),
  })
  .openapi('CancelOrder');

export type CancelOrderDto = z.infer<typeof CancelOrderDto>;
