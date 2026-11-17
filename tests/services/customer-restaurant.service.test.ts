import assert from 'node:assert/strict';
import { before, beforeEach, describe, it, mock } from 'node:test';
import { AppError, RESTAURANT_ERRORS } from '../../src/errors';
import type { CustomerRestaurantService } from '../../src/services/customer/customer-restaurant.service';
import { mockFn } from '../helpers/mock-fn';

const getActiveRestaurantById = mockFn();
const getEnabledMenuOfActiveRestaurant = mockFn();
const getEnabledMenu = mockFn();
const findActiveRestaurantsWithEnabledMenu = mockFn();
const getTopRatedRestaurants = mockFn();
const searchAvailableItems = mockFn();

mock.module('../../src/services/restaurant/restaurant.service.ts', {
  namedExports: {
    restaurantService: {
      getActiveRestaurantById,
      getEnabledMenuOfActiveRestaurant,
      findActiveRestaurantsWithEnabledMenu,
      getTopRatedRestaurants,
    },
  },
});

mock.module('../../src/services/menu.service.ts', {
  namedExports: {
    menuService: {
      getEnabledMenu,
    },
  },
});

mock.module('../../src/services/menu-item.service.ts', {
  namedExports: {
    menuItemService: {
      searchAvailableItems,
    },
  },
});

let service: CustomerRestaurantService;

before(async () => {
  ({ customerRestaurantService: service } = await import(
    '../../src/services/customer/customer-restaurant.service.ts'
  ));
});

describe('CustomerRestaurantService getEnabledMenu', () => {
  beforeEach(() => {
    getActiveRestaurantById.mock.resetCalls();
    getEnabledMenu.mock.resetCalls();
  });

  it('returns the enabled menu after the restaurant is confirmed active', async () => {
    const menu = { menuId: 4, restaurantId: 7, isActive: true, categories: [] };
    getActiveRestaurantById.mock.mockImplementation(async () => ({ restaurantId: 7, isActive: true }));
    getEnabledMenu.mock.mockImplementation(async () => menu);
    const sut = service;

    const result = await sut.getEnabledMenu(7);

    assert.deepEqual(getActiveRestaurantById.mock.calls[0].arguments, [7]);
    assert.deepEqual(getEnabledMenu.mock.calls[0].arguments, [7]);
    assert.equal(result, menu);
  });

  it('does not load a menu when the restaurant is missing or inactive', async () => {
    getActiveRestaurantById.mock.mockImplementation(async () => {
      throw AppError.notFound(RESTAURANT_ERRORS.NOT_FOUND);
    });
    const sut = service;

    await assert.rejects(
      () => sut.getEnabledMenu(7),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.statusCode, 404);
        assert.equal(error.message, RESTAURANT_ERRORS.NOT_FOUND);
        return true;
      },
    );

    assert.equal(getEnabledMenu.mock.calls.length, 0);
  });

  it('returns not found when the active restaurant has no enabled menu', async () => {
    getActiveRestaurantById.mock.mockImplementation(async () => ({ restaurantId: 7, isActive: true }));
    getEnabledMenu.mock.mockImplementation(async () => {
      throw AppError.notFound(RESTAURANT_ERRORS.MENU_NOT_FOUND);
    });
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

describe('CustomerRestaurantService searchRestaurants', () => {
  beforeEach(() => {
    findActiveRestaurantsWithEnabledMenu.mock.resetCalls();
  });

  it('returns the matching restaurants for the requested page', async () => {
    const restaurants = [{ restaurantId: 7, name: 'Falafel King' }];
    findActiveRestaurantsWithEnabledMenu.mock.mockImplementation(async () => ({
      rows: restaurants,
      total: 16,
    }));
    const sut = service;

    const result = await sut.searchRestaurants({ name: 'fala', page: 2, limit: 15 });

    assert.deepEqual(findActiveRestaurantsWithEnabledMenu.mock.calls[0].arguments[0], {
      name: 'fala',
      skip: 15,
      take: 15,
    });
    assert.equal(result.restaurants, restaurants);
    assert.equal(result.page, 2);
    assert.equal(result.limit, 15);
    assert.equal(result.total, 16);
  });

  it('returns an empty page when no restaurant matches', async () => {
    findActiveRestaurantsWithEnabledMenu.mock.mockImplementation(async () => ({ rows: [], total: 0 }));
    const sut = service;

    const result = await sut.searchRestaurants({ name: 'missing', page: 1, limit: 15 });

    assert.deepEqual(result.restaurants, []);
    assert.equal(result.total, 0);
  });
});

describe('CustomerRestaurantService searchMenuItems', () => {
  beforeEach(() => {
    getEnabledMenuOfActiveRestaurant.mock.resetCalls();
    searchAvailableItems.mock.resetCalls();
  });

  it('searches available items on the enabled menu', async () => {
    const items = [{ itemId: 10, name: 'Falafel' }];
    getEnabledMenuOfActiveRestaurant.mock.mockImplementation(async () => ({ menuId: 4, restaurantId: 7 }));
    searchAvailableItems.mock.mockImplementation(async () => ({ rows: items, total: 1 }));
    const sut = service;

    const result = await sut.searchMenuItems({ restaurantId: 7, name: 'fala', page: 2, limit: 15 });

    assert.deepEqual(getEnabledMenuOfActiveRestaurant.mock.calls[0].arguments, [7]);
    assert.deepEqual(searchAvailableItems.mock.calls[0].arguments[0], {
      restaurantId: 7,
      menuId: 4,
      name: 'fala',
      skip: 15,
      take: 15,
    });
    assert.equal(result.items, items);
    assert.equal(result.page, 2);
    assert.equal(result.total, 1);
  });

  it('does not search items when the restaurant is missing or inactive', async () => {
    getEnabledMenuOfActiveRestaurant.mock.mockImplementation(async () => {
      throw AppError.notFound(RESTAURANT_ERRORS.NOT_FOUND);
    });
    const sut = service;

    await assert.rejects(() => sut.searchMenuItems({ restaurantId: 7, name: 'fala', page: 1, limit: 15 }));

    assert.equal(searchAvailableItems.mock.calls.length, 0);
  });

  it('does not search items when the restaurant has no enabled menu', async () => {
    getEnabledMenuOfActiveRestaurant.mock.mockImplementation(async () => {
      throw AppError.notFound(RESTAURANT_ERRORS.MENU_NOT_FOUND);
    });
    const sut = service;

    await assert.rejects(
      () => sut.searchMenuItems({ restaurantId: 7, name: 'fala', page: 1, limit: 15 }),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.message, RESTAURANT_ERRORS.MENU_NOT_FOUND);
        return true;
      },
    );

    assert.equal(searchAvailableItems.mock.calls.length, 0);
  });
});

