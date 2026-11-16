import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { RESTAURANT_ERRORS } from '../../src/errors';
import { SearchRestaurantsQueryDto } from '../../src/dtos/restaurant/search-restaurants.query.dto';

describe('SearchRestaurantsQueryDto', () => {
  it('trims the name and defaults the page and limit', () => {
    assert.deepEqual(SearchRestaurantsQueryDto.parse({ name: '  Falafel  ' }), {
      name: 'Falafel',
      page: 1,
      limit: 15,
    });
  });

  it('rejects a blank name', () => {
    const result = SearchRestaurantsQueryDto.safeParse({ name: '   ' });

    assert.equal(result.success, false);
    if (!result.success) {
      assert.equal(result.error.issues[0].message, RESTAURANT_ERRORS.INVALID_NAME);
    }
  });

  it('rejects a limit above 50', () => {
    const result = SearchRestaurantsQueryDto.safeParse({ name: 'Falafel', limit: '51' });

    assert.equal(result.success, false);
    if (!result.success) {
      assert.equal(result.error.issues[0].message, RESTAURANT_ERRORS.INVALID_LIMIT);
    }
  });
});
