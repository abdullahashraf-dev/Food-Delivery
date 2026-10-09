import '../../docs/extend-zod';
import { z } from 'zod';

export const RegisterCustomerResponseDto = z
  .object({
    customerId: z.number().int().openapi({ example: 1 }),
  })
  .openapi('RegisterCustomerResponse');

export type RegisterCustomerResponseDto = z.infer<typeof RegisterCustomerResponseDto>;
