import assert from 'node:assert/strict';
import { before, beforeEach, describe, it, mock } from 'node:test';
import { AppError, RESTAURANT_ERRORS } from '../../src/errors';
import type { MenuItemService } from '../../src/services/menu-item.service';
import type { RestaurantMenuItemService } from '../../src/services/restaurant/restaurant-menu-item.service';
import { mockFn } from '../helpers/mock-fn';

const getCategoriesOnMenu = mockFn();
const insertMenuItem = mockFn();
const getMenuItem = mockFn();
const updateMenuItem = mockFn();
const softDeleteMenuItem = mockFn();
const getMenuItemWithCategories = mockFn();
const enableMenuItem = mockFn();
const disableMenuItem = mockFn();
const searchAvailableItems = mockFn();
const getRestaurantMenu = mockFn();

mock.module('../../src/services/restaurant/restaurant.service.ts', {
  namedExports: {
    restaurantService: {
      getRestaurantMenu,
    },
  },
});

mock.module('../../src/services/category.service.ts', {
  namedExports: {
    categoryService: {
      getCategoriesOnMenu,
    },
  },
});

mock.module('../../src/repositories/menu-item.repository.ts', {
  namedExports: {
    menuItemRepository: {
      insertMenuItem,
      getMenuItem,
      updateMenuItem,
      softDeleteMenuItem,
      getMenuItemWithCategories,
      enableMenuItem,
      disableMenuItem,
      searchAvailableItems,
    },
  },
});

let service: MenuItemService;
let restaurantMenuItem: RestaurantMenuItemService;

before(async () => {
  ({ menuItemService: service } = await import('../../src/services/menu-item.service.ts'));
  ({ restaurantMenuItemService: restaurantMenuItem } = await import(
    '../../src/services/restaurant/restaurant-menu-item.service.ts'
  ));
});

beforeEach(() => {
  getCategoriesOnMenu.mock.resetCalls();
  insertMenuItem.mock.resetCalls();
  getMenuItem.mock.resetCalls();
  updateMenuItem.mock.resetCalls();
  softDeleteMenuItem.mock.resetCalls();
  getMenuItemWithCategories.mock.resetCalls();
  enableMenuItem.mock.resetCalls();
  disableMenuItem.mock.resetCalls();
  searchAvailableItems.mock.resetCalls();
  getRestaurantMenu.mock.resetCalls();
});

const input = {
  restaurantId: 7,
  menuId: 4,
  name: 'Falafel',
  price: '12.50',
  imagePath: 'https://cdn.example.com/falafel.png',
  description: null,
  notes: null,
  categoryIds: [2, 1],
};

describe('MenuItemService addMenuItem', () => {
  it('creates an available menu item linked to the categories on the menu', async () => {
    const categories = [
      { categoryId: 2, menuId: 4, title: 'Drinks', isActive: true },
      { categoryId: 1, menuId: 4, title: 'Sandwiches', isActive: true },
    ];
    const saved = {
      itemId: 10,
      restaurantId: 7,
      name: 'Falafel',
      price: '12.50',
      imagePath: 'https://cdn.example.com/falafel.png',
      description: null,
      notes: null,
      isAvailable: true,
      createdAt: new Date('2026-10-27T10:00:00.000Z'),
    };
    getCategoriesOnMenu.mock.mockImplementation(async () => categories);
    insertMenuItem.mock.mockImplementation(async () => saved);
    const sut = service;

    const result = await sut.addMenuItem(input);

    assert.deepEqual(getCategoriesOnMenu.mock.calls[0].arguments, [4, [2, 1]]);
    assert.deepEqual(insertMenuItem.mock.calls[0].arguments[0], {
      restaurantId: 7,
      menuId: 4,
      name: 'Falafel',
      price: '12.50',
      imagePath: 'https://cdn.example.com/falafel.png',
      description: null,
      notes: null,
      categoryIds: [2, 1],
    });
    assert.equal(result.isAvailable, true);
    assert.deepEqual(result.categories, categories);
  });

  it('does not create a menu item when a category is not on the menu', async () => {
    getCategoriesOnMenu.mock.mockImplementation(async () => {
      throw AppError.notFound(RESTAURANT_ERRORS.CATEGORY_NOT_FOUND);
    });
    const sut = service;

    await assert.rejects(
      () => sut.addMenuItem(input),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.statusCode, 404);
        assert.equal(error.message, RESTAURANT_ERRORS.CATEGORY_NOT_FOUND);
        return true;
      },
    );

    assert.equal(insertMenuItem.mock.calls.length, 0);
  });
});

