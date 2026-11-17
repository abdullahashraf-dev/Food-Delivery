import assert from 'node:assert/strict';
import { before, beforeEach, describe, it, mock } from 'node:test';
import { RoleName, UserTypeName } from '../../src/enums';
import { AppError, AUTH_ERRORS } from '../../src/errors';
import type { RestaurantAuthService } from '../../src/services/restaurant-auth.service';
import { mockFn } from '../helpers/mock-fn';

const getUserByPhone = mockFn();
const getUserById = mockFn();
const insertRefreshToken = mockFn();
const consumeRefreshToken = mockFn();
const revokePresentedToken = mockFn();
const getByUserId = mockFn();
const comparePassword = mockFn();
const signAccessToken = mockFn();
const signRefreshToken = mockFn();
const getAccessExpiresInSeconds = mockFn();
const verifyRefreshToken = mockFn();
const parseUserIdFromSub = mockFn();

const allMocks = [
  getUserByPhone,
  getUserById,
  insertRefreshToken,
  consumeRefreshToken,
  revokePresentedToken,
  getByUserId,
  comparePassword,
  signAccessToken,
  signRefreshToken,
  getAccessExpiresInSeconds,
  verifyRefreshToken,
  parseUserIdFromSub,
];

mock.module('../../src/services/user.service.ts', {
  namedExports: {
    userService: {
      getUserByPhone,
      getUserById,
    },
  },
});

mock.module('../../src/services/refresh-token.service.ts', {
  namedExports: {
    refreshTokenService: {
      insertRefreshToken,
      consumeRefreshToken,
      revokePresentedToken,
    },
  },
});

mock.module('../../src/services/restaurant/restaurant.service.ts', {
  namedExports: {
    restaurantService: {
      getByUserId,
    },
  },
});

mock.module('../../src/shared/index.ts', {
  namedExports: {
    comparePassword,
  },
});

mock.module('../../src/shared/jwt.ts', {
  namedExports: {
    signAccessToken,
    signRefreshToken,
    getAccessExpiresInSeconds,
    verifyRefreshToken,
    parseUserIdFromSub,
  },
});

let service: RestaurantAuthService;

before(async () => {
  ({ restaurantAuthService: service } = await import('../../src/services/restaurant-auth.service.ts'));
});

const restaurantAdminUser = {
  userId: 9,
  password: 'hashed',
  userType: { name: UserTypeName.RESTAURANT_USER },
};

const assertAppError = (statusCode: number, message: string) => (error: unknown) => {
  assert.ok(error instanceof AppError);
  assert.equal(error.statusCode, statusCode);
  assert.equal(error.message, message);
  return true;
};

beforeEach(() => {
  for (const fn of allMocks) {
    fn.mock.resetCalls();
  }

  getUserByPhone.mock.mockImplementation(async () => restaurantAdminUser);
  getUserById.mock.mockImplementation(async () => restaurantAdminUser);
  getByUserId.mock.mockImplementation(async () => ({ restaurantId: 5, userId: 9 }));
  comparePassword.mock.mockImplementation(async () => true);
  signAccessToken.mock.mockImplementation(() => 'access-token');
  signRefreshToken.mock.mockImplementation(() => 'refresh-token');
  getAccessExpiresInSeconds.mock.mockImplementation(() => 900);
  verifyRefreshToken.mock.mockImplementation(() => ({ sub: '9', typ: 'refresh' }));
  parseUserIdFromSub.mock.mockImplementation(() => 9);
});

