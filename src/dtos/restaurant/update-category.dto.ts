import '../../docs/extend-zod';
import { z } from 'zod';
import { RESTAURANT_ERRORS } from '../../errors';

const hasCategoryChange = (value: { title?: string; isActive?: boolean }): boolean =>
  value.title !== undefined || value.isActive !== undefined;

export const UpdateCategoryDto = z
  .object({
    title: z
      .string({ error: RESTAURANT_ERRORS.INVALID_CATEGORY_TITLE })
      .trim()
      .min(1, RESTAURANT_ERRORS.INVALID_CATEGORY_TITLE)
      .max(100, RESTAURANT_ERRORS.INVALID_CATEGORY_TITLE)
      .optional()
      .openapi({ example: 'Sandwiches' }),
    isActive: z.boolean().optional().openapi({ example: false }),
  })
  .superRefine((value, ctx) => {
    if (!hasCategoryChange(value)) {
      ctx.addIssue({
        code: 'custom',
        message: RESTAURANT_ERRORS.EMPTY_CATEGORY_UPDATE,
      });
    }
  })
  .openapi('UpdateCategory');

export type UpdateCategoryDto = z.infer<typeof UpdateCategoryDto>;
