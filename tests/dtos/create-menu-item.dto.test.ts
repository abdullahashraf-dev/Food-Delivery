import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { CreateMenuItemDto } from '../../src/dtos';
import { RESTAURANT_ERRORS } from '../../src/errors';

const validItem = {
  name: 'Falafel',
  price: '12.50',
  imagePath: 'https://cdn.example.com/falafel.png',
  categoryIds: [1],
};

describe('CreateMenuItemDto', () => {
  it('trims the name and keeps a decimal price', () => {
    assert.deepEqual(
      CreateMenuItemDto.parse({
        ...validItem,
        name: '  Falafel  ',
        description: '  Crispy  ',
        notes: '   ',
        isAvailable: false,
      }),
      {
        name: 'Falafel',
        price: '12.50',
        imagePath: 'https://cdn.example.com/falafel.png',
        description: 'Crispy',
        notes: null,
        categoryIds: [1],
      },
    );
  });

  it('stores omitted description and notes as null', () => {
    assert.deepEqual(CreateMenuItemDto.parse(validItem), {
      ...validItem,
      description: null,
      notes: null,
    });
  });

  it('rejects an empty category list', () => {
    const result = CreateMenuItemDto.safeParse({ ...validItem, categoryIds: [] });

    assert.equal(result.success, false);
    if (!result.success) {
      assert.equal(result.error.issues[0].message, RESTAURANT_ERRORS.EMPTY_ITEM_CATEGORIES);
    }
  });

  it('rejects a price with more than 2 decimal places', () => {
    const result = CreateMenuItemDto.safeParse({ ...validItem, price: '12.555' });

    assert.equal(result.success, false);
    if (!result.success) {
      assert.equal(result.error.issues[0].message, RESTAURANT_ERRORS.INVALID_ITEM_PRICE);
    }
  });
});
