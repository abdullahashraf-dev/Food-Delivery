import assert from 'node:assert/strict';
import { before, beforeEach, describe, it, mock } from 'node:test';
import { OrderStatus } from '../../src/enums';
import { AppError, AUTH_ERRORS, CUSTOMER_ERRORS } from '../../src/errors';
import type { CustomerService } from '../../src/services/customer/customer.service';
import { orderListRow } from '../helpers/order-list-row';
import { mockFn } from '../helpers/mock-fn';

const getCustomer = mockFn();
const getCustomerOrders = mockFn();

mock.module('../../src/repositories/customer.repository.ts', {
  namedExports: {
    customerRepository: {
      getCustomer,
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
    orderService: {
      getCustomerOrders,
    },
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

const activeCustomer = () => ({
  customerId: 4,
  userId: 9,
  isActive: true,
  user: { phoneVerified: true },
});

const assertAppError = (statusCode: number, message: string) => (error: unknown) => {
  assert.ok(error instanceof AppError);
  assert.equal(error.statusCode, statusCode);
  assert.equal(error.message, message);
  return true;
};

describe('CustomerService.getActiveCustomer', () => {
  beforeEach(() => {
    getCustomer.mock.resetCalls();
  });

  it('returns the customer when they are active and verified', async () => {
    const customer = activeCustomer();
    getCustomer.mock.mockImplementation(async () => customer);

    assert.equal(await service.getActiveCustomer({ userId: 9 }), customer);
    assert.deepEqual(getCustomer.mock.calls[0].arguments, [{ userId: 9 }]);
  });

  it('returns 401 when the customer is missing', async () => {
    getCustomer.mock.mockImplementation(async () => null);

    await assert.rejects(
      () => service.getActiveCustomer({ userId: 9 }),
      assertAppError(401, AUTH_ERRORS.UNAUTHENTICATED),
    );
  });

  it('returns 403 when the account is deactivated', async () => {
    getCustomer.mock.mockImplementation(async () => ({
      ...activeCustomer(),
      isActive: false,
    }));

    await assert.rejects(
      () => service.getActiveCustomer({ userId: 9 }),
      assertAppError(403, CUSTOMER_ERRORS.ACCOUNT_DEACTIVATED),
    );
  });

  it('returns 403 when the phone is not verified', async () => {
    getCustomer.mock.mockImplementation(async () => ({
      ...activeCustomer(),
      user: { phoneVerified: false },
    }));

    await assert.rejects(
      () => service.getActiveCustomer({ userId: 9 }),
      assertAppError(403, AUTH_ERRORS.PHONE_NOT_VERIFIED),
    );
  });
});

describe('CustomerService.getCustomerOrders', () => {
  beforeEach(() => {
    getCustomerOrders.mock.resetCalls();
  });

  it('returns the order history for the customer', async () => {
    const history = {
      customerId: 4,
      orders: [orderListRow()],
      page: 1,
      limit: 10,
      total: 1,
    };
    const query = { status: OrderStatus.DELIVERED, page: 1, limit: 10 };
    getCustomerOrders.mock.mockImplementation(async () => history);

    assert.deepEqual(await service.getCustomerOrders(4, query), history);
    assert.deepEqual(getCustomerOrders.mock.calls[0].arguments, [4, query]);
  });
});
