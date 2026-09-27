import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { OrderStatus } from '../../src/enums';
import { toCustomerOrderHistory } from '../../src/mappers/customer.mapper';
import { toRestaurantOrderHistory } from '../../src/mappers/order.mapper';
import { orderListRow } from '../helpers/order-list-row';

describe('toCustomerOrderHistory', () => {
  it('maps decimal amounts, item counts, and timestamps', () => {
    const history = toCustomerOrderHistory({
      customerId: 4,
      orders: [orderListRow()],
      page: 2,
      limit: 10,
      total: 11,
    });

    assert.deepEqual(history, {
      customerId: 4,
      orders: [
        {
          orderId: 12,
          restaurantId: 1,
          status: 'delivered',
          paymentStatus: 'paid',
          totalAmount: 42.5,
          serviceFees: 1.5,
          itemCount: 3,
          placedAt: '2026-09-12T08:10:00.000Z',
          createdAt: '2026-09-12T08:10:00.000Z',
        },
      ],
      page: 2,
      limit: 10,
      total: 11,
    });
  });

  it('returns a null placedAt when the order has not been placed', () => {
    const history = toCustomerOrderHistory({
      customerId: 4,
      orders: [orderListRow({ placedAt: null, status: null, paymentStatus: null, itemCount: 0 })],
      page: 1,
      limit: 10,
      total: 1,
    });

    assert.deepEqual(history.orders[0], {
      orderId: 12,
      restaurantId: 1,
      status: null,
      paymentStatus: null,
      totalAmount: 42.5,
      serviceFees: 1.5,
      itemCount: 0,
      placedAt: null,
      createdAt: '2026-09-12T08:10:00.000Z',
    });
  });
});

describe('toRestaurantOrderHistory', () => {
  it('maps rows without a restaurant id on each item', () => {
    const history = toRestaurantOrderHistory({
      restaurantId: 9,
      orders: [orderListRow({ restaurantId: 9 })],
      page: 1,
      limit: 20,
      total: 1,
    });

    assert.deepEqual(history, {
      restaurantId: 9,
      orders: [
        {
          orderId: 12,
          status: 'delivered',
          paymentStatus: 'paid',
          totalAmount: 42.5,
          serviceFees: 1.5,
          itemCount: 3,
          placedAt: '2026-09-12T08:10:00.000Z',
          createdAt: '2026-09-12T08:10:00.000Z',
        },
      ],
      page: 1,
      limit: 20,
      total: 1,
    });
    assert.equal(Object.hasOwn(history.orders[0], 'restaurantId'), false);
  });

  it('keeps a null total and treats missing fees as 0', () => {
    const history = toRestaurantOrderHistory({
      restaurantId: 9,
      orders: [
        orderListRow({
          totalAmount: null,
          serviceFees: null,
          placedAt: null,
          status: OrderStatus.PENDING,
          itemCount: undefined,
        }),
      ],
      page: 3,
      limit: 20,
      total: 40,
    });

    assert.equal(history.orders[0].totalAmount, null);
    assert.equal(history.orders[0].serviceFees, 0);
    assert.equal(history.orders[0].itemCount, 0);
    assert.equal(history.orders[0].placedAt, null);
    assert.equal(history.orders[0].status, 'pending');
    assert.deepEqual(
      { restaurantId: history.restaurantId, page: history.page, limit: history.limit, total: history.total },
      { restaurantId: 9, page: 3, limit: 20, total: 40 },
    );
  });

  it('returns an empty order list', () => {
    assert.deepEqual(
      toRestaurantOrderHistory({
        restaurantId: 9,
        orders: [],
        page: 1,
        limit: 20,
        total: 0,
      }),
      {
        restaurantId: 9,
        orders: [],
        page: 1,
        limit: 20,
        total: 0,
      },
    );
  });
});
