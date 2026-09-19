import { AddressHandler } from './address.handler';
import { BaseOrderHandler } from './base-order.handler';
import { CartHandler } from './cart.handler';
import { OrderCalculationHandler } from './order-calculation.handler';
import { PaymentMethodHandler } from './payment-method.handler';
import { RestaurantHandler } from './restaurant.handler';

export { BaseOrderHandler } from './base-order.handler';
export { PlaceOrderContext } from './place-order-context';

/**
 * Assembles and returns the place-order handler chain.
 *
 * Chain order:
 *   Cart → Restaurant → Address → PaymentMethod → OrderCalculation
 *
 * A new chain instance is created per request so handlers remain stateless.
 */
export function buildPlaceOrderChain(): BaseOrderHandler {
  const cart = new CartHandler();
  const restaurant = new RestaurantHandler();
  const address = new AddressHandler();
  const payment = new PaymentMethodHandler();
  const calculation = new OrderCalculationHandler();

  cart.setNext(restaurant).setNext(address).setNext(payment).setNext(calculation);

  return cart;
}
