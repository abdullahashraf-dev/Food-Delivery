import assert from 'node:assert/strict';
import { before, beforeEach, describe, it, mock } from 'node:test';
import type { RequestHandler } from 'express';
import { RestaurantStatus } from '../../src/enums';
import { AppError, AUTH_ERRORS, RESTAURANT_ERRORS } from '../../src/errors';
import { invokeHandler } from '../helpers/invoke-handler';
import { mockFn } from '../helpers/mock-fn';

const registerRestaurant = mockFn();
const createMenu = mockFn();
const getUserOwnedRestaurant = mockFn();
const updateRestaurant = mockFn();
const enableRestaurant = mockFn();
const disableRestaurant = mockFn();
const getRestaurantMenus = mockFn();
const enableRestaurantMenu = mockFn();
const disableRestaurantMenu = mockFn();
const getOwnedRestaurantMenu = mockFn();
const getMenuCategories = mockFn();
const updateMenuCategory = mockFn();
const deleteMenuCategory = mockFn();
const createMenuCategory = mockFn();
const addMenuItem = mockFn();
const editMenuItem = mockFn();
const removeMenuItem = mockFn();
const enableMenuItem = mockFn();
const disableMenuItem = mockFn();

mock.module('../../src/services/index.ts', {
  namedExports: {
    restaurantService: {
      registerRestaurant,
      getUserOwnedRestaurant,
      updateRestaurant,
      enableRestaurant,
      disableRestaurant,
    },
    restaurantMenuService: {
      createRestaurantMenu: createMenu,
      getRestaurantMenus,
      enableOwnedMenu: enableRestaurantMenu,
      disableOwnedMenu: disableRestaurantMenu,
      getOwnedRestaurantMenu,
    },
    restaurantCategoryService: {
      getOwnedMenuCategories: getMenuCategories,
      updateMenuCategory,
      deleteMenuCategory,
      createMenuCategory,
    },
    restaurantMenuItemService: {
      addOwnedMenuItem: addMenuItem,
      editOwnedMenuItem: editMenuItem,
      removeOwnedMenuItem: removeMenuItem,
      enableOwnedMenuItem: enableMenuItem,
      disableOwnedMenuItem: disableMenuItem,
    },
    restaurantOrderService: {
      listOrders: mockFn(),
      cancelOrder: mockFn(),
      updateOrderStatus: mockFn(),
    },
  },
});

let restaurantController: {
  registerRestaurant: RequestHandler;
  viewRestaurant: RequestHandler;
  updateRestaurant: RequestHandler;
  enableRestaurant: RequestHandler;
  disableRestaurant: RequestHandler;
};

let restaurantMenuController: {
  createMenu: RequestHandler;
  getRestaurantMenus: RequestHandler;
  enableRestaurantMenu: RequestHandler;
  disableRestaurantMenu: RequestHandler;
  viewRestaurantMenu: RequestHandler;
};

let restaurantCategoryController: {
  getMenuCategories: RequestHandler;
  updateMenuCategory: RequestHandler;
  deleteMenuCategory: RequestHandler;
  createMenuCategory: RequestHandler;
};

let restaurantMenuItemController: {
  addMenuItem: RequestHandler;
  editMenuItem: RequestHandler;
  removeMenuItem: RequestHandler;
  enableMenuItem: RequestHandler;
  disableMenuItem: RequestHandler;
};

const registerBody = {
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

const registeredRestaurant = {
  restaurantId: 7,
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
  ({ restaurantController } = await import('../../src/controllers/restaurant/restaurant.controller.ts'));
  ({ restaurantMenuController } = await import('../../src/controllers/restaurant/restaurant-menu.controller.ts'));
  ({ restaurantCategoryController } = await import('../../src/controllers/restaurant/restaurant-category.controller.ts'));
  ({ restaurantMenuItemController } = await import('../../src/controllers/restaurant/restaurant-menu-item.controller.ts'));
});

describe('RestaurantController registerRestaurant', () => {
  beforeEach(() => {
    registerRestaurant.mock.resetCalls();
    createMenu.mock.resetCalls();
    getUserOwnedRestaurant.mock.resetCalls();
  });

  it('returns 201 with the registered restaurant', async () => {
    registerRestaurant.mock.mockImplementation(async () => registeredRestaurant);

    const response = await invokeHandler(restaurantController.registerRestaurant, {
      validated: { body: registerBody },
    });

    assert.deepEqual(registerRestaurant.mock.calls[0].arguments, [registerBody]);
    assert.deepEqual(response, {
      statusCode: 201,
      body: {
        success: true,
        message: 'Restaurant registered',
        data: {
          restaurantId: 7,
          name: 'Falafel King',
          email: 'hello@falafel.local',
          phone: '+970599111112',
          logoUrl: 'https://cdn.example.com/logo.png',
          bannerUrl: 'https://cdn.example.com/banner.png',
          latitude: 31.9539,
          longitude: 35.2347,
          status: 'closed',
          isActive: true,
          averageRating: null,
          createdAt: '2026-10-27T10:00:00.000Z',
        },
      },
    });
  });

  it('forwards a phone-taken conflict from the service', async () => {
    const error = AppError.conflict(AUTH_ERRORS.PHONE_ALREADY_REGISTERED);
    registerRestaurant.mock.mockImplementation(async () => {
      throw error;
    });

    await assert.rejects(
      () => invokeHandler(restaurantController.registerRestaurant, { validated: { body: registerBody } }),
      (caught: unknown) => {
        assert.equal(caught, error);
        return true;
      },
    );
  });
});

