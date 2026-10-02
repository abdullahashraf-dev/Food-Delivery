import { addressService } from '../../services/address.service';
import { BaseOrderHandler } from './base-order.handler';
import { PlaceOrderContext } from './place-order-context';

export class AddressHandler extends BaseOrderHandler {
  protected async process(ctx: PlaceOrderContext): Promise<void> {
    ctx.address = await addressService.getCustomerAddressById(ctx.customerId, ctx.input.addressId);
  }
}
