import '../../docs/extend-zod';
import { z } from 'zod';

export const ReadinessDataDto = z
  .object({
    status: z.enum(['ok', 'degraded']),
    timestamp: z.string(),
    checks: z.object({
      database: z.enum(['up', 'down']),
    }),
  })
  .openapi('ReadinessData');

export type ReadinessDataDto = z.infer<typeof ReadinessDataDto>;