describe('RestaurantController viewRestaurant', () => {
  beforeEach(() => {
    getUserOwnedRestaurant.mock.resetCalls();
  });

  it('returns 200 with the owned restaurant', async () => {
    getUserOwnedRestaurant.mock.mockImplementation(async () => registeredRestaurant);

    const sut = restaurantController.viewRestaurant;
    const response = await invokeHandler(sut, {
      userId: 42,
      validated: { params: { restaurantId: 7 } },
    });

    assert.deepEqual(getUserOwnedRestaurant.mock.calls[0].arguments, [7, 42]);
    assert.deepEqual(response, {
      statusCode: 200,
      body: {
        success: true,
        message: 'Success',
        data: {
          restaurantId: 7,
          name: 'Falafel King',
          email: 'hello@falafel.local',
          phone: '+970599111112',
          logoUrl: 'https://cdn.example.com/logo.png',
          bannerUrl: 'https://cdn.example.com/banner.png',
          latitude: 31.9539,
          longitude: 35.2347,
          status: 'closed',
          isActive: true,
          averageRating: null,
          createdAt: '2026-10-27T10:00:00.000Z',
        },
      },
    });
  });

  it('forwards a forbidden error when the caller does not own the restaurant', async () => {
    const error = AppError.forbidden(RESTAURANT_ERRORS.NOT_OWNER);
    getUserOwnedRestaurant.mock.mockImplementation(async () => {
      throw error;
    });

    const sut = restaurantController.viewRestaurant;

    await assert.rejects(
      () => invokeHandler(sut, { userId: 99, validated: { params: { restaurantId: 7 } } }),
      (caught: unknown) => {
        assert.equal(caught, error);
        return true;
      },
    );
  });
});

describe('RestaurantController updateRestaurant', () => {
  beforeEach(() => {
    updateRestaurant.mock.resetCalls();
  });

  it('returns 200 with the updated restaurant', async () => {
    updateRestaurant.mock.mockImplementation(async () => ({
      ...registeredRestaurant,
      name: 'New Name',
    }));

    const sut = restaurantController.updateRestaurant;
    const response = await invokeHandler(sut, {
      userId: 42,
      validated: { params: { restaurantId: 7 }, body: { name: 'New Name' } },
    });

    assert.deepEqual(updateRestaurant.mock.calls[0].arguments, [7, 42, { name: 'New Name' }]);
    assert.equal(response.statusCode, 200);
    assert.equal(response.body.message, 'Restaurant updated');
    assert.equal(response.body.data.name, 'New Name');
    assert.equal(response.body.data.latitude, 31.9539);
    assert.equal(response.body.data.longitude, 35.2347);
    assert.equal(response.body.data.status, 'closed');
    assert.equal(response.body.data.isActive, true);
  });

  it('forwards a forbidden error when the caller does not own the restaurant', async () => {
    const error = AppError.forbidden(RESTAURANT_ERRORS.NOT_OWNER);
    updateRestaurant.mock.mockImplementation(async () => {
      throw error;
    });

    const sut = restaurantController.updateRestaurant;

    await assert.rejects(
      () =>
        invokeHandler(sut, {
          userId: 99,
          validated: { params: { restaurantId: 7 }, body: { name: 'New Name' } },
        }),
      (caught: unknown) => {
        assert.equal(caught, error);
        return true;
      },
    );
  });
});

describe('RestaurantController enableRestaurant', () => {
  beforeEach(() => {
    enableRestaurant.mock.resetCalls();
  });

  it('returns 200 when the restaurant is turned on', async () => {
    enableRestaurant.mock.mockImplementation(async () => registeredRestaurant);

    const sut = restaurantController.enableRestaurant;
    const response = await invokeHandler(sut, {
      userId: 42,
      validated: { params: { restaurantId: 7 } },
    });

    assert.deepEqual(enableRestaurant.mock.calls[0].arguments, [7, 42]);
    assert.equal(response.statusCode, 200);
    assert.equal(response.body.message, 'Restaurant enabled');
    assert.equal(response.body.data.isActive, true);
    assert.equal(response.body.data.status, 'closed');
  });

  it('forwards a forbidden error when the caller does not own the restaurant', async () => {
    const error = AppError.forbidden(RESTAURANT_ERRORS.NOT_OWNER);
    enableRestaurant.mock.mockImplementation(async () => {
      throw error;
    });

    const sut = restaurantController.enableRestaurant;

    await assert.rejects(
      () => invokeHandler(sut, { userId: 99, validated: { params: { restaurantId: 7 } } }),
      (caught: unknown) => {
        assert.equal(caught, error);
        return true;
      },
    );
  });
});

