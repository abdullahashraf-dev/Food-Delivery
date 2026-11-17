import '../../docs/extend-zod';
import { z } from 'zod';
import { AUTH_ERRORS } from '../../errors';

export const RefreshTokenDto = z
  .object({
    refreshToken: z
      .string({ error: AUTH_ERRORS.INVALID_REFRESH_TOKEN })
      .min(1, AUTH_ERRORS.INVALID_REFRESH_TOKEN)
      .openapi({ example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' }),
  })
  .openapi('RefreshToken');

export type RefreshTokenDto = z.infer<typeof RefreshTokenDto>;
