import '../../docs/extend-zod';
import { z } from 'zod';
import { AUTH_ERRORS } from '../../errors';

export const UpdateCustomerProfileDto = z
  .object({
    fullName: z
      .string({ error: AUTH_ERRORS.INVALID_FULL_NAME })
      .trim()
      .min(1, AUTH_ERRORS.INVALID_FULL_NAME)
      .max(225, AUTH_ERRORS.INVALID_FULL_NAME)
      .optional()
      .openapi({ example: 'Ada Lovelace' }),
    email: z
      .email(AUTH_ERRORS.INVALID_EMAIL)
      .trim()
      .nullable()
      .optional()
      .openapi({ example: 'ada@food.local' }),
  })
  .openapi('UpdateCustomerProfile');

export type UpdateCustomerProfileDto = z.infer<typeof UpdateCustomerProfileDto>;
