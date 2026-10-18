import '../../docs/extend-zod';
import { z } from 'zod';

export const LogoutResponseDto = z.object({}).openapi('LogoutResponse');

export type LogoutResponseDto = z.infer<typeof LogoutResponseDto>;
