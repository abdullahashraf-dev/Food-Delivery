import '../../docs/extend-zod';
import { z } from 'zod';

export const CustomerProfileResponseDto = z
  .object({
    customerId: z.number().int().openapi({ example: 1 }),
    fullName: z.string().openapi({ example: 'Ada Lovelace' }),
    phoneNumber: z.string().openapi({ example: '+970599000001' }),
    email: z.string().nullable().openapi({ example: 'ada@food.local' }),
    phoneVerified: z.boolean().openapi({ example: true }),
    isActive: z.boolean().openapi({ example: true }),
  })
  .openapi('CustomerProfileResponse');

export type CustomerProfileResponseDto = z.infer<typeof CustomerProfileResponseDto>;
