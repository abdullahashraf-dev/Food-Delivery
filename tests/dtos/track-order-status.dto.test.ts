import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { OrderDetailsParamsDto } from '../../src/dtos/order/order-details-params.dto';
import { TrackOrderStatusResponseDto } from '../../src/dtos/order/track-order-status.response.dto';
import { OrderStatus, PaymentStatus } from '../../src/enums';
import { ORDER_ERRORS } from '../../src/errors';

describe('OrderDetailsParamsDto (track order status)', () => {
  it('coerces a numeric path param', () => {
    assert.deepEqual(OrderDetailsParamsDto.parse({ orderId: '3' }), { orderId: 3 });
  });

  it('rejects non-numeric, zero, negative, and fractional ids', () => {
    for (const orderId of ['abc', '0', '-2', '1.5']) {
      const result = OrderDetailsParamsDto.safeParse({ orderId });
      assert.equal(result.success, false);
      assert.equal(result.success ? undefined : result.error.issues[0].message, ORDER_ERRORS.INVALID_ORDER_ID);
    }
  });
});

describe('TrackOrderStatusResponseDto', () => {
  it('accepts a valid tracking payload', () => {
    assert.deepEqual(
      TrackOrderStatusResponseDto.parse({
        orderId: 1,
        status: OrderStatus.ON_THE_WAY,
        paymentStatus: PaymentStatus.PAID,
        updatedAt: '2026-10-07T12:00:00.000Z',
      }),
      {
        orderId: 1,
        status: 'onTheWay',
        paymentStatus: 'paid',
        updatedAt: '2026-10-07T12:00:00.000Z',
      },
    );
  });

  it('accepts a null updatedAt and rejects unknown statuses', () => {
    assert.equal(
      TrackOrderStatusResponseDto.parse({
        orderId: 1,
        status: OrderStatus.PENDING,
        paymentStatus: PaymentStatus.PENDING,
        updatedAt: null,
      }).updatedAt,
      null,
    );
    assert.equal(
      TrackOrderStatusResponseDto.safeParse({
        orderId: 1,
        status: 'lost_in_transit',
        paymentStatus: PaymentStatus.PAID,
        updatedAt: null,
      }).success,
      false,
    );
  });
});
