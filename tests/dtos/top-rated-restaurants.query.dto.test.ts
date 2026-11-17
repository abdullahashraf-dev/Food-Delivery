import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { TopRatedRestaurantsQueryDto } from '../../src/dtos/restaurant/top-rated-restaurants.query.dto';
import { RESTAURANT_ERRORS } from '../../src/errors';

describe('TopRatedRestaurantsQueryDto', () => {
  it('defaults the page and limit', () => {
    assert.deepEqual(TopRatedRestaurantsQueryDto.parse({}), { page: 1, limit: 15 });
  });

  it('rejects a limit above 50', () => {
    const result = TopRatedRestaurantsQueryDto.safeParse({ limit: 51 });

    assert.equal(result.success, false);
    if (!result.success) {
      assert.equal(result.error.issues[0].message, RESTAURANT_ERRORS.INVALID_LIMIT);
    }
  });
});
