import assert from 'node:assert/strict';
import { before, beforeEach, describe, it, mock } from 'node:test';
import { AppError, CUSTOMER_ERRORS } from '../../src/errors';
import type { CustomerService } from '../../src/services/customer/customer.service';
import { mockFn } from '../helpers/mock-fn';

const getCustomer = mockFn();
const deactivateAccount = mockFn();
const activateAccount = mockFn();
const runInTransaction = mockFn();
const customerHasInProgressOrder = mockFn();
const revokeAllForUser = mockFn();

mock.module('../../src/repositories/customer.repository.ts', {
  namedExports: {
    customerRepository: {
      getCustomer,
      deactivateAccount,
      activateAccount,
      runInTransaction,
    },
  },
});

mock.module('../../src/services/user.service.ts', {
  namedExports: {
    userService: {},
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
    orderService: {
      CustomerhasInProgressOrder: customerHasInProgressOrder,
    },
  },
});

mock.module('../../src/services/refresh-token.service.ts', {
  namedExports: {
    refreshTokenService: {
      revokeAllForUser,
    },
  },
});

let service: CustomerService;

before(async () => {
  const { CustomerService } = await import('../../src/services/customer/customer.service.ts');
  service = new CustomerService();
});

const assertAppError = (statusCode: number, message: string) => (error: unknown) => {
  assert.ok(error instanceof AppError);
  assert.equal(error.statusCode, statusCode);
  assert.equal(error.message, message);
  return true;
};

describe('CustomerService.activateAccount', () => {
  beforeEach(() => {
    activateAccount.mock.resetCalls();
    activateAccount.mock.mockImplementation(async () => undefined);
  });

  it('sets the account active', async () => {
    assert.deepEqual(await service.activateAccount(4), { customerId: 4, isActive: true });
    assert.deepEqual(activateAccount.mock.calls[0].arguments, [4]);
  });
});

describe('CustomerService.deactivateAccount', () => {
  const manager = { id: 'tx' };

  beforeEach(() => {
    deactivateAccount.mock.resetCalls();
    runInTransaction.mock.resetCalls();
    customerHasInProgressOrder.mock.resetCalls();
    revokeAllForUser.mock.resetCalls();
    deactivateAccount.mock.mockImplementation(async () => undefined);
    revokeAllForUser.mock.mockImplementation(async () => undefined);
    runInTransaction.mock.mockImplementation(async (work: (tx: object) => Promise<unknown>) =>
      work(manager),
    );
  });

  it('returns 409 and leaves the account unchanged when an order is in progress', async () => {
    customerHasInProgressOrder.mock.mockImplementation(async () => true);

    await assert.rejects(
      () => service.deactivateAccount(4, 9),
      assertAppError(409, CUSTOMER_ERRORS.ORDERS_IN_PROGRESS),
    );
    assert.equal(runInTransaction.mock.calls.length, 0);
    assert.equal(deactivateAccount.mock.calls.length, 0);
    assert.equal(revokeAllForUser.mock.calls.length, 0);
  });

  it('sets the account inactive and revokes refresh tokens in one transaction', async () => {
    customerHasInProgressOrder.mock.mockImplementation(async () => false);

    assert.deepEqual(await service.deactivateAccount(4, 9), { customerId: 4, isActive: false });
    assert.deepEqual(deactivateAccount.mock.calls[0].arguments, [4, manager]);
    assert.deepEqual(revokeAllForUser.mock.calls[0].arguments, [9, manager]);
  });
});
