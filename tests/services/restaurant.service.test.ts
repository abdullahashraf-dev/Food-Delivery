import assert from 'node:assert/strict';
import { before, beforeEach, describe, it, mock } from 'node:test';
import { RestaurantStatus } from '../../src/enums';
import { AppError, RESTAURANT_ERRORS } from '../../src/errors';
import type { RestaurantService } from '../../src/services/restaurant.service';
import { mockFn } from '../helpers/mock-fn';

const getRestaurantMenu = mockFn();
const findById = mockFn();
const getActiveRestaurantById = mockFn();
const runInTransaction = mockFn();
const insertRestaurant = mockFn();
const updateRestaurant = mockFn();
const setActive = mockFn();

const checkPhoneAndEmailAreAvailable = mockFn();
const createUserWithTypeRestaurantAdmin = mockFn();
const createMenu = mockFn();
const listMenus = mockFn();
const enableRestaurantMenu = mockFn();
const disableRestaurantMenu = mockFn();
const getRestaurantMenuDetail = mockFn();
const getMenuCategories = mockFn();
const updateCategory = mockFn();
const deleteCategory = mockFn();
const createCategory = mockFn();
const addMenuItemToMenu = mockFn();
const editMenuItemOnMenu = mockFn();

mock.module('../../src/repositories/restaurant.repository.ts', {
  namedExports: {
    restaurantRepository: {
      getRestaurantMenu,
      findById,
      getActiveRestaurantById,
      runInTransaction,
      insertRestaurant,
      updateRestaurant,
      setActive,
    },
  },
});

mock.module('../../src/services/user.service.ts', {
  namedExports: {
    userService: {
      checkPhoneAndEmailAreAvailable,
      createUserWithTypeRestaurantAdmin,
    },
  },
});

mock.module('../../src/services/menu.service.ts', {
  namedExports: {
    menuService: {
      createMenu,
      listMenus,
      enableRestaurantMenu,
      disableRestaurantMenu,
      getRestaurantMenuDetail,
    },
  },
});

mock.module('../../src/services/category.service.ts', {
  namedExports: {
    categoryService: {
      getMenuCategories,
      updateCategory,
      deleteCategory,
      createCategory,
    },
  },
});

mock.module('../../src/services/menu-item.service.ts', {
  namedExports: {
    menuItemService: {
      addMenuItem: addMenuItemToMenu,
      editMenuItem: editMenuItemOnMenu,
    },
  },
});

let service: RestaurantService;

const manager = { name: 'tx-manager' };

const registerInput = {
  owner: {
    fullName: 'Sara Owner',
    phoneNumber: '+970599111111',
    password: 'password',
    email: 'owner@restaurant.local',
  },
  restaurant: {
    name: 'Falafel King',
    email: 'hello@falafel.local',
    phone: '+970599111112',
    logoUrl: 'https://cdn.example.com/logo.png',
    bannerUrl: 'https://cdn.example.com/banner.png',
    latitude: 31.9539,
    longitude: 35.2347,
  },
};

const persistedRestaurant = {
  restaurantId: 7,
  userId: 42,
  name: 'Falafel King',
  email: 'hello@falafel.local',
  phone: '+970599111112',
  logoUrl: 'https://cdn.example.com/logo.png',
  bannerUrl: 'https://cdn.example.com/banner.png',
  geoLocation: { type: 'Point', coordinates: [35.2347, 31.9539] },
  status: RestaurantStatus.CLOSED,
  isActive: true,
  averageRating: null,
  createdAt: new Date('2026-10-27T10:00:00.000Z'),
};

before(async () => {
  const { RestaurantService } = await import('../../src/services/restaurant.service.ts');
  service = new RestaurantService();
});

beforeEach(() => {
  getRestaurantMenu.mock.resetCalls();
  findById.mock.resetCalls();
  getActiveRestaurantById.mock.resetCalls();
  runInTransaction.mock.resetCalls();
  insertRestaurant.mock.resetCalls();
  updateRestaurant.mock.resetCalls();
  setActive.mock.resetCalls();
  checkPhoneAndEmailAreAvailable.mock.resetCalls();
  createUserWithTypeRestaurantAdmin.mock.resetCalls();
  createMenu.mock.resetCalls();
  listMenus.mock.resetCalls();
  enableRestaurantMenu.mock.resetCalls();
  disableRestaurantMenu.mock.resetCalls();
  getRestaurantMenuDetail.mock.resetCalls();
  getMenuCategories.mock.resetCalls();
  updateCategory.mock.resetCalls();
  deleteCategory.mock.resetCalls();
  createCategory.mock.resetCalls();
  addMenuItemToMenu.mock.resetCalls();
  editMenuItemOnMenu.mock.resetCalls();
});

