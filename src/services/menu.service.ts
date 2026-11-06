import { AppError, RESTAURANT_ERRORS } from '../errors';
import { menuRepository } from '../repositories/menu.repository';
import { CreateMenuInput, CreateMenuResult } from '../types/menu';
import { restaurantService } from './restaurant.service';

export class MenuService {
  async createMenu(input: CreateMenuInput): Promise<CreateMenuResult> {
    const restaurant = await restaurantService.getById(input.restaurantId);

    if (restaurant.userId !== input.userId) {
      throw AppError.forbidden(RESTAURANT_ERRORS.NOT_OWNER);
    }

    const existingMenu = await menuRepository.findMenuByRestaurantId(input.restaurantId);

    if (existingMenu) {
      throw AppError.conflict(RESTAURANT_ERRORS.MENU_ALREADY_EXISTS);
    }

    const menu = await menuRepository.insertMenu({
      restaurantId: input.restaurantId,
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