describe('RestaurantController disableRestaurant', () => {
  beforeEach(() => {
    disableRestaurant.mock.resetCalls();
  });

  it('returns 200 when the restaurant is turned off', async () => {
    disableRestaurant.mock.mockImplementation(async () => ({
      ...registeredRestaurant,
      isActive: false,
    }));

    const sut = restaurantController.disableRestaurant;
    const response = await invokeHandler(sut, {
      userId: 42,
      validated: { params: { restaurantId: 7 } },
    });

    assert.deepEqual(disableRestaurant.mock.calls[0].arguments, [7, 42]);
    assert.equal(response.statusCode, 200);
    assert.equal(response.body.message, 'Restaurant disabled');
    assert.equal(response.body.data.isActive, false);
    assert.equal(response.body.data.status, 'closed');
  });

  it('forwards a forbidden error when the caller does not own the restaurant', async () => {
    const error = AppError.forbidden(RESTAURANT_ERRORS.NOT_OWNER);
    disableRestaurant.mock.mockImplementation(async () => {
      throw error;
    });

    const sut = restaurantController.disableRestaurant;

    await assert.rejects(
      () => invokeHandler(sut, { userId: 99, validated: { params: { restaurantId: 7 } } }),
      (caught: unknown) => {
        assert.equal(caught, error);
        return true;
      },
    );
  });
});

describe('RestaurantMenuController getRestaurantMenus', () => {
  beforeEach(() => {
    getRestaurantMenus.mock.resetCalls();
  });

  it('returns 200 with the menus for the owned restaurant', async () => {
    getRestaurantMenus.mock.mockImplementation(async () => [
      {
        menuId: 3,
        restaurantId: 7,
        isActive: false,
        createdAt: new Date('2026-10-27T10:00:00.000Z'),
      },
      {
        menuId: 4,
        restaurantId: 7,
        isActive: true,
        createdAt: new Date('2026-10-28T10:00:00.000Z'),
      },
    ]);

    const sut = restaurantMenuController.getRestaurantMenus;
    const response = await invokeHandler(sut, {
      userId: 42,
      validated: { params: { restaurantId: 7 } },
    });

    assert.deepEqual(getRestaurantMenus.mock.calls[0].arguments, [7, 42]);
    assert.equal(response.statusCode, 200);
    assert.deepEqual(response.body.data, [
      {
        menuId: 3,
        restaurantId: 7,
        isActive: false,
        createdAt: '2026-10-27T10:00:00.000Z',
      },
      {
        menuId: 4,
        restaurantId: 7,
        isActive: true,
        createdAt: '2026-10-28T10:00:00.000Z',
      },
    ]);
  });

  it('forwards a forbidden error when the caller does not own the restaurant', async () => {
    const error = AppError.forbidden(RESTAURANT_ERRORS.NOT_OWNER);
    getRestaurantMenus.mock.mockImplementation(async () => {
      throw error;
    });

    const sut = restaurantMenuController.getRestaurantMenus;

    await assert.rejects(
      () => invokeHandler(sut, { userId: 99, validated: { params: { restaurantId: 7 } } }),
      (caught: unknown) => {
        assert.equal(caught, error);
        return true;
      },
    );
  });
});

describe('RestaurantMenuController enableRestaurantMenu', () => {
  beforeEach(() => {
    enableRestaurantMenu.mock.resetCalls();
  });

  it('returns 200 when the menu is turned on', async () => {
    enableRestaurantMenu.mock.mockImplementation(async () => ({
      menuId: 4,
      restaurantId: 7,
      isActive: true,
      createdAt: new Date('2026-10-27T10:00:00.000Z'),
    }));

    const sut = restaurantMenuController.enableRestaurantMenu;
    const response = await invokeHandler(sut, {
      userId: 42,
      validated: { params: { restaurantId: 7, menuId: 4 } },
    });

    assert.deepEqual(enableRestaurantMenu.mock.calls[0].arguments, [7, 4, 42]);
    assert.equal(response.statusCode, 200);
    assert.equal(response.body.message, 'Menu enabled');
    assert.equal(response.body.data.isActive, true);
    assert.equal(response.body.data.menuId, 4);
  });

  it('forwards a forbidden error when the caller does not own the restaurant', async () => {
    const error = AppError.forbidden(RESTAURANT_ERRORS.NOT_OWNER);
    enableRestaurantMenu.mock.mockImplementation(async () => {
      throw error;
    });

    const sut = restaurantMenuController.enableRestaurantMenu;

    await assert.rejects(
      () =>
        invokeHandler(sut, {
          userId: 99,
          validated: { params: { restaurantId: 7, menuId: 4 } },
        }),
      (caught: unknown) => {
        assert.equal(caught, error);
        return true;
      },
    );
  });
});