describe('CustomerRestaurantService getTopRatedRestaurants', () => {
  beforeEach(() => {
    getTopRatedRestaurants.mock.resetCalls();
  });

  it('returns the rated restaurants for the requested page', async () => {
    const restaurants = [{ restaurantId: 7, name: 'Falafel King', averageRating: '4.80' }];
    getTopRatedRestaurants.mock.mockImplementation(async () => ({ rows: restaurants, total: 16 }));
    const sut = service;

    const result = await sut.getTopRatedRestaurants({ page: 2, limit: 15 });

    assert.deepEqual(getTopRatedRestaurants.mock.calls[0].arguments[0], { skip: 15, take: 15 });
    assert.equal(result.restaurants, restaurants);
    assert.equal(result.page, 2);
    assert.equal(result.limit, 15);
    assert.equal(result.total, 16);
  });
});

describe('CustomerRestaurantService getRecommendedRestaurants', () => {
  beforeEach(() => {
    getTopRatedRestaurants.mock.resetCalls();
  });

  it('returns the first slice of the top-rated ranking', async () => {
    const restaurants = [{ restaurantId: 7, name: 'Falafel King', averageRating: '4.80' }];
    getTopRatedRestaurants.mock.mockImplementation(async () => ({ rows: restaurants, total: 16 }));
    const sut = service;

    const result = await sut.getRecommendedRestaurants({ limit: 10 });

    assert.deepEqual(getTopRatedRestaurants.mock.calls[0].arguments[0], { skip: 0, take: 10 });
    assert.equal(result.restaurants, restaurants);
    assert.equal(result.limit, 10);
  });
});
