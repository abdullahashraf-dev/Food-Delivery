import assert from 'node:assert/strict';
import { before, beforeEach, describe, it, mock } from 'node:test';
import type { RequestHandler } from 'express';
import { invokeHandler } from '../helpers/invoke-handler';

const ratingAndComments = mock.fn();

mock.module('../../src/services/index.ts', {
  namedExports: {
    customerService: {
      ratingAndComments,
    },
  },
});

let customerController: {
  ratingAndComments: RequestHandler;
};

before(async () => {
  ({ customerController } = await import('../../src/controllers/customer.controller.ts'));
});

describe('CustomerController.ratingAndComments', () => {
  beforeEach(() => {
    ratingAndComments.mock.resetCalls();
  });

  it('returns 200 with the mapped rating payload', async () => {
    ratingAndComments.mock.mockImplementation(async () => ({
      ratingId: 8,
      customerId: 4,
      orderId: 5,
      restaurantId: 2,
      rating: 5,
      comment: 'Great food',
      createdAt: new Date('2026-10-08T12:00:00.000Z'),
      created: true,
    }));

    const response = await invokeHandler(customerController.ratingAndComments, {
      customerId: 4,
      validated: { body: { orderId: 5, rating: 5, comment: 'Great food' } },
    });

    assert.deepEqual(ratingAndComments.mock.calls[0].arguments, [
      4,
      { orderId: 5, rating: 5, comment: 'Great food' },
    ]);
    assert.deepEqual(response, {
      statusCode: 200,
      body: {
        success: true,
        message: 'Success',
        data: {
          ratingId: 8,
          customerId: 4,
          orderId: 5,
          restaurantId: 2,
          rating: 5,
          comment: 'Great food',
          createdAt: '2026-10-08T12:00:00.000Z',
          created: true,
        },
      },
    });
  });
});
