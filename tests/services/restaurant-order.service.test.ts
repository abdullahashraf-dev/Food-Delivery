import assert from 'node:assert/strict';
import { before, beforeEach, describe, it, mock } from 'node:test';
import { OrderStatus } from '../../src/enums';
import { AppError, RESTAURANT_ERRORS } from '../../src/errors';
import type { RestaurantOrderService } from '../../src/services/restaurant-order.service';
import { mockFn } from '../helpers/mock-fn';

const getById = mockFn();
const listForRestaurant = mockFn();
const cancelByRestaurant = mockFn();
const updateRestaurantOrderStatus = mockFn();

mock.module('../../src/services/restaurant/restaurant.service.ts', {
  namedExports: {
    restaurantService: {
      getById,
    },
  },
});

mock.module('../../src/services/order.service.ts', {
  namedExports: {
    orderService: {
      listForRestaurant,
      cancelByRestaurant,
      updateRestaurantOrderStatus,
    },
  },
});

let service: RestaurantOrderService;

before(async () => {
  const { RestaurantOrderService } = await import('../../src/services/restaurant-order.service.ts');
  service = new RestaurantOrderService();
});

beforeEach(() => {
  getById.mock.resetCalls();
  listForRestaurant.mock.resetCalls();
  cancelByRestaurant.mock.resetCalls();
  updateRestaurantOrderStatus.mock.resetCalls();
});

describe('RestaurantOrderService listOrders', () => {
  it('returns 404 and skips the order query when the restaurant is missing', async () => {
    getById.mock.mockImplementation(async () => {
      throw AppError.notFound(RESTAURANT_ERRORS.NOT_FOUND);
    });

    await assert.rejects(
      () => service.listOrders(99, { page: 1, limit: 20 }, 42),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.statusCode, 404);
        assert.equal(error.message, RESTAURANT_ERRORS.NOT_FOUND);
        return true;
      },
    );
    assert.equal(listForRestaurant.mock.calls.length, 0);
  });

  it('returns 403 and skips the order query when the caller does not own the restaurant', async () => {
    getById.mock.mockImplementation(async () => ({ restaurantId: 99, userId: 42 }));

    await assert.rejects(
      () => service.listOrders(99, { page: 1, limit: 20 }, 7),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.statusCode, 403);
        assert.equal(error.message, RESTAURANT_ERRORS.NOT_OWNER);
        return true;
      },
    );
    assert.equal(listForRestaurant.mock.calls.length, 0);
  });
});

describe('RestaurantOrderService cancelOrder', () => {
  it('returns 403 and does not cancel when the caller does not own the restaurant', async () => {
    getById.mock.mockImplementation(async () => ({ restaurantId: 99, userId: 42 }));

    await assert.rejects(
      () => service.cancelOrder(99, 5, 7),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.statusCode, 403);
        assert.equal(error.message, RESTAURANT_ERRORS.NOT_OWNER);
        return true;
      },
    );
    assert.equal(cancelByRestaurant.mock.calls.length, 0);
  });
});

describe('RestaurantOrderService updateOrderStatus', () => {
  it('returns 403 and does not update when the caller does not own the restaurant', async () => {
    getById.mock.mockImplementation(async () => ({ restaurantId: 99, userId: 42 }));

    await assert.rejects(
      () => service.updateOrderStatus(99, 5, 7, OrderStatus.CONFIRMED),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.statusCode, 403);
        assert.equal(error.message, RESTAURANT_ERRORS.NOT_OWNER);
        return true;
      },
    );
    assert.equal(updateRestaurantOrderStatus.mock.calls.length, 0);
  });
});
