import { OrderStatus } from '../enums';
import { Order } from '../models';
import { ListRestaurantOrdersQuery, ListRestaurantOrdersResult } from '../types/order';
import { orderService } from './order.service';
import { restaurantService } from './restaurant.service';

export class RestaurantOrderService {
  async listOrders(
    restaurantId: number,
    query: ListRestaurantOrdersQuery,
  ): Promise<ListRestaurantOrdersResult> {
    await restaurantService.getById(restaurantId);

    return orderService.listForRestaurant(restaurantId, query);
  }

  async cancelOrder(restaurantId: number, orderId: number, reason?: string): Promise<Order> {
    await restaurantService.getById(restaurantId);

    return orderService.cancelByRestaurant(restaurantId, orderId, reason);
  }

  async updateOrderStatus(
    restaurantId: number,
    orderId: number,
    status: OrderStatus,
  ): Promise<Order> {
    await restaurantService.getById(restaurantId);

    return orderService.updateRestaurantOrderStatus(restaurantId, orderId, status);
  }
}

export const restaurantOrderService = new RestaurantOrderService();
