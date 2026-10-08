import assert from 'node:assert/strict';
import { before, beforeEach, describe, it, mock } from 'node:test';
import { AppError, AUTH_ERRORS, CUSTOMER_ERRORS, ORDER_ERRORS } from '../../src/errors';
import type { CustomerService } from '../../src/services/customer.service';

const requireActiveCustomer = mock.fn();
const getCustomerOrders = mock.fn();
const getOrderDetails = mock.fn();

mock.module('../../src/repositories/customer.repository.ts', {
  namedExports: {
    customerRepository: {},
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
      getCustomerOrders,
      getOrderDetails,
    },
  },
});

mock.module('../../src/services/require-active-customer.ts', {
  namedExports: {
    requireActiveCustomer,
  },
});

let service: CustomerService;

before(async () => {
  const { CustomerService } = await import('../../src/services/customer.service.ts');
  service = new CustomerService();
});

const assertAppError = (statusCode: number, message: string) => (error: unknown) => {
  assert.ok(error instanceof AppError);
  assert.equal(error.statusCode, statusCode);
  assert.equal(error.message, message);
  return true;
};

describe('CustomerService.trackOrderStatus', () => {
  beforeEach(() => {
    requireActiveCustomer.mock.resetCalls();
    getOrderDetails.mock.resetCalls();
  });

  it('returns the order when the customer is active and owns it', async () => {
    const order = { orderId: 5, status: 'on_the_way' };
    requireActiveCustomer.mock.mockImplementation(async () => ({ customerId: 4 }));
    getOrderDetails.mock.mockImplementation(async () => order);

    assert.deepEqual(await service.trackOrderStatus(4, 5), order);
    assert.deepEqual(requireActiveCustomer.mock.calls[0].arguments, [4]);
    assert.deepEqual(getOrderDetails.mock.calls[0].arguments, [4, 5]);
  });

  it('returns 401 and does not load the order when the customer is missing', async () => {
    requireActiveCustomer.mock.mockImplementation(async () => {
      throw AppError.unauthorized(AUTH_ERRORS.UNAUTHENTICATED);
    });

    await assert.rejects(
      () => service.trackOrderStatus(4, 5),
      assertAppError(401, AUTH_ERRORS.UNAUTHENTICATED),
    );
    assert.equal(getOrderDetails.mock.calls.length, 0);
  });

  it('returns 403 and does not load the order when the account is deactivated', async () => {
    requireActiveCustomer.mock.mockImplementation(async () => {
      throw AppError.forbidden(CUSTOMER_ERRORS.ACCOUNT_DEACTIVATED);
    });

    await assert.rejects(
      () => service.trackOrderStatus(4, 5),
      assertAppError(403, CUSTOMER_ERRORS.ACCOUNT_DEACTIVATED),
    );
    assert.equal(getOrderDetails.mock.calls.length, 0);
  });

  it('propagates a 404 when the order does not exist or belongs to another customer', async () => {
    requireActiveCustomer.mock.mockImplementation(async () => ({ customerId: 4 }));
    getOrderDetails.mock.mockImplementation(async () => {
      throw AppError.notFound(ORDER_ERRORS.NOT_FOUND);
    });

    await assert.rejects(
      () => service.trackOrderStatus(4, 5),
      assertAppError(404, ORDER_ERRORS.NOT_FOUND),
    );
  });
});
