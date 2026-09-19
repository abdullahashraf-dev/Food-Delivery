import { paymentMethodService } from '../../services/payment-method.service';
import { BaseOrderHandler } from './base-order.handler';
import { PlaceOrderContext } from './place-order-context';

/**
 * Validates that the selected payment method is active.
 * Delegates to paymentMethodService which throws if not found or inactive.
 *
 * Fills: nothing (validation-only — throws on failure)
 */
export class PaymentMethodHandler extends BaseOrderHandler {
  protected async process(ctx: PlaceOrderContext): Promise<void> {
    await paymentMethodService.getActiveById(ctx.input.paymentMethodId);
  }
}
