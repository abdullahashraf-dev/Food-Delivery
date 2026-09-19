import { toMoney } from '../../shared/money';
import { InsertOrderItemData } from '../../types/order';
import { BaseOrderHandler } from './base-order.handler';
import { PlaceOrderContext } from './place-order-context';

/**
 * Computes order totals and builds the order item list from validated cart items.
 *
 * Fills: ctx.serviceFees, ctx.totalAmount, ctx.orderItems
 */
export class OrderCalculationHandler extends BaseOrderHandler {
  protected async process(ctx: PlaceOrderContext): Promise<void> {
    const items = ctx.items!;

    ctx.serviceFees = toMoney(0);
    ctx.totalAmount = toMoney(items.reduce((sum, item) => sum + item.totalPrice, 0));
    ctx.orderItems = this.buildOrderItems(ctx);
  }

  private buildOrderItems(ctx: PlaceOrderContext): InsertOrderItemData[] {
    return ctx.items!.map((item) => ({
      itemId: item.itemId,
      itemName: item.name,
      quantity: item.quantity,
      unitPrice: toMoney(item.unitPrice),
      totalPrice: toMoney(item.totalPrice),
    }));
  }
}
