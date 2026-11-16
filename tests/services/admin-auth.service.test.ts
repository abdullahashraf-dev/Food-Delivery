import assert from 'node:assert/strict';
import { before, beforeEach, describe, it, mock } from 'node:test';
import { RoleName, UserTypeName } from '../../src/enums';
import { AppError, AUTH_ERRORS } from '../../src/errors';
import type { AdminAuthService } from '../../src/services/admin-auth.service';
import { mockFn } from '../helpers/mock-fn';

const getUserByPhone = mockFn();
const getUserById = mockFn();
const comparePassword = mockFn();
const insertRefreshToken = mockFn();
const consumeRefreshToken = mockFn();
const revokePresentedToken = mockFn();
const signAccessToken = mockFn();
const signRefreshToken = mockFn();
const getAccessExpiresInSeconds = mockFn();
const verifyRefreshToken = mockFn();
const parseUserIdFromSub = mockFn();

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

let service: AdminAuthService;

before(async () => {
  const { AdminAuthService } = await import('../../src/services/admin-auth.service.ts');
  service = new AdminAuthService();
});

beforeEach(() => {
  for (const fn of [
    getUserByPhone,
    getUserById,
    comparePassword,
    insertRefreshToken,
    consumeRefreshToken,
    revokePresentedToken,
    signAccessToken,
    signRefreshToken,
    getAccessExpiresInSeconds,
    verifyRefreshToken,
    parseUserIdFromSub,
  ]) {
    fn.mock.resetCalls();
  }

  comparePassword.mock.mockImplementation(async () => true);
  insertRefreshToken.mock.mockImplementation(async () => undefined);
  signAccessToken.mock.mockImplementation(() => 'access');
  signRefreshToken.mock.mockImplementation(() => 'refresh');
  getAccessExpiresInSeconds.mock.mockImplementation(() => 900);
});

describe('AdminAuthService login', () => {
  it('issues an admin session for an admin userType with admin role', async () => {
    getUserByPhone.mock.mockImplementation(async () => ({
      userId: 1,
      password: 'hash',
      userType: { name: UserTypeName.ADMIN },
      roles: [{ name: RoleName.ADMIN }],
    }));

    const session = await service.login({ phoneNumber: '+970599000000', password: 'password' });

    assert.equal(session.accessToken, 'access');
    assert.equal(session.role, RoleName.ADMIN);
    assert.deepEqual(signAccessToken.mock.calls[0].arguments[0], {
      userId: 1,
      role: RoleName.ADMIN,
    });
  });

  it('prefers super_admin when both roles are present', async () => {
    getUserByPhone.mock.mockImplementation(async () => ({
      userId: 1,
      password: 'hash',
      userType: { name: UserTypeName.ADMIN },
      roles: [{ name: RoleName.ADMIN }, { name: RoleName.SUPER_ADMIN }],
    }));

    const session = await service.login({ phoneNumber: '+970599000000', password: 'password' });

    assert.equal(session.role, RoleName.SUPER_ADMIN);
  });

  it('rejects a non-admin userType', async () => {
    getUserByPhone.mock.mockImplementation(async () => ({
      userId: 9,
      password: 'hash',
      userType: { name: UserTypeName.CUSTOMER },
      roles: [{ name: RoleName.CUSTOMER }],
    }));

    await assert.rejects(
      () => service.login({ phoneNumber: '+970599000001', password: 'password' }),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.statusCode, 401);
        assert.equal(error.message, AUTH_ERRORS.INVALID_CREDENTIALS);
        return true;
      },
    );
    assert.equal(signAccessToken.mock.calls.length, 0);
  });
});
