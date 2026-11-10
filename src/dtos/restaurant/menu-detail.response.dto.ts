import '../../docs/extend-zod';
import { z } from 'zod';

export const MenuItemResponseDto = z
  .object({
    itemId: z.number().int().openapi({ example: 10 }),
    name: z.string().openapi({ example: 'Falafel' }),
    description: z.string().nullable().openapi({ example: 'Crispy falafel sandwich' }),
    price: z.string().openapi({ example: '12.50' }),
    imagePath: z.string().openapi({ example: 'https://cdn.example.com/falafel.png' }),
    notes: z.string().nullable().openapi({ example: null }),
    isAvailable: z.boolean().openapi({ example: false }),
  })
  .openapi('MenuItemResponse');

export const MenuCategoryResponseDto = z
  .object({
    categoryId: z.number().int().openapi({ example: 1 }),
    title: z.string().nullable().openapi({ example: 'Sandwiches' }),
    isActive: z.boolean().openapi({ example: true }),
    items: z.array(MenuItemResponseDto),
  })
  .openapi('MenuCategoryResponse');

export const MenuDetailResponseDto = z
  .object({
    menuId: z.number().int().openapi({ example: 4 }),
    restaurantId: z.number().int().openapi({ example: 7 }),
    isActive: z.boolean().openapi({ example: true }),
    createdAt: z.string().openapi({ example: '2026-10-27T10:00:00.000Z' }),
    categories: z.array(MenuCategoryResponseDto),
  })
  .openapi('MenuDetailResponse');

export type MenuItemResponseDto = z.infer<typeof MenuItemResponseDto>;
export type MenuCategoryResponseDto = z.infer<typeof MenuCategoryResponseDto>;
export type MenuDetailResponseDto = z.infer<typeof MenuDetailResponseDto>;