describe('RestaurantService registerRestaurant', () => {
  it('creates the owner and the restaurant in one transaction', async () => {
    checkPhoneAndEmailAreAvailable.mock.mockImplementation(async () => undefined);
    runInTransaction.mock.mockImplementation(async (work: (m: unknown) => Promise<unknown>) =>
      work(manager),
    );
    createUserWithTypeRestaurantAdmin.mock.mockImplementation(async () => ({ userId: 42 }));
    insertRestaurant.mock.mockImplementation(async () => persistedRestaurant);

    const result = await service.registerRestaurant(registerInput);

    assert.deepEqual(checkPhoneAndEmailAreAvailable.mock.calls[0].arguments, [
      registerInput.owner.phoneNumber,
      registerInput.owner.email,
    ]);
    assert.equal(runInTransaction.mock.calls.length, 1);
    assert.deepEqual(createUserWithTypeRestaurantAdmin.mock.calls[0].arguments, [
      registerInput.owner,
      manager,
    ]);

    const inserted = insertRestaurant.mock.calls[0].arguments[0] as Record<string, unknown>;
    assert.equal(inserted.userId, 42);
    assert.equal(inserted.status, RestaurantStatus.CLOSED);
    assert.equal(inserted.isActive, true);
    assert.deepEqual(inserted.coordinates, [35.2347, 31.9539]);
    assert.equal(insertRestaurant.mock.calls[0].arguments[1], manager);

    assert.equal(result, persistedRestaurant);
  });

  it('rejects registration when the owner phone is already taken', async () => {
    checkPhoneAndEmailAreAvailable.mock.mockImplementation(async () => {
      throw AppError.conflict('Phone number is already registered');
    });

    await assert.rejects(
      () => service.registerRestaurant(registerInput),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.statusCode, 409);
        return true;
      },
    );

    assert.equal(runInTransaction.mock.calls.length, 0);
    assert.equal(createUserWithTypeRestaurantAdmin.mock.calls.length, 0);
    assert.equal(insertRestaurant.mock.calls.length, 0);
  });
});

describe('RestaurantService createMenu', () => {
  it('delegates to menuService after confirming ownership', async () => {
    findById.mock.mockImplementation(async () => ({ restaurantId: 7, userId: 42 }));
    createMenu.mock.mockImplementation(async () => ({
      menuId: 3,
      restaurantId: 7,
      isActive: false,
      createdAt: new Date('2026-10-27T10:00:00.000Z'),
    }));

    const result = await service.createMenu({ restaurantId: 7, userId: 42 });

    assert.equal(findById.mock.calls[0].arguments[0], 7);
    assert.deepEqual(createMenu.mock.calls[0].arguments, [7]);
    assert.equal(result.menuId, 3);
    assert.equal(result.restaurantId, 7);
    assert.equal(result.isActive, false);
  });

  it('rejects a caller that does not own the restaurant', async () => {
    findById.mock.mockImplementation(async () => ({ restaurantId: 7, userId: 42 }));

    await assert.rejects(
      () => service.createMenu({ restaurantId: 7, userId: 99 }),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.statusCode, 403);
        assert.equal(error.message, RESTAURANT_ERRORS.NOT_OWNER);
        return true;
      },
    );

    assert.equal(createMenu.mock.calls.length, 0);
  });

  it('returns 404 for an unknown restaurant', async () => {
    findById.mock.mockImplementation(async () => null);

    await assert.rejects(
      () => service.createMenu({ restaurantId: 999, userId: 42 }),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.statusCode, 404);
        assert.equal(error.message, RESTAURANT_ERRORS.NOT_FOUND);
        return true;
      },
    );

    assert.equal(createMenu.mock.calls.length, 0);
  });
});

