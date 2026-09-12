import '../../docs/extend-zod';
import { z } from 'zod';
import { OrderStatus, PaymentStatus, TransactionStatus } from '../../enums';

const orderStatusValues = [
  OrderStatus.PENDING,
  OrderStatus.CONFIRMED,
  OrderStatus.ON_THE_WAY,
  OrderStatus.DELIVERED,
  OrderStatus.CANCELED,
  OrderStatus.FAILED,
] as const;

const paymentStatusValues = [
  PaymentStatus.PENDING,
  PaymentStatus.PAID,
  PaymentStatus.FAILED,
  PaymentStatus.REFUNDED,
] as const;

const transactionStatusValues = [
  TransactionStatus.INITIATED,
  TransactionStatus.PENDING,
  TransactionStatus.PAID,
  TransactionStatus.FAILED,
  TransactionStatus.CANCELLED,
  TransactionStatus.REFUNDED,
  TransactionStatus.PARTIALLY_REFUNDED,
  TransactionStatus.EXPIRED,
] as const;

export const OrderAddressSnapshotDto = z
  .object({
    addressId: z.number().int().openapi({ example: 1 }),
    label: z.string().nullable().openapi({ example: 'Home' }),
    city: z.string().openapi({ example: 'Ramallah' }),
    area: z.string().openapi({ example: 'Al-Masyoun' }),
    street: z.string().openapi({ example: 'Main Street' }),
    building: z.string().nullable().openapi({ example: '12' }),
    floor: z.string().nullable().openapi({ example: '3' }),
  })
  .openapi('OrderAddressSnapshot');

export const OrderItemResponseDto = z
  .object({
    itemId: z.number().int().openapi({ example: 1 }),
    name: z.string().openapi({ example: 'Classic Smash' }),
    quantity: z.number().int().openapi({ example: 2 }),
    unitPrice: z.number().openapi({ example: 28 }),
    totalPrice: z.number().openapi({ example: 56 }),
  })
  .openapi('OrderItemResponse');


export const OrderDetailsResponseDto = z
  .object({
    orderId: z.number().int().openapi({ example: 1 }),
    restaurantId: z.number().int().openapi({ example: 1 }),
    status: z.enum(orderStatusValues).openapi({ example: OrderStatus.PENDING }),
    paymentStatus: z.enum(paymentStatusValues).openapi({ example: PaymentStatus.PENDING }),
    serviceFees: z.number().openapi({ example: 0 }),
    totalAmount: z.number().openapi({ example: 56 }),
    placedAt: z.iso.datetime().nullable().openapi({ example: '2026-09-12T01:00:00.000Z' }),
    address: OrderAddressSnapshotDto,
    items: z.array(OrderItemResponseDto),
  })
  .openapi('OrderDetailsResponse');

export type OrderAddressSnapshotDto = z.infer<typeof OrderAddressSnapshotDto>;
export type OrderItemResponseDto = z.infer<typeof OrderItemResponseDto>;
export type OrderDetailsResponseDto = z.infer<typeof OrderDetailsResponseDto>;
