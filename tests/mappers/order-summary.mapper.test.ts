import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { toOrderSummary } from '../../src/mappers/order.mapper';
import { CartItemResponse } from '../../src/types/cart';

const line = (overrides: Partial<CartItemResponse> = {}): CartItemResponse => ({
  cartItemId: 1,
  itemId: 10,
  restaurantId: 7,
  name: 'Burger',
  price: 8.5,
  quantity: 2,
  totalPrice: 17,
  ...overrides,
});

describe('toOrderSummary', () => {
  it('sums line totals, keeps service fees at 0, and uses the first line restaurant', () => {
    const summary = toOrderSummary([
      line(),
      line({
        cartItemId: 2,
        itemId: 11,
        restaurantId: 99,
        name: 'Fries',
        price: 4.25,
        quantity: 1,
        totalPrice: 4.25,
      }),
    ]);

    assert.deepEqual(summary, {
      restaurantId: 7,
      items: [
        { itemId: 10, name: 'Burger', price: 8.5, quantity: 2, totalPrice: 17 },
        { itemId: 11, name: 'Fries', price: 4.25, quantity: 1, totalPrice: 4.25 },
      ],
      subtotal: 21.25,
      serviceFees: 0,
      totalAmount: 21.25,
    });
  });

  it('rounds line prices and the subtotal to 2 decimals', () => {
    const summary = toOrderSummary([
      line({ price: 10.126, totalPrice: 10.126 }),
      line({
        cartItemId: 2,
        itemId: 11,
        name: 'Side',
        price: 0.1,
        quantity: 1,
        totalPrice: 0.1,
      }),
    ]);

    assert.equal(summary.items[0].price, 10.13);
    assert.equal(summary.items[0].totalPrice, 10.13);
    assert.equal(summary.subtotal, 10.23);
    assert.equal(summary.totalAmount, 10.23);
  });
});
