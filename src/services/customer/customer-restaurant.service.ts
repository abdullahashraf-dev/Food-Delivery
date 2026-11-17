import { Menu } from '../../models';
import {
  RecommendedRestaurantsQuery,
  RecommendedRestaurantsResult,
  SearchMenuItemsQuery,
  SearchMenuItemsResult,
  SearchRestaurantsQuery,
  SearchRestaurantsResult,
  TopRatedRestaurantsQuery,
  TopRatedRestaurantsResult,
} from '../../types/customer-restaurant';
import { toPaginationParams } from '../../types/shared';
import { menuItemService } from '../menu-item.service';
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

  async searchMenuItems(query: SearchMenuItemsQuery): Promise<SearchMenuItemsResult> {
    const menu = await restaurantService.getEnabledMenuOfActiveRestaurant(query.restaurantId);
    const page = await menuItemService.searchAvailableItems({
      restaurantId: query.restaurantId,
      menuId: menu.menuId,
      name: query.name,
      ...toPaginationParams(query),
    });

    return {
      items: page.rows,
      page: query.page,
      limit: query.limit,
      total: page.total,
    };
  }

  async getTopRatedRestaurants(query: TopRatedRestaurantsQuery): Promise<TopRatedRestaurantsResult> {
    const page = await restaurantService.getTopRatedRestaurants(toPaginationParams(query));

    return {
      restaurants: page.rows,
      page: query.page,
      limit: query.limit,
      total: page.total,
    };
  }

  async getRecommendedRestaurants(query: RecommendedRestaurantsQuery): Promise<RecommendedRestaurantsResult> {
    const page = await restaurantService.getTopRatedRestaurants({ skip: 0, take: query.limit });

    return {
      restaurants: page.rows,
      limit: query.limit,
    };
  }
}

export const customerRestaurantService = new CustomerRestaurantService();
