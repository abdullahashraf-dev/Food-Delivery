import { PlaceOrderContext } from './place-order-context';

export abstract class BaseOrderHandler {
  private next: BaseOrderHandler | null = null;
  setNext(handler: BaseOrderHandler): BaseOrderHandler {
    this.next = handler;
    return handler;
  }

  async handle(ctx: PlaceOrderContext): Promise<PlaceOrderContext> {
    await this.process(ctx);
    return this.next ? this.next.handle(ctx) : ctx;
  }

  protected abstract process(ctx: PlaceOrderContext): Promise<void>;
}
