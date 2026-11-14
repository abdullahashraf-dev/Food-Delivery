import { MenuItem } from '../../models';
import {
  AddOwnedMenuItemInput,
  DisableOwnedMenuItemInput,
  EditOwnedMenuItemInput,
  EnableOwnedMenuItemInput,
  RemoveOwnedMenuItemInput,
} from '../../types/menu-item';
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

  async removeOwnedMenuItem(input: RemoveOwnedMenuItemInput): Promise<void> {
    await restaurantService.getRestaurantMenu(input.restaurantId, input.menuId, input.userId);

    await menuItemService.removeMenuItem(input);
  }

  async enableOwnedMenuItem(input: EnableOwnedMenuItemInput): Promise<MenuItem> {
    await restaurantService.getRestaurantMenu(input.restaurantId, input.menuId, input.userId);

    return menuItemService.enableMenuItem(input);
  }

  async disableOwnedMenuItem(input: DisableOwnedMenuItemInput): Promise<MenuItem> {
    await restaurantService.getRestaurantMenu(input.restaurantId, input.menuId, input.userId);

    return menuItemService.disableMenuItem(input);
  }
}

export const restaurantMenuItemService = new RestaurantMenuItemService();
