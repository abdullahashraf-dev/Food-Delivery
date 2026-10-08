import {
  CustomerOrderHistoryItemDto,
  CustomerOrderHistoryResponseDto,
  DeactivateAccountResponseDto,
  RatingAndCommentsResponseDto,
  SetPreferredPaymentMethodResponseDto,
} from '../dtos';
import { DeactivateAccountResult } from '../types/customer';
import { ListCustomerOrdersResult, OrderListRow } from '../types/order';
import { SetPreferredPaymentMethodResult } from '../types/payment-method';
import { RatingAndCommentsResult } from '../types/rating';

const round = (value: number): number => Math.round(value * 100) / 100;

const toNumber = (value: string): number => round(Number(value));

const toCustomerOrderHistoryItem = (order: OrderListRow): CustomerOrderHistoryItemDto => ({
  orderId: order.orderId,
  restaurantId: order.restaurantId,
  status: order.status ?? null,
  paymentStatus: order.paymentStatus ?? null,
  totalAmount: toNumber(order.totalAmount),
  serviceFees: toNumber(order.serviceFees) ?? 0,
  itemCount: order.itemCount ?? 0,
  placedAt: order.placedAt ? order.placedAt.toISOString() : null,
  createdAt: order.createdAt.toISOString(),
});

export const toCustomerOrderHistory = (
  input: ListCustomerOrdersResult,
): CustomerOrderHistoryResponseDto => ({
  customerId: input.customerId,
  orders: input.orders.map(toCustomerOrderHistoryItem),
  page: input.page,
  limit: input.limit,
  total: input.total,
});

export const toDeactivateAccount = (
  input: DeactivateAccountResult,
): DeactivateAccountResponseDto => ({
  customerId: input.customerId,
  isActive: input.isActive,
});

export const toRatingAndComments = (
  input: RatingAndCommentsResult,
): RatingAndCommentsResponseDto => ({
  ratingId: input.ratingId,
  customerId: input.customerId,
  orderId: input.orderId,
  restaurantId: input.restaurantId,
  rating: input.rating,
  comment: input.comment,
  createdAt: input.createdAt.toISOString(),
  created: input.created,
});

export const toSetPreferredPaymentMethod = (
  input: SetPreferredPaymentMethodResult,
): SetPreferredPaymentMethodResponseDto => ({
  customerId: input.customerId,
  paymentMethodId: input.paymentMethodId,
  methodName: input.methodName,
  alreadyPreferred: input.alreadyPreferred,
});
