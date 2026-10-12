import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  UpdateOrderStatusActorHeaders,
  UpdateOrderStatusDto,
} from '../../src/dtos/order/update-order-status.dto';

const ALLOWED = ['confirmed', 'preparing', 'onTheWay', 'delivered'] as const;
const REJECTED = ['pending', 'canceled', 'failed', 'shipped', '', undefined, 1, null];

describe('UpdateOrderStatusDto', () => {
  it('accepts the four forward statuses', () => {
    for (const status of ALLOWED) {
      assert.deepEqual(UpdateOrderStatusDto.parse({ status }), { status });
    }
  });

  it('rejects any status outside the allowed set', () => {
    for (const status of REJECTED) {
      assert.equal(UpdateOrderStatusDto.safeParse({ status }).success, false, String(status));
    }
  });
});

describe('UpdateOrderStatusActorHeaders', () => {
  it('requires the x-restaurant-id header', () => {
    assert.equal(UpdateOrderStatusActorHeaders.safeParse({}).success, false);
    assert.equal(
      UpdateOrderStatusActorHeaders.safeParse({ 'x-restaurant-id': 7 }).success,
      false,
    );
    assert.deepEqual(UpdateOrderStatusActorHeaders.parse({ 'x-restaurant-id': '7' }), {
      'x-restaurant-id': '7',
    });
  });
});
