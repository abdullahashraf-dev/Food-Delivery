import assert from 'node:assert/strict';
import { before, beforeEach, describe, it, mock } from 'node:test';
import { OrderStatus } from '../../src/enums';
import { AppError, AUTH_ERRORS, CUSTOMER_ERRORS } from '../../src/errors';
import type { CustomerService } from '../../src/services/customer.service';
import { orderListRow } from '../helpers/order-list-row';

const requireActiveCustomer = mock.fn();
const getCustomerOrders = mock.fn();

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

describe('CustomerService.getCustomerOrders', () => {
  beforeEach(() => {
    requireActiveCustomer.mock.resetCalls();
    getCustomerOrders.mock.resetCalls();
  });

  it('returns the order history for an active customer', async () => {
    const history = {
      customerId: 4,
      orders: [orderListRow()],
      page: 1,
      limit: 10,
      total: 1,
    };
    const query = { status: OrderStatus.DELIVERED, page: 1, limit: 10 };
    requireActiveCustomer.mock.mockImplementation(async () => ({ customerId: 4 }));
    getCustomerOrders.mock.mockImplementation(async () => history);

    assert.deepEqual(await service.getCustomerOrders(4, query), history);
    assert.deepEqual(requireActiveCustomer.mock.calls[0].arguments, [4]);
    assert.deepEqual(getCustomerOrders.mock.calls[0].arguments, [4, query]);
  });

  it('returns 401 and does not load orders when the customer is missing', async () => {
    requireActiveCustomer.mock.mockImplementation(async () => {
      throw AppError.unauthorized(AUTH_ERRORS.UNAUTHENTICATED);
    });

    await assert.rejects(
      () => service.getCustomerOrders(4, {}),
      assertAppError(401, AUTH_ERRORS.UNAUTHENTICATED),
    );
    assert.equal(getCustomerOrders.mock.calls.length, 0);
  });

  it('returns 403 and does not load orders when the account is deactivated', async () => {
    requireActiveCustomer.mock.mockImplementation(async () => {
      throw AppError.forbidden(CUSTOMER_ERRORS.ACCOUNT_DEACTIVATED);
    });

    await assert.rejects(
      () => service.getCustomerOrders(4, {}),
      assertAppError(403, CUSTOMER_ERRORS.ACCOUNT_DEACTIVATED),
    );
    assert.equal(getCustomerOrders.mock.calls.length, 0);
  });
});
