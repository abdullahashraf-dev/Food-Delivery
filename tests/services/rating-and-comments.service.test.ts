import assert from 'node:assert/strict';
import { before, beforeEach, describe, it, mock } from 'node:test';
import { AppError, AUTH_ERRORS, CUSTOMER_ERRORS, ORDER_ERRORS, RATING_ERRORS } from '../../src/errors';
import type { RatingService } from '../../src/services/rating.service';

const requireActiveCustomer = mock.fn();
const getOrderDetails = mock.fn();
const findByOrderId = mock.fn();
const create = mock.fn();
const update = mock.fn();

mock.module('../../src/services/require-active-customer.ts', {
  namedExports: {
    requireActiveCustomer,
  },
});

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
      findByOrderId,
      create,
      update,
    },
  },
});

let service: RatingService;

before(async () => {
  const { RatingService } = await import('../../src/services/rating.service.ts');
  service = new RatingService();
});

const assertAppError = (statusCode: number, message: string) => (error: unknown) => {
  assert.ok(error instanceof AppError);
  assert.equal(error.statusCode, statusCode);
  assert.equal(error.message, message);
  return true;
};

describe('RatingService.ratingAndComments', () => {
  beforeEach(() => {
    requireActiveCustomer.mock.resetCalls();
    getOrderDetails.mock.resetCalls();
    findByOrderId.mock.resetCalls();
    create.mock.resetCalls();
    update.mock.resetCalls();
  });

  it('creates a new rating for a delivered owned order', async () => {
    const createdAt = new Date('2026-10-08T12:00:00.000Z');
    requireActiveCustomer.mock.mockImplementation(async () => ({ customerId: 4, userId: 40 }));
    getOrderDetails.mock.mockImplementation(async () => ({ orderId: 5, restaurantId: 2, status: 'delivered' }));
    findByOrderId.mock.mockImplementation(async () => null);
    create.mock.mockImplementation(async (data) => ({ ratingId: 8, createdAt, ...data }));

    const result = await service.ratingAndComments(4, { orderId: 5, rating: 5, comment: 'Great' });

    assert.deepEqual(requireActiveCustomer.mock.calls[0].arguments, [4]);
    assert.deepEqual(getOrderDetails.mock.calls[0].arguments, [4, 5]);
    assert.deepEqual(findByOrderId.mock.calls[0].arguments, [5]);
    assert.deepEqual(create.mock.calls[0].arguments, [
      { userId: 40, restaurantId: 2, orderId: 5, rating: 5, comment: 'Great' },
    ]);
    assert.deepEqual(result, {
      ratingId: 8,
      customerId: 4,
      orderId: 5,
      restaurantId: 2,
      rating: 5,
      comment: 'Great',
      createdAt,
      created: true,
    });
  });

  it('updates an existing rating and keeps the old comment when none is sent', async () => {
    const existing = {
      ratingId: 8,
      userId: 40,
      restaurantId: 2,
      orderId: 5,
      rating: 3,
      comment: 'old',
      createdAt: new Date('2026-10-08T12:00:00.000Z'),
    };
    requireActiveCustomer.mock.mockImplementation(async () => ({ customerId: 4, userId: 40 }));
    getOrderDetails.mock.mockImplementation(async () => ({ orderId: 5, restaurantId: 2, status: 'delivered' }));
    findByOrderId.mock.mockImplementation(async () => existing);
    update.mock.mockImplementation(async (rating) => rating);

    const result = await service.ratingAndComments(4, { orderId: 5, rating: 5 });

    assert.equal(existing.rating, 5);
    assert.equal(existing.comment, 'old');
    assert.deepEqual(update.mock.calls[0].arguments, [existing]);
    assert.equal(result.created, false);
    assert.equal(result.comment, 'old');
  });

  it('updates the comment to null when explicitly cleared', async () => {
    const existing = {
      ratingId: 8,
      userId: 40,
      restaurantId: 2,
      orderId: 5,
      rating: 3,
      comment: 'old',
      createdAt: new Date('2026-10-08T12:00:00.000Z'),
    };
    requireActiveCustomer.mock.mockImplementation(async () => ({ customerId: 4, userId: 40 }));
    getOrderDetails.mock.mockImplementation(async () => ({ orderId: 5, restaurantId: 2, status: 'delivered' }));
    findByOrderId.mock.mockImplementation(async () => existing);
    update.mock.mockImplementation(async (rating) => rating);

    const result = await service.ratingAndComments(4, { orderId: 5, rating: 4, comment: null });

    assert.equal(existing.rating, 4);
    assert.equal(existing.comment, null);
    assert.equal(result.comment, null);
  });

  it('rejects orders that are not delivered', async () => {
    requireActiveCustomer.mock.mockImplementation(async () => ({ customerId: 4, userId: 40 }));
    getOrderDetails.mock.mockImplementation(async () => ({ orderId: 5, restaurantId: 2, status: 'preparing' }));

    await assert.rejects(
      () => service.ratingAndComments(4, { orderId: 5, rating: 5 }),
      assertAppError(409, RATING_ERRORS.ORDER_NOT_DELIVERED),
    );
    assert.equal(findByOrderId.mock.calls.length, 0);
  });

  it('propagates 401 for an unknown customer', async () => {
    requireActiveCustomer.mock.mockImplementation(async () => {
      throw AppError.unauthorized(AUTH_ERRORS.UNAUTHENTICATED);
    });

    await assert.rejects(
      () => service.ratingAndComments(4, { orderId: 5, rating: 5 }),
      assertAppError(401, AUTH_ERRORS.UNAUTHENTICATED),
    );
    assert.equal(getOrderDetails.mock.calls.length, 0);
  });

  it('propagates 403 for a deactivated customer', async () => {
    requireActiveCustomer.mock.mockImplementation(async () => {
      throw AppError.forbidden(CUSTOMER_ERRORS.ACCOUNT_DEACTIVATED);
    });

    await assert.rejects(
      () => service.ratingAndComments(4, { orderId: 5, rating: 5 }),
      assertAppError(403, CUSTOMER_ERRORS.ACCOUNT_DEACTIVATED),
    );
    assert.equal(getOrderDetails.mock.calls.length, 0);
  });

  it('propagates 404 when the order is missing or not owned', async () => {
    requireActiveCustomer.mock.mockImplementation(async () => ({ customerId: 4, userId: 40 }));
    getOrderDetails.mock.mockImplementation(async () => {
      throw AppError.notFound(ORDER_ERRORS.NOT_FOUND);
    });

    await assert.rejects(
      () => service.ratingAndComments(4, { orderId: 5, rating: 5 }),
      assertAppError(404, ORDER_ERRORS.NOT_FOUND),
    );
  });
});
