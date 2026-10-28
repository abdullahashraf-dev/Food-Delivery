import assert from 'node:assert/strict';
import { before, describe, it, mock } from 'node:test';
import { AppError, RESTAURANT_ERRORS } from '../../src/errors';
import type { RestaurantOrderService } from '../../src/services/restaurant-order.service';
import { mockFn } from '../helpers/mock-fn';

const getById = mockFn();
const listForRestaurant = mockFn();

mock.module('../../src/services/restaurant.service.ts', {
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
      cancelByRestaurant: mockFn(),
      updateRestaurantOrderStatus: mockFn(),
    },
  },
});

let service: RestaurantOrderService;

before(async () => {
  const { RestaurantOrderService } = await import('../../src/services/restaurant-order.service.ts');
  service = new RestaurantOrderService();
});

describe('RestaurantOrderService listOrders', () => {
  it('returns 404 and skips the order query when the restaurant is missing', async () => {
    getById.mock.mockImplementation(async () => {
      throw AppError.notFound(RESTAURANT_ERRORS.NOT_FOUND);
    });

    await assert.rejects(
      () => service.listOrders(99, { page: 1, limit: 20 }),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.statusCode, 404);
        assert.equal(error.message, RESTAURANT_ERRORS.NOT_FOUND);
        return true;
      },
    );
    assert.equal(listForRestaurant.mock.calls.length, 0);
  });
});