describe('MenuItemService editMenuItem', () => {
  const edit = {
    restaurantId: 7,
    menuId: 4,
    itemId: 10,
    name: 'Falafel plate',
  };

  it('saves the fields that were sent and leaves categories unchanged', async () => {
    const saved = { itemId: 10, name: 'Falafel plate', isAvailable: true, categories: [] };
    getMenuItem.mock.mockImplementation(async () => ({ itemId: 10 }));
    updateMenuItem.mock.mockImplementation(async () => saved);
    const sut = service;

    const result = await sut.editMenuItem(edit);

    assert.equal(getCategoriesOnMenu.mock.calls.length, 0);
    assert.equal(updateMenuItem.mock.calls[0].arguments[0].name, 'Falafel plate');
    assert.equal(updateMenuItem.mock.calls[0].arguments[0].categoryIds, undefined);
    assert.equal(result, saved);
  });

  it('replaces the categories on this menu when category ids are sent', async () => {
    getMenuItem.mock.mockImplementation(async () => ({ itemId: 10 }));
    getCategoriesOnMenu.mock.mockImplementation(async () => [{ categoryId: 3, menuId: 4 }]);
    updateMenuItem.mock.mockImplementation(async () => ({ itemId: 10, categories: [{ categoryId: 3 }] }));
    const sut = service;

    await sut.editMenuItem({ ...edit, categoryIds: [3, 3] });

    assert.deepEqual(getCategoriesOnMenu.mock.calls[0].arguments, [4, [3, 3]]);
    assert.deepEqual(updateMenuItem.mock.calls[0].arguments[0].categoryIds, [3]);
  });

  it('does not save when the item is not on the menu', async () => {
    getMenuItem.mock.mockImplementation(async () => null);
    const sut = service;

    await assert.rejects(
      () => sut.editMenuItem(edit),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.statusCode, 404);
        assert.equal(error.message, RESTAURANT_ERRORS.ITEM_NOT_FOUND);
        return true;
      },
    );

    assert.equal(updateMenuItem.mock.calls.length, 0);
    assert.equal(getCategoriesOnMenu.mock.calls.length, 0);
  });

  it('does not save when a category is not on the menu', async () => {
    getMenuItem.mock.mockImplementation(async () => ({ itemId: 10 }));
    getCategoriesOnMenu.mock.mockImplementation(async () => {
      throw AppError.notFound(RESTAURANT_ERRORS.CATEGORY_NOT_FOUND);
    });
    const sut = service;

    await assert.rejects(
      () => sut.editMenuItem({ ...edit, categoryIds: [9] }),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.message, RESTAURANT_ERRORS.CATEGORY_NOT_FOUND);
        return true;
      },
    );

    assert.equal(updateMenuItem.mock.calls.length, 0);
  });
});

describe('MenuItemService removeMenuItem', () => {
  const item = { restaurantId: 7, menuId: 4, itemId: 10 };

  it('soft-deletes the item that is on the menu', async () => {
    const stored = { itemId: 10, name: 'Falafel', categories: [{ categoryId: 1 }] };
    getMenuItem.mock.mockImplementation(async () => stored);
    softDeleteMenuItem.mock.mockImplementation(async () => stored);
    const sut = service;

    await sut.removeMenuItem(item);

    assert.equal(softDeleteMenuItem.mock.calls[0].arguments[0], 10);
  });

  it('does not delete an item that is not on the menu', async () => {
    getMenuItem.mock.mockImplementation(async () => null);
    const sut = service;

    await assert.rejects(
      () => sut.removeMenuItem(item),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.statusCode, 404);
        assert.equal(error.message, RESTAURANT_ERRORS.ITEM_NOT_FOUND);
        return true;
      },
    );

    assert.equal(softDeleteMenuItem.mock.calls.length, 0);
  });
});

