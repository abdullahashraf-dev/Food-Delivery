import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { CustomerOrderHistoryQueryDto } from '../../src/dtos/customer/customer-order-history.query.dto';
import { RestaurantOrderHistoryQueryDto } from '../../src/dtos/order/restaurant-order-history.query.dto';
import { OrderStatus } from '../../src/enums';
import { ORDER_ERRORS } from '../../src/errors';

const issueMessages = (error: { issues: { message: string }[] }): string[] =>
  error.issues.map((issue) => issue.message);

describe('CustomerOrderHistoryQueryDto', () => {
  it('defaults page to 1 and limit to 10', () => {
    assert.deepEqual(CustomerOrderHistoryQueryDto.parse({}), {
      page: 1,
      limit: 10,
    });
  });

  it('accepts a status filter and coerces page and limit', () => {
    assert.deepEqual(
      CustomerOrderHistoryQueryDto.parse({
        status: OrderStatus.DELIVERED,
        page: '2',
        limit: '5',
      }),
      {
        status: OrderStatus.DELIVERED,
        page: 2,
        limit: 5,
      },
    );
  });

  it('rejects an unknown status, a non-positive page, and a limit above 100', () => {
    const status = CustomerOrderHistoryQueryDto.safeParse({ status: 'nope' });
    const page = CustomerOrderHistoryQueryDto.safeParse({ page: 0 });
    const limit = CustomerOrderHistoryQueryDto.safeParse({ limit: 101 });

    assert.equal(status.success, false);
    assert.equal(page.success, false);
    assert.equal(limit.success, false);

    if (!status.success && !page.success && !limit.success) {
      assert.ok(issueMessages(status.error).includes(ORDER_ERRORS.INVALID_STATUS));
      assert.ok(issueMessages(page.error).includes(ORDER_ERRORS.INVALID_PAGE));
      assert.ok(issueMessages(limit.error).includes(ORDER_ERRORS.INVALID_LIMIT));
    }
  });
});

describe('RestaurantOrderHistoryQueryDto', () => {
  it('defaults page to 1 and limit to 20', () => {
    assert.deepEqual(RestaurantOrderHistoryQueryDto.parse({}), {
      page: 1,
      limit: 20,
    });
  });

  it('accepts limit 100 and rejects limit 0', () => {
    assert.equal(RestaurantOrderHistoryQueryDto.parse({ limit: '100' }).limit, 100);

    const result = RestaurantOrderHistoryQueryDto.safeParse({ limit: 0 });

    assert.equal(result.success, false);
    if (!result.success) {
      assert.ok(issueMessages(result.error).includes(ORDER_ERRORS.INVALID_LIMIT));
    }
  });
});
