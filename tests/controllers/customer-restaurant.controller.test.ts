import assert from 'node:assert/strict';
import { before, beforeEach, describe, it, mock } from 'node:test';
import type { RequestHandler } from 'express';
import { RestaurantStatus } from '../../src/enums';
import { AppError, RESTAURANT_ERRORS } from '../../src/errors';
import { invokeHandler } from '../helpers/invoke-handler';
import { mockFn } from '../helpers/mock-fn';

const getEnabledMenu = mockFn();
const searchRestaurants = mockFn();
const searchMenuItems = mockFn();
const getTopRatedRestaurants = mockFn();
const getRecommendedRestaurants = mockFn();

mock.module('../../src/services/index.ts', {
  namedExports: {
    customerRestaurantService: {
      getEnabledMenu,
      searchRestaurants,
      searchMenuItems,
      getTopRatedRestaurants,
      getRecommendedRestaurants,
    },
  },
});

let customerController: {
  viewEnabledMenu: RequestHandler;
  searchRestaurants: RequestHandler;
  searchMenuItems: RequestHandler;
  getTopRatedRestaurants: RequestHandler;
  getRecommendedRestaurants: RequestHandler;
};

const falafel = {
  itemId: 10,
  name: 'Falafel',
  description: null,
  price: '12.50',
  imagePath: 'https://cdn.example.com/falafel.png',
  notes: null,
  isAvailable: true,
  createdAt: new Date('2026-10-27T11:00:00.000Z'),
};

before(async () => {
  ({ customerController } = await import('../../src/controllers/customer.controller.ts'));
});

