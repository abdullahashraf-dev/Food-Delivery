import '../../docs/extend-zod';
import { z } from 'zod';

export const CreatedMenuItemCategoryDto = z
  .object({
    categoryId: z.number().int().openapi({ example: 1 }),
    title: z.string().openapi({ example: 'Sandwiches' }),
    isActive: z.boolean().openapi({ example: true }),
  })
  .openapi('CreatedMenuItemCategory');

export const CreatedMenuItemResponseDto = z
  .object({
    itemId: z.number().int().openapi({ example: 10 }),
    restaurantId: z.number().int().openapi({ example: 7 }),
    name: z.string().openapi({ example: 'Falafel' }),
    description: z.string().nullable().openapi({ example: 'Crispy falafel sandwich' }),
    price: z.string().openapi({ example: '12.50' }),
    imagePath: z.string().openapi({ example: 'https://cdn.example.com/falafel.png' }),
    notes: z.string().nullable().openapi({ example: null }),
    isAvailable: z.boolean().openapi({ example: true }),
    createdAt: z.string().openapi({ example: '2026-10-27T10:00:00.000Z' }),
    categories: z.array(CreatedMenuItemCategoryDto),
  })
  .openapi('CreatedMenuItem');

export type CreatedMenuItemCategoryDto = z.infer<typeof CreatedMenuItemCategoryDto>;
export type CreatedMenuItemResponseDto = z.infer<typeof CreatedMenuItemResponseDto>;
