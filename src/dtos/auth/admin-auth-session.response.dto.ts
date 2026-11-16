import '../../docs/extend-zod';
import { z } from 'zod';
import { RoleName } from '../../enums';

export const AdminAuthSessionResponseDto = z
  .object({
    accessToken: z.string().openapi({ example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' }),
    refreshToken: z.string().openapi({ example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' }),
    tokenType: z.literal('Bearer').openapi({ example: 'Bearer' }),
    expiresIn: z.number().int().openapi({ example: 900 }),
    role: z
      .enum([RoleName.ADMIN, RoleName.SUPER_ADMIN])
      .openapi({ example: RoleName.ADMIN }),
  })
  .openapi('AdminAuthSessionResponse');

export type AdminAuthSessionResponseDto = z.infer<typeof AdminAuthSessionResponseDto>;