describe('RestaurantAuthService login', () => {
  it('issues a restaurant admin session scoped to the owned restaurant', async () => {
    const session = await service.login({ phoneNumber: '+970599000001', password: 'password1' });

    assert.deepEqual(getUserByPhone.mock.calls[0].arguments, ['+970599000001']);
    assert.deepEqual(comparePassword.mock.calls[0].arguments, ['password1', 'hashed']);
    assert.deepEqual(getByUserId.mock.calls[0].arguments, [9]);
    assert.deepEqual(signAccessToken.mock.calls[0].arguments, [
      { userId: 9, role: RoleName.RESTAURANT_ADMIN },
    ]);
    assert.deepEqual(insertRefreshToken.mock.calls[0].arguments, [9, 'refresh-token']);
    assert.deepEqual(session, {
      accessToken: 'access-token',
      refreshToken: 'refresh-token',
      tokenType: 'Bearer',
      expiresIn: 900,
      restaurantId: 5,
    });
  });

  it('returns 401 when the password does not match', async () => {
    comparePassword.mock.mockImplementation(async () => false);

    await assert.rejects(
      () => service.login({ phoneNumber: '+970599000001', password: 'wrong' }),
      assertAppError(401, AUTH_ERRORS.INVALID_CREDENTIALS),
    );

    assert.equal(getByUserId.mock.calls.length, 0);
    assert.equal(signAccessToken.mock.calls.length, 0);
  });

  it('returns 401 when the user is not a restaurant admin', async () => {
    getUserByPhone.mock.mockImplementation(async () => ({
      ...restaurantAdminUser,
      userType: { name: UserTypeName.CUSTOMER },
    }));

    await assert.rejects(
      () => service.login({ phoneNumber: '+970599000001', password: 'password1' }),
      assertAppError(401, AUTH_ERRORS.INVALID_CREDENTIALS),
    );

    assert.equal(getByUserId.mock.calls.length, 0);
    assert.equal(signAccessToken.mock.calls.length, 0);
  });
});

describe('RestaurantAuthService refresh', () => {
  it('consumes the refresh token and issues a new session', async () => {
    const session = await service.refresh({ refreshToken: 'presented-refresh' });

    assert.deepEqual(consumeRefreshToken.mock.calls[0].arguments, ['presented-refresh']);
    assert.deepEqual(getUserById.mock.calls[0].arguments, [9]);
    assert.equal(session.restaurantId, 5);
    assert.equal(session.accessToken, 'access-token');
  });

  it('returns 401 when the refresh token is invalid', async () => {
    verifyRefreshToken.mock.mockImplementation(() => {
      throw new Error('Invalid refresh token');
    });

    await assert.rejects(
      () => service.refresh({ refreshToken: 'not-a-jwt' }),
      assertAppError(401, AUTH_ERRORS.UNAUTHENTICATED),
    );

    assert.equal(consumeRefreshToken.mock.calls.length, 0);
  });

  it('returns 401 when the user is no longer a restaurant admin', async () => {
    getUserById.mock.mockImplementation(async () => ({
      ...restaurantAdminUser,
      userType: { name: UserTypeName.CUSTOMER },
    }));

    await assert.rejects(
      () => service.refresh({ refreshToken: 'presented-refresh' }),
      assertAppError(401, AUTH_ERRORS.INVALID_CREDENTIALS),
    );

    assert.equal(signAccessToken.mock.calls.length, 0);
  });
});

describe('RestaurantAuthService logout', () => {
  it('revokes the presented refresh token', async () => {
    await service.logout({ refreshToken: 'presented-refresh' });

    assert.deepEqual(revokePresentedToken.mock.calls[0].arguments, [9, 'presented-refresh']);
  });

  it('returns 401 when the refresh token is invalid', async () => {
    verifyRefreshToken.mock.mockImplementation(() => {
      throw new Error('Invalid refresh token');
    });

    await assert.rejects(
      () => service.logout({ refreshToken: 'not-a-jwt' }),
      assertAppError(401, AUTH_ERRORS.UNAUTHENTICATED),
    );

    assert.equal(revokePresentedToken.mock.calls.length, 0);
  });
});

describe('RestaurantAuthService getRestaurantAdminByUserId', () => {
  it('returns the user when they are a restaurant admin', async () => {
    const user = await service.getRestaurantAdminByUserId(9);

    assert.equal(user.userId, 9);
  });

  it('returns 401 when the user does not exist', async () => {
    getUserById.mock.mockImplementation(async () => null);

    await assert.rejects(
      () => service.getRestaurantAdminByUserId(9),
      assertAppError(401, AUTH_ERRORS.INVALID_CREDENTIALS),
    );
  });

  it('returns 401 when the user is not a restaurant admin', async () => {
    getUserById.mock.mockImplementation(async () => ({
      ...restaurantAdminUser,
      userType: { name: UserTypeName.CUSTOMER },
    }));

    await assert.rejects(
      () => service.getRestaurantAdminByUserId(9),
      assertAppError(401, AUTH_ERRORS.INVALID_CREDENTIALS),
    );
  });
});
