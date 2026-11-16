import assert from 'node:assert/strict';
import { before, beforeEach, describe, it, mock } from 'node:test';
import { AppError, RESTAURANT_ERRORS } from '../../src/errors';
import type { MenuService } from '../../src/services/menu.service';
import type { RestaurantMenuService } from '../../src/services/restaurant/restaurant-menu.service';
import { mockFn } from '../helpers/mock-fn';

const findMenuById = mockFn();
const getMenuWithCategoriesById = mockFn();
const getEnabledMenuWithAvailableItems = mockFn();
const findEnabledMenuByRestaurantId = mockFn();
const findByRestaurantId = mockFn();
const enableRestaurantMenu = mockFn();
const disableRestaurantMenu = mockFn();
const insertMenu = mockFn();
const getUserOwnedRestaurant = mockFn();

mock.module('../../src/services/restaurant/restaurant.service.ts', {
  namedExports: {
    restaurantService: {
      getUserOwnedRestaurant,
    },
  },
});

mock.module('../../src/repositories/menu.repository.ts', {
  namedExports: {
    menuRepository: {
      findMenuById,
      getMenuWithCategoriesById,
      getEnabledMenuWithAvailableItems,
      findEnabledMenuByRestaurantId,
      findByRestaurantId,
      enableRestaurantMenu,
      disableRestaurantMenu,
      insertMenu,
    },
  },
});

let service: MenuService;
let restaurantMenu: RestaurantMenuService;

before(async () => {
  ({ menuService: service } = await import('../../src/services/menu.service.ts'));
  ({ restaurantMenuService: restaurantMenu } = await import('../../src/services/restaurant/restaurant-menu.service.ts'));
});

beforeEach(() => {
  findMenuById.mock.resetCalls();
  getMenuWithCategoriesById.mock.resetCalls();
  getEnabledMenuWithAvailableItems.mock.resetCalls();
  findEnabledMenuByRestaurantId.mock.resetCalls();
  findByRestaurantId.mock.resetCalls();
  enableRestaurantMenu.mock.resetCalls();
  disableRestaurantMenu.mock.resetCalls();
  insertMenu.mock.resetCalls();
  getUserOwnedRestaurant.mock.resetCalls();
});

describe('MenuService listMenus', () => {
  it('returns the menus stored for the restaurant', async () => {
    const menus = [
      { menuId: 3, restaurantId: 7, isActive: false },
      { menuId: 4, restaurantId: 7, isActive: true },
    ];
    findByRestaurantId.mock.mockImplementation(async () => menus);
    const sut = service;

    const result = await sut.listMenus(7);

    assert.equal(findByRestaurantId.mock.calls[0].arguments[0], 7);
    assert.equal(result, menus);
  });

  it('returns an empty list when the restaurant has no menus', async () => {
    findByRestaurantId.mock.mockImplementation(async () => []);
    const sut = service;

    const result = await sut.listMenus(7);

    assert.deepEqual(result, []);
  });
});

describe('MenuService enableRestaurantMenu', () => {
  it('makes an inactive menu the only active one', async () => {
    const menu = { menuId: 4, restaurantId: 7, isActive: false };
    findMenuById.mock.mockImplementation(async () => menu);
    enableRestaurantMenu.mock.mockImplementation(async () => undefined);
    const sut = service;

    const result = await sut.enableRestaurantMenu(7, 4);

    assert.deepEqual(enableRestaurantMenu.mock.calls[0].arguments, [7, 4]);
    assert.equal(result.isActive, true);
  });

  it('leaves an already active menu unchanged', async () => {
    const menu = { menuId: 4, restaurantId: 7, isActive: true };
    findMenuById.mock.mockImplementation(async () => menu);
    const sut = service;

    const result = await sut.enableRestaurantMenu(7, 4);

    assert.equal(result, menu);
    assert.equal(enableRestaurantMenu.mock.calls.length, 0);
  });

  it('returns not found when the menu belongs to another restaurant', async () => {
    findMenuById.mock.mockImplementation(async () => ({ menuId: 4, restaurantId: 8, isActive: false }));
    const sut = service;

    await assert.rejects(
      () => sut.enableRestaurantMenu(7, 4),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.statusCode, 404);
        assert.equal(error.message, RESTAURANT_ERRORS.MENU_NOT_FOUND);
        return true;
      },
    );

    assert.equal(enableRestaurantMenu.mock.calls.length, 0);
  });

  it('returns not found when the menu does not exist', async () => {
    findMenuById.mock.mockImplementation(async () => null);
    const sut = service;

    await assert.rejects(
      () => sut.enableRestaurantMenu(7, 99),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.statusCode, 404);
        assert.equal(error.message, RESTAURANT_ERRORS.MENU_NOT_FOUND);
        return true;
      },
    );

    assert.equal(enableRestaurantMenu.mock.calls.length, 0);
  });
});

