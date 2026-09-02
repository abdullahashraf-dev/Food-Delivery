import '../../docs/extend-zod';
import { z } from 'zod';

export const ErrorResponseDto = z
  .object({
    success: z.literal(false).openapi({ example: false }),
    message: z.string().openapi({ example: 'Item not in cart' }),
    details: z.unknown().optional(),
  })
  .openapi('ErrorResponse');

export const successResponse = <T extends z.ZodType>(data: T) =>
  z.object({
    success: z.literal(true).openapi({ example: true }),
    message: z.string().openapi({ example: 'Success' }),
    data,
  });