describe('RestaurantMenuController disableRestaurantMenu', () => {
  beforeEach(() => {
    disableRestaurantMenu.mock.resetCalls();
  });

  it('returns 200 when the menu is turned off', async () => {
    disableRestaurantMenu.mock.mockImplementation(async () => ({
      menuId: 4,
      restaurantId: 7,
      isActive: false,
      createdAt: new Date('2026-10-27T10:00:00.000Z'),
    }));

    const sut = restaurantMenuController.disableRestaurantMenu;
    const response = await invokeHandler(sut, {
      userId: 42,
      validated: { params: { restaurantId: 7, menuId: 4 } },
    });

    assert.deepEqual(disableRestaurantMenu.mock.calls[0].arguments, [7, 4, 42]);
    assert.equal(response.statusCode, 200);
    assert.equal(response.body.message, 'Menu disabled');
    assert.equal(response.body.data.isActive, false);
    assert.equal(response.body.data.menuId, 4);
  });

  it('forwards a forbidden error when the caller does not own the restaurant', async () => {
    const error = AppError.forbidden(RESTAURANT_ERRORS.NOT_OWNER);
    disableRestaurantMenu.mock.mockImplementation(async () => {
      throw error;
    });

    const sut = restaurantMenuController.disableRestaurantMenu;

    await assert.rejects(
      () =>
        invokeHandler(sut, {
          userId: 99,
          validated: { params: { restaurantId: 7, menuId: 4 } },
        }),
      (caught: unknown) => {
        assert.equal(caught, error);
        return true;
      },
    );
  });
});

describe('RestaurantMenuController viewRestaurantMenu', () => {
  const falafel = {
    itemId: 10,
    name: 'Falafel',
    description: null,
    price: '12.50',
    imagePath: 'https://cdn.example.com/falafel.png',
    notes: null,
    isAvailable: false,
    createdAt: new Date('2026-10-27T11:00:00.000Z'),
  };
  const fries = {
    itemId: 11,
    name: 'Fries',
    description: null,
    price: '6.00',
    imagePath: 'https://cdn.example.com/fries.png',
    notes: null,
    isAvailable: true,
    createdAt: new Date('2026-10-27T10:00:00.000Z'),
  };

  beforeEach(() => {
    getOwnedRestaurantMenu.mock.resetCalls();
  });

  it('returns an unavailable item inside its category', async () => {
    getOwnedRestaurantMenu.mock.mockImplementation(async () => ({
      menuId: 4,
      restaurantId: 7,
      isActive: true,
      createdAt: new Date('2026-10-27T09:00:00.000Z'),
      categories: [
        {
          categoryId: 1,
          title: 'Sandwiches',
          isActive: true,
          createdAt: new Date('2026-10-27T10:00:00.000Z'),
          items: [falafel],
        },
      ],
    }));

    const sut = restaurantMenuController.viewRestaurantMenu;
    const response = await invokeHandler(sut, {
      userId: 42,
      validated: { params: { restaurantId: 7, menuId: 4 } },
    });

    assert.deepEqual(getOwnedRestaurantMenu.mock.calls[0].arguments, [7, 4, 42]);
    assert.equal(response.statusCode, 200);
    assert.equal(response.body.message, 'Success');
    assert.equal(response.body.data.categories[0].items[0].isAvailable, false);
    assert.equal(response.body.data.categories[0].items[0].price, '12.50');
  });

  it('lists an item under every category it belongs to', async () => {
    getOwnedRestaurantMenu.mock.mockImplementation(async () => ({
      menuId: 4,
      restaurantId: 7,
      isActive: true,
      createdAt: new Date('2026-10-27T09:00:00.000Z'),
      categories: [
        {
          categoryId: 1,
          title: 'Sandwiches',
          isActive: true,
          createdAt: new Date('2026-10-27T10:00:00.000Z'),
          items: [falafel],
        },
        {
          categoryId: 2,
          title: 'Drinks',
          isActive: false,
          createdAt: new Date('2026-10-27T12:00:00.000Z'),
          items: [falafel],
        },
      ],
    }));

    const sut = restaurantMenuController.viewRestaurantMenu;
    const response = await invokeHandler(sut, {
      userId: 42,
      validated: { params: { restaurantId: 7, menuId: 4 } },
    });

    const itemIds = response.body.data.categories.map(
      (category: { items: { itemId: number }[] }) => category.items[0].itemId,
    );
    assert.deepEqual(itemIds, [10, 10]);
    assert.equal(response.body.data.categories[1].isActive, false);
  });

  it('returns categories and items oldest first', async () => {
    getOwnedRestaurantMenu.mock.mockImplementation(async () => ({
      menuId: 4,
      restaurantId: 7,
      isActive: true,
      createdAt: new Date('2026-10-27T09:00:00.000Z'),
      categories: [
        {
          categoryId: 2,
          title: 'Drinks',
          isActive: true,
          createdAt: new Date('2026-10-27T12:00:00.000Z'),
          items: [falafel, fries],
        },
        {
          categoryId: 1,
          title: 'Sandwiches',
          isActive: true,
          createdAt: new Date('2026-10-27T10:00:00.000Z'),
          items: [],
        },
      ],
    }));

    const sut = restaurantMenuController.viewRestaurantMenu;
    const response = await invokeHandler(sut, {
      userId: 42,
      validated: { params: { restaurantId: 7, menuId: 4 } },
    });

    assert.deepEqual(
      response.body.data.categories.map((category: { title: string }) => category.title),
      ['Sandwiches', 'Drinks'],
    );
    assert.deepEqual(
      response.body.data.categories[1].items.map((item: { itemId: number }) => item.itemId),
      [11, 10],
    );
  });

  it('forwards a forbidden error when the caller does not own the restaurant', async () => {
    const error = AppError.forbidden(RESTAURANT_ERRORS.NOT_OWNER);
    getOwnedRestaurantMenu.mock.mockImplementation(async () => {
      throw error;
    });

    const sut = restaurantMenuController.viewRestaurantMenu;

    await assert.rejects(
      () =>
        invokeHandler(sut, {
          userId: 99,
          validated: { params: { restaurantId: 7, menuId: 4 } },
        }),
      (caught: unknown) => {
        assert.equal(caught, error);
        return true;
      },
    );
  });
});

