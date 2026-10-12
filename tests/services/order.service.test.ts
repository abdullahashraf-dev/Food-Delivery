import assert from 'node:assert/strict';
import { before, beforeEach, describe, it, mock } from 'node:test';
import { OrderStatus } from '../../src/enums';
import { AppError, CART_ERRORS, ORDER_ERRORS, RESTAURANT_ERRORS } from '../../src/errors';
import type { OrderService } from '../../src/services/order.service';
import { CartItemResponse } from '../../src/types/cart';
import { orderListRow } from '../helpers/order-list-row';

const viewCart = mock.fn();
const getOrdersByCustomerId = mock.fn();
const findByRestaurantId = mock.fn();
const getById = mock.fn();
const getOrderByIdAndRestaurantIdForUpdate = mock.fn();
const getOrderByIdAndCustomerIdForUpdate = mock.fn();
const getOrderItems = mock.fn(async () => []);
const markOrderCanceled = mock.fn();
const insertTrackingOrder = mock.fn();
const cancelPendingTransactions = mock.fn();
const updateOrderStatusRepo = mock.fn();
const runInTransaction = mock.fn((work: (manager: unknown) => Promise<unknown>) => work({}));

mock.module('../../src/repositories/order.repository.ts', {
  namedExports: {
    orderRepository: {
      getOrdersByCustomerId,
      findByRestaurantId,
      getOrderByIdAndRestaurantIdForUpdate,
      getOrderByIdAndCustomerIdForUpdate,
      getOrderItems,
      markOrderCanceled,
      insertTrackingOrder,
      cancelPendingTransactions,
      updateOrderStatus: updateOrderStatusRepo,
      runInTransaction,
    },
  },
});

mock.module('../../src/services/cart.service.ts', {
  namedExports: {
    cartService: {
      viewCart,
      clearCartLines: mock.fn(),
    },
  },
});

mock.module('../../src/services/restaurant.service.ts', {
  namedExports: {
    restaurantService: {
      getById,
    },
  },
});

mock.module('../../src/services/require-active-customer.ts', {
  namedExports: {
    requireActiveCustomer: mock.fn(),
  },
});

mock.module('../../src/handlers/place-order/index.ts', {
  namedExports: {
    buildPlaceOrderChain: mock.fn(),
  },
});

let service: OrderService;

before(async () => {
  const { OrderService } = await import('../../src/services/order.service.ts');
  service = new OrderService();
});

const line = (overrides: Partial<CartItemResponse> = {}): CartItemResponse => ({
  cartItemId: 1,
  itemId: 10,
  restaurantId: 7,
  name: 'Burger',
  price: 8.5,
  quantity: 1,
  totalPrice: 8.5,
  ...overrides,
});

const assertAppError = (statusCode: number, message: string) => (error: unknown) => {
  assert.ok(error instanceof AppError);
  assert.equal(error.statusCode, statusCode);
  assert.equal(error.message, message);
  return true;
};

