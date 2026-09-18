import { OrderAddressSnapshotDto } from '../../dtos';
import { Cart } from '../../models';
import { InsertOrderItemData } from './insert-order';

export interface PlaceOrderPersistInput {
  customerId: number;
  restaurantId: number;
  addressId: number;
  paymentMethodId: number;
  cart: Cart;
  addressSnapshot: OrderAddressSnapshotDto;
  orderItems: InsertOrderItemData[];
  serviceFees: string;
  totalAmount: string;
}
