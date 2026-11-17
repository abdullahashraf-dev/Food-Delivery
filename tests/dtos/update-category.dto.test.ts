import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { UpdateCategoryDto } from '../../src/dtos';
import { RESTAURANT_ERRORS } from '../../src/errors';

describe('UpdateCategoryDto', () => {
  it('trims the title and keeps isActive', () => {
    assert.deepEqual(UpdateCategoryDto.parse({ title: '  Sandwiches  ', isActive: false }), {
      title: 'Sandwiches',
      isActive: false,
    });
  });

  it('accepts only isActive', () => {
    assert.deepEqual(UpdateCategoryDto.parse({ isActive: true }), { isActive: true });
  });

  it('rejects an empty body', () => {
    const result = UpdateCategoryDto.safeParse({});

    assert.equal(result.success, false);
    if (!result.success) {
      assert.equal(result.error.issues[0].message, RESTAURANT_ERRORS.EMPTY_CATEGORY_UPDATE);
    }
  });

  it('rejects a blank title', () => {
    const result = UpdateCategoryDto.safeParse({ title: '   ' });

    assert.equal(result.success, false);
    if (!result.success) {
      assert.equal(result.error.issues[0].message, RESTAURANT_ERRORS.INVALID_CATEGORY_TITLE);
    }
  });
});
