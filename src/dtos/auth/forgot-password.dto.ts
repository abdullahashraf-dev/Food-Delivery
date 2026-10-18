import '../../docs/extend-zod';
import { z } from 'zod';
import { AUTH_ERRORS } from '../../errors';

export const ForgotPasswordDto = z
  .object({
    phoneNumber: z
      .string({ error: AUTH_ERRORS.INVALID_PHONE_NUMBER })
      .trim()
      .min(1, AUTH_ERRORS.INVALID_PHONE_NUMBER)
      .max(30, AUTH_ERRORS.INVALID_PHONE_NUMBER)
      .openapi({ example: '+970599000001' }),
  })
  .openapi('ForgotPassword');

export type ForgotPasswordDto = z.infer<typeof ForgotPasswordDto>;
