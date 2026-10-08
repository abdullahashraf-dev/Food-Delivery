import assert from 'node:assert/strict';
import { before, beforeEach, describe, it, mock } from 'node:test';
import type { RequestHandler } from 'express';
import { OrderStatus, PaymentStatus } from '../../src/enums';
import { AppError, CUSTOMER_ERRORS, ORDER_ERRORS } from '../../src/errors';
import { invokeHandler } from '../helpers/invoke-handler';

const trackOrderStatus = mock.fn();

mock.module('../../src/services/index.ts', {
  namedExports: {
    customerService: {
      trackOrderStatus,
    },
  },
});

let customerController: {
  trackOrderStatus: RequestHandler;
};

before(async () => {
  ({ customerController } = await import('../../src/controllers/customer.controller.ts'));
});

describe('CustomerController.trackOrderStatus', () => {
  beforeEach(() => {
    trackOrderStatus.mock.resetCalls();
  });

  it('returns 200 with the mapped tracking payload', async () => {
    trackOrderStatus.mock.mockImplementation(async () => ({
      orderId: 7,
      status: OrderStatus.ON_THE_WAY,
      paymentStatus: PaymentStatus.PAID,
      updatedAt: new Date('2026-10-07T12:00:00.000Z'),
    }));

    const response = await invokeHandler(customerController.trackOrderStatus, {
      customerId: 4,
      validated: { params: { orderId: 7 } },
    });

    assert.deepEqual(trackOrderStatus.mock.calls[0].arguments, [4, 7]);
    assert.deepEqual(response, {
      statusCode: 200,
      body: {
        success: true,
        message: 'Success',
        data: {
          orderId: 7,
          status: 'onTheWay',
          paymentStatus: 'paid',
          updatedAt: '2026-10-07T12:00:00.000Z',
        },
      },
    });
  });

  it('maps a null updatedAt when the order was never updated', async () => {
    trackOrderStatus.mock.mockImplementation(async () => ({
      orderId: 7,
      status: OrderStatus.PENDING,
      paymentStatus: PaymentStatus.PENDING,
      updatedAt: null,
    }));

    const response = await invokeHandler(customerController.trackOrderStatus, {
      customerId: 4,
      validated: { params: { orderId: 7 } },
    });

    assert.equal(response.statusCode, 200);
    assert.deepEqual((response.body as { data: { updatedAt: unknown } }).data.updatedAt, null);
  });

  it('defaults missing status/paymentStatus and null updatedAt when entity fields are nullish', async () => {
    trackOrderStatus.mock.mockImplementation(async () => ({
      orderId: 7,
      status: undefined,
      paymentStatus: undefined,
      updatedAt: undefined,
    }));

    const response = await invokeHandler(customerController.trackOrderStatus, {
      customerId: 4,
      validated: { params: { orderId: 7 } },
    });

    assert.deepEqual((response.body as { data: unknown }).data, {
      orderId: 7,
      status: 'pending',
      paymentStatus: 'pending',
      updatedAt: null,
    });
  });

  it('forwards a 404 error from the service', async () => {
    const error = AppError.notFound(ORDER_ERRORS.NOT_FOUND);
    trackOrderStatus.mock.mockImplementation(async () => {
      throw error;
    });

    await assert.rejects(
      () =>
        invokeHandler(customerController.trackOrderStatus, {
          customerId: 4,
          validated: { params: { orderId: 999 } },
        }),
      (caught: unknown) => {
        assert.equal(caught, error);
        return true;
      },
    );
  });

  it('forwards a 403 error from the service', async () => {
    const error = AppError.forbidden(CUSTOMER_ERRORS.ACCOUNT_DEACTIVATED);
    trackOrderStatus.mock.mockImplementation(async () => {
      throw error;
    });

    await assert.rejects(
      () =>
        invokeHandler(customerController.trackOrderStatus, {
          customerId: 4,
          validated: { params: { orderId: 7 } },
        }),
      (caught: unknown) => {
        assert.equal(caught, error);
        return true;
      },
    );
  });
});
