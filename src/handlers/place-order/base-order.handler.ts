import { PlaceOrderContext } from './place-order-context';

/**
 * Abstract base for all place-order handlers.
 *
 * Each concrete handler overrides `process()` to perform its step and
 * mutate the context. Control is automatically forwarded to the next
 * handler in the chain (if any) after `process()` completes.
 *
 * Usage:
 *   cartHandler.setNext(restaurantHandler).setNext(addressHandler)...
 */
export abstract class BaseOrderHandler {
  private next: BaseOrderHandler | null = null;

  /**
   * Appends `handler` as the next link in the chain and returns it,
   * enabling fluent chaining: a.setNext(b).setNext(c)
   */
  setNext(handler: BaseOrderHandler): BaseOrderHandler {
    this.next = handler;
    return handler;
  }

  /**
   * Runs this handler's step then forwards to the next handler.
   * Throws if `process()` throws — no swallowing.
   */
  async handle(ctx: PlaceOrderContext): Promise<PlaceOrderContext> {
    await this.process(ctx);
    return this.next ? this.next.handle(ctx) : ctx;
  }

  /**
   * Implement the handler's specific logic here.
   * Mutate `ctx` to pass data forward.
   */
  protected abstract process(ctx: PlaceOrderContext): Promise<void>;
}
