import assert from 'node:assert/strict';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { after, before, beforeEach, describe, it, mock } from 'node:test';
import type { Application } from 'express';
import { env } from '../../src/config/env';
import { RestaurantStatus } from '../../src/enums';
import { AppError, RESTAURANT_ERRORS } from '../../src/errors';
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
    restaurantService: {},
    restaurantMenuService: {},
    restaurantCategoryService: {},
    restaurantMenuItemService: {},
    restaurantOrderService: {},
    restaurantAuthService: {},
  },
});

let server: Server;
let baseUrl: string;

const send = async (path: string) => {
  const response = await fetch(`${baseUrl}${path}`);

  return { statusCode: response.status, body: await response.json() };
};

const enabledMenu = () => ({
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
      items: [
        {
          itemId: 10,
          name: 'Falafel',
          description: null,
          price: '12.50',
          imagePath: 'https://cdn.example.com/falafel.png',
          notes: null,
          isAvailable: true,
          createdAt: new Date('2026-10-27T11:00:00.000Z'),
        },
      ],
    },
  ],
});

before(async () => {
  const { createApp } = await import('../../src/app.ts');
  const app: Application = createApp();

  await new Promise<void>((resolve) => {
    server = app.listen(0, '127.0.0.1', resolve);
  });

  const { port } = server.address() as AddressInfo;
  baseUrl = `http://127.0.0.1:${port}${env.apiPrefix}`;
});

after(async () => {
  server.closeAllConnections();
  await new Promise((resolve) => server.close(resolve));
});

describe('GET /restaurants/:restaurantId/menu', () => {
  beforeEach(() => {
    getEnabledMenu.mock.resetCalls();
  });

  it('returns the enabled menu without a token', async () => {
    getEnabledMenu.mock.mockImplementation(async () => enabledMenu());

    const response = await send('/restaurants/7/menu');

    assert.equal(response.statusCode, 200);
    assert.equal(response.body.message, 'Success');
    assert.equal(response.body.data.menuId, 4);
    assert.equal(response.body.data.isActive, true);
    assert.equal(response.body.data.categories[0].title, 'Sandwiches');
    assert.equal(response.body.data.categories[0].items[0].name, 'Falafel');
    assert.equal(response.body.data.categories[0].items[0].isAvailable, true);
    assert.deepEqual(getEnabledMenu.mock.calls[0].arguments, [7]);
  });

  it('returns 400 when the restaurant id is not a number', async () => {
    const response = await send('/restaurants/abc/menu');

    assert.equal(response.statusCode, 400);
    assert.equal(response.body.message, RESTAURANT_ERRORS.INVALID_ID);
    assert.equal(getEnabledMenu.mock.calls.length, 0);
  });

  it('returns 404 when the restaurant is missing or inactive', async () => {
    getEnabledMenu.mock.mockImplementation(async () => {
      throw AppError.notFound(RESTAURANT_ERRORS.NOT_FOUND);
    });

    const response = await send('/restaurants/7/menu');

    assert.equal(response.statusCode, 404);
    assert.deepEqual(response.body, {
      success: false,
      message: RESTAURANT_ERRORS.NOT_FOUND,
    });
  });

  it('returns 404 when the restaurant has no enabled menu', async () => {
    getEnabledMenu.mock.mockImplementation(async () => {
      throw AppError.notFound(RESTAURANT_ERRORS.MENU_NOT_FOUND);
    });

    const response = await send('/restaurants/7/menu');

    assert.equal(response.statusCode, 404);
    assert.deepEqual(response.body, {
      success: false,
      message: RESTAURANT_ERRORS.MENU_NOT_FOUND,
    });
  });
});

