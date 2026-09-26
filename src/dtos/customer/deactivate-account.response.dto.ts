import '../../docs/extend-zod';
import { z } from 'zod';

export const DeactivateAccountResponseDto = z
  .object({
    customerId: z.number().int().openapi({ example: 1 }),
    isActive: z.literal(false).openapi({ example: false }),
    alreadyDeactivated: z.boolean().openapi({ example: false }),
  })
  .openapi('DeactivateAccountResponse');

export type DeactivateAccountResponseDto = z.infer<typeof DeactivateAccountResponseDto>;
