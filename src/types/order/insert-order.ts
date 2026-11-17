import { OrderStatus, PaymentStatus } from '../../enums';

export interface InsertOrderData {
  customerId: number;
  restaurantId: number;
  addressId: number;
  paymentMethodId: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  deliveryAddressSnapshot: Record<string, unknown>;
  serviceFees: string;
  totalAmount: string;
  placedAt: Date;
}

export interface InsertOrderItemData {
  itemId: number;
  itemName: string;
  quantity: number;
  unitPrice: string;
  totalPrice: string;
}
