import '../../docs/extend-zod';
import { z } from 'zod';

export const CategoryResponseDto = z
  .object({
    categoryId: z.number().int().openapi({ example: 1 }),
    menuId: z.number().int().openapi({ example: 4 }),
    title: z.string().nullable().openapi({ example: 'Sandwiches' }),
    isActive: z.boolean().openapi({ example: true }),
    createdAt: z.string().openapi({ example: '2026-10-27T10:00:00.000Z' }),
  })
  .openapi('CategoryResponse');

export type CategoryResponseDto = z.infer<typeof CategoryResponseDto>;

export const CategoryListResponseDto = z.array(CategoryResponseDto).openapi('CategoryListResponse');
