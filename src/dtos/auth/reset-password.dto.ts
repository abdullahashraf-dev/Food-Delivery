import '../../docs/extend-zod';
import { z } from 'zod';
import { AUTH_ERRORS } from '../../errors';
import { OTP_DIGIT_COUNT } from '../../types/otp';

export const ResetPasswordDto = z
  .object({
    phoneNumber: z
      .string({ error: AUTH_ERRORS.INVALID_PHONE_NUMBER })
      .trim()
      .min(1, AUTH_ERRORS.INVALID_PHONE_NUMBER)
      .max(30, AUTH_ERRORS.INVALID_PHONE_NUMBER)
      .openapi({ example: '+970599000001' }),
    otp: z
      .string({ error: AUTH_ERRORS.INVALID_OTP })
      .regex(new RegExp(`^\\d{${OTP_DIGIT_COUNT}}$`), AUTH_ERRORS.INVALID_OTP)
      .openapi({ example: '123456' }),
    password: z
      .string({ error: AUTH_ERRORS.INVALID_PASSWORD })
      .min(8, AUTH_ERRORS.INVALID_PASSWORD)
      .openapi({ example: 'password' }),
  })
  .openapi('ResetPassword');

export type ResetPasswordDto = z.infer<typeof ResetPasswordDto>;
