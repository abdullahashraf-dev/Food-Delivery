import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { UpdateMenuItemDto } from '../../src/dtos';
import { RESTAURANT_ERRORS } from '../../src/errors';

describe('UpdateMenuItemDto', () => {
  it('keeps a partial name and ignores availability', () => {
    const parsed = UpdateMenuItemDto.parse({ name: '  Falafel  ', isAvailable: false });

    assert.equal(parsed.name, 'Falafel');
    assert.equal(parsed.price, undefined);
    assert.equal(parsed.categoryIds, undefined);
    assert.equal('isAvailable' in parsed, false);
  });

  it('clears a blank description and leaves omitted notes unchanged', () => {
    const parsed = UpdateMenuItemDto.parse({ description: '   ' });

    assert.equal(parsed.description, null);
    assert.equal(parsed.notes, undefined);
  });

  it('rejects an empty body', () => {
    const result = UpdateMenuItemDto.safeParse({});

    assert.equal(result.success, false);
    if (!result.success) {
      assert.equal(result.error.issues[0].message, RESTAURANT_ERRORS.EMPTY_ITEM_UPDATE);
    }
  });

  it('rejects an empty category list', () => {
    const result = UpdateMenuItemDto.safeParse({ categoryIds: [] });

    assert.equal(result.success, false);
    if (!result.success) {
      assert.equal(result.error.issues[0].message, RESTAURANT_ERRORS.EMPTY_ITEM_CATEGORIES);
    }
  });
});