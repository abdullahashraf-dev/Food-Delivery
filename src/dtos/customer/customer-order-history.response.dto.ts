import '../../docs/extend-zod';
import { z } from 'zod';
import { OrderStatus, PaymentStatus } from '../../enums';

export const CustomerOrderHistoryItemDto = z
  .object({
    orderId: z.number().int().openapi({ example: 12 }),
    restaurantId: z.number().int().openapi({ example: 1 }),
    status: z
      .enum([
        OrderStatus.PENDING,
        OrderStatus.CONFIRMED,
        OrderStatus.PREPARING,
        OrderStatus.ON_THE_WAY,
        OrderStatus.DELIVERED,
        OrderStatus.CANCELED,
        OrderStatus.FAILED,
      ])
      .nullable()
      .openapi({ example: OrderStatus.DELIVERED }),
    paymentStatus: z
      .enum([
        PaymentStatus.PENDING,
        PaymentStatus.PAID,
        PaymentStatus.FAILED,
        PaymentStatus.REFUNDED,
      ])
      .nullable()
      .openapi({ example: PaymentStatus.PAID }),
    totalAmount: z.number().nullable().openapi({ example: 42.5 }),
    serviceFees: z.number().openapi({ example: 0 }),
    itemCount: z.number().int().openapi({ example: 3 }),
    placedAt: z.string().nullable().openapi({ example: '2026-09-12T08:10:00.000Z' }),
    createdAt: z.string().openapi({ example: '2026-09-12T08:10:00.000Z' }),
  })
  .openapi('CustomerOrderHistoryItem');

export const CustomerOrderHistoryResponseDto = z
  .object({
    customerId: z.number().int().openapi({ example: 1 }),
    orders: z.array(CustomerOrderHistoryItemDto),
    page: z.number().int().openapi({ example: 1 }),
    limit: z.number().int().openapi({ example: 10 }),
    total: z.number().int().openapi({ example: 3 }),
  })
  .openapi('CustomerOrderHistoryResponse');

export type CustomerOrderHistoryItemDto = z.infer<typeof CustomerOrderHistoryItemDto>;
export type CustomerOrderHistoryResponseDto = z.infer<typeof CustomerOrderHistoryResponseDto>;
