import assert from 'node:assert/strict';
import { before, beforeEach, describe, it, mock } from 'node:test';
import { AppError, RESTAURANT_ERRORS } from '../../src/errors';
import type { MenuService } from '../../src/services/menu.service';
import { mockFn } from '../helpers/mock-fn';

const findMenuByRestaurantId = mockFn();
const insertMenu = mockFn();

mock.module('../../src/repositories/menu.repository.ts', {
  namedExports: {
    menuRepository: {
      findMenuByRestaurantId,
      insertMenu,
    },
  },
});

let service: MenuService;

before(async () => {
  ({ menuService: service } = await import('../../src/services/menu.service.ts'));
});

beforeEach(() => {
  findMenuByRestaurantId.mock.resetCalls();
  insertMenu.mock.resetCalls();
});

describe('MenuService createMenu', () => {
  it('creates an inactive menu for a restaurant without one', async () => {
    findMenuByRestaurantId.mock.mockImplementation(async () => null);
    insertMenu.mock.mockImplementation(async () => ({
      menuId: 3,
      restaurantId: 7,
      isActive: false,
      createdAt: new Date('2026-10-27T10:00:00.000Z'),
    }));

    const result = await service.createMenu(7);

    assert.equal(findMenuByRestaurantId.mock.calls[0].arguments[0], 7);
    assert.deepEqual(insertMenu.mock.calls[0].arguments[0], {
      restaurantId: 7,
      isActive: false,
    });
    assert.equal(result.menuId, 3);
    assert.equal(result.restaurantId, 7);
    assert.equal(result.isActive, false);
    assert.ok(result.createdAt instanceof Date);
  });

  it('rejects a second menu for the same restaurant', async () => {
    findMenuByRestaurantId.mock.mockImplementation(async () => ({ menuId: 3, restaurantId: 7 }));

    await assert.rejects(
      () => service.createMenu(7),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.statusCode, 409);
        assert.equal(error.message, RESTAURANT_ERRORS.MENU_ALREADY_EXISTS);
        return true;
      },
    );

    assert.equal(insertMenu.mock.calls.length, 0);
  });
});
