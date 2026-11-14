import { MenuItem } from '../../models';
import { AddOwnedMenuItemInput, EditOwnedMenuItemInput } from '../../types/menu-item';
import { menuItemService } from '../menu-item.service';
import { restaurantService } from './restaurant.service';

export class RestaurantMenuItemService {
  async addOwnedMenuItem(input: AddOwnedMenuItemInput): Promise<MenuItem> {
    await restaurantService.getRestaurantMenu(input.restaurantId, input.menuId, input.userId);

    return menuItemService.addMenuItem(input);
  }

  async editOwnedMenuItem(input: EditOwnedMenuItemInput): Promise<MenuItem> {
    await restaurantService.getRestaurantMenu(input.restaurantId, input.menuId, input.userId);

    return menuItemService.editMenuItem(input);
  }
}

export const restaurantMenuItemService = new RestaurantMenuItemService();