describe('MenuService disableRestaurantMenu', () => {
  it('turns an active menu off and leaves the others unchanged', async () => {
    const menu = { menuId: 4, restaurantId: 7, isActive: true };
    findMenuById.mock.mockImplementation(async () => menu);
    disableRestaurantMenu.mock.mockImplementation(async () => undefined);
    const sut = service;

    const result = await sut.disableRestaurantMenu(7, 4);

    assert.deepEqual(disableRestaurantMenu.mock.calls[0].arguments, [7, 4]);
    assert.equal(result.isActive, false);
  });

  it('leaves an already inactive menu unchanged', async () => {
    const menu = { menuId: 4, restaurantId: 7, isActive: false };
    findMenuById.mock.mockImplementation(async () => menu);
    const sut = service;

    const result = await sut.disableRestaurantMenu(7, 4);

    assert.equal(result, menu);
    assert.equal(disableRestaurantMenu.mock.calls.length, 0);
  });

  it('returns not found when the menu belongs to another restaurant', async () => {
    findMenuById.mock.mockImplementation(async () => ({ menuId: 4, restaurantId: 8, isActive: true }));
    const sut = service;

    await assert.rejects(
      () => sut.disableRestaurantMenu(7, 4),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.statusCode, 404);
        assert.equal(error.message, RESTAURANT_ERRORS.MENU_NOT_FOUND);
        return true;
      },
    );

    assert.equal(disableRestaurantMenu.mock.calls.length, 0);
  });

  it('returns not found when the menu does not exist', async () => {
    findMenuById.mock.mockImplementation(async () => null);
    const sut = service;

    await assert.rejects(
      () => sut.disableRestaurantMenu(7, 99),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.statusCode, 404);
        assert.equal(error.message, RESTAURANT_ERRORS.MENU_NOT_FOUND);
        return true;
      },
    );

    assert.equal(disableRestaurantMenu.mock.calls.length, 0);
  });
});

describe('MenuService getRestaurantMenuDetail', () => {
  it('returns the menu with an unavailable item still listed', async () => {
    const menu = {
      menuId: 4,
      restaurantId: 7,
      isActive: true,
      categories: [
        {
          categoryId: 1,
          title: 'Sandwiches',
          isActive: true,
          items: [{ itemId: 10, name: 'Falafel', isAvailable: false }],
        },
      ],
    };
    getMenuWithCategoriesById.mock.mockImplementation(async () => menu);
    const sut = service;

    const result = await sut.getRestaurantMenuDetail(7, 4);

    assert.equal(getMenuWithCategoriesById.mock.calls[0].arguments[0], 4);
    assert.equal(result, menu);
    assert.equal(result.categories[0].items[0].isAvailable, false);
  });

  it('returns an empty category list when the menu has no categories', async () => {
    const menu = { menuId: 4, restaurantId: 7, isActive: false, categories: [] };
    getMenuWithCategoriesById.mock.mockImplementation(async () => menu);
    const sut = service;

    const result = await sut.getRestaurantMenuDetail(7, 4);

    assert.deepEqual(result.categories, []);
  });

  it('returns not found when the menu belongs to another restaurant', async () => {
    getMenuWithCategoriesById.mock.mockImplementation(async () => ({
      menuId: 4,
      restaurantId: 8,
      categories: [],
    }));
    const sut = service;

    await assert.rejects(
      () => sut.getRestaurantMenuDetail(7, 4),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.statusCode, 404);
        assert.equal(error.message, RESTAURANT_ERRORS.MENU_NOT_FOUND);
        return true;
      },
    );
  });

  it('returns not found when the menu does not exist', async () => {
    getMenuWithCategoriesById.mock.mockImplementation(async () => null);
    const sut = service;

    await assert.rejects(
      () => sut.getRestaurantMenuDetail(7, 99),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.statusCode, 404);
        assert.equal(error.message, RESTAURANT_ERRORS.MENU_NOT_FOUND);
        return true;
      },
    );
  });
});

