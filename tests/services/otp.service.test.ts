import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { before, beforeEach, describe, it, mock } from 'node:test';
import { AppError, AUTH_ERRORS } from '../../src/errors';
import type { OtpService } from '../../src/services/otp.service';
import { OTP_DEV_BYPASS_CODE } from '../../src/types/otp';
import { mockFn } from '../helpers/mock-fn';

const env = {
  isDevelopment: true,
  jwt: { accessSecret: 'test_access_secret_must_be_32_chars' },
};

const getLatestUnusedOtpByUserId = mockFn();
const markOtpAsUsed = mockFn();
const incrementOtpAttempts = mockFn();

mock.module('../../src/config/index.ts', {
  namedExports: { env },
});

mock.module('../../src/repositories/otp.repository.ts', {
  namedExports: {
    otpRepository: {
      getLatestUnusedOtpByUserId,
      markOtpAsUsed,
      incrementOtpAttempts,
      invalidateUnusedOtpByUserId: mockFn(),
      insertOtp: mockFn(),
    },
  },
});

let service: OtpService;

before(async () => {
  const { OtpService } = await import('../../src/services/otp.service.ts');
  service = new OtpService();
});

const storedOtp = {
  otpId: 11,
  userId: 9,
  codeHash: createHmac('sha256', env.jwt.accessSecret).update('654321').digest('hex'),
  attemptCount: 0,
  expiresAt: new Date(Date.now() + 60_000),
};

const assertAppError = (statusCode: number, message: string) => (error: unknown) => {
  assert.ok(error instanceof AppError);
  assert.equal(error.statusCode, statusCode);
  assert.equal(error.message, message);
  return true;
};

describe('OtpService.verifyOtp', () => {
  beforeEach(() => {
    env.isDevelopment = true;
    getLatestUnusedOtpByUserId.mock.resetCalls();
    markOtpAsUsed.mock.resetCalls();
    incrementOtpAttempts.mock.resetCalls();
    getLatestUnusedOtpByUserId.mock.mockImplementation(async () => storedOtp);
    markOtpAsUsed.mock.mockImplementation(async () => undefined);
  });

  it('accepts the static bypass code in development', async () => {
    await service.verifyOtp(9, OTP_DEV_BYPASS_CODE);

    assert.deepEqual(markOtpAsUsed.mock.calls[0].arguments, [11]);
    assert.equal(incrementOtpAttempts.mock.calls.length, 0);
  });

  it('accepts the static bypass code in development when no OTP is stored', async () => {
    getLatestUnusedOtpByUserId.mock.mockImplementation(async () => null);

    await service.verifyOtp(9, OTP_DEV_BYPASS_CODE);

    assert.equal(markOtpAsUsed.mock.calls.length, 0);
  });

  it('rejects the static bypass code when not in development', async () => {
    env.isDevelopment = false;

    await assert.rejects(
      () => service.verifyOtp(9, OTP_DEV_BYPASS_CODE),
      assertAppError(400, AUTH_ERRORS.INCORRECT_CODE),
    );
    assert.equal(incrementOtpAttempts.mock.calls.length, 1);
  });
});