describe('RestaurantService listMenus', () => {
  it('returns the menus after confirming ownership', async () => {
    const menus = [{ menuId: 3, restaurantId: 7, isActive: false }];
    findById.mock.mockImplementation(async () => ({ restaurantId: 7, userId: 42 }));
    listMenus.mock.mockImplementation(async () => menus);
    const sut = service;

    const result = await sut.getRestaurantMenus(7, 42);

    assert.equal(findById.mock.calls[0].arguments[0], 7);
    assert.deepEqual(listMenus.mock.calls[0].arguments, [7]);
    assert.equal(result, menus);
  });

  it('rejects a caller that does not own the restaurant', async () => {
    findById.mock.mockImplementation(async () => ({ restaurantId: 7, userId: 42 }));
    const sut = service;

    await assert.rejects(
      () => sut.getRestaurantMenus(7, 99),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.statusCode, 403);
        assert.equal(error.message, RESTAURANT_ERRORS.NOT_OWNER);
        return true;
      },
    );

    assert.equal(listMenus.mock.calls.length, 0);
  });

  it('returns not found when the restaurant does not exist', async () => {
    findById.mock.mockImplementation(async () => null);
    const sut = service;

    await assert.rejects(
      () => sut.getRestaurantMenus(999, 42),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.statusCode, 404);
        assert.equal(error.message, RESTAURANT_ERRORS.NOT_FOUND);
        return true;
      },
    );

    assert.equal(listMenus.mock.calls.length, 0);
  });
});

describe('RestaurantService enableRestaurantMenu', () => {
  it('enables the menu after confirming ownership', async () => {
    const menu = { menuId: 4, restaurantId: 7, isActive: true };
    findById.mock.mockImplementation(async () => ({ restaurantId: 7, userId: 42 }));
    enableRestaurantMenu.mock.mockImplementation(async () => menu);
    const sut = service;

    const result = await sut.enableRestaurantMenu(7, 4, 42);

    assert.deepEqual(enableRestaurantMenu.mock.calls[0].arguments, [7, 4]);
    assert.equal(result, menu);
  });

  it('rejects a caller that does not own the restaurant', async () => {
    findById.mock.mockImplementation(async () => ({ restaurantId: 7, userId: 42 }));
    const sut = service;

    await assert.rejects(
      () => sut.enableRestaurantMenu(7, 4, 99),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.statusCode, 403);
        assert.equal(error.message, RESTAURANT_ERRORS.NOT_OWNER);
        return true;
      },
    );

    assert.equal(enableRestaurantMenu.mock.calls.length, 0);
  });

  it('returns not found when the restaurant does not exist', async () => {
    findById.mock.mockImplementation(async () => null);
    const sut = service;

    await assert.rejects(
      () => sut.enableRestaurantMenu(999, 4, 42),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.statusCode, 404);
        assert.equal(error.message, RESTAURANT_ERRORS.NOT_FOUND);
        return true;
      },
    );

    assert.equal(enableRestaurantMenu.mock.calls.length, 0);
  });
});

describe('RestaurantService disableRestaurantMenu', () => {
  it('disables the menu after confirming ownership', async () => {
    const menu = { menuId: 4, restaurantId: 7, isActive: false };
    findById.mock.mockImplementation(async () => ({ restaurantId: 7, userId: 42 }));
    disableRestaurantMenu.mock.mockImplementation(async () => menu);
    const sut = service;

    const result = await sut.disableRestaurantMenu(7, 4, 42);

    assert.deepEqual(disableRestaurantMenu.mock.calls[0].arguments, [7, 4]);
    assert.equal(result, menu);
  });

  it('rejects a caller that does not own the restaurant', async () => {
    findById.mock.mockImplementation(async () => ({ restaurantId: 7, userId: 42 }));
    const sut = service;

    await assert.rejects(
      () => sut.disableRestaurantMenu(7, 4, 99),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.statusCode, 403);
        assert.equal(error.message, RESTAURANT_ERRORS.NOT_OWNER);
        return true;
      },
    );

    assert.equal(disableRestaurantMenu.mock.calls.length, 0);
  });

  it('returns not found when the restaurant does not exist', async () => {
    findById.mock.mockImplementation(async () => null);
    const sut = service;

    await assert.rejects(
      () => sut.disableRestaurantMenu(999, 4, 42),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.statusCode, 404);
        assert.equal(error.message, RESTAURANT_ERRORS.NOT_FOUND);
        return true;
      },
    );

    assert.equal(disableRestaurantMenu.mock.calls.length, 0);
  });
});

