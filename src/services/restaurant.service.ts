import { Order, Restaurant } from '../models';
import { orderService } from './order.service';
import { requireActiveRestaurant, requireRestaurant } from './require-restaurant';

export class RestaurantService {
  async getById(restaurantId: number): Promise<Restaurant> {
    return requireRestaurant(restaurantId);
  }

  async getActiveRestaurantById(restaurantId: number): Promise<Restaurant> {
    return requireActiveRestaurant(restaurantId);
  }

  async cancelOrder(restaurantId: number, orderId: number, reason?: string): Promise<Order> {
    return orderService.cancelByRestaurant(restaurantId, orderId, reason);
  }
}

export const restaurantService = new RestaurantService();