describe('OrderService order summary and history', () => {
  beforeEach(() => {
    viewCart.mock.resetCalls();
    getOrdersByCustomerId.mock.resetCalls();
    findByRestaurantId.mock.resetCalls();
    getById.mock.resetCalls();
    getOrderByIdAndRestaurantIdForUpdate.mock.resetCalls();
    getOrderByIdAndCustomerIdForUpdate.mock.resetCalls();
    getOrderItems.mock.resetCalls();
    markOrderCanceled.mock.resetCalls();
    insertTrackingOrder.mock.resetCalls();
    cancelPendingTransactions.mock.resetCalls();
    updateOrderStatusRepo.mock.resetCalls();
    runInTransaction.mock.resetCalls();
    runInTransaction.mock.mockImplementation((work: (manager: unknown) => Promise<unknown>) =>
      work({}),
    );
  });

  describe('getSummary', () => {
    it('returns cart lines for a guest token', async () => {
      const items = [line()];
      viewCart.mock.mockImplementation(async () => ({ cart: { cartId: 1 }, items }));

      assert.deepEqual(await service.getSummary('guest-token'), items);
      assert.deepEqual(viewCart.mock.calls[0].arguments, ['guest-token']);
    });

    it('returns 404 when the cart does not exist', async () => {
      viewCart.mock.mockImplementation(async () => null);

      await assert.rejects(
        () => service.getSummary('missing'),
        assertAppError(404, CART_ERRORS.CART_NOT_FOUND),
      );
    });

    it('returns 422 when the cart has no items', async () => {
      viewCart.mock.mockImplementation(async () => ({ cart: { cartId: 1 }, items: [] }));

      await assert.rejects(
        () => service.getSummary('empty'),
        assertAppError(422, CART_ERRORS.EMPTY_CART),
      );
    });
  });

  describe('getCustomerOrders', () => {
    it('defaults to page 1 and limit 15', async () => {
      getOrdersByCustomerId.mock.mockImplementation(async () => ({ rows: [], total: 0 }));

      const result = await service.getCustomerOrders(4, {});

      assert.deepEqual(getOrdersByCustomerId.mock.calls[0].arguments[0], {
        customerId: 4,
        status: undefined,
        skip: 0,
        take: 15,
      });
      assert.deepEqual(result, {
        customerId: 4,
        orders: [],
        page: 1,
        limit: 15,
        total: 0,
      });
    });

    it('pages and filters by status', async () => {
      const row = orderListRow();
      getOrdersByCustomerId.mock.mockImplementation(async () => ({ rows: [row], total: 11 }));

      const result = await service.getCustomerOrders(4, {
        status: OrderStatus.DELIVERED,
        page: 2,
        limit: 5,
      });

      assert.deepEqual(getOrdersByCustomerId.mock.calls[0].arguments[0], {
        customerId: 4,
        status: OrderStatus.DELIVERED,
        skip: 5,
        take: 5,
      });
      assert.deepEqual(result, {
        customerId: 4,
        orders: [row],
        page: 2,
        limit: 5,
        total: 11,
      });
    });
  });

  describe('cancelOrder', () => {
    const order = (overrides: Record<string, unknown> = {}) => ({
      orderId: 5,
      customerId: 4,
      restaurantId: 7,
      status: OrderStatus.PENDING,
      orderItems: [],
      ...overrides,
    });

    it('lets a customer cancel a pending order', async () => {
      getOrderByIdAndCustomerIdForUpdate.mock.mockImplementation(async () => order());
      markOrderCanceled.mock.mockImplementation(async (_id: number, data: unknown) => ({
        ...order(),
        status: OrderStatus.CANCELED,
        ...(data as object),
      }));

      const result = await service.cancelOrder({ type: 'customer', customerId: 4 }, 5, 'changed mind');

      assert.equal(result.status, OrderStatus.CANCELED);
      assert.equal(insertTrackingOrder.mock.calls.length, 1);
      assert.equal(cancelPendingTransactions.mock.calls.length, 1);
    });

    it('blocks a customer from canceling a confirmed order', async () => {
      getOrderByIdAndCustomerIdForUpdate.mock.mockImplementation(async () =>
        order({ status: OrderStatus.CONFIRMED }),
      );

      await assert.rejects(
        () => service.cancelOrder({ type: 'customer', customerId: 4 }, 5),
        assertAppError(409, ORDER_ERRORS.NOT_CANCELABLE),
      );
    });

    it('lets a restaurant cancel a confirmed order', async () => {
      getOrderByIdAndRestaurantIdForUpdate.mock.mockImplementation(async () =>
        order({ status: OrderStatus.CONFIRMED }),
      );
      markOrderCanceled.mock.mockImplementation(async () => ({
        ...order(),
        status: OrderStatus.CANCELED,
      }));

      const result = await service.cancelOrder({ type: 'restaurant', restaurantId: 7 }, 5);

      assert.equal(result.status, OrderStatus.CANCELED);
    });

    it('returns 404 when the order belongs to someone else', async () => {
      getOrderByIdAndCustomerIdForUpdate.mock.mockImplementation(async () => null);

      await assert.rejects(
        () => service.cancelOrder({ type: 'customer', customerId: 4 }, 5),
        assertAppError(404, ORDER_ERRORS.NOT_FOUND),
      );
    });

    it('returns 404 when the order does not exist', async () => {
      getOrderByIdAndCustomerIdForUpdate.mock.mockImplementation(async () => null);

      await assert.rejects(
        () => service.cancelOrder({ type: 'customer', customerId: 4 }, 5),
        assertAppError(404, ORDER_ERRORS.NOT_FOUND),
      );
    });
  });

  describe('updateOrderStatus', () => {
    const order = (overrides: Record<string, unknown> = {}) => ({
      orderId: 5,
      customerId: 4,
      restaurantId: 7,
      status: OrderStatus.PENDING,
      orderItems: [],
      ...overrides,
    });

    const allowedTransitions: Array<[OrderStatus, OrderStatus]> = [
      [OrderStatus.PENDING, OrderStatus.CONFIRMED],
      [OrderStatus.CONFIRMED, OrderStatus.PREPARING],
      [OrderStatus.PREPARING, OrderStatus.ON_THE_WAY],
      [OrderStatus.ON_THE_WAY, OrderStatus.DELIVERED],
    ];

    beforeEach(() => {
      updateOrderStatusRepo.mock.mockImplementation(
        async (target: Record<string, unknown>, data: { status: string; confirmedAt?: Date }) => ({
          ...target,
          status: data.status,
          confirmedAt: data.confirmedAt ?? target.confirmedAt,
        }),
      );
    });

    for (const [from, to] of allowedTransitions) {
      it(`allows the restaurant to move ${from} -> ${to}`, async () => {
        getOrderByIdAndRestaurantIdForUpdate.mock.mockImplementation(async () => order({ status: from }));

        const result = await service.updateOrderStatus(7, 5, to);

        assert.equal(result.status, to);
        assert.equal(insertTrackingOrder.mock.calls.length, 1);
        assert.equal(insertTrackingOrder.mock.calls[0].arguments[1], to);
      });
    }

    it('sets confirmedAt only when confirming', async () => {
      getOrderByIdAndRestaurantIdForUpdate.mock.mockImplementation(async () => order());

      await service.updateOrderStatus(7, 5, OrderStatus.CONFIRMED);

      assert.ok(updateOrderStatusRepo.mock.calls[0].arguments[1].confirmedAt instanceof Date);
    });

    it('does not overwrite confirmedAt when the order was already confirmed', async () => {
      const alreadyConfirmedAt = new Date('2026-01-01T00:00:00.000Z');
      getOrderByIdAndRestaurantIdForUpdate.mock.mockImplementation(async () =>
        order({ status: OrderStatus.PENDING, confirmedAt: alreadyConfirmedAt }),
      );

      await service.updateOrderStatus(7, 5, OrderStatus.CONFIRMED);

      assert.equal(updateOrderStatusRepo.mock.calls[0].arguments[1].confirmedAt, undefined);
    });

    it('persists the order it already locked instead of re-reading it', async () => {
      const locked = order();
      getOrderByIdAndRestaurantIdForUpdate.mock.mockImplementation(async () => locked);

      await service.updateOrderStatus(7, 5, OrderStatus.CONFIRMED);

      assert.equal(updateOrderStatusRepo.mock.calls[0].arguments[0], locked);
    });

    it('scopes the locked lookup to the requesting restaurant', async () => {
      getOrderByIdAndRestaurantIdForUpdate.mock.mockImplementation(async () => order());

      await service.updateOrderStatus(7, 5, OrderStatus.CONFIRMED);

      assert.deepEqual(
        getOrderByIdAndRestaurantIdForUpdate.mock.calls[0].arguments.slice(0, 2),
        [5, 7],
      );
    });

    it('writes the tracking row with the same timestamp used for confirmedAt', async () => {
      getOrderByIdAndRestaurantIdForUpdate.mock.mockImplementation(async () => order());

      await service.updateOrderStatus(7, 5, OrderStatus.CONFIRMED);

      const confirmedAt = updateOrderStatusRepo.mock.calls[0].arguments[1].confirmedAt;
      assert.equal(insertTrackingOrder.mock.calls[0].arguments[2], confirmedAt);
    });

    it('rejects a transition that skips a step', async () => {
      getOrderByIdAndRestaurantIdForUpdate.mock.mockImplementation(async () =>
        order({ status: OrderStatus.PENDING }),
      );

      await assert.rejects(
        () => service.updateOrderStatus(7, 5, OrderStatus.ON_THE_WAY),
        assertAppError(409, ORDER_ERRORS.INVALID_STATUS_TRANSITION),
      );
    });

    for (const terminal of [OrderStatus.DELIVERED, OrderStatus.CANCELED, OrderStatus.FAILED]) {
      it(`rejects any transition from the terminal status ${terminal}`, async () => {
        getOrderByIdAndRestaurantIdForUpdate.mock.mockImplementation(async () => order({ status: terminal }));

        await assert.rejects(
          () => service.updateOrderStatus(7, 5, OrderStatus.CONFIRMED),
          assertAppError(409, ORDER_ERRORS.INVALID_STATUS_TRANSITION),
        );
        assert.equal(updateOrderStatusRepo.mock.calls.length, 0);
      });
    }

    it('rejects a null stored status as a conflict, not a 500', async () => {
      getOrderByIdAndRestaurantIdForUpdate.mock.mockImplementation(async () => order({ status: null }));

      await assert.rejects(
        () => service.updateOrderStatus(7, 5, OrderStatus.CONFIRMED),
        assertAppError(409, ORDER_ERRORS.INVALID_STATUS_TRANSITION),
      );
    });

    it('returns 404 when the order does not exist', async () => {
      getOrderByIdAndRestaurantIdForUpdate.mock.mockImplementation(async () => null);

      await assert.rejects(
        () => service.updateOrderStatus(7, 5, OrderStatus.CONFIRMED),
        assertAppError(404, ORDER_ERRORS.NOT_FOUND),
      );
    });

    it('returns 404 when the order belongs to another restaurant', async () => {
      getOrderByIdAndRestaurantIdForUpdate.mock.mockImplementation(async () => null);

      await assert.rejects(
        () => service.updateOrderStatus(7, 5, OrderStatus.CONFIRMED),
        assertAppError(404, ORDER_ERRORS.NOT_FOUND),
      );
      assert.equal(updateOrderStatusRepo.mock.calls.length, 0);
    });
  });

  describe('listForRestaurant', () => {
    it('returns an empty history after the restaurant is found', async () => {
      getById.mock.mockImplementation(async () => ({ restaurantId: 3 }));
      findByRestaurantId.mock.mockImplementation(async () => ({ rows: [], total: 0 }));

      const result = await service.listForRestaurant(3, { page: 3, limit: 20 });

      assert.deepEqual(findByRestaurantId.mock.calls[0].arguments[0], {
        restaurantId: 3,
        status: undefined,
        skip: 40,
        take: 20,
      });
      assert.deepEqual(result, {
        restaurantId: 3,
        orders: [],
        page: 3,
        limit: 20,
        total: 0,
      });
    });

    it('returns 404 and skips the order query when the restaurant is missing', async () => {
      getById.mock.mockImplementation(async () => {
        throw AppError.notFound(RESTAURANT_ERRORS.NOT_FOUND);
      });

      await assert.rejects(
        () => service.listForRestaurant(99, { page: 1, limit: 20 }),
        assertAppError(404, RESTAURANT_ERRORS.NOT_FOUND),
      );
      assert.equal(findByRestaurantId.mock.calls.length, 0);
    });
  });
});
