import {
  OrderAddressSnapshotDto,
  OrderDetailsResponseDto,
  OrderSummaryResponseDto,
  RestaurantOrderHistoryItemDto,
  RestaurantOrderHistoryResponseDto,
  TrackOrderStatusResponseDto,
} from '../dtos';
import { OrderStatus, PaymentStatus } from '../enums';
import { Order, OrderItem } from '../models';
import { CartItemResponse } from '../types/cart';
import { InsertOrderItemData, ListRestaurantOrdersResult, OrderListRow } from '../types/order';
import { toCartItemResponse } from './cart.mapper';

const round = (value: number): number => Math.round(value * 100) / 100;
const SERVICE_FEES = 0;

const toNumber = (value: string | null | undefined): number | null =>
  value == null || value === '' ? null : round(Number(value));

const toAddressSnapshot = (snapshot: Record<string, unknown>): OrderAddressSnapshotDto => ({
  addressId: Number(snapshot.addressId),
  label: snapshot.label == null ? null : String(snapshot.label),
  city: String(snapshot.city ?? ''),
  area: String(snapshot.area ?? ''),
  street: String(snapshot.street ?? ''),
  building: snapshot.building == null ? null : String(snapshot.building),
  floor: snapshot.floor == null ? null : String(snapshot.floor),
});

export const toTrackOrderStatus = (order: Order): TrackOrderStatusResponseDto => ({
  orderId: order.orderId,
  status: order.status ?? OrderStatus.PENDING,
  paymentStatus: order.paymentStatus ?? PaymentStatus.PENDING,
  updatedAt: order.updatedAt ? order.updatedAt.toISOString() : null,
});

export const toOrderSummary = (lines: CartItemResponse[]): OrderSummaryResponseDto => {
  const items = lines.map(toCartItemResponse);
  const subtotal = round(items.reduce((sum, item) => sum + item.totalPrice, 0));
  const serviceFees = SERVICE_FEES;

  return {
    restaurantId: lines[0].restaurantId,
    items,
    subtotal,
    serviceFees,
    totalAmount: round(subtotal + serviceFees),
  };
};

const toRestaurantOrderHistoryItem = (order: OrderListRow): RestaurantOrderHistoryItemDto => ({
  orderId: order.orderId,
  status: order.status ?? null,
  paymentStatus: order.paymentStatus ?? null,
  totalAmount: toNumber(order.totalAmount),
  serviceFees: toNumber(order.serviceFees) ?? 0,
  itemCount: Number(order.itemCount ?? 0),
  placedAt: order.placedAt ? order.placedAt.toISOString() : null,
  createdAt: order.createdAt.toISOString(),
});

export const toRestaurantOrderHistory = (
  input: ListRestaurantOrdersResult,
): RestaurantOrderHistoryResponseDto => ({
  restaurantId: input.restaurantId,
  orders: input.orders.map(toRestaurantOrderHistoryItem),
  page: input.page,
  limit: input.limit,
  total: input.total,
});

export const toOrderItemInputs = (items: OrderItem[] | undefined): InsertOrderItemData[] =>
  (items ?? []).map((item) => ({
    itemId: item.itemId,
    itemName: item.itemName,
    quantity: item.quantity,
    unitPrice: item.unitPrice,
    totalPrice: item.totalPrice,
  }));

export const toOrderDetailsResponse = (
  order: Order,
  items: InsertOrderItemData[],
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
