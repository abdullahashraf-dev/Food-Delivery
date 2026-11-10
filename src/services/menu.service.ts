import { AppError, RESTAURANT_ERRORS } from '../errors';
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

  async enableRestaurantMenu(restaurantId: number, menuId: number): Promise<Menu> {
    const menu = await this.getRestaurantMenu(restaurantId, menuId);

    if (menu.isActive) {
      return menu;
    }

    await menuRepository.enableRestaurantMenu(restaurantId, menuId);
    menu.isActive = true;

    return menu;
  }

  async disableRestaurantMenu(restaurantId: number, menuId: number): Promise<Menu> {
    const menu = await this.getRestaurantMenu(restaurantId, menuId);

    if (!menu.isActive) {
      return menu;
    }

    await menuRepository.disableRestaurantMenu(restaurantId, menuId);
    menu.isActive = false;

    return menu;
  }

  private async getRestaurantMenu(restaurantId: number, menuId: number): Promise<Menu> {
    const menu = await menuRepository.findById(menuId);

    if (!menu || menu.restaurantId !== restaurantId) {
      throw AppError.notFound(RESTAURANT_ERRORS.MENU_NOT_FOUND);
    }

    return menu;
  }
}

export const menuService = new MenuService();
