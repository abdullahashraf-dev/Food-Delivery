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
const requireRestaurant = mock.fn();
const getOrderByIdForUpdate = mock.fn();
const getOrderItems = mock.fn(async () => []);
const markOrderCanceled = mock.fn();
const insertTrackingOrder = mock.fn();
const cancelAndRefundTransactions = mock.fn();
const runInTransaction = mock.fn((work: (manager: unknown) => Promise<unknown>) => work({}));

mock.module('../../src/repositories/order.repository.ts', {
  namedExports: {
    orderRepository: {
      getOrdersByCustomerId,
      findByRestaurantId,
      getOrderByIdForUpdate,
      getOrderItems,
      markOrderCanceled,
      insertTrackingOrder,
      cancelAndRefundTransactions,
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

mock.module('../../src/services/require-restaurant.ts', {
  namedExports: {
    requireRestaurant,
    requireActiveRestaurant: mock.fn(),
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
    requireRestaurant.mock.resetCalls();
    getOrderByIdForUpdate.mock.resetCalls();
    getOrderItems.mock.resetCalls();
    markOrderCanceled.mock.resetCalls();
    insertTrackingOrder.mock.resetCalls();
    cancelAndRefundTransactions.mock.resetCalls();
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

  describe('cancelByCustomer / cancelByRestaurant', () => {
    const order = (overrides: Record<string, unknown> = {}) => ({
      orderId: 5,
      customerId: 4,
      restaurantId: 7,
      status: OrderStatus.PENDING,
      orderItems: [],
      ...overrides,
    });

    it('lets a customer cancel a pending order', async () => {
      getOrderByIdForUpdate.mock.mockImplementation(async () => order());
      markOrderCanceled.mock.mockImplementation(async (_id: number, data: unknown) => ({
        ...order(),
        status: OrderStatus.CANCELED,
        ...(data as object),
      }));

      const result = await service.cancelByCustomer(4, 5, 'changed mind');

      assert.equal(result.status, OrderStatus.CANCELED);
      assert.equal(insertTrackingOrder.mock.calls.length, 1);
      assert.equal(cancelAndRefundTransactions.mock.calls.length, 1);
    });

    it('blocks a customer from canceling a confirmed order', async () => {
      getOrderByIdForUpdate.mock.mockImplementation(async () => order({ status: OrderStatus.CONFIRMED }));

      await assert.rejects(
        () => service.cancelByCustomer(4, 5),
        assertAppError(409, ORDER_ERRORS.NOT_CANCELABLE),
      );
    });

    it('lets a restaurant cancel a confirmed order', async () => {
      requireRestaurant.mock.mockImplementation(async () => ({ restaurantId: 7 }));
      getOrderByIdForUpdate.mock.mockImplementation(async () => order({ status: OrderStatus.CONFIRMED }));
      markOrderCanceled.mock.mockImplementation(async () => ({ ...order(), status: OrderStatus.CANCELED }));

      const result = await service.cancelByRestaurant(7, 5);

      assert.equal(result.status, OrderStatus.CANCELED);
    });

    it('rejects when the order belongs to someone else', async () => {
      getOrderByIdForUpdate.mock.mockImplementation(async () => order({ customerId: 99 }));

      await assert.rejects(
        () => service.cancelByCustomer(4, 5),
        assertAppError(403, ORDER_ERRORS.FORBIDDEN),
      );
    });

    it('rejects a restaurant that does not own the order', async () => {
      requireRestaurant.mock.mockImplementation(async () => ({ restaurantId: 99 }));
      getOrderByIdForUpdate.mock.mockImplementation(async () => order({ restaurantId: 7 }));

      await assert.rejects(
        () => service.cancelByRestaurant(99, 5),
        assertAppError(403, ORDER_ERRORS.FORBIDDEN),
      );
    });

    it('blocks a restaurant from canceling a delivered order', async () => {
      requireRestaurant.mock.mockImplementation(async () => ({ restaurantId: 7 }));
      getOrderByIdForUpdate.mock.mockImplementation(async () => order({ status: OrderStatus.DELIVERED }));

      await assert.rejects(
        () => service.cancelByRestaurant(7, 5),
        assertAppError(409, ORDER_ERRORS.NOT_CANCELABLE),
      );
    });

    it('returns 404 when the order does not exist', async () => {
      getOrderByIdForUpdate.mock.mockImplementation(async () => null);

      await assert.rejects(
        () => service.cancelByCustomer(4, 5),
        assertAppError(404, ORDER_ERRORS.NOT_FOUND),
      );
    });
  });

  describe('listForRestaurant', () => {
    it('returns an empty history after the restaurant is found', async () => {
      requireRestaurant.mock.mockImplementation(async () => ({ restaurantId: 3 }));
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
      requireRestaurant.mock.mockImplementation(async () => {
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
