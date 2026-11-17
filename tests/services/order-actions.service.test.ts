import assert from 'node:assert/strict';
import { before, beforeEach, describe, it, mock } from 'node:test';
import { OrderStatus } from '../../src/enums';
import { AppError, ORDER_ERRORS } from '../../src/errors';
import type { OrderService } from '../../src/services/order.service';
import { mockFn } from '../helpers/mock-fn';

const getOrderByIdAndCustomerId = mockFn();
const findByIdAndRestaurantId = mockFn();
const markCanceledById = mockFn();
const updateStatusById = mockFn();
const insertTrackingOrder = mockFn();
const runInTransaction = mockFn(async (work: (manager: unknown) => Promise<unknown>) => work({}));
const cancelPendingPayments = mockFn();

mock.module('../../src/repositories/order.repository.ts', {
  namedExports: {
    orderRepository: {
      getOrderByIdAndCustomerId,
      findByIdAndRestaurantId,
      markCanceledById,
      updateStatusById,
      insertTrackingOrder,
      runInTransaction,
    },
  },
});

mock.module('../../src/services/cart.service.ts', {
  namedExports: {
    cartService: {
      clearCartLines: mockFn(),
    },
  },
});

mock.module('../../src/services/transaction.service.ts', {
  namedExports: {
    transactionService: {
      insertPayment: mockFn(),
      cancelPendingPayments,
    },
  },
});

mock.module('../../src/handlers/place-order/index.ts', {
  namedExports: {
    buildPlaceOrderChain: mockFn(),
  },
});

let service: OrderService;

before(async () => {
  const { OrderService } = await import('../../src/services/order.service.ts');
  service = new OrderService();
});

const assertAppError = (statusCode: number, message: string) => (error: unknown) => {
  assert.ok(error instanceof AppError);
  assert.equal(error.statusCode, statusCode);
  assert.equal(error.message, message);
  return true;
};

const order = (overrides: Record<string, unknown> = {}) => ({
  orderId: 5,
  customerId: 4,
  restaurantId: 7,
  status: OrderStatus.PENDING,
  confirmedAt: null,
  orderItems: [],
  ...overrides,
});

describe('OrderService cancel and status', () => {
  beforeEach(() => {
    getOrderByIdAndCustomerId.mock.resetCalls();
    findByIdAndRestaurantId.mock.resetCalls();
    markCanceledById.mock.resetCalls();
    updateStatusById.mock.resetCalls();
    insertTrackingOrder.mock.resetCalls();
    cancelPendingPayments.mock.resetCalls();
    runInTransaction.mock.resetCalls();
    runInTransaction.mock.mockImplementation(async (work: (manager: unknown) => Promise<unknown>) =>
      work({}),
    );
  });

  it('lets a customer cancel a pending order and cancels pending payments once', async () => {
    getOrderByIdAndCustomerId.mock.mockImplementation(async () => order());

    const result = await service.cancelByCustomer(4, 5, 'changed mind');

    assert.equal(result.status, OrderStatus.CANCELED);
    assert.equal(markCanceledById.mock.calls[0].arguments[0], 5);
    assert.equal(cancelPendingPayments.mock.calls.length, 1);
    assert.equal(insertTrackingOrder.mock.calls.length, 1);
  });

  it('blocks a customer from canceling a confirmed order', async () => {
    getOrderByIdAndCustomerId.mock.mockImplementation(async () =>
      order({ status: OrderStatus.CONFIRMED }),
    );

    await assert.rejects(
      () => service.cancelByCustomer(4, 5),
      assertAppError(409, ORDER_ERRORS.NOT_CANCELABLE),
    );
    assert.equal(markCanceledById.mock.calls.length, 0);
  });

  it('lets a restaurant cancel a confirmed order it owns', async () => {
    findByIdAndRestaurantId.mock.mockImplementation(async () =>
      order({ status: OrderStatus.CONFIRMED }),
    );

    const result = await service.cancelByRestaurant(7, 5);

    assert.equal(result.status, OrderStatus.CANCELED);
    assert.deepEqual(findByIdAndRestaurantId.mock.calls[0].arguments, [5, 7]);
  });

  it('returns 404 when the restaurant order does not exist', async () => {
    findByIdAndRestaurantId.mock.mockImplementation(async () => null);

    await assert.rejects(
      () => service.cancelByRestaurant(7, 5),
      assertAppError(404, ORDER_ERRORS.NOT_FOUND),
    );
  });

  it('moves a restaurant order from confirmed to preparing by order id', async () => {
    findByIdAndRestaurantId.mock.mockImplementation(async () =>
      order({ status: OrderStatus.CONFIRMED }),
    );

    const result = await service.updateRestaurantOrderStatus(7, 5, OrderStatus.PREPARING);

    assert.equal(result.status, OrderStatus.PREPARING);
    assert.deepEqual(updateStatusById.mock.calls[0].arguments[0], 5);
    assert.deepEqual(updateStatusById.mock.calls[0].arguments[1], {
      status: OrderStatus.PREPARING,
      confirmedAt: undefined,
    });
  });

  it('rejects a status transition the restaurant cannot make', async () => {
    findByIdAndRestaurantId.mock.mockImplementation(async () => order());

    await assert.rejects(
      () => service.updateRestaurantOrderStatus(7, 5, OrderStatus.DELIVERED),
      assertAppError(409, ORDER_ERRORS.INVALID_STATUS_TRANSITION),
    );
  });
});
