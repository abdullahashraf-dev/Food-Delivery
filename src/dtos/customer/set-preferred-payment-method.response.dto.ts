import '../../docs/extend-zod';
import { z } from 'zod';

export const SetPreferredPaymentMethodResponseDto = z
  .object({
    customerId: z.number().int().openapi({ example: 1 }),
    paymentMethodId: z.number().int().openapi({ example: 1 }),
    methodName: z.string().openapi({ example: 'Cash' }),
    alreadyPreferred: z.boolean().openapi({ example: false }),
  })
  .openapi('SetPreferredPaymentMethodResponse');

export type SetPreferredPaymentMethodResponseDto = z.infer<
  typeof SetPreferredPaymentMethodResponseDto
>;
