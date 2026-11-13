import '../../docs/extend-zod';
import { z } from 'zod';
import { RESTAURANT_ERRORS } from '../../errors';
import { MenuParamsDto } from './menu.params.dto';

export const CategoryParamsDto = MenuParamsDto.extend({
  categoryId: z.coerce
    .number({ error: RESTAURANT_ERRORS.INVALID_CATEGORY_ID })
    .int(RESTAURANT_ERRORS.INVALID_CATEGORY_ID)
    .min(1, RESTAURANT_ERRORS.INVALID_CATEGORY_ID)
    .openapi({
      description: 'Category id',
      example: 1,
      param: { name: 'categoryId', in: 'path' },
    }),
});

export type CategoryParamsDto = z.infer<typeof CategoryParamsDto>;
