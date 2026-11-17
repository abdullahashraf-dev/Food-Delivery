import '../../docs/extend-zod';
import { z } from 'zod';

export const PasswordResetResponseDto = z.object({}).openapi('PasswordResetResponse');

export type PasswordResetResponseDto = z.infer<typeof PasswordResetResponseDto>;
