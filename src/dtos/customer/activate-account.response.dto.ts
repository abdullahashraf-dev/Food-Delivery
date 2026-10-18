import '../../docs/extend-zod';
import { z } from 'zod';

export const ActivateAccountResponseDto = z
  .object({
    customerId: z.number().int().openapi({ example: 1 }),
    isActive: z.literal(true).openapi({ example: true }),
  })
  .openapi('ActivateAccountResponse');

export type ActivateAccountResponseDto = z.infer<typeof ActivateAccountResponseDto>;
