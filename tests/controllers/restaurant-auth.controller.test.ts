import assert from 'node:assert/strict';
import { before, beforeEach, describe, it, mock } from 'node:test';
import type { RequestHandler } from 'express';
import { AppError, AUTH_ERRORS } from '../../src/errors';
import { mockFn } from '../helpers/mock-fn';
import { invokeHandler } from '../helpers/invoke-handler';

const login = mockFn();
const refresh = mockFn();
const logout = mockFn();

mock.module('../../src/services/index.ts', {
  namedExports: {
    restaurantAuthService: {
      login,
      refresh,
      logout,
    },
  },
});

let restaurantAuthController: {
  login: RequestHandler;
  refresh: RequestHandler;
  logout: RequestHandler;
};

before(async () => {
  ({ restaurantAuthController } = await import('../../src/controllers/restaurant-auth.controller.ts'));
});

const session = {
  accessToken: 'access-token',
  refreshToken: 'refresh-token',
  tokenType: 'Bearer' as const,
  expiresIn: 900,
  restaurantId: 5,
};

describe('RestaurantAuthController login', () => {
  beforeEach(() => {
    login.mock.resetCalls();
    refresh.mock.resetCalls();
    logout.mock.resetCalls();
  });

  it('returns 200 with the mapped session', async () => {
    login.mock.mockImplementation(async () => session);

    const response = await invokeHandler(restaurantAuthController.login, {
      validated: { body: { phoneNumber: '+970599000001', password: 'password1' } },
    });

    assert.deepEqual(login.mock.calls[0].arguments, [
      { phoneNumber: '+970599000001', password: 'password1' },
    ]);
    assert.deepEqual(response, {
      statusCode: 200,
      body: {
        success: true,
        message: 'Success',
        data: {
          accessToken: 'access-token',
          refreshToken: 'refresh-token',
          tokenType: 'Bearer',
          expiresIn: 900,
          restaurantId: 5,
        },
      },
    });
  });

  it('forwards a 401 from the service', async () => {
    const error = AppError.unauthorized(AUTH_ERRORS.INVALID_CREDENTIALS);
    login.mock.mockImplementation(async () => {
      throw error;
    });

    await assert.rejects(
      () =>
        invokeHandler(restaurantAuthController.login, {
          validated: { body: { phoneNumber: '+970599000001', password: 'wrong' } },
        }),
      (caught: unknown) => {
        assert.equal(caught, error);
        return true;
      },
    );
  });

  it('returns 200 with a new session from refresh', async () => {
    refresh.mock.mockImplementation(async () => session);

    const response = await invokeHandler(restaurantAuthController.refresh, {
      validated: { body: { refreshToken: 'presented-refresh' } },
    });

    assert.deepEqual(refresh.mock.calls[0].arguments, [{ refreshToken: 'presented-refresh' }]);
    assert.equal(response.statusCode, 200);
    assert.equal((response.body as { data: { restaurantId: number } }).data.restaurantId, 5);
  });

  it('returns 200 with a logged-out message', async () => {
    logout.mock.mockImplementation(async () => undefined);

    const response = await invokeHandler(restaurantAuthController.logout, {
      validated: { body: { refreshToken: 'presented-refresh' } },
    });

    assert.deepEqual(logout.mock.calls[0].arguments, [{ refreshToken: 'presented-refresh' }]);
    assert.deepEqual(response, {
      statusCode: 200,
      body: { success: true, message: 'Logged out', data: {} },
    });
  });
});
