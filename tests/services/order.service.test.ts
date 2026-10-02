import assert from 'node:assert/strict';
import { before, beforeEach, describe, it, mock } from 'node:test';
import { OrderStatus } from '../../src/enums';
import { AppError, CART_ERRORS, RESTAURANT_ERRORS } from '../../src/errors';
import type { OrderService } from '../../src/services/order.service';
import { CartItemResponse } from '../../src/types/cart';
import { orderListRow } from '../helpers/order-list-row';

const viewCart = mock.fn();
const getOrdersByCustomerId = mock.fn();
const findByRestaurantId = mock.fn();
const getById = mock.fn();

mock.module('../../src/repositories/order.repository.ts', {
  namedExports: {
    orderRepository: {
      getOrdersByCustomerId,
      findByRestaurantId,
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

  describe('listCustomerOrders', () => {
    it('defaults to page 1 and limit 10', async () => {
      getOrdersByCustomerId.mock.mockImplementation(async () => ({ rows: [], total: 0 }));

      const result = await service.listCustomerOrders(4, {});

      assert.deepEqual(getOrdersByCustomerId.mock.calls[0].arguments[0], {
        customerId: 4,
        status: undefined,
        skip: 0,
        take: 10,
      });
      assert.deepEqual(result, {
        customerId: 4,
        orders: [],
        page: 1,
        limit: 10,
        total: 0,
      });
    });

    it('pages and filters by status', async () => {
      const row = orderListRow();
      getOrdersByCustomerId.mock.mockImplementation(async () => ({ rows: [row], total: 11 }));

      const result = await service.listCustomerOrders(4, {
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