describe('RestaurantCategoryController getMenuCategories', () => {
  beforeEach(() => {
    getMenuCategories.mock.resetCalls();
  });

  it('returns every category, including an inactive one', async () => {
    getMenuCategories.mock.mockImplementation(async () => [
      {
        categoryId: 1,
        menuId: 4,
        title: 'Sandwiches',
        isActive: true,
        createdAt: new Date('2026-10-27T10:00:00.000Z'),
      },
      {
        categoryId: 2,
        menuId: 4,
        title: 'Drinks',
        isActive: false,
        createdAt: new Date('2026-10-27T11:00:00.000Z'),
      },
    ]);

    const sut = restaurantCategoryController.getMenuCategories;
    const response = await invokeHandler(sut, {
      userId: 42,
      validated: { params: { restaurantId: 7, menuId: 4 } },
    });

    assert.deepEqual(getMenuCategories.mock.calls[0].arguments, [7, 4, 42]);
    assert.equal(response.statusCode, 200);
    assert.deepEqual(response.body.data, [
      {
        categoryId: 1,
        menuId: 4,
        title: 'Sandwiches',
        isActive: true,
        createdAt: '2026-10-27T10:00:00.000Z',
      },
      {
        categoryId: 2,
        menuId: 4,
        title: 'Drinks',
        isActive: false,
        createdAt: '2026-10-27T11:00:00.000Z',
      },
    ]);
  });

  it('forwards not found when the caller does not own that menu', async () => {
    const error = AppError.notFound(RESTAURANT_ERRORS.MENU_NOT_FOUND);
    getMenuCategories.mock.mockImplementation(async () => {
      throw error;
    });

    const sut = restaurantCategoryController.getMenuCategories;

    await assert.rejects(
      () =>
        invokeHandler(sut, {
          userId: 99,
          validated: { params: { restaurantId: 7, menuId: 4 } },
        }),
      (caught: unknown) => {
        assert.equal(caught, error);
        return true;
      },
    );
  });
});

describe('RestaurantCategoryController updateMenuCategory', () => {
  beforeEach(() => {
    updateMenuCategory.mock.resetCalls();
  });

  it('returns 200 with the updated category', async () => {
    updateMenuCategory.mock.mockImplementation(async () => ({
      categoryId: 1,
      menuId: 4,
      title: 'Sandwiches',
      isActive: false,
      createdAt: new Date('2026-10-27T10:00:00.000Z'),
    }));

    const sut = restaurantCategoryController.updateMenuCategory;
    const response = await invokeHandler(sut, {
      userId: 42,
      validated: {
        params: { restaurantId: 7, menuId: 4, categoryId: 1 },
        body: { title: 'Sandwiches', isActive: false },
      },
    });

    assert.deepEqual(updateMenuCategory.mock.calls[0].arguments[0], {
      restaurantId: 7,
      menuId: 4,
      categoryId: 1,
      userId: 42,
      title: 'Sandwiches',
      isActive: false,
    });
    assert.equal(response.statusCode, 200);
    assert.equal(response.body.message, 'Category updated');
    assert.equal(response.body.data.title, 'Sandwiches');
    assert.equal(response.body.data.isActive, false);
  });

  it('forwards not found when the category is not on the menu', async () => {
    const error = AppError.notFound(RESTAURANT_ERRORS.CATEGORY_NOT_FOUND);
    updateMenuCategory.mock.mockImplementation(async () => {
      throw error;
    });

    const sut = restaurantCategoryController.updateMenuCategory;

    await assert.rejects(
      () =>
        invokeHandler(sut, {
          userId: 42,
          validated: {
            params: { restaurantId: 7, menuId: 4, categoryId: 9 },
            body: { title: 'Sandwiches' },
          },
        }),
      (caught: unknown) => {
        assert.equal(caught, error);
        return true;
      },
    );
  });
});

