import '../../docs/extend-zod';
import { z } from 'zod';
import { RESTAURANT_ERRORS } from '../../errors';

export const CreateCategoryDto = z
  .object({
    title: z
      .string({ error: RESTAURANT_ERRORS.INVALID_CATEGORY_TITLE })
      .trim()
      .min(1, RESTAURANT_ERRORS.INVALID_CATEGORY_TITLE)
      .max(100, RESTAURANT_ERRORS.INVALID_CATEGORY_TITLE)
      .openapi({ example: 'Sandwiches' }),
  })
  .openapi('CreateCategory');

export type CreateCategoryDto = z.infer<typeof CreateCategoryDto>;
