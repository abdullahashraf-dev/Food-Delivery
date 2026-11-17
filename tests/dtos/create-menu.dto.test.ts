import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { CreateMenuDto } from '../../src/dtos/restaurant/create-menu.dto';

describe('CreateMenuDto', () => {
  it('accepts an empty body because the menu has no fields', () => {
    assert.deepEqual(CreateMenuDto.parse({}), {});
  });

  it('strips an isActive field because a menu is always created inactive', () => {
    assert.deepEqual(CreateMenuDto.parse({ isActive: true }), {});
    assert.deepEqual(CreateMenuDto.parse({ isActive: false }), {});
  });
});
