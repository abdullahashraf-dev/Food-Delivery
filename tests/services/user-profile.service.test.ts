import assert from 'node:assert/strict';
import { before, beforeEach, describe, it, mock } from 'node:test';
import { AppError, AUTH_ERRORS } from '../../src/errors';
import type { UserService } from '../../src/services/user.service';
import { mockFn } from '../helpers/mock-fn';

const getUserByEmail = mockFn();
const updateProfile = mockFn();

mock.module('../../src/repositories/user.repository.ts', {
  namedExports: {
    userRepository: {
      getUserByEmail,
      updateProfile,
    },
  },
});

let service: UserService;

before(async () => {
  const { UserService } = await import('../../src/services/user.service.ts');
  service = new UserService();
});

describe('UserService.checkEmailIsAvailable', () => {
  beforeEach(() => {
    getUserByEmail.mock.resetCalls();
  });

  it('allows a cleared email without a lookup', async () => {
    await service.checkEmailIsAvailable(null, 9);

    assert.equal(getUserByEmail.mock.calls.length, 0);
  });

  it('allows the email when it already belongs to this user', async () => {
    getUserByEmail.mock.mockImplementation(async () => ({ userId: 9 }));

    await service.checkEmailIsAvailable('ada@food.local', 9);
  });

  it('returns 409 when the email belongs to another user', async () => {
    getUserByEmail.mock.mockImplementation(async () => ({ userId: 3 }));

    await assert.rejects(
      () => service.checkEmailIsAvailable('ada@food.local', 9),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.statusCode, 409);
        assert.equal(error.message, AUTH_ERRORS.EMAIL_ALREADY_REGISTERED);
        return true;
      },
    );
  });
});

describe('UserService.updateProfile', () => {
  beforeEach(() => {
    updateProfile.mock.resetCalls();
    updateProfile.mock.mockImplementation(async () => undefined);
  });

  it('writes the sent profile fields', async () => {
    await service.updateProfile(9, { name: 'Grace Hopper', email: null });

    assert.deepEqual(updateProfile.mock.calls[0].arguments, [
      9,
      { name: 'Grace Hopper', email: null },
    ]);
  });
});