describe('RestaurantCategoryController deleteMenuCategory', () => {
  beforeEach(() => {
    deleteMenuCategory.mock.resetCalls();
  });

  it('returns 200 with the deleted category', async () => {
    deleteMenuCategory.mock.mockImplementation(async () => ({
      categoryId: 1,
      menuId: 4,
      title: 'Drinks',
      isActive: true,
      createdAt: new Date('2026-10-27T10:00:00.000Z'),
    }));

    const sut = restaurantCategoryController.deleteMenuCategory;
    const response = await invokeHandler(sut, {
      userId: 42,
      validated: { params: { restaurantId: 7, menuId: 4, categoryId: 1 } },
    });

    assert.deepEqual(deleteMenuCategory.mock.calls[0].arguments[0], {
      restaurantId: 7,
      menuId: 4,
      categoryId: 1,
      userId: 42,
    });
    assert.equal(response.statusCode, 200);
    assert.equal(response.body.message, 'Category deleted');
    assert.equal(response.body.data.title, 'Drinks');
  });

  it('forwards a conflict when the category still has items', async () => {
    const error = AppError.conflict(RESTAURANT_ERRORS.CATEGORY_HAS_ITEMS);
    deleteMenuCategory.mock.mockImplementation(async () => {
      throw error;
    });

    const sut = restaurantCategoryController.deleteMenuCategory;

    await assert.rejects(
      () =>
        invokeHandler(sut, {
          userId: 42,
          validated: { params: { restaurantId: 7, menuId: 4, categoryId: 1 } },
        }),
      (caught: unknown) => {
        assert.equal(caught, error);
        return true;
      },
    );
  });
});

describe('RestaurantMenuItemController addMenuItem', () => {
  beforeEach(() => {
    addMenuItem.mock.resetCalls();
  });

  it('returns 201 with the added item', async () => {
    addMenuItem.mock.mockImplementation(async () => ({
      itemId: 10,
      restaurantId: 7,
      name: 'Falafel',
      description: null,
      price: '12.50',
      imagePath: 'https://cdn.example.com/falafel.png',
      notes: null,
      isAvailable: true,
      createdAt: new Date('2026-10-27T10:00:00.000Z'),
      categories: [{ categoryId: 1, title: 'Sandwiches', isActive: true }],
    }));

    const sut = restaurantMenuItemController.addMenuItem;
    const response = await invokeHandler(sut, {
      userId: 42,
      validated: {
        params: { restaurantId: 7, menuId: 4 },
        body: {
          name: 'Falafel',
          price: '12.50',
          imagePath: 'https://cdn.example.com/falafel.png',
          description: null,
          notes: null,
          categoryIds: [1],
        },
      },
    });

    assert.equal(response.statusCode, 201);
    assert.equal(response.body.message, 'Item added');
    assert.equal(response.body.data.isAvailable, true);
    assert.equal(response.body.data.categories[0].categoryId, 1);
    assert.deepEqual(addMenuItem.mock.calls[0].arguments[0].categoryIds, [1]);
  });

  it('forwards not found when a category is not on the menu', async () => {
    const error = AppError.notFound(RESTAURANT_ERRORS.CATEGORY_NOT_FOUND);
    addMenuItem.mock.mockImplementation(async () => {
      throw error;
    });

    const sut = restaurantMenuItemController.addMenuItem;

    await assert.rejects(
      () =>
        invokeHandler(sut, {
          userId: 42,
          validated: {
            params: { restaurantId: 7, menuId: 4 },
            body: {
              name: 'Falafel',
              price: '12.50',
              imagePath: 'https://cdn.example.com/falafel.png',
              description: null,
              notes: null,
              categoryIds: [9],
            },
          },
        }),
      (caught: unknown) => {
        assert.equal(caught, error);
        return true;
      },
    );
  });
});

