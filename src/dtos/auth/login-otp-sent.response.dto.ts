import '../../docs/extend-zod';
import { z } from 'zod';

export const LoginOtpSentResponseDto = z.object({}).openapi('LoginOtpSentResponse');

export type LoginOtpSentResponseDto = z.infer<typeof LoginOtpSentResponseDto>;
