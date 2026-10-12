import assert from 'node:assert/strict';
import { before, beforeEach, describe, it, mock } from 'node:test';
import type { RequestHandler } from 'express';
import { OrderStatus, PaymentStatus } from '../../src/enums';
import { AppError, ORDER_ERRORS } from '../../src/errors';
import { invokeHandler } from '../helpers/invoke-handler';

const updateOrderStatus = mock.fn();

mock.module('../../src/services/index.ts', {
  namedExports: {
    orderService: {
      updateOrderStatus,
    },
  },
});

let orderController: {
  updateOrderStatus: RequestHandler;
};

before(async () => {
  ({ orderController } = await import('../../src/controllers/order.controller.ts'));
});

const order = () => ({
  orderId: 5,
  customerId: 4,
  restaurantId: 7,
  status: OrderStatus.CONFIRMED,
  paymentStatus: PaymentStatus.PENDING,
  serviceFees: '0.00',
  totalAmount: '28.00',
  placedAt: new Date('2026-01-01T00:00:00.000Z'),
  deliveryAddressSnapshot: {
    addressId: 3,
    label: 'Home',
    city: 'Ramallah',
    area: 'Al-Masyoun',
    street: 'Main Street',
    building: '12',
    floor: '3',
  },
  orderItems: [
    {
      itemId: 10,
      itemName: 'Burger',
      quantity: 2,
      unitPrice: '14.00',
      totalPrice: '28.00',
    },
  ],
});

const validRequest = () => ({
  restaurantId: 7,
  validated: { params: { orderId: 5 }, body: { status: OrderStatus.CONFIRMED } },
});

describe('updateOrderStatus controller', () => {
  beforeEach(() => {
    updateOrderStatus.mock.resetCalls();
  });

  it('returns 200 with the updated order and forwards the restaurant actor', async () => {
    updateOrderStatus.mock.mockImplementation(async () => order());

    const response = await invokeHandler(orderController.updateOrderStatus, validRequest());

    assert.deepEqual(updateOrderStatus.mock.calls[0].arguments, [7, 5, OrderStatus.CONFIRMED]);
    assert.deepEqual(response, {
      statusCode: 200,
      body: {
        success: true,
        message: 'Order status updated',
        data: {
          orderId: 5,
          restaurantId: 7,
          status: OrderStatus.CONFIRMED,
          paymentStatus: PaymentStatus.PENDING,
          serviceFees: 0,
          totalAmount: 28,
          placedAt: '2026-01-01T00:00:00.000Z',
          address: {
            addressId: 3,
            label: 'Home',
            city: 'Ramallah',
            area: 'Al-Masyoun',
            street: 'Main Street',
            building: '12',
            floor: '3',
          },
          items: [{ itemId: 10, name: 'Burger', quantity: 2, unitPrice: 14, totalPrice: 28 }],
        },
      },
    });
  });

  it('tolerates an order response without loaded items', async () => {
    updateOrderStatus.mock.mockImplementation(async () => ({ ...order(), orderItems: undefined }));

    const response = await invokeHandler(orderController.updateOrderStatus, validRequest());

    assert.equal(response.statusCode, 200);
    assert.deepEqual((response.body as { data: { items: unknown[] } }).data.items, []);
  });

  it('propagates a domain conflict untouched so it is not turned into a 500', async () => {
    const error = AppError.conflict(ORDER_ERRORS.INVALID_STATUS_TRANSITION);
    updateOrderStatus.mock.mockImplementation(async () => {
      throw error;
    });

    await assert.rejects(
      () => invokeHandler(orderController.updateOrderStatus, validRequest()),
      (caught: unknown) => {
        assert.equal(caught, error);
        assert.equal((caught as AppError).statusCode, 409);
        return true;
      },
    );
  });
});
