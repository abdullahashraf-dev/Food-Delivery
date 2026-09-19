import { restaurantService } from '../../services/restaurant.service';
import { BaseOrderHandler } from './base-order.handler';
import { PlaceOrderContext } from './place-order-context';

/**
 * Validates that the restaurant derived from the cart is active and accepting orders.
 * Delegates to restaurantService which throws if the restaurant is not found or inactive.
 *
 * Fills: nothing (validation-only — throws on failure)
 */
export class RestaurantHandler extends BaseOrderHandler {
  protected async process(ctx: PlaceOrderContext): Promise<void> {
    await restaurantService.getActiveRestaurantById(ctx.restaurantId!);
  }
}
