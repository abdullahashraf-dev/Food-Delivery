import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { CreateMenuDto } from '../../src/dtos/restaurant/create-menu.dto';

describe('CreateMenuDto', () => {
  it('accepts an empty body because isActive is optional', () => {
    assert.deepEqual(CreateMenuDto.parse({}), {});
  });

  it('accepts an explicit active flag', () => {
    assert.deepEqual(CreateMenuDto.parse({ isActive: false }), { isActive: false });
    assert.deepEqual(CreateMenuDto.parse({ isActive: true }), { isActive: true });
  });

  it('rejects a non-boolean isActive value', () => {
    const result = CreateMenuDto.safeParse({ isActive: 'yes' });

    assert.equal(result.success, false);
  });
});
