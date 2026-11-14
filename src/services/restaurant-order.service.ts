import { OrderStatus } from '../enums';
import { AppError, RESTAURANT_ERRORS } from '../errors';
import { Order } from '../models';
import { ListRestaurantOrdersQuery, ListRestaurantOrdersResult } from '../types/order';
import { orderService } from './order.service';
import { restaurantService } from './restaurant/restaurant.service';

export class RestaurantOrderService {
  async listOrders(
    restaurantId: number,
    query: ListRestaurantOrdersQuery,
    userId: number,
  ): Promise<ListRestaurantOrdersResult> {
    await this.requireOwnedRestaurant(restaurantId, userId);

    return orderService.listForRestaurant(restaurantId, query);
  }

  async cancelOrder(
    restaurantId: number,
    orderId: number,
    userId: number,
    reason?: string,
  ): Promise<Order> {
    await this.requireOwnedRestaurant(restaurantId, userId);

    return orderService.cancelByRestaurant(restaurantId, orderId, reason);
  }

  async updateOrderStatus(
    restaurantId: number,
    orderId: number,
    userId: number,
    status: OrderStatus,
  ): Promise<Order> {
    await this.requireOwnedRestaurant(restaurantId, userId);

    return orderService.updateRestaurantOrderStatus(restaurantId, orderId, status);
  }

  private async requireOwnedRestaurant(restaurantId: number, userId: number): Promise<void> {
    const restaurant = await restaurantService.getById(restaurantId);

    if (restaurant.userId !== userId) {
      throw AppError.forbidden(RESTAURANT_ERRORS.NOT_OWNER);
    }
  }
}

export const restaurantOrderService = new RestaurantOrderService();
