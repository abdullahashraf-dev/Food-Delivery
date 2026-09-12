import { AppError, ORDER_ERRORS } from '../errors';
import { CartItemResponse } from '../repositories';
import { cartService } from './cart.service';

export class OrderService {
  async getSummary(guestToken: string): Promise<CartItemResponse[]> {
    const { items } = await cartService.viewCart(guestToken);

    if (items.length === 0) {
      throw AppError.unprocessable(ORDER_ERRORS.CART_EMPTY);
    }

    return items;
  }
}

export const orderService = new OrderService();
