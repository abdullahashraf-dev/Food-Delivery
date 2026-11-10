import { Menu } from '../models';
import { menuRepository } from '../repositories/menu.repository';
import { CreateMenuResult } from '../types/menu';

export class MenuService {
  async listMenus(restaurantId: number): Promise<Menu[]> {
    return menuRepository.findByRestaurantId(restaurantId);
  }

  async createMenu(restaurantId: number): Promise<CreateMenuResult> {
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
