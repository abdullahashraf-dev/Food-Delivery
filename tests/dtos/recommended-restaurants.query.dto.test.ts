import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { RecommendedRestaurantsQueryDto } from '../../src/dtos/restaurant/recommended-restaurants.query.dto';
import { RESTAURANT_ERRORS } from '../../src/errors';

describe('RecommendedRestaurantsQueryDto', () => {
  it('defaults the limit to 10', () => {
    assert.deepEqual(RecommendedRestaurantsQueryDto.parse({}), { limit: 10 });
  });

  it('rejects a limit above 20', () => {
    const result = RecommendedRestaurantsQueryDto.safeParse({ limit: 21 });

    assert.equal(result.success, false);
    if (!result.success) {
      assert.equal(result.error.issues[0].message, RESTAURANT_ERRORS.INVALID_RECOMMENDED_LIMIT);
    }
  });
});
