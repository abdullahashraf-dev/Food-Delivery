import { OrderStatus, PaymentStatus } from '../../src/enums';
import type { OrderListRow } from '../../src/types/order';

type OrderListRowOverrides = Partial<
  Omit<OrderListRow, 'placedAt' | 'status' | 'paymentStatus' | 'totalAmount' | 'serviceFees'>
> & {
  placedAt?: Date | null;
  status?: OrderStatus | null;
  paymentStatus?: PaymentStatus | null;
  totalAmount?: string | null;
  serviceFees?: string | null;
};

export const orderListRow = (overrides: OrderListRowOverrides = {}): OrderListRow =>
  ({
    orderId: 12,
    restaurantId: 1,
    customerId: 4,
    status: OrderStatus.DELIVERED,
    paymentStatus: PaymentStatus.PAID,
    totalAmount: '42.50',
    serviceFees: '1.50',
    itemCount: 3,
    placedAt: new Date('2026-09-12T08:10:00.000Z'),
    createdAt: new Date('2026-09-12T08:10:00.000Z'),
    ...overrides,
  }) as OrderListRow;
