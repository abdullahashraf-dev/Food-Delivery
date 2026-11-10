import { AppError, RESTAURANT_ERRORS } from '../errors';
import { menuRepository } from '../repositories/menu.repository';
import { CreateMenuResult } from '../types/menu';

export class MenuService {
  async createMenu(restaurantId: number): Promise<CreateMenuResult> {
    const existingMenu = await menuRepository.findMenuByRestaurantId(restaurantId);

    if (existingMenu) {
      throw AppError.conflict(RESTAURANT_ERRORS.MENU_ALREADY_EXISTS);
    }

    const menu = await menuRepository.insertMenu({
      restaurantId,
      isActive: false,
    });

    return {
      menuId: menu.menuId,
      restaurantId: menu.restaurantId,
      isActive: menu.isActive,
      createdAt: menu.createdAt,
    };
  }
}

export const menuService = new MenuService();