describe('GET /restaurants/search', () => {
  beforeEach(() => {
    searchRestaurants.mock.resetCalls();
  });

  it('returns matching restaurants without a token', async () => {
    searchRestaurants.mock.mockImplementation(async () => ({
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
          averageRating: null,
          createdAt: new Date('2026-10-27T10:00:00.000Z'),
        },
      ],
      page: 1,
      limit: 15,
      total: 1,
    }));

    const response = await send('/restaurants/search?name=fala');

    assert.equal(response.statusCode, 200);
    assert.equal(response.body.data.restaurants[0].name, 'Falafel King');
    assert.equal(response.body.data.page, 1);
    assert.equal(response.body.data.limit, 15);
    assert.equal(response.body.data.total, 1);
    assert.deepEqual(searchRestaurants.mock.calls[0].arguments[0], {
      name: 'fala',
      page: 1,
      limit: 15,
    });
  });

  it('returns 400 when the name is blank', async () => {
    const response = await send('/restaurants/search?name=%20%20');

    assert.equal(response.statusCode, 400);
    assert.equal(response.body.message, RESTAURANT_ERRORS.INVALID_NAME);
    assert.equal(searchRestaurants.mock.calls.length, 0);
  });

  it('returns 400 when the limit is above 50', async () => {
    const response = await send('/restaurants/search?name=fala&limit=51');

    assert.equal(response.statusCode, 400);
    assert.equal(response.body.message, RESTAURANT_ERRORS.INVALID_LIMIT);
    assert.equal(searchRestaurants.mock.calls.length, 0);
  });
});

describe('GET /restaurants/:restaurantId/menu/items/search', () => {
  beforeEach(() => {
    searchMenuItems.mock.resetCalls();
  });

  it('returns matching items without a token', async () => {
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

    const response = await send('/restaurants/7/menu/items/search?name=fala');

    assert.equal(response.statusCode, 200);
    assert.equal(response.body.data.items[0].name, 'Falafel');
    assert.equal(response.body.data.total, 1);
    assert.deepEqual(searchMenuItems.mock.calls[0].arguments[0], {
      restaurantId: 7,
      name: 'fala',
      page: 1,
      limit: 15,
    });
  });

  it('returns 400 when the item name is blank', async () => {
    const response = await send('/restaurants/7/menu/items/search?name=%20%20');

    assert.equal(response.statusCode, 400);
    assert.equal(response.body.message, RESTAURANT_ERRORS.INVALID_ITEM_NAME);
    assert.equal(searchMenuItems.mock.calls.length, 0);
  });

  it('returns 404 when the restaurant is missing or inactive', async () => {
    searchMenuItems.mock.mockImplementation(async () => {
      throw AppError.notFound(RESTAURANT_ERRORS.NOT_FOUND);
    });

    const response = await send('/restaurants/7/menu/items/search?name=fala');

    assert.equal(response.statusCode, 404);
    assert.equal(response.body.message, RESTAURANT_ERRORS.NOT_FOUND);
  });
});

describe('GET /restaurants/top-rated', () => {
  beforeEach(() => {
    getTopRatedRestaurants.mock.resetCalls();
  });

  it('returns rated restaurants without a token', async () => {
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

    const response = await send('/restaurants/top-rated');

    assert.equal(response.statusCode, 200);
    assert.equal(response.body.data.restaurants[0].name, 'Falafel King');
    assert.equal(response.body.data.restaurants[0].status, RestaurantStatus.CLOSED);
    assert.equal(response.body.data.total, 1);
    assert.deepEqual(getTopRatedRestaurants.mock.calls[0].arguments[0], { page: 1, limit: 15 });
  });

  it('returns 400 when the limit is above 50', async () => {
    const response = await send('/restaurants/top-rated?limit=51');

    assert.equal(response.statusCode, 400);
    assert.equal(response.body.message, RESTAURANT_ERRORS.INVALID_LIMIT);
    assert.equal(getTopRatedRestaurants.mock.calls.length, 0);
  });
});

describe('GET /restaurants/recommended', () => {
  beforeEach(() => {
    getRecommendedRestaurants.mock.resetCalls();
  });

  it('returns recommended restaurants without a token', async () => {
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

    const response = await send('/restaurants/recommended');

    assert.equal(response.statusCode, 200);
    assert.equal(response.body.data.restaurants[0].name, 'Falafel King');
    assert.equal(response.body.data.limit, 10);
    assert.deepEqual(getRecommendedRestaurants.mock.calls[0].arguments[0], { limit: 10 });
  });

  it('returns 400 when the limit is above 20', async () => {
    const response = await send('/restaurants/recommended?limit=21');

    assert.equal(response.statusCode, 400);
    assert.equal(response.body.message, RESTAURANT_ERRORS.INVALID_RECOMMENDED_LIMIT);
    assert.equal(getRecommendedRestaurants.mock.calls.length, 0);
  });
});
