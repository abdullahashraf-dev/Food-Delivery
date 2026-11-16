import { Menu } from '../../models';
import { SearchRestaurantsQuery, SearchRestaurantsResult } from '../../types/customer-restaurant';
import { toPaginationParams } from '../../types/shared';
import { menuService } from '../menu.service';
import { restaurantService } from '../restaurant/restaurant.service';

export class CustomerRestaurantService {
  async getEnabledMenu(restaurantId: number): Promise<Menu> {
    await restaurantService.getActiveRestaurantById(restaurantId);

    return menuService.getEnabledMenu(restaurantId);
  }

  async searchRestaurants(query: SearchRestaurantsQuery): Promise<SearchRestaurantsResult> {
    const page = await restaurantService.findActiveRestaurantsWithEnabledMenu({
      name: query.name,
      ...toPaginationParams(query),
    });

    return {
      restaurants: page.rows,
      page: query.page,
      limit: query.limit,
      total: page.total,
    };
  }
}

export const customerRestaurantService = new CustomerRestaurantService();