describe('RestaurantService getOwnedRestaurantMenu', () => {
  it('returns the menu after confirming ownership', async () => {
    const menu = { menuId: 4, restaurantId: 7, categories: [] };
    findById.mock.mockImplementation(async () => ({ restaurantId: 7, userId: 42 }));
    getRestaurantMenuDetail.mock.mockImplementation(async () => menu);
    const sut = service;

    const result = await sut.getOwnedRestaurantMenu(7, 4, 42);

    assert.deepEqual(getRestaurantMenuDetail.mock.calls[0].arguments, [7, 4]);
    assert.equal(result, menu);
  });

  it('rejects a caller that does not own the restaurant', async () => {
    findById.mock.mockImplementation(async () => ({ restaurantId: 7, userId: 42 }));
    const sut = service;

    await assert.rejects(
      () => sut.getOwnedRestaurantMenu(7, 4, 99),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.statusCode, 403);
        assert.equal(error.message, RESTAURANT_ERRORS.NOT_OWNER);
        return true;
      },
    );

    assert.equal(getRestaurantMenuDetail.mock.calls.length, 0);
  });

  it('returns not found when the restaurant does not exist', async () => {
    findById.mock.mockImplementation(async () => null);
    const sut = service;

    await assert.rejects(
      () => sut.getOwnedRestaurantMenu(999, 4, 42),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.statusCode, 404);
        assert.equal(error.message, RESTAURANT_ERRORS.NOT_FOUND);
        return true;
      },
    );

    assert.equal(getRestaurantMenuDetail.mock.calls.length, 0);
  });
});

describe('RestaurantService listMenuCategories', () => {
  it('returns the categories after confirming the caller owns the menu', async () => {
    const categories = [
      { categoryId: 1, menuId: 4, title: 'Sandwiches', isActive: true },
      { categoryId: 2, menuId: 4, title: 'Drinks', isActive: false },
    ];
    getRestaurantMenu.mock.mockImplementation(async () => ({ menuId: 4, restaurantId: 7 }));
    getMenuCategories.mock.mockImplementation(async () => categories);
    const sut = service;

    const result = await sut.getMenuCategories(7, 4, 42);

    assert.deepEqual(getRestaurantMenu.mock.calls[0].arguments, [7, 4, 42]);
    assert.equal(getMenuCategories.mock.calls[0].arguments[0], 4);
    assert.equal(result, categories);
  });

  it('returns not found when the caller does not own that menu', async () => {
    getRestaurantMenu.mock.mockImplementation(async () => null);
    const sut = service;

    await assert.rejects(
      () => sut.getMenuCategories(7, 4, 99),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.statusCode, 404);
        assert.equal(error.message, RESTAURANT_ERRORS.MENU_NOT_FOUND);
        return true;
      },
    );

    assert.equal(getMenuCategories.mock.calls.length, 0);
  });
});

describe('RestaurantService updateMenuCategory', () => {
  const input = {
    restaurantId: 7,
    menuId: 4,
    categoryId: 1,
    userId: 42,
    title: 'Sandwiches',
    isActive: false,
  };

  it('updates the category after confirming the caller owns the menu', async () => {
    const category = { categoryId: 1, menuId: 4, title: 'Sandwiches', isActive: false };
    getRestaurantMenu.mock.mockImplementation(async () => ({ menuId: 4, restaurantId: 7 }));
    updateCategory.mock.mockImplementation(async () => category);
    const sut = service;

    const result = await sut.updateMenuCategory(input);

    assert.deepEqual(getRestaurantMenu.mock.calls[0].arguments, [7, 4, 42]);
    assert.deepEqual(updateCategory.mock.calls[0].arguments[0], {
      menuId: 4,
      categoryId: 1,
      title: 'Sandwiches',
      isActive: false,
    });
    assert.equal(result, category);
  });

  it('returns not found when the caller does not own that menu', async () => {
    getRestaurantMenu.mock.mockImplementation(async () => null);
    const sut = service;

    await assert.rejects(
      () => sut.updateMenuCategory(input),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.statusCode, 404);
        assert.equal(error.message, RESTAURANT_ERRORS.MENU_NOT_FOUND);
        return true;
      },
    );

    assert.equal(updateCategory.mock.calls.length, 0);
  });
});