describe('MenuService getEnabledMenu', () => {
  it('returns the enabled menu loaded for the restaurant', async () => {
    const menu = {
      menuId: 4,
      restaurantId: 7,
      isActive: true,
      categories: [{ categoryId: 1, title: 'Sandwiches', isActive: true, items: [] }],
    };
    getEnabledMenuWithAvailableItems.mock.mockImplementation(async () => menu);
    const sut = service;

    const result = await sut.getEnabledMenu(7);

    assert.equal(getEnabledMenuWithAvailableItems.mock.calls[0].arguments[0], 7);
    assert.equal(result, menu);
  });

  it('returns not found when the restaurant has no enabled menu', async () => {
    getEnabledMenuWithAvailableItems.mock.mockImplementation(async () => null);
    const sut = service;

    await assert.rejects(
      () => sut.getEnabledMenu(7),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.statusCode, 404);
        assert.equal(error.message, RESTAURANT_ERRORS.MENU_NOT_FOUND);
        return true;
      },
    );
  });
});

describe('MenuService getEnabledMenuByRestaurant', () => {
  it('returns the enabled menu row without loading its items', async () => {
    const menu = { menuId: 4, restaurantId: 7, isActive: true };
    findEnabledMenuByRestaurantId.mock.mockImplementation(async () => menu);
    const sut = service;

    const result = await sut.getEnabledMenuByRestaurant(7);

    assert.equal(findEnabledMenuByRestaurantId.mock.calls[0].arguments[0], 7);
    assert.equal(result, menu);
  });

  it('returns not found when the restaurant has no enabled menu', async () => {
    findEnabledMenuByRestaurantId.mock.mockImplementation(async () => null);
    const sut = service;

    await assert.rejects(
      () => sut.getEnabledMenuByRestaurant(7),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.statusCode, 404);
        assert.equal(error.message, RESTAURANT_ERRORS.MENU_NOT_FOUND);
        return true;
      },
    );
  });
});

describe('MenuService createMenu', () => {
  it('creates an inactive menu even when the restaurant already has one', async () => {
    insertMenu.mock.mockImplementation(async () => ({
      menuId: 4,
      restaurantId: 7,
      isActive: false,
      createdAt: new Date('2026-10-27T10:00:00.000Z'),
    }));
    const sut = service;

    const result = await sut.createMenu(7);

    assert.deepEqual(insertMenu.mock.calls[0].arguments[0], {
      restaurantId: 7,
      isActive: false,
    });
    assert.equal(result.menuId, 4);
    assert.equal(result.restaurantId, 7);
    assert.equal(result.isActive, false);
    assert.ok(result.createdAt instanceof Date);
  });
});

describe('RestaurantMenuService createRestaurantMenu', () => {
  it('creates the menu after confirming the caller owns the restaurant', async () => {
    getUserOwnedRestaurant.mock.mockImplementation(async () => ({ restaurantId: 7 }));
    insertMenu.mock.mockImplementation(async () => ({
      menuId: 4,
      restaurantId: 7,
      isActive: false,
      createdAt: new Date('2026-10-27T10:00:00.000Z'),
    }));
    const sut = restaurantMenu;

    const result = await sut.createRestaurantMenu({ restaurantId: 7, userId: 42 });

    assert.deepEqual(getUserOwnedRestaurant.mock.calls[0].arguments, [7, 42]);
    assert.equal(result.menuId, 4);
    assert.equal(result.isActive, false);
  });

  it('does not create a menu when the caller does not own the restaurant', async () => {
    getUserOwnedRestaurant.mock.mockImplementation(async () => {
      throw AppError.forbidden(RESTAURANT_ERRORS.NOT_OWNER);
    });
    const sut = restaurantMenu;

    await assert.rejects(() => sut.createRestaurantMenu({ restaurantId: 7, userId: 99 }), (error: unknown) => {
      assert.ok(error instanceof AppError);
      assert.equal(error.statusCode, 403);
      return true;
    });

    assert.equal(insertMenu.mock.calls.length, 0);
  });
});
