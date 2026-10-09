import '../../docs/extend-zod';
import { z } from 'zod';
import { AUTH_ERRORS } from '../../errors';

export const RegisterCustomerDto = z
  .object({
    fullName: z
      .string({ error: AUTH_ERRORS.INVALID_FULL_NAME })
      .trim()
      .min(1, AUTH_ERRORS.INVALID_FULL_NAME)
      .max(225, AUTH_ERRORS.INVALID_FULL_NAME)
      .openapi({ example: 'Ada Lovelace' }),
    phoneNumber: z
      .string({ error: AUTH_ERRORS.INVALID_PHONE_NUMBER })
      .trim()
      .min(1, AUTH_ERRORS.INVALID_PHONE_NUMBER)
      .max(30, AUTH_ERRORS.INVALID_PHONE_NUMBER)
      .openapi({ example: '+970599000001' }),
    password: z
      .string({ error: AUTH_ERRORS.INVALID_PASSWORD })
      .min(8, AUTH_ERRORS.INVALID_PASSWORD)
      .openapi({ example: 'password' }),
    email: z
      .email(AUTH_ERRORS.INVALID_EMAIL)
      .trim()
      .optional()
      .nullable()
      .openapi({ example: 'ada@food.local' }),
  })
  .openapi('RegisterCustomer');

export type RegisterCustomerDto = z.infer<typeof RegisterCustomerDto>;
