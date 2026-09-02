import '../../docs/extend-zod';
import { z } from 'zod';

export const LivenessDataDto = z
  .object({
    status: z.literal('ok'),
    timestamp: z.string(),
    uptime: z.number(),
  })
  .openapi('LivenessData');

export type LivenessDataDto = z.infer<typeof LivenessDataDto>;
