import '../../docs/extend-zod';
import { z } from 'zod';

export const AuthSessionResponseDto = z
  .object({
    accessToken: z.string().openapi({ example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' }),
    refreshToken: z.string().openapi({ example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' }),
    tokenType: z.literal('Bearer').openapi({ example: 'Bearer' }),
    expiresIn: z.number().int().openapi({ example: 900 }),
    customerId: z.number().int().openapi({ example: 1 }),
  })
  .openapi('AuthSessionResponse');

export type AuthSessionResponseDto = z.infer<typeof AuthSessionResponseDto>;
