import '../../docs/extend-zod';
import { z } from 'zod';

export const CreateMenuDto = z.object({}).openapi('CreateMenu');

export type CreateMenuDto = z.infer<typeof CreateMenuDto>;
