import '../../docs/extend-zod';
import { z } from 'zod';
import { OrderStatus, PaymentStatus } from '../../enums';

const orderStatusValues = [
  OrderStatus.PENDING,
  OrderStatus.CONFIRMED,
  OrderStatus.PREPARING,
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

export const TrackOrderStatusResponseDto = z
  .object({
    orderId: z.number().int().openapi({ example: 1 }),
    status: z.enum(orderStatusValues).openapi({ example: OrderStatus.PREPARING }),
    paymentStatus: z.enum(paymentStatusValues).openapi({ example: PaymentStatus.PENDING }),
    updatedAt: z.iso.datetime().nullable().openapi({ example: '2026-10-07T12:00:00.000Z' }),
  })
  .openapi('TrackOrderStatusResponse');

export type TrackOrderStatusResponseDto = z.infer<typeof TrackOrderStatusResponseDto>;
