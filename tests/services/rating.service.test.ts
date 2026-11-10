import assert from 'node:assert/strict';
import { before, beforeEach, describe, it, mock } from 'node:test';
import { OrderStatus } from '../../src/enums';
import { AppError, RATING_ERRORS } from '../../src/errors';
import type { RatingService } from '../../src/services/rating.service';
import { mockFn } from '../helpers/mock-fn';

const getOrderDetails = mockFn();
const findByOrderAndCustomer = mockFn();
const create = mockFn();

mock.module('../../src/services/order.service.ts', {
  namedExports: {
    orderService: {
      getOrderDetails,
    },
  },
});

mock.module('../../src/repositories/rating.repository.ts', {
  namedExports: {
    ratingRepository: {
      findByOrderAndCustomer,
      create,
    },
  },
});

let service: RatingService;

before(async () => {
  const { RatingService } = await import('../../src/services/rating.service.ts');
  service = new RatingService();
});

describe('RatingService rateDeliveredOrder', () => {
  beforeEach(() => {
    getOrderDetails.mock.resetCalls();
    findByOrderAndCustomer.mock.resetCalls();
    create.mock.resetCalls();
  });

  it('creates one rating for the customer after delivery', async () => {
    getOrderDetails.mock.mockImplementation(async () => ({
      orderId: 5,
      restaurantId: 7,
      status: OrderStatus.DELIVERED,
    }));
    findByOrderAndCustomer.mock.mockImplementation(async () => null);
    create.mock.mockImplementation(async () => ({
      ratingId: 1,
      orderId: 5,
      restaurantId: 7,
      rating: 5,
      comment: 'Nice',
      createdAt: new Date('2026-10-07T12:00:00.000Z'),
    }));

    const result = await service.rateDeliveredOrder(4, 9, {
      orderId: 5,
      rating: 5,
      comment: 'Nice',
    });

    assert.equal(result.customerId, 4);
    assert.deepEqual(findByOrderAndCustomer.mock.calls[0].arguments, [5, 9]);
    assert.equal(create.mock.calls.length, 1);
  });

  it('rejects a rating before the order is delivered', async () => {
    getOrderDetails.mock.mockImplementation(async () => ({
      orderId: 5,
      status: OrderStatus.PREPARING,
    }));

    await assert.rejects(
      () => service.rateDeliveredOrder(4, 9, { orderId: 5, rating: 5 }),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.statusCode, 409);
        assert.equal(error.message, RATING_ERRORS.ORDER_NOT_DELIVERED);
        return true;
      },
    );
  });

  it('rejects a second rating from the same customer', async () => {
    getOrderDetails.mock.mockImplementation(async () => ({
      orderId: 5,
      status: OrderStatus.DELIVERED,
    }));
    findByOrderAndCustomer.mock.mockImplementation(async () => ({ ratingId: 1 }));

    await assert.rejects(
      () => service.rateDeliveredOrder(4, 9, { orderId: 5, rating: 4 }),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.message, RATING_ERRORS.ALREADY_RATED);
        return true;
      },
    );
    assert.equal(create.mock.calls.length, 0);
  });
});