describe('RestaurantMenuItemController editMenuItem', () => {
  beforeEach(() => {
    editMenuItem.mock.resetCalls();
  });

  it('returns 200 with the updated item', async () => {
    editMenuItem.mock.mockImplementation(async () => ({
      itemId: 10,
      restaurantId: 7,
      name: 'Falafel plate',
      description: null,
      price: '12.50',
      imagePath: 'https://cdn.example.com/falafel.png',
      notes: null,
      isAvailable: true,
      createdAt: new Date('2026-10-27T10:00:00.000Z'),
      categories: [{ categoryId: 2, title: 'Plates', isActive: true }],
    }));

    const sut = restaurantMenuItemController.editMenuItem;
    const response = await invokeHandler(sut, {
      userId: 42,
      validated: {
        params: { restaurantId: 7, menuId: 4, itemId: 10 },
        body: { name: 'Falafel plate', categoryIds: [2] },
      },
    });

    assert.equal(response.statusCode, 200);
    assert.equal(response.body.message, 'Item updated');
    assert.equal(response.body.data.categories[0].categoryId, 2);
    assert.equal(editMenuItem.mock.calls[0].arguments[0].itemId, 10);
  });

  it('forwards not found when the item is not on the menu', async () => {
    const error = AppError.notFound(RESTAURANT_ERRORS.ITEM_NOT_FOUND);
    editMenuItem.mock.mockImplementation(async () => {
      throw error;
    });

    const sut = restaurantMenuItemController.editMenuItem;

    await assert.rejects(
      () =>
        invokeHandler(sut, {
          userId: 42,
          validated: {
            params: { restaurantId: 7, menuId: 4, itemId: 10 },
            body: { name: 'Falafel plate' },
          },
        }),
      (caught: unknown) => {
        assert.equal(caught, error);
        return true;
      },
    );
  });
});

describe('RestaurantMenuItemController removeMenuItem', () => {
  beforeEach(() => {
    removeMenuItem.mock.resetCalls();
  });

  it('returns 200 with the removal message', async () => {
    removeMenuItem.mock.mockImplementation(async () => undefined);

    const sut = restaurantMenuItemController.removeMenuItem;
    const response = await invokeHandler(sut, {
      userId: 42,
      validated: { params: { restaurantId: 7, menuId: 4, itemId: 10 } },
    });

    assert.equal(response.statusCode, 200);
    assert.equal(response.body.message, 'Item removed');
    assert.deepEqual(response.body.data, {});
    assert.deepEqual(removeMenuItem.mock.calls[0].arguments[0], {
      restaurantId: 7,
      menuId: 4,
      itemId: 10,
      userId: 42,
    });
  });

  it('forwards not found when the item is not on the menu', async () => {
    const error = AppError.notFound(RESTAURANT_ERRORS.ITEM_NOT_FOUND);
    removeMenuItem.mock.mockImplementation(async () => {
      throw error;
    });

    const sut = restaurantMenuItemController.removeMenuItem;

    await assert.rejects(
      () =>
        invokeHandler(sut, {
          userId: 42,
          validated: { params: { restaurantId: 7, menuId: 4, itemId: 10 } },
        }),
      (caught: unknown) => {
        assert.equal(caught, error);
        return true;
      },
    );
  });
});

describe('RestaurantMenuItemController enableMenuItem', () => {
  beforeEach(() => {
    enableMenuItem.mock.resetCalls();
  });

  it('returns 200 with the available item', async () => {
    enableMenuItem.mock.mockImplementation(async () => ({
      itemId: 10,
      restaurantId: 7,
      name: 'Falafel',
      description: null,
      price: '12.50',
      imagePath: 'https://cdn.example.com/falafel.png',
      notes: null,
      isAvailable: true,
      createdAt: new Date('2026-10-27T10:00:00.000Z'),
      categories: [{ categoryId: 1, title: 'Sandwiches', isActive: true }],
    }));

    const sut = restaurantMenuItemController.enableMenuItem;
    const response = await invokeHandler(sut, {
      userId: 42,
      validated: { params: { restaurantId: 7, menuId: 4, itemId: 10 } },
    });

    assert.equal(response.statusCode, 200);
    assert.equal(response.body.message, 'Item enabled');
    assert.equal(response.body.data.isAvailable, true);
    assert.deepEqual(enableMenuItem.mock.calls[0].arguments[0], {
      restaurantId: 7,
      menuId: 4,
      itemId: 10,
      userId: 42,
    });
  });

  it('forwards not found when the item is not on the menu', async () => {
    const error = AppError.notFound(RESTAURANT_ERRORS.ITEM_NOT_FOUND);
    enableMenuItem.mock.mockImplementation(async () => {
      throw error;
    });

    const sut = restaurantMenuItemController.enableMenuItem;

    await assert.rejects(
      () =>
        invokeHandler(sut, {
          userId: 42,
          validated: { params: { restaurantId: 7, menuId: 4, itemId: 10 } },
        }),
      (caught: unknown) => {
        assert.equal(caught, error);
        return true;
      },
    );
  });
});

