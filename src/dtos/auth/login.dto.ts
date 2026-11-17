import '../../docs/extend-zod';
import { z } from 'zod';
import { AUTH_ERRORS } from '../../errors';

export const LoginDto = z
  .object({
    phoneNumber: z
      .string({ error: AUTH_ERRORS.INVALID_PHONE_NUMBER })
      .trim()
      .min(1, AUTH_ERRORS.INVALID_PHONE_NUMBER)
      .max(30, AUTH_ERRORS.INVALID_PHONE_NUMBER)
      .openapi({ example: '+970599000001' }),
    password: z
      .string({ error: AUTH_ERRORS.INVALID_PASSWORD })
      .min(1, AUTH_ERRORS.INVALID_PASSWORD)
      .openapi({ example: 'password' }),
  })
  .openapi('Login');

export type LoginDto = z.infer<typeof LoginDto>;
