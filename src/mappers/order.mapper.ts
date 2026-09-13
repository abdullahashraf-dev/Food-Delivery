import { OrderAddressSnapshotDto, OrderDetailsResponseDto } from '../dtos';
import { OrderStatus, PaymentStatus } from '../enums';
import { Order } from '../models';

export interface OrderLineSnapshot {
  itemId: number;
  itemName: string;
  quantity: number;
  unitPrice: string;
  totalPrice: string;
}

const toAddressSnapshot = (snapshot: Record<string, unknown>): OrderAddressSnapshotDto => ({
  addressId: Number(snapshot.addressId),
  label: snapshot.label == null ? null : String(snapshot.label),
  city: String(snapshot.city ?? ''),
  area: String(snapshot.area ?? ''),
  street: String(snapshot.street ?? ''),
  building: snapshot.building == null ? null : String(snapshot.building),
  floor: snapshot.floor == null ? null : String(snapshot.floor),
});

export const toOrderDetailsResponse = (
  order: Order,
  items: OrderLineSnapshot[],
): OrderDetailsResponseDto => ({
  orderId: order.orderId,
  restaurantId: order.restaurantId,
  status: order.status ?? OrderStatus.PENDING,
  paymentStatus: order.paymentStatus ?? PaymentStatus.PENDING,
  serviceFees: Number(order.serviceFees),
  totalAmount: Number(order.totalAmount),
  placedAt: order.placedAt ? order.placedAt.toISOString() : null,
  address: toAddressSnapshot(order.deliveryAddressSnapshot ?? {}),
  items: items.map((item) => ({
    itemId: item.itemId,
    name: item.itemName,
    quantity: item.quantity,
    unitPrice: Number(item.unitPrice),
    totalPrice: Number(item.totalPrice),
  })),
});
