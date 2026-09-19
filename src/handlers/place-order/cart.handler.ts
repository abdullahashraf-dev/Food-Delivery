import { AppError, ORDER_ERRORS } from '../../errors';
import { cartService } from '../../services/cart.service';
import { BaseOrderHandler } from './base-order.handler';
import { PlaceOrderContext } from './place-order-context';

/**
 * Fetches the customer's cart and validates:
 *   - Cart exists and has items
 *   - All items are available
 *
 * Single-restaurant constraint is guaranteed at cart-add time, so it is not re-checked here.
 *
 * Fills: ctx.cart, ctx.items, ctx.restaurantId
 */
export class CartHandler extends BaseOrderHandler {
  protected async process(ctx: PlaceOrderContext): Promise<void> {
    const cartWithItems = await cartService.getCartWithItemsByCustomerId(ctx.customerId);

    if (!cartWithItems) {
      throw AppError.badRequest(ORDER_ERRORS.EMPTY_CART);
    }

    const hasUnavailableItems = cartWithItems.items.some((item) => !item.isAvailable);
    if (hasUnavailableItems) {
      throw AppError.badRequest(ORDER_ERRORS.ITEMS_UNAVAILABLE);
    }

    ctx.cart = cartWithItems.cart;
    ctx.items = cartWithItems.items;
    ctx.restaurantId = cartWithItems.items[0].restaurantId;
  }
}
