import {
  OrderSummaryResponseDto,
  RestaurantOrderHistoryItemDto,
  RestaurantOrderHistoryResponseDto,
} from '../dtos';
import { CartItemResponse, OrderListRow } from '../repositories';
import { toCartItemResponse } from './cart.mapper';

const round = (value: number): number => Math.round(value * 100) / 100;
const SERVICE_FEES = 0;

const toNumber = (value: string | null | undefined): number | null =>
  value == null || value === '' ? null : round(Number(value));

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

export const toRestaurantOrderHistory = (input: {
  restaurantId: number;
  orders: OrderListRow[];
  page: number;
  limit: number;
  total: number;
}): RestaurantOrderHistoryResponseDto => ({
  restaurantId: input.restaurantId,
  orders: input.orders.map(toRestaurantOrderHistoryItem),
  page: input.page,
  limit: input.limit,
  total: input.total,
});