describe('RestaurantMenuItemService addOwnedMenuItem', () => {
  it('adds the item after confirming the caller owns the menu', async () => {
    getRestaurantMenu.mock.mockImplementation(async () => undefined);
    getCategoriesOnMenu.mock.mockImplementation(async () => [{ categoryId: 1, menuId: 4 }]);
    insertMenuItem.mock.mockImplementation(async () => ({ itemId: 10, isAvailable: true }));
    const sut = restaurantMenuItem;

    const result = await sut.addOwnedMenuItem({ ...input, userId: 42 });

    assert.deepEqual(getRestaurantMenu.mock.calls[0].arguments, [7, 4, 42]);
    assert.equal(result.itemId, 10);
  });

  it('does not add an item when the menu is not owned', async () => {
    getRestaurantMenu.mock.mockImplementation(async () => {
      throw AppError.notFound(RESTAURANT_ERRORS.MENU_NOT_FOUND);
    });
    const sut = restaurantMenuItem;

    await assert.rejects(() => sut.addOwnedMenuItem({ ...input, userId: 99 }), (error: unknown) => {
      assert.ok(error instanceof AppError);
      assert.equal(error.statusCode, 404);
      return true;
    });

    assert.equal(insertMenuItem.mock.calls.length, 0);
  });
});

describe('RestaurantMenuItemService removeOwnedMenuItem', () => {
  const item = { restaurantId: 7, menuId: 4, itemId: 10, userId: 42 };

  it('removes the item after confirming the caller owns the menu', async () => {
    const stored = { itemId: 10, name: 'Falafel' };
    getRestaurantMenu.mock.mockImplementation(async () => undefined);
    getMenuItem.mock.mockImplementation(async () => stored);
    softDeleteMenuItem.mock.mockImplementation(async () => stored);
    const sut = restaurantMenuItem;

    await sut.removeOwnedMenuItem(item);

    assert.deepEqual(getRestaurantMenu.mock.calls[0].arguments, [7, 4, 42]);
    assert.equal(softDeleteMenuItem.mock.calls.length, 1);
  });

  it('does not remove an item when the menu is not owned', async () => {
    getRestaurantMenu.mock.mockImplementation(async () => {
      throw AppError.notFound(RESTAURANT_ERRORS.MENU_NOT_FOUND);
    });
    const sut = restaurantMenuItem;

    await assert.rejects(() => sut.removeOwnedMenuItem(item), (error: unknown) => {
      assert.ok(error instanceof AppError);
      assert.equal(error.statusCode, 404);
      return true;
    });

    assert.equal(softDeleteMenuItem.mock.calls.length, 0);
  });
});

describe('MenuItemService enableMenuItem', () => {
  const item = { restaurantId: 7, menuId: 4, itemId: 10 };

  it('makes an unavailable item available', async () => {
    const stored = { itemId: 10, isAvailable: false, categories: [{ categoryId: 1 }] };
    getMenuItemWithCategories.mock.mockImplementation(async () => stored);
    enableMenuItem.mock.mockImplementation(async () => undefined);
    const sut = service;

    const result = await sut.enableMenuItem(item);

    assert.equal(enableMenuItem.mock.calls[0].arguments[0], 10);
    assert.equal(result.isAvailable, true);
  });

  it('does not write when the item is already available', async () => {
    const stored = { itemId: 10, isAvailable: true };
    getMenuItemWithCategories.mock.mockImplementation(async () => stored);
    const sut = service;

    const result = await sut.enableMenuItem(item);

    assert.equal(enableMenuItem.mock.calls.length, 0);
    assert.equal(result, stored);
  });

  it('does not enable an item that is not on the menu', async () => {
    getMenuItemWithCategories.mock.mockImplementation(async () => null);
    const sut = service;

    await assert.rejects(
      () => sut.enableMenuItem(item),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.statusCode, 404);
        assert.equal(error.message, RESTAURANT_ERRORS.ITEM_NOT_FOUND);
        return true;
      },
    );

    assert.equal(enableMenuItem.mock.calls.length, 0);
  });
});

