import assert from 'node:assert/strict';
import { before, beforeEach, describe, it, mock } from 'node:test';
import { AppError, AUTH_ERRORS, CUSTOMER_ERRORS } from '../../src/errors';
import type { CustomerService } from '../../src/services/customer/customer.service';
import { mockFn } from '../helpers/mock-fn';

const getCustomer = mockFn();
const checkEmailIsAvailable = mockFn();
const updateUserProfile = mockFn();

mock.module('../../src/repositories/customer.repository.ts', {
  namedExports: {
    customerRepository: {
      getCustomer,
    },
  },
});

mock.module('../../src/services/user.service.ts', {
  namedExports: {
    userService: {
      checkEmailIsAvailable,
      updateProfile: updateUserProfile,
    },
  },
});

mock.module('../../src/services/address.service.ts', {
  namedExports: {
    addressService: {},
  },
});

mock.module('../../src/services/payment-method.service.ts', {
  namedExports: {
    paymentMethodService: {},
  },
});

mock.module('../../src/services/rating.service.ts', {
  namedExports: {
    ratingService: {},
  },
});

mock.module('../../src/services/order.service.ts', {
  namedExports: {
    orderService: {},
  },
});

mock.module('../../src/services/refresh-token.service.ts', {
  namedExports: {
    refreshTokenService: {},
  },
});

let service: CustomerService;

before(async () => {
  const { CustomerService } = await import('../../src/services/customer/customer.service.ts');
  service = new CustomerService();
});

const customer = () => ({
  customerId: 4,
  userId: 9,
  isActive: true,
  user: {
    name: 'Ada Lovelace',
    phone: '+970599000001',
    email: 'ada@food.local',
    phoneVerified: true,
  },
});

const profile = {
  customerId: 4,
  fullName: 'Ada Lovelace',
  phoneNumber: '+970599000001',
  email: 'ada@food.local',
  phoneVerified: true,
  isActive: true,
};

const assertAppError = (statusCode: number, message: string) => (error: unknown) => {
  assert.ok(error instanceof AppError);
  assert.equal(error.statusCode, statusCode);
  assert.equal(error.message, message);
  return true;
};

describe('CustomerService.getProfile', () => {
  beforeEach(() => {
    getCustomer.mock.resetCalls();
  });

  it('returns the customer profile', async () => {
    getCustomer.mock.mockImplementation(async () => customer());

    assert.deepEqual(await service.getProfile(4), profile);
    assert.deepEqual(getCustomer.mock.calls[0].arguments, [{ customerId: 4 }]);
  });

  it('returns 404 when the customer is missing', async () => {
    getCustomer.mock.mockImplementation(async () => null);

    await assert.rejects(
      () => service.getProfile(4),
      assertAppError(404, CUSTOMER_ERRORS.NOT_FOUND),
    );
  });
});

describe('CustomerService.updateProfile', () => {
  beforeEach(() => {
    getCustomer.mock.resetCalls();
    checkEmailIsAvailable.mock.resetCalls();
    updateUserProfile.mock.resetCalls();
    checkEmailIsAvailable.mock.mockImplementation(async () => undefined);
    updateUserProfile.mock.mockImplementation(async () => undefined);
  });

  it('returns 400 when no fields are sent', async () => {
    await assert.rejects(
      () => service.updateProfile(4, {}),
      assertAppError(400, CUSTOMER_ERRORS.EMPTY_PROFILE_UPDATE),
    );
    assert.equal(getCustomer.mock.calls.length, 0);
  });

  it('updates the full name and leaves the email unchanged', async () => {
    getCustomer.mock.mockImplementation(async () => customer());

    const updated = await service.updateProfile(4, { fullName: 'Grace Hopper' });

    assert.equal(updated.fullName, 'Grace Hopper');
    assert.equal(updated.email, 'ada@food.local');
    assert.equal(updated.phoneNumber, '+970599000001');
    assert.equal(checkEmailIsAvailable.mock.calls.length, 0);
    assert.deepEqual(updateUserProfile.mock.calls[0].arguments, [9, { name: 'Grace Hopper' }]);
  });

  it('normalizes and stores a new email', async () => {
    getCustomer.mock.mockImplementation(async () => customer());

    const updated = await service.updateProfile(4, { email: 'Ada@Food.Local' });

    assert.equal(updated.email, 'ada@food.local');
    assert.deepEqual(checkEmailIsAvailable.mock.calls[0].arguments, ['ada@food.local', 9]);
    assert.deepEqual(updateUserProfile.mock.calls[0].arguments, [9, { email: 'ada@food.local' }]);
  });

  it('clears the email when null is sent', async () => {
    getCustomer.mock.mockImplementation(async () => customer());

    const updated = await service.updateProfile(4, { email: null });

    assert.equal(updated.email, null);
    assert.equal(checkEmailIsAvailable.mock.calls.length, 1);
    assert.deepEqual(updateUserProfile.mock.calls[0].arguments, [9, { email: null }]);
  });

  it('returns 409 when the email belongs to another user', async () => {
    getCustomer.mock.mockImplementation(async () => customer());
    checkEmailIsAvailable.mock.mockImplementation(async () => {
      throw AppError.conflict(AUTH_ERRORS.EMAIL_ALREADY_REGISTERED);
    });

    await assert.rejects(
      () => service.updateProfile(4, { email: 'taken@food.local' }),
      assertAppError(409, AUTH_ERRORS.EMAIL_ALREADY_REGISTERED),
    );
    assert.equal(updateUserProfile.mock.calls.length, 0);
  });
});
