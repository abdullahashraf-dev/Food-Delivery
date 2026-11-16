import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { SearchMenuItemsQueryDto } from '../../src/dtos/restaurant/search-menu-items.query.dto';
import { RESTAURANT_ERRORS } from '../../src/errors';

describe('SearchMenuItemsQueryDto', () => {
  it('trims the name and defaults the page and limit', () => {
    assert.deepEqual(SearchMenuItemsQueryDto.parse({ name: '  Falafel  ' }), {
      name: 'Falafel',
      page: 1,
      limit: 15,
    });
  });

  it('rejects a blank name', () => {
    const result = SearchMenuItemsQueryDto.safeParse({ name: '   ' });

    assert.equal(result.success, false);
    if (!result.success) {
      assert.equal(result.error.issues[0].message, RESTAURANT_ERRORS.INVALID_ITEM_NAME);
    }
  });
});
