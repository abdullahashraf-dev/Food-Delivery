import '../../docs/extend-zod';
import { z } from 'zod';

export const CustomerPaymentMethodItemDto = z
  .object({
    paymentMethodId: z.number().int().openapi({ example: 1 }),
    methodName: z.string().openapi({ example: 'Cash' }),
    description: z.string().nullable().openapi({ example: 'Cash on delivery' }),
    iconUrl: z.string().nullable().openapi({ example: null }),
    sortOrder: z.number().int().nullable().openapi({ example: 1 }),
    isPreferred: z.boolean().openapi({ example: false }),
  })
  .openapi('CustomerPaymentMethodItem');

export const ListPaymentMethodsForCustomerResponseDto = z
  .object({
    customerId: z.number().int().openapi({ example: 1 }),
    paymentMethods: z.array(CustomerPaymentMethodItemDto),
  })
  .openapi('ListPaymentMethodsForCustomerResponse');

export type CustomerPaymentMethodItemDto = z.infer<typeof CustomerPaymentMethodItemDto>;
export type ListPaymentMethodsForCustomerResponseDto = z.infer<
  typeof ListPaymentMethodsForCustomerResponseDto
>;
