import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { Request, Response } from 'express';
import { AppError, AUTH_ERRORS, ORDER_ERRORS } from '../../src/errors';
import { requireOrderStatusActor } from '../../src/middlewares/require-order-status-actor.middleware';

type Outcome = { nextCalled: boolean; error?: unknown; restaurantId?: number };

const invoke = (headers: Record<string, string | undefined>): Outcome => {
  const req = {
    header(name: string) {
      return headers[name];
    },
  } as unknown as Request;

  const outcome: Outcome = { nextCalled: false };

  requireOrderStatusActor(req, {} as Response, (error?: unknown) => {
    outcome.nextCalled = true;
    outcome.error = error;
  });

  outcome.restaurantId = req.restaurantId;
  return outcome;
};

const assertAppError = (outcome: Outcome, statusCode: number, message: string) => {
  assert.equal(outcome.nextCalled, true);
  assert.ok(outcome.error instanceof AppError);
  assert.equal((outcome.error as AppError).statusCode, statusCode);
  assert.equal((outcome.error as AppError).message, message);
};

describe('requireOrderStatusActor', () => {
  it('accepts a valid restaurant id and sets it on the request', () => {
    const outcome = invoke({ 'x-restaurant-id': '7' });

    assert.equal(outcome.nextCalled, true);
    assert.equal(outcome.error, undefined);
    assert.equal(outcome.restaurantId, 7);
  });

  it('rejects a customer actor with 403', () => {
    assertAppError(
      invoke({ 'x-customer-id': '4' }),
      403,
      'Customers cannot update order status',
    );
  });

  it('requires the restaurant header with 401', () => {
    assertAppError(invoke({}), 401, ORDER_ERRORS.STATUS_MISSING_ACTOR);
  });

  it('rejects an invalid restaurant id with 401 instead of crashing', () => {
    assertAppError(
      invoke({ 'x-restaurant-id': 'abc' }),
      401,
      AUTH_ERRORS.UNAUTHENTICATED,
    );
    assertAppError(invoke({ 'x-restaurant-id': '0' }), 401, AUTH_ERRORS.UNAUTHENTICATED);
    assertAppError(invoke({ 'x-restaurant-id': '7.5' }), 401, AUTH_ERRORS.UNAUTHENTICATED);
    assertAppError(invoke({ 'x-restaurant-id': '' }), 401, AUTH_ERRORS.UNAUTHENTICATED);
  });
});
