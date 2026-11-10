import '../../docs/extend-zod';
import { z } from 'zod';

export const MenuResponseDto = z
  .object({
    menuId: z.number().int().openapi({ example: 1 }),
    restaurantId: z.number().int().openapi({ example: 1 }),
    isActive: z.boolean().openapi({ example: true }),
    createdAt: z.string().openapi({ example: '2026-10-27T10:00:00.000Z' }),
  })
  .openapi('MenuResponse');

export type MenuResponseDto = z.infer<typeof MenuResponseDto>;

export const MenuListResponseDto = z.array(MenuResponseDto).openapi('MenuListResponse');

export type MenuListResponseDto = z.infer<typeof MenuListResponseDto>;
