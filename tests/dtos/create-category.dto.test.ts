import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { CreateCategoryDto } from '../../src/dtos/restaurant/create-category.dto';
import { RESTAURANT_ERRORS } from '../../src/errors';

describe('CreateCategoryDto', () => {
  it('trims the title', () => {
    assert.deepEqual(CreateCategoryDto.parse({ title: '  Sandwiches  ' }), { title: 'Sandwiches' });
  });

  it('drops isActive because a category is always created active', () => {
    assert.deepEqual(CreateCategoryDto.parse({ title: 'Sandwiches', isActive: false }), {
      title: 'Sandwiches',
    });
  });

  it('rejects a blank title', () => {
    const result = CreateCategoryDto.safeParse({ title: '   ' });

    assert.equal(result.success, false);
    if (!result.success) {
      assert.equal(result.error.issues[0].message, RESTAURANT_ERRORS.INVALID_CATEGORY_TITLE);
    }
  });
});