describe('RestaurantService deleteMenuCategory', () => {
  const input = { restaurantId: 7, menuId: 4, categoryId: 1, userId: 42 };

  it('deletes the category after confirming the caller owns the menu', async () => {
    const category = { categoryId: 1, menuId: 4, title: 'Drinks', isActive: true };
    getRestaurantMenu.mock.mockImplementation(async () => ({ menuId: 4, restaurantId: 7 }));
    deleteCategory.mock.mockImplementation(async () => category);
    const sut = service;

    const result = await sut.deleteMenuCategory(input);

    assert.deepEqual(getRestaurantMenu.mock.calls[0].arguments, [7, 4, 42]);
    assert.deepEqual(deleteCategory.mock.calls[0].arguments[0], { menuId: 4, categoryId: 1 });
    assert.equal(result, category);
  });

  it('returns not found when the caller does not own that menu', async () => {
    getRestaurantMenu.mock.mockImplementation(async () => null);
    const sut = service;

    await assert.rejects(
      () => sut.deleteMenuCategory(input),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.statusCode, 404);
        assert.equal(error.message, RESTAURANT_ERRORS.MENU_NOT_FOUND);
        return true;
      },
    );

    assert.equal(deleteCategory.mock.calls.length, 0);
  });
});

describe('RestaurantService addMenuItem', () => {
  const input = {
    restaurantId: 7,
    menuId: 4,
    userId: 42,
    name: 'Falafel',
    price: '12.50',
    imagePath: 'https://cdn.example.com/falafel.png',
    description: null,
    notes: null,
    categoryIds: [1],
  };

  it('adds the item after confirming the caller owns the menu', async () => {
    const item = { itemId: 10, restaurantId: 7, name: 'Falafel', isAvailable: true };
    getRestaurantMenu.mock.mockImplementation(async () => ({ menuId: 4, restaurantId: 7 }));
    addMenuItemToMenu.mock.mockImplementation(async () => item);
    const sut = service;

    const result = await sut.addMenuItem(input);

    assert.deepEqual(getRestaurantMenu.mock.calls[0].arguments, [7, 4, 42]);
    assert.deepEqual(addMenuItemToMenu.mock.calls[0].arguments[0], {
      restaurantId: 7,
      menuId: 4,
      name: 'Falafel',
      price: '12.50',
      imagePath: 'https://cdn.example.com/falafel.png',
      description: null,
      notes: null,
      categoryIds: [1],
    });
    assert.equal(result, item);
  });

  it('returns not found when the caller does not own that menu', async () => {
    getRestaurantMenu.mock.mockImplementation(async () => null);
    const sut = service;

    await assert.rejects(
      () => sut.addMenuItem(input),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.statusCode, 404);
        assert.equal(error.message, RESTAURANT_ERRORS.MENU_NOT_FOUND);
        return true;
      },
    );

    assert.equal(addMenuItemToMenu.mock.calls.length, 0);
  });
});

describe('RestaurantService editMenuItem', () => {
  const input = {
    restaurantId: 7,
    menuId: 4,
    itemId: 10,
    userId: 42,
    name: 'Falafel plate',
  };

  it('edits the item after confirming the caller owns the menu', async () => {
    const item = { itemId: 10, name: 'Falafel plate' };
    getRestaurantMenu.mock.mockImplementation(async () => ({ menuId: 4, restaurantId: 7 }));
    editMenuItemOnMenu.mock.mockImplementation(async () => item);
    const sut = service;

    const result = await sut.editMenuItem(input);

    assert.deepEqual(getRestaurantMenu.mock.calls[0].arguments, [7, 4, 42]);
    assert.equal(editMenuItemOnMenu.mock.calls[0].arguments[0].name, 'Falafel plate');
    assert.equal(editMenuItemOnMenu.mock.calls[0].arguments[0].itemId, 10);
    assert.equal(result, item);
  });

  it('returns not found when the caller does not own that menu', async () => {
    getRestaurantMenu.mock.mockImplementation(async () => null);
    const sut = service;

    await assert.rejects(
      () => sut.editMenuItem(input),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.statusCode, 404);
        assert.equal(error.message, RESTAURANT_ERRORS.MENU_NOT_FOUND);
        return true;
      },
    );

    assert.equal(editMenuItemOnMenu.mock.calls.length, 0);
  });
});

