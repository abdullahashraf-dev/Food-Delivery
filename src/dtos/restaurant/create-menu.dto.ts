import '../../docs/extend-zod';
import { z } from 'zod';

export const CreateMenuDto = z
  .object({
    isActive: z
      .boolean()
      .optional()
      .openapi({ description: 'Whether the menu starts active', example: true }),
  })
  .openapi('CreateMenu');

export type CreateMenuDto = z.infer<typeof CreateMenuDto>;
