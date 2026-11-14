import { Menu } from '../../models';
import { CreateMenuInput, CreateMenuResult } from '../../types/menu';
import { menuService } from '../menu.service';
import { restaurantService } from './restaurant.service';

export class RestaurantMenuService {
  async createRestaurantMenu(input: CreateMenuInput): Promise<CreateMenuResult> {
    await restaurantService.getUserOwnedRestaurant(input.restaurantId, input.userId);

    return menuService.createMenu(input.restaurantId);
  }

  async getRestaurantMenus(restaurantId: number, userId: number): Promise<Menu[]> {
    await restaurantService.getUserOwnedRestaurant(restaurantId, userId);

    return menuService.listMenus(restaurantId);
  }

  async enableOwnedMenu(restaurantId: number, menuId: number, userId: number): Promise<Menu> {
    await restaurantService.getUserOwnedRestaurant(restaurantId, userId);

    return menuService.enableRestaurantMenu(restaurantId, menuId);
  }

  async disableOwnedMenu(restaurantId: number, menuId: number, userId: number): Promise<Menu> {
    await restaurantService.getUserOwnedRestaurant(restaurantId, userId);

    return menuService.disableRestaurantMenu(restaurantId, menuId);
  }

  async getOwnedRestaurantMenu(restaurantId: number, menuId: number, userId: number): Promise<Menu> {
    await restaurantService.getUserOwnedRestaurant(restaurantId, userId);

    return menuService.getRestaurantMenuDetail(restaurantId, menuId);
  }
}

export const restaurantMenuService = new RestaurantMenuService();
