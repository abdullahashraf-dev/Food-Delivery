import { paymentMethodService } from '../../services/payment-method.service';
import { BaseOrderHandler } from './base-order.handler';
import { PlaceOrderContext } from './place-order-context';

export class PaymentMethodHandler extends BaseOrderHandler {
  protected async process(ctx: PlaceOrderContext): Promise<void> {
    await paymentMethodService.getActivePaymentMethodById(ctx.input.paymentMethodId);
  }
}
