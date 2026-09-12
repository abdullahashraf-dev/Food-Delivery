import { AppError, ORDER_ERRORS, RESTAURANT_ERRORS } from '../errors';
import { OrderStatus } from '../enums';
import {
  CartItemResponse,
  OrderListRow,
  orderRepository,
  restaurantRepository,
} from '../repositories';
import { cartService } from './cart.service';

export class OrderService {
  async getSummary(guestToken: string): Promise<CartItemResponse[]> {
    const { items } = await cartService.viewCart(guestToken);

    if (items.length === 0) {
      throw AppError.unprocessable(ORDER_ERRORS.CART_EMPTY);
    }

    return items;
  }

  async listForRestaurant(
    restaurantId: number,
    query: { status?: OrderStatus; page: number; limit: number },
  ): Promise<{
    restaurantId: number;
    orders: OrderListRow[];
    page: number;
    limit: number;
    total: number;
  }> {
    const restaurant = await restaurantRepository.findById(restaurantId);
    if (!restaurant) {
      throw AppError.notFound(RESTAURANT_ERRORS.NOT_FOUND);
    }

    const { rows, total } = await orderRepository.findByRestaurantId({
      restaurantId,
      status: query.status,
      skip: (query.page - 1) * query.limit,
      take: query.limit,
    });

    return {
      restaurantId,
      orders: rows,
      page: query.page,
      limit: query.limit,
      total,
    };
  }
}

export const orderService = new OrderService();
