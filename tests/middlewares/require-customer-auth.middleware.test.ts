import assert from 'node:assert/strict';
import { before, beforeEach, describe, it, mock } from 'node:test';
import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { RoleName } from '../../src/enums';
import { AppError, AUTH_ERRORS, CUSTOMER_ERRORS } from '../../src/errors';
import { signAccessToken } from '../../src/shared/jwt';
import { mockFn } from '../helpers/mock-fn';

const getActiveCustomer = mockFn();

mock.module('../../src/services/customer/customer.service.ts', {
  namedExports: {
    customerService: {
      getActiveCustomer,
    },
  },
});

let requireCustomerAuth: RequestHandler;

before(async () => {
  ({ requireCustomerAuth } = await import('../../src/middlewares/require-customer.middleware.ts'));
});

const invoke = async (authorization?: string) => {
  const req = {
    header: (name: string) => (name.toLowerCase() === 'authorization' ? authorization : undefined),
  } as Request;
  let error: unknown;

  await new Promise<void>((resolve) => {
    requireCustomerAuth(req, {} as Response, ((err?: unknown) => {
      error = err;
      resolve();
    }) as NextFunction);
  });

  return { req, error };
};

describe('requireCustomerAuth', () => {
  beforeEach(() => {
    getActiveCustomer.mock.resetCalls();
    getActiveCustomer.mock.mockImplementation(async () => ({ customerId: 4, userId: 9 }));
  });

  it('sets userId and customerId when the customer is active and verified', async () => {
    const token = signAccessToken({ userId: 9, role: RoleName.CUSTOMER });
    const { req, error } = await invoke(`Bearer ${token}`);

    assert.equal(error, undefined);
    assert.equal(req.userId, 9);
    assert.equal(req.customerId, 4);
    assert.deepEqual(getActiveCustomer.mock.calls[0].arguments, [{ userId: 9 }]);
  });

  it('returns 401 when the Authorization header is missing', async () => {
    const { req, error } = await invoke();

    assert.ok(error instanceof AppError);
    assert.equal(error.statusCode, 401);
    assert.equal(error.message, AUTH_ERRORS.UNAUTHENTICATED);
    assert.equal(req.userId, undefined);
    assert.equal(getActiveCustomer.mock.calls.length, 0);
  });

  it('returns 401 when the token is not an access token for a customer', async () => {
    const token = signAccessToken({ userId: 9, role: RoleName.RESTAURANT_ADMIN });
    const { req, error } = await invoke(`Bearer ${token}`);

    assert.ok(error instanceof AppError);
    assert.equal(error.statusCode, 401);
    assert.equal(error.message, AUTH_ERRORS.UNAUTHENTICATED);
    assert.equal(req.userId, undefined);
    assert.equal(getActiveCustomer.mock.calls.length, 0);
  });

  it('returns 401 when the token is invalid', async () => {
    const { error } = await invoke('Bearer not-a-jwt');

    assert.ok(error instanceof AppError);
    assert.equal(error.statusCode, 401);
    assert.equal(error.message, AUTH_ERRORS.UNAUTHENTICATED);
    assert.equal(getActiveCustomer.mock.calls.length, 0);
  });

  it('returns 403 when the account is deactivated', async () => {
    getActiveCustomer.mock.mockImplementation(async () => {
      throw AppError.forbidden(CUSTOMER_ERRORS.ACCOUNT_DEACTIVATED);
    });
    const token = signAccessToken({ userId: 9, role: RoleName.CUSTOMER });
    const { error } = await invoke(`Bearer ${token}`);

    assert.ok(error instanceof AppError);
    assert.equal(error.statusCode, 403);
    assert.equal(error.message, CUSTOMER_ERRORS.ACCOUNT_DEACTIVATED);
  });

  it('returns 403 when the phone is not verified', async () => {
    getActiveCustomer.mock.mockImplementation(async () => {
      throw AppError.forbidden(AUTH_ERRORS.PHONE_NOT_VERIFIED);
    });
    const token = signAccessToken({ userId: 9, role: RoleName.CUSTOMER });
    const { error } = await invoke(`Bearer ${token}`);

    assert.ok(error instanceof AppError);
    assert.equal(error.statusCode, 403);
    assert.equal(error.message, AUTH_ERRORS.PHONE_NOT_VERIFIED);
  });
});