describe('RestaurantService createMenuCategory', () => {
  const input = { restaurantId: 7, menuId: 4, userId: 42, title: 'Sandwiches' };

  it('creates the category when the caller owns that menu', async () => {
    const category = { categoryId: 1, menuId: 4, title: 'Sandwiches', isActive: true };
    getRestaurantMenu.mock.mockImplementation(async () => ({ menuId: 4, restaurantId: 7 }));
    createCategory.mock.mockImplementation(async () => category);
    const sut = service;

    const result = await sut.createMenuCategory(input);

    assert.deepEqual(getRestaurantMenu.mock.calls[0].arguments, [7, 4, 42]);
    assert.deepEqual(createCategory.mock.calls[0].arguments[0], {
      menuId: 4,
      title: 'Sandwiches',
    });
    assert.equal(result, category);
  });

  it('returns not found when the caller does not own that menu', async () => {
    getRestaurantMenu.mock.mockImplementation(async () => null);
    const sut = service;

    await assert.rejects(
      () => sut.createMenuCategory(input),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.statusCode, 404);
        assert.equal(error.message, RESTAURANT_ERRORS.MENU_NOT_FOUND);
        return true;
      },
    );

    assert.equal(createCategory.mock.calls.length, 0);
  });
});

describe('RestaurantService getUserOwnedRestaurant', () => {
  it('returns the profile of a restaurant the admin owns', async () => {
    findById.mock.mockImplementation(async () => persistedRestaurant);
    const sut = service;

    const result = await sut.getUserOwnedRestaurant(7, 42);

    assert.equal(findById.mock.calls[0].arguments[0], 7);
    assert.equal(result, persistedRestaurant);
  });

  it('rejects a caller that does not own the restaurant', async () => {
    findById.mock.mockImplementation(async () => persistedRestaurant);
    const sut = service;

    await assert.rejects(
      () => sut.getUserOwnedRestaurant(7, 99),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.statusCode, 403);
        assert.equal(error.message, RESTAURANT_ERRORS.NOT_OWNER);
        return true;
      },
    );
  });

  it('returns not found when the restaurant does not exist', async () => {
    findById.mock.mockImplementation(async () => null);
    const sut = service;

    await assert.rejects(
      () => sut.getUserOwnedRestaurant(999, 42),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.statusCode, 404);
        assert.equal(error.message, RESTAURANT_ERRORS.NOT_FOUND);
        return true;
      },
    );
  });
});

describe('RestaurantService updateRestaurant', () => {
  it('writes only the name that was sent', async () => {
    findById.mock.mockImplementation(async () => persistedRestaurant);
    updateRestaurant.mock.mockImplementation(async () => ({
      ...persistedRestaurant,
      name: 'New Name',
    }));
    const sut = service;

    const result = await sut.updateRestaurant(7, 42, { name: 'New Name' });

    assert.equal(findById.mock.calls[0].arguments[0], 7);
    assert.equal(updateRestaurant.mock.calls[0].arguments[0], persistedRestaurant);
    assert.deepEqual(updateRestaurant.mock.calls[0].arguments[1], { name: 'New Name' });
    assert.equal(result.name, 'New Name');
    assert.equal(result.status, RestaurantStatus.CLOSED);
    assert.equal(result.isActive, true);
  });

  it('stores longitude before latitude when the location changes', async () => {
    findById.mock.mockImplementation(async () => persistedRestaurant);
    updateRestaurant.mock.mockImplementation(async () => persistedRestaurant);
    const sut = service;

    await sut.updateRestaurant(7, 42, { latitude: 32.1, longitude: 35.9 });

    assert.deepEqual(updateRestaurant.mock.calls[0].arguments[1], {
      coordinates: [35.9, 32.1],
    });
  });

  it('rejects an update that sends no fields', async () => {
    const sut = service;

    await assert.rejects(
      () => sut.updateRestaurant(7, 42, {}),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.statusCode, 400);
        assert.equal(error.message, RESTAURANT_ERRORS.EMPTY_UPDATE);
        return true;
      },
    );

    assert.equal(findById.mock.calls.length, 0);
    assert.equal(updateRestaurant.mock.calls.length, 0);
  });

  it('rejects a latitude sent without a longitude', async () => {
    const sut = service;

    await assert.rejects(
      () => sut.updateRestaurant(7, 42, { latitude: 31.9 }),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.statusCode, 400);
        assert.equal(error.message, RESTAURANT_ERRORS.INVALID_COORDINATES);
        return true;
      },
    );

    assert.equal(updateRestaurant.mock.calls.length, 0);
  });

  it('rejects a caller that does not own the restaurant', async () => {
    findById.mock.mockImplementation(async () => persistedRestaurant);
    const sut = service;

    await assert.rejects(
      () => sut.updateRestaurant(7, 99, { name: 'New Name' }),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.statusCode, 403);
        assert.equal(error.message, RESTAURANT_ERRORS.NOT_OWNER);
        return true;
      },
    );

    assert.equal(updateRestaurant.mock.calls.length, 0);
  });

  it('returns not found when the restaurant does not exist', async () => {
    findById.mock.mockImplementation(async () => null);
    const sut = service;

    await assert.rejects(
      () => sut.updateRestaurant(999, 42, { name: 'New Name' }),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.statusCode, 404);
        assert.equal(error.message, RESTAURANT_ERRORS.NOT_FOUND);
        return true;
      },
    );

    assert.equal(updateRestaurant.mock.calls.length, 0);
  });
});