describe('CustomerController viewEnabledMenu', () => {
  beforeEach(() => {
    getEnabledMenu.mock.resetCalls();
  });

  it('returns the enabled menu grouped by category', async () => {
    getEnabledMenu.mock.mockImplementation(async () => ({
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

    const sut = customerController.viewEnabledMenu;
    const response = await invokeHandler(sut, {
      validated: { params: { restaurantId: 7 } },
    });

    assert.deepEqual(getEnabledMenu.mock.calls[0].arguments, [7]);
    assert.equal(response.statusCode, 200);
    assert.equal(response.body.message, 'Success');
    assert.equal(response.body.data.menuId, 4);
    assert.equal(response.body.data.categories[0].items[0].name, 'Falafel');
    assert.equal(response.body.data.categories[0].items[0].price, '12.50');
    assert.equal(response.body.data.categories[0].items[0].isAvailable, true);
  });

  it('lists an item under every category it belongs to', async () => {
    getEnabledMenu.mock.mockImplementation(async () => ({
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
          title: 'Breakfast',
          isActive: true,
          createdAt: new Date('2026-10-27T12:00:00.000Z'),
          items: [falafel],
        },
      ],
    }));

    const sut = customerController.viewEnabledMenu;
    const response = await invokeHandler(sut, {
      validated: { params: { restaurantId: 7 } },
    });

    const itemIds = response.body.data.categories.map(
      (category: { items: { itemId: number }[] }) => category.items[0].itemId,
    );
    assert.deepEqual(itemIds, [10, 10]);
  });

  it('forwards restaurant not found when the restaurant is missing or inactive', async () => {
    const error = AppError.notFound(RESTAURANT_ERRORS.NOT_FOUND);
    getEnabledMenu.mock.mockImplementation(async () => {
      throw error;
    });

    const sut = customerController.viewEnabledMenu;

    await assert.rejects(
      () => invokeHandler(sut, { validated: { params: { restaurantId: 7 } } }),
      (caught: unknown) => {
        assert.equal(caught, error);
        return true;
      },
    );
  });

  it('forwards menu not found when the restaurant has no enabled menu', async () => {
    const error = AppError.notFound(RESTAURANT_ERRORS.MENU_NOT_FOUND);
    getEnabledMenu.mock.mockImplementation(async () => {
      throw error;
    });

    const sut = customerController.viewEnabledMenu;

    await assert.rejects(
      () => invokeHandler(sut, { validated: { params: { restaurantId: 7 } } }),
      (caught: unknown) => {
        assert.equal(caught, error);
        return true;
      },
    );
  });
});

describe('CustomerController searchRestaurants', () => {
  const falafelKing = {
    restaurantId: 7,
    name: 'Falafel King',
    email: 'hello@falafel.local',
    phone: null,
    logoUrl: 'https://cdn.example.com/logo.png',
    bannerUrl: 'https://cdn.example.com/banner.png',
    geoLocation: { type: 'Point', coordinates: [35.2347, 31.9539] },
    status: RestaurantStatus.OPEN,
    isActive: true,
    averageRating: '4.50',
    createdAt: new Date('2026-10-27T10:00:00.000Z'),
  };

  beforeEach(() => {
    searchRestaurants.mock.resetCalls();
  });

  it('returns the matching restaurants for the requested page', async () => {
    searchRestaurants.mock.mockImplementation(async () => ({
      restaurants: [falafelKing],
      page: 1,
      limit: 15,
      total: 1,
    }));

    const sut = customerController.searchRestaurants;
    const response = await invokeHandler(sut, {
      validated: { query: { name: 'fala', page: 1, limit: 15 } },
    });

    assert.deepEqual(searchRestaurants.mock.calls[0].arguments[0], { name: 'fala', page: 1, limit: 15 });
    assert.equal(response.statusCode, 200);
    assert.equal(response.body.message, 'Success');
    assert.equal(response.body.data.page, 1);
    assert.equal(response.body.data.limit, 15);
    assert.equal(response.body.data.total, 1);
    assert.equal(response.body.data.restaurants[0].name, 'Falafel King');
    assert.equal(response.body.data.restaurants[0].latitude, 31.9539);
    assert.equal(response.body.data.restaurants[0].longitude, 35.2347);
    assert.equal(response.body.data.restaurants[0].averageRating, '4.50');
  });

  it('returns an empty page when no restaurant matches', async () => {
    searchRestaurants.mock.mockImplementation(async () => ({
      restaurants: [],
      page: 1,
      limit: 15,
      total: 0,
    }));

    const sut = customerController.searchRestaurants;
    const response = await invokeHandler(sut, {
      validated: { query: { name: 'missing', page: 1, limit: 15 } },
    });

    assert.deepEqual(response.body.data.restaurants, []);
    assert.equal(response.body.data.total, 0);
  });
});

describe('CustomerController searchMenuItems', () => {
  beforeEach(() => {
    searchMenuItems.mock.resetCalls();
  });

  it('returns the matching items for the restaurant', async () => {
    searchMenuItems.mock.mockImplementation(async () => ({
      items: [
        {
          itemId: 10,
          name: 'Falafel',
          description: null,
          price: '12.50',
          imagePath: 'https://cdn.example.com/falafel.png',
          notes: null,
          isAvailable: true,
        },
      ],
      page: 1,
      limit: 15,
      total: 1,
    }));

    const sut = customerController.searchMenuItems;
    const response = await invokeHandler(sut, {
      validated: { params: { restaurantId: 7 }, query: { name: 'fala', page: 1, limit: 15 } },
    });

    assert.deepEqual(searchMenuItems.mock.calls[0].arguments[0], {
      restaurantId: 7,
      name: 'fala',
      page: 1,
      limit: 15,
    });
    assert.equal(response.statusCode, 200);
    assert.equal(response.body.data.items[0].name, 'Falafel');
    assert.equal(response.body.data.items[0].price, '12.50');
    assert.equal(response.body.data.total, 1);
  });
});

describe('CustomerController getTopRatedRestaurants', () => {
  beforeEach(() => {
    getTopRatedRestaurants.mock.resetCalls();
  });

  it('returns the rated restaurants for the requested page', async () => {
    getTopRatedRestaurants.mock.mockImplementation(async () => ({
      restaurants: [
        {
          restaurantId: 7,
          name: 'Falafel King',
          email: 'hello@falafel.local',
          phone: null,
          logoUrl: 'https://cdn.example.com/logo.png',
          bannerUrl: 'https://cdn.example.com/banner.png',
          geoLocation: { type: 'Point', coordinates: [35.2347, 31.9539] },
          status: RestaurantStatus.CLOSED,
          isActive: true,
          averageRating: '4.80',
          createdAt: new Date('2026-10-27T10:00:00.000Z'),
        },
      ],
      page: 1,
      limit: 15,
      total: 1,
    }));

    const sut = customerController.getTopRatedRestaurants;
    const response = await invokeHandler(sut, { validated: { query: { page: 1, limit: 15 } } });

    assert.equal(response.statusCode, 200);
    assert.equal(response.body.data.restaurants[0].name, 'Falafel King');
    assert.equal(response.body.data.restaurants[0].status, RestaurantStatus.CLOSED);
    assert.equal(response.body.data.restaurants[0].averageRating, '4.80');
    assert.equal(response.body.data.total, 1);
  });
});

describe('CustomerController getRecommendedRestaurants', () => {
  beforeEach(() => {
    getRecommendedRestaurants.mock.resetCalls();
  });

  it('returns the recommended restaurants', async () => {
    getRecommendedRestaurants.mock.mockImplementation(async () => ({
      restaurants: [
        {
          restaurantId: 7,
          name: 'Falafel King',
          email: 'hello@falafel.local',
          phone: null,
          logoUrl: 'https://cdn.example.com/logo.png',
          bannerUrl: 'https://cdn.example.com/banner.png',
          geoLocation: { type: 'Point', coordinates: [35.2347, 31.9539] },
          status: RestaurantStatus.OPEN,
          isActive: true,
          averageRating: '4.80',
          createdAt: new Date('2026-10-27T10:00:00.000Z'),
        },
      ],
      limit: 10,
    }));

    const sut = customerController.getRecommendedRestaurants;
    const response = await invokeHandler(sut, { validated: { query: { limit: 10 } } });

    assert.equal(response.statusCode, 200);
    assert.equal(response.body.data.restaurants[0].name, 'Falafel King');
    assert.equal(response.body.data.restaurants[0].averageRating, '4.80');
    assert.equal(response.body.data.limit, 10);
  });
});