describe('RestaurantMenuItemController disableMenuItem', () => {
  beforeEach(() => {
    disableMenuItem.mock.resetCalls();
  });

  it('returns 200 with the unavailable item', async () => {
    disableMenuItem.mock.mockImplementation(async () => ({
      itemId: 10,
      restaurantId: 7,
      name: 'Falafel',
      description: null,
      price: '12.50',
      imagePath: 'https://cdn.example.com/falafel.png',
      notes: null,
      isAvailable: false,
      createdAt: new Date('2026-10-27T10:00:00.000Z'),
      categories: [{ categoryId: 1, title: 'Sandwiches', isActive: true }],
    }));

    const sut = restaurantMenuItemController.disableMenuItem;
    const response = await invokeHandler(sut, {
      userId: 42,
      validated: { params: { restaurantId: 7, menuId: 4, itemId: 10 } },
    });

    assert.equal(response.statusCode, 200);
    assert.equal(response.body.message, 'Item disabled');
    assert.equal(response.body.data.isAvailable, false);
    assert.deepEqual(disableMenuItem.mock.calls[0].arguments[0], {
      restaurantId: 7,
      menuId: 4,
      itemId: 10,
      userId: 42,
    });
  });

  it('forwards not found when the item is not on the menu', async () => {
    const error = AppError.notFound(RESTAURANT_ERRORS.ITEM_NOT_FOUND);
    disableMenuItem.mock.mockImplementation(async () => {
      throw error;
    });

    const sut = restaurantMenuItemController.disableMenuItem;

    await assert.rejects(
      () =>
        invokeHandler(sut, {
          userId: 42,
          validated: { params: { restaurantId: 7, menuId: 4, itemId: 10 } },
        }),
      (caught: unknown) => {
        assert.equal(caught, error);
        return true;
      },
    );
  });
});

describe('RestaurantCategoryController createMenuCategory', () => {
  beforeEach(() => {
    createMenuCategory.mock.resetCalls();
  });

  it('returns 201 with the created category', async () => {
    createMenuCategory.mock.mockImplementation(async () => ({
      categoryId: 1,
      menuId: 4,
      title: 'Sandwiches',
      isActive: true,
      createdAt: new Date('2026-10-27T10:00:00.000Z'),
    }));

    const sut = restaurantCategoryController.createMenuCategory;
    const response = await invokeHandler(sut, {
      userId: 42,
      validated: { params: { restaurantId: 7, menuId: 4 }, body: { title: 'Sandwiches' } },
    });

    assert.deepEqual(createMenuCategory.mock.calls[0].arguments[0], {
      restaurantId: 7,
      menuId: 4,
      userId: 42,
      title: 'Sandwiches',
    });
    assert.equal(response.statusCode, 201);
    assert.equal(response.body.message, 'Category created');
    assert.equal(response.body.data.isActive, true);
    assert.equal(response.body.data.categoryId, 1);
    assert.equal(response.body.data.menuId, 4);
  });

  it('forwards not found when the caller does not own that menu', async () => {
    const error = AppError.notFound(RESTAURANT_ERRORS.MENU_NOT_FOUND);
    createMenuCategory.mock.mockImplementation(async () => {
      throw error;
    });

    const sut = restaurantCategoryController.createMenuCategory;

    await assert.rejects(
      () =>
        invokeHandler(sut, {
          userId: 99,
          validated: { params: { restaurantId: 7, menuId: 4 }, body: { title: 'Sandwiches' } },
        }),
      (caught: unknown) => {
        assert.equal(caught, error);
        return true;
      },
    );
  });
});

describe('RestaurantMenuController createMenu', () => {
  beforeEach(() => {
    registerRestaurant.mock.resetCalls();
    createMenu.mock.resetCalls();
  });

  it('returns 201 with the created menu and forwards the owner id', async () => {
    createMenu.mock.mockImplementation(async () => ({
      menuId: 3,
      restaurantId: 7,
      isActive: false,
      createdAt: new Date('2026-10-27T10:00:00.000Z'),
    }));

    const response = await invokeHandler(restaurantMenuController.createMenu, {
      userId: 42,
      validated: { params: { restaurantId: 7 }, body: {} },
    });

    assert.deepEqual(createMenu.mock.calls[0].arguments, [{ restaurantId: 7, userId: 42 }]);
    assert.deepEqual(response, {
      statusCode: 201,
      body: {
        success: true,
        message: 'Menu created',
        data: {
          menuId: 3,
          restaurantId: 7,
          isActive: false,
          createdAt: '2026-10-27T10:00:00.000Z',
        },
      },
    });
  });

  it('forwards the restaurant id and owner id when no body is sent', async () => {
    createMenu.mock.mockImplementation(async () => ({
      menuId: 3,
      restaurantId: 7,
      isActive: false,
      createdAt: new Date('2026-10-27T10:00:00.000Z'),
    }));

    const response = await invokeHandler(restaurantMenuController.createMenu, {
      userId: 42,
      validated: { params: { restaurantId: 7 } },
    });

    assert.deepEqual(createMenu.mock.calls[0].arguments, [{ restaurantId: 7, userId: 42 }]);
    assert.equal(response.statusCode, 201);
  });

  it('forwards a missing-restaurant error from the service', async () => {
    const error = AppError.notFound(RESTAURANT_ERRORS.NOT_FOUND);
    createMenu.mock.mockImplementation(async () => {
      throw error;
    });

    await assert.rejects(
      () => invokeHandler(restaurantMenuController.createMenu, { validated: { params: { restaurantId: 999 } } }),
      (caught: unknown) => {
        assert.equal(caught, error);
        return true;
      },
    );
  });
});
