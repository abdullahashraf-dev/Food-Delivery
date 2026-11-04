import '../../docs/extend-zod';
import { z } from 'zod';
import { AUTH_ERRORS } from '../../errors';
import { OTP_DIGIT_COUNT } from '../../types/otp';

export const LoginWithOtpDto = z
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
  })
  .openapi('LoginWithOtp');

export type LoginWithOtpDto = z.infer<typeof LoginWithOtpDto>;
