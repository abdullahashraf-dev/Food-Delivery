import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { UpdateRestaurantDto } from '../../src/dtos/restaurant/update-restaurant.dto';
import { RESTAURANT_ERRORS } from '../../src/errors';

const issueMessages = (error: { issues: { message: string }[] }): string[] =>
  error.issues.map((issue) => issue.message);

describe('UpdateRestaurantDto', () => {
  it('accepts a partial update and trims the name', () => {
    assert.deepEqual(UpdateRestaurantDto.parse({ name: '  New Name  ' }), { name: 'New Name' });
  });

  it('drops email and phone because changing them requires verification', () => {
    assert.deepEqual(UpdateRestaurantDto.parse({ name: 'New Name', email: 'new@falafel.local', phone: '+970599000000' }), {
      name: 'New Name',
    });
  });

  it('rejects a body that only tries to change email or phone', () => {
    const result = UpdateRestaurantDto.safeParse({ email: 'new@falafel.local', phone: '+970599000000' });

    assert.equal(result.success, false);
    if (!result.success) {
      assert.ok(issueMessages(result.error).includes(RESTAURANT_ERRORS.EMPTY_UPDATE));
    }
  });

  it('rejects an empty body', () => {
    const result = UpdateRestaurantDto.safeParse({});

    assert.equal(result.success, false);
    if (!result.success) {
      assert.ok(issueMessages(result.error).includes(RESTAURANT_ERRORS.EMPTY_UPDATE));
    }
  });

  it('rejects a latitude sent without a longitude', () => {
    const result = UpdateRestaurantDto.safeParse({ latitude: 31.9539 });

    assert.equal(result.success, false);
    if (!result.success) {
      assert.ok(issueMessages(result.error).includes(RESTAURANT_ERRORS.INVALID_COORDINATES));
    }
  });

  it('drops status and isActive because those are not editable here', () => {
    assert.deepEqual(UpdateRestaurantDto.parse({ name: 'New Name', status: 'open', isActive: false }), {
      name: 'New Name',
    });
  });
});