describe('RestaurantMenuItemService enableOwnedMenuItem', () => {
  const item = { restaurantId: 7, menuId: 4, itemId: 10, userId: 42 };

  it('enables the item after confirming the caller owns the menu', async () => {
    const stored = { itemId: 10, isAvailable: false };
    getRestaurantMenu.mock.mockImplementation(async () => undefined);
    getMenuItemWithCategories.mock.mockImplementation(async () => stored);
    enableMenuItem.mock.mockImplementation(async () => undefined);
    const sut = restaurantMenuItem;

    const result = await sut.enableOwnedMenuItem(item);

    assert.deepEqual(getRestaurantMenu.mock.calls[0].arguments, [7, 4, 42]);
    assert.equal(result.isAvailable, true);
  });

  it('does not enable an item when the menu is not owned', async () => {
    getRestaurantMenu.mock.mockImplementation(async () => {
      throw AppError.notFound(RESTAURANT_ERRORS.MENU_NOT_FOUND);
    });
    const sut = restaurantMenuItem;

    await assert.rejects(() => sut.enableOwnedMenuItem(item), (error: unknown) => {
      assert.ok(error instanceof AppError);
      assert.equal(error.statusCode, 404);
      return true;
    });

    assert.equal(enableMenuItem.mock.calls.length, 0);
  });
});

describe('MenuItemService disableMenuItem', () => {
  const item = { restaurantId: 7, menuId: 4, itemId: 10 };

  it('makes an available item unavailable', async () => {
    const stored = { itemId: 10, isAvailable: true, categories: [{ categoryId: 1 }] };
    getMenuItemWithCategories.mock.mockImplementation(async () => stored);
    disableMenuItem.mock.mockImplementation(async () => undefined);
    const sut = service;

    const result = await sut.disableMenuItem(item);

    assert.equal(disableMenuItem.mock.calls[0].arguments[0], 10);
    assert.equal(result.isAvailable, false);
  });

  it('does not write when the item is already unavailable', async () => {
    const stored = { itemId: 10, isAvailable: false };
    getMenuItemWithCategories.mock.mockImplementation(async () => stored);
    const sut = service;

    const result = await sut.disableMenuItem(item);

    assert.equal(disableMenuItem.mock.calls.length, 0);
    assert.equal(result, stored);
  });

  it('does not disable an item that is not on the menu', async () => {
    getMenuItemWithCategories.mock.mockImplementation(async () => null);
    const sut = service;

    await assert.rejects(
      () => sut.disableMenuItem(item),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.statusCode, 404);
        assert.equal(error.message, RESTAURANT_ERRORS.ITEM_NOT_FOUND);
        return true;
      },
    );

    assert.equal(disableMenuItem.mock.calls.length, 0);
  });
});

describe('RestaurantMenuItemService disableOwnedMenuItem', () => {
  const item = { restaurantId: 7, menuId: 4, itemId: 10, userId: 42 };

  it('disables the item after confirming the caller owns the menu', async () => {
    const stored = { itemId: 10, isAvailable: true };
    getRestaurantMenu.mock.mockImplementation(async () => undefined);
    getMenuItemWithCategories.mock.mockImplementation(async () => stored);
    disableMenuItem.mock.mockImplementation(async () => undefined);
    const sut = restaurantMenuItem;

    const result = await sut.disableOwnedMenuItem(item);

    assert.deepEqual(getRestaurantMenu.mock.calls[0].arguments, [7, 4, 42]);
    assert.equal(result.isAvailable, false);
  });

  it('does not disable an item when the menu is not owned', async () => {
    getRestaurantMenu.mock.mockImplementation(async () => {
      throw AppError.notFound(RESTAURANT_ERRORS.MENU_NOT_FOUND);
    });
    const sut = restaurantMenuItem;

    await assert.rejects(() => sut.disableOwnedMenuItem(item), (error: unknown) => {
      assert.ok(error instanceof AppError);
      assert.equal(error.statusCode, 404);
      return true;
    });

    assert.equal(disableMenuItem.mock.calls.length, 0);
  });
});

describe('MenuItemService searchAvailableItems', () => {
  it('asks the repository for the available items on that menu', async () => {
    const page = { rows: [{ itemId: 10, name: 'Falafel' }], total: 1 };
    searchAvailableItems.mock.mockImplementation(async () => page);
    const sut = service;

    const result = await sut.searchAvailableItems({
      restaurantId: 7,
      menuId: 4,
      name: 'fala',
      skip: 0,
      take: 15,
    });

    assert.deepEqual(searchAvailableItems.mock.calls[0].arguments[0], {
      restaurantId: 7,
      menuId: 4,
      name: 'fala',
      skip: 0,
      take: 15,
    });
    assert.equal(result, page);
  });
});
