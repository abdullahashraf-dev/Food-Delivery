import {
  CustomerOrderHistoryItemDto,
  CustomerOrderHistoryResponseDto,
  ActivateAccountResponseDto,
  CustomerProfileResponseDto,
  DeactivateAccountResponseDto,
  SetPreferredPaymentMethodResponseDto,
} from '../dtos';
import { ActivateAccountResult, CustomerProfile, DeactivateAccountResult } from '../types/customer';
import { ListCustomerOrdersResult, OrderListRow } from '../types/order';
import { SetPreferredPaymentMethodResult } from '../types/payment-method';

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

export const toCustomerProfile = (input: CustomerProfile): CustomerProfileResponseDto => ({
  customerId: input.customerId,
  fullName: input.fullName,
  phoneNumber: input.phoneNumber,
  email: input.email,
  phoneVerified: input.phoneVerified,
  isActive: input.isActive,
});

export const toActivateAccount = (input: ActivateAccountResult): ActivateAccountResponseDto => ({
  customerId: input.customerId,
  isActive: input.isActive,
});

export const toDeactivateAccount = (
  input: DeactivateAccountResult,
): DeactivateAccountResponseDto => ({
  customerId: input.customerId,
  isActive: input.isActive,
});

export const toSetPreferredPaymentMethod = (
  input: SetPreferredPaymentMethodResult,
): SetPreferredPaymentMethodResponseDto => ({
  customerId: input.customerId,
  paymentMethodId: input.paymentMethodId,
  methodName: input.methodName,
  alreadyPreferred: input.alreadyPreferred,
});