describe('RestaurantService enableRestaurant', () => {
  it('turns an inactive restaurant on and leaves its status unchanged', async () => {
    const inactive = { ...persistedRestaurant, isActive: false };
    findById.mock.mockImplementation(async () => inactive);
    setActive.mock.mockImplementation(async () => ({ ...inactive, isActive: true }));
    const sut = service;

    const result = await sut.enableRestaurant(7, 42);

    assert.equal(setActive.mock.calls[0].arguments[0], inactive);
    assert.equal(setActive.mock.calls[0].arguments[1], true);
    assert.equal(result.isActive, true);
    assert.equal(result.status, RestaurantStatus.CLOSED);
  });

  it('leaves an already active restaurant unchanged', async () => {
    findById.mock.mockImplementation(async () => persistedRestaurant);
    const sut = service;

    const result = await sut.enableRestaurant(7, 42);

    assert.equal(result, persistedRestaurant);
    assert.equal(setActive.mock.calls.length, 0);
  });

  it('rejects a caller that does not own the restaurant', async () => {
    findById.mock.mockImplementation(async () => persistedRestaurant);
    const sut = service;

    await assert.rejects(
      () => sut.enableRestaurant(7, 99),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.statusCode, 403);
        assert.equal(error.message, RESTAURANT_ERRORS.NOT_OWNER);
        return true;
      },
    );

    assert.equal(setActive.mock.calls.length, 0);
  });

  it('returns not found when the restaurant does not exist', async () => {
    findById.mock.mockImplementation(async () => null);
    const sut = service;

    await assert.rejects(
      () => sut.enableRestaurant(999, 42),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.statusCode, 404);
        assert.equal(error.message, RESTAURANT_ERRORS.NOT_FOUND);
        return true;
      },
    );

    assert.equal(setActive.mock.calls.length, 0);
  });
});

describe('RestaurantService disableRestaurant', () => {
  it('turns an active restaurant off and leaves its status unchanged', async () => {
    findById.mock.mockImplementation(async () => persistedRestaurant);
    setActive.mock.mockImplementation(async () => ({ ...persistedRestaurant, isActive: false }));
    const sut = service;

    const result = await sut.disableRestaurant(7, 42);

    assert.equal(setActive.mock.calls[0].arguments[0], persistedRestaurant);
    assert.equal(setActive.mock.calls[0].arguments[1], false);
    assert.equal(result.isActive, false);
    assert.equal(result.status, RestaurantStatus.CLOSED);
  });

  it('leaves an already inactive restaurant unchanged', async () => {
    const inactive = { ...persistedRestaurant, isActive: false };
    findById.mock.mockImplementation(async () => inactive);
    const sut = service;

    const result = await sut.disableRestaurant(7, 42);

    assert.equal(result, inactive);
    assert.equal(setActive.mock.calls.length, 0);
  });

  it('rejects a caller that does not own the restaurant', async () => {
    findById.mock.mockImplementation(async () => persistedRestaurant);
    const sut = service;

    await assert.rejects(
      () => sut.disableRestaurant(7, 99),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.statusCode, 403);
        assert.equal(error.message, RESTAURANT_ERRORS.NOT_OWNER);
        return true;
      },
    );

    assert.equal(setActive.mock.calls.length, 0);
  });

  it('returns not found when the restaurant does not exist', async () => {
    findById.mock.mockImplementation(async () => null);
    const sut = service;

    await assert.rejects(
      () => sut.disableRestaurant(999, 42),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.statusCode, 404);
        assert.equal(error.message, RESTAURANT_ERRORS.NOT_FOUND);
        return true;
      },
    );

    assert.equal(setActive.mock.calls.length, 0);
  });
});
