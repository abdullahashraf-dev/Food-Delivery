import { Menu } from '../../models';
import { menuService } from '../menu.service';
import { restaurantService } from '../restaurant/restaurant.service';

export class CustomerRestaurantService {
  async getEnabledMenu(restaurantId: number): Promise<Menu> {
    await restaurantService.getActiveRestaurantById(restaurantId);

    return menuService.getEnabledMenu(restaurantId);
  }
}

export const customerRestaurantService = new CustomerRestaurantService();
