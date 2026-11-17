import '../../docs/extend-zod';
import { z } from 'zod';
import { MenuItemResponseDto } from './menu-detail.response.dto';

export const MenuItemSearchResponseDto = z
  .object({
    items: z.array(MenuItemResponseDto),
    page: z.number().int().openapi({ example: 1 }),
    limit: z.number().int().openapi({ example: 15 }),
    total: z.number().int().openapi({ example: 1 }),
  })
  .openapi('MenuItemSearchResponse');

export type MenuItemSearchResponseDto = z.infer<typeof MenuItemSearchResponseDto>;
