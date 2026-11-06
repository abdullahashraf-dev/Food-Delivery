import assert from 'node:assert/strict';
import { before, beforeEach, describe, it, mock } from 'node:test';
import { AppError, RESTAURANT_ERRORS } from '../../src/errors';
import type { MenuService } from '../../src/services/menu.service';
import { mockFn } from '../helpers/mock-fn';

const findMenuByRestaurantId = mockFn();
const insertMenu = mockFn();
const getById = mockFn();

mock.module('../../src/repositories/menu.repository.ts', {
  namedExports: {
    menuRepository: {
      findMenuByRestaurantId,
      insertMenu,
    },
  },
});

mock.module('../../src/services/restaurant.service.ts', {
  namedExports: {
    restaurantService: {
      getById,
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
  getById.mock.resetCalls();
});

describe('MenuService createMenu', () => {
  it('creates an inactive menu for a restaurant without one', async () => {
    getById.mock.mockImplementation(async () => ({ restaurantId: 7, userId: 42 }));
    findMenuByRestaurantId.mock.mockImplementation(async () => null);
    insertMenu.mock.mockImplementation(async () => ({
      menuId: 3,
      restaurantId: 7,
      isActive: false,
      createdAt: new Date('2026-10-27T10:00:00.000Z'),
    }));

    const result = await service.createMenu({ restaurantId: 7, userId: 42 });

    assert.equal(getById.mock.calls[0].arguments[0], 7);
    assert.deepEqual(insertMenu.mock.calls[0].arguments[0], {
      restaurantId: 7,
      isActive: false,
    });
    assert.equal(result.menuId, 3);
    assert.equal(result.restaurantId, 7);
    assert.equal(result.isActive, false);
    assert.ok(result.createdAt instanceof Date);
  });

  it('rejects a caller that does not own the restaurant', async () => {
    getById.mock.mockImplementation(async () => ({ restaurantId: 7, userId: 42 }));
    findMenuByRestaurantId.mock.mockImplementation(async () => null);

    await assert.rejects(
      () => service.createMenu({ restaurantId: 7, userId: 99 }),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.statusCode, 403);
        assert.equal(error.message, RESTAURANT_ERRORS.NOT_OWNER);
        return true;
      },
    );

    assert.equal(findMenuByRestaurantId.mock.calls.length, 0);
    assert.equal(insertMenu.mock.calls.length, 0);
  });

  it('returns 404 for an unknown restaurant', async () => {
    getById.mock.mockImplementation(async () => {
      throw AppError.notFound(RESTAURANT_ERRORS.NOT_FOUND);
    });

    await assert.rejects(
      () => service.createMenu({ restaurantId: 999, userId: 42 }),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.statusCode, 404);
        assert.equal(error.message, RESTAURANT_ERRORS.NOT_FOUND);
        return true;
      },
    );

    assert.equal(findMenuByRestaurantId.mock.calls.length, 0);
    assert.equal(insertMenu.mock.calls.length, 0);
  });

  it('rejects a second menu for the same restaurant', async () => {
    getById.mock.mockImplementation(async () => ({ restaurantId: 7, userId: 42 }));
    findMenuByRestaurantId.mock.mockImplementation(async () => ({ menuId: 3, restaurantId: 7 }));

    await assert.rejects(
      () => service.createMenu({ restaurantId: 7, userId: 42 }),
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
