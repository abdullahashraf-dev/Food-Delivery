import assert from 'node:assert/strict';
import { before, beforeEach, describe, it, mock } from 'node:test';
import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { RoleName } from '../../src/enums';
import { AppError, AUTH_ERRORS } from '../../src/errors';
import { signAccessToken } from '../../src/shared/jwt';
import { mockFn } from '../helpers/mock-fn';

const getRestaurantAdminByUserId = mockFn();

mock.module('../../src/services/restaurant-auth.service.ts', {
  namedExports: {
    restaurantAuthService: {
      getRestaurantAdminByUserId,
    },
  },
});

let requireRestaurantAdminAuth: RequestHandler;

before(async () => {
  ({ requireRestaurantAdminAuth } = await import(
    '../../src/middlewares/require-restaurant-admin.middleware.ts'
  ));
});

const invoke = async (authorization?: string) => {
  const req = {
    header: (name: string) => (name.toLowerCase() === 'authorization' ? authorization : undefined),
  } as Request;
  let error: unknown;

  await new Promise<void>((resolve) => {
    requireRestaurantAdminAuth(req, {} as Response, ((err?: unknown) => {
      error = err;
      resolve();
    }) as NextFunction);
  });

  return { req, error };
};

describe('requireRestaurantAdminAuth', () => {
  beforeEach(() => {
    getRestaurantAdminByUserId.mock.resetCalls();
    getRestaurantAdminByUserId.mock.mockImplementation(async () => ({
      userId: 9,
      userType: { name: 'restaurant_user' },
    }));
  });

  it('sets userId when the token is a restaurant admin access token', async () => {
    const token = signAccessToken({ userId: 9, role: RoleName.RESTAURANT_ADMIN });
    const { req, error } = await invoke(`Bearer ${token}`);

    assert.equal(error, undefined);
    assert.equal(req.userId, 9);
    assert.deepEqual(getRestaurantAdminByUserId.mock.calls[0].arguments, [9]);
  });

  it('returns 401 when the Authorization header is missing', async () => {
    const { req, error } = await invoke();

    assert.ok(error instanceof AppError);
    assert.equal(error.statusCode, 401);
    assert.equal(error.message, AUTH_ERRORS.UNAUTHENTICATED);
    assert.equal(req.userId, undefined);
    assert.equal(getRestaurantAdminByUserId.mock.calls.length, 0);
  });

  it('returns 401 when the token belongs to a customer', async () => {
    const token = signAccessToken({ userId: 9, role: RoleName.CUSTOMER });
    const { req, error } = await invoke(`Bearer ${token}`);

    assert.ok(error instanceof AppError);
    assert.equal(error.statusCode, 401);
    assert.equal(error.message, AUTH_ERRORS.UNAUTHENTICATED);
    assert.equal(req.userId, undefined);
    assert.equal(getRestaurantAdminByUserId.mock.calls.length, 0);
  });

  it('returns 401 when the token is invalid', async () => {
    const { error } = await invoke('Bearer not-a-jwt');

    assert.ok(error instanceof AppError);
    assert.equal(error.statusCode, 401);
    assert.equal(error.message, AUTH_ERRORS.UNAUTHENTICATED);
    assert.equal(getRestaurantAdminByUserId.mock.calls.length, 0);
  });

  it('forwards the 401 when the user is no longer a restaurant admin', async () => {
    getRestaurantAdminByUserId.mock.mockImplementation(async () => {
      throw AppError.unauthorized(AUTH_ERRORS.INVALID_CREDENTIALS);
    });
    const token = signAccessToken({ userId: 9, role: RoleName.RESTAURANT_ADMIN });
    const { req, error } = await invoke(`Bearer ${token}`);

    assert.ok(error instanceof AppError);
    assert.equal(error.statusCode, 401);
    assert.equal(error.message, AUTH_ERRORS.INVALID_CREDENTIALS);
    assert.equal(req.userId, undefined);
  });
});
