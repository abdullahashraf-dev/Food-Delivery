import assert from 'node:assert/strict';
import { before, beforeEach, describe, it, mock } from 'node:test';
import type { RequestHandler } from 'express';
import { OrderStatus, PaymentStatus } from '../../src/enums';
import { AppError, CART_ERRORS } from '../../src/errors';
import { CartItemResponse } from '../../src/types/cart';
import { invokeHandler } from '../helpers/invoke-handler';
import { orderListRow } from '../helpers/order-list-row';
import { mockFn } from '../helpers/mock-fn';

const getSummary = mockFn();
const listForRestaurant = mockFn();
const getCustomerOrders = mockFn();

mock.module('../../src/services/index.ts', {
  namedExports: {
    orderService: {
      getSummary,
    },
    customerService: {
      getCustomerOrders,
    },
    restaurantOrderService: {
      listOrders: listForRestaurant,
    },
  },
});

let orderController: {
  getSummary: RequestHandler;
};
let restaurantController: {
  listOrders: RequestHandler;
};
let customerController: {
  getCustomerOrders: RequestHandler;
};

before(async () => {
  ({ orderController } = await import('../../src/controllers/order.controller.ts'));
  ({ restaurantController } = await import('../../src/controllers/restaurant/restaurant.controller.ts'));
  ({ customerController } = await import('../../src/controllers/customer.controller.ts'));
});

const line = (): CartItemResponse => ({
  cartItemId: 1,
  itemId: 10,
  restaurantId: 7,
  name: 'Burger',
  price: 8.5,
  quantity: 2,
  totalPrice: 17,
});

describe('order summary and history controllers', () => {
  beforeEach(() => {
    getSummary.mock.resetCalls();
    listForRestaurant.mock.resetCalls();
    getCustomerOrders.mock.resetCalls();
  });

  it('returns 200 with the checkout quote', async () => {
    getSummary.mock.mockImplementation(async () => [line()]);

    const response = await invokeHandler(orderController.getSummary, {
      customerId: 4,
    });

    assert.deepEqual(getSummary.mock.calls[0].arguments, [4]);
    assert.deepEqual(response, {
      statusCode: 200,
      body: {
        success: true,
        message: 'Success',
        data: {
          restaurantId: 7,
          items: [{ itemId: 10, name: 'Burger', price: 8.5, quantity: 2, totalPrice: 17 }],
          subtotal: 17,
          serviceFees: 0,
          totalAmount: 17,
        },
      },
    });
  });

  it('forwards a missing-cart error from the summary service', async () => {
    const error = AppError.notFound(CART_ERRORS.CART_NOT_FOUND);
    getSummary.mock.mockImplementation(async () => {
      throw error;
    });

    await assert.rejects(
      () =>
        invokeHandler(orderController.getSummary, {
          customerId: 4,
        }),
      (caught: unknown) => {
        assert.equal(caught, error);
        return true;
      },
    );
  });

  it('returns 200 with restaurant order history', async () => {
    const query = { page: 1, limit: 20, status: OrderStatus.DELIVERED };
    listForRestaurant.mock.mockImplementation(async () => ({
      restaurantId: 9,
      orders: [
        orderListRow({
          restaurantId: 9,
          status: OrderStatus.DELIVERED,
          paymentStatus: PaymentStatus.PAID,
        }),
      ],
      page: 1,
      limit: 20,
      total: 1,
    }));

    const response = await invokeHandler(restaurantController.listOrders, {
      userId: 42,
      validated: { params: { restaurantId: 9 }, query },
    });

    assert.deepEqual(listForRestaurant.mock.calls[0].arguments, [9, query, 42]);
    assert.equal(response.statusCode, 200);
    assert.deepEqual(response.body, {
      success: true,
      message: 'Success',
      data: {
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
      },
    });
  });

  it('returns 200 with customer order history', async () => {
    const query = { page: 1, limit: 10 };
    getCustomerOrders.mock.mockImplementation(async () => ({
      customerId: 4,
      orders: [],
      page: 1,
      limit: 10,
      total: 0,
    }));

    const response = await invokeHandler(customerController.getCustomerOrders, {
      customerId: 4,
      validated: { query },
    });

    assert.deepEqual(getCustomerOrders.mock.calls[0].arguments, [4, query]);
    assert.deepEqual(response, {
      statusCode: 200,
      body: {
        success: true,
        message: 'Success',
        data: {
          customerId: 4,
          orders: [],
          page: 1,
          limit: 10,
          total: 0,
        },
      },
    });
  });
});
