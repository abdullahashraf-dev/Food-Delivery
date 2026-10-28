import assert from 'node:assert/strict';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { after, before, beforeEach, describe, it, mock } from 'node:test';
import type { Application } from 'express';
import { env } from '../../src/config/env';
import { RestaurantStatus } from '../../src/enums';
import { AppError, AUTH_ERRORS, RESTAURANT_ERRORS } from '../../src/errors';
import { mockFn } from '../helpers/mock-fn';

const registerRestaurant = mockFn();
const createMenu = mockFn();

mock.module('../../src/services/index.ts', {
  namedExports: {
    restaurantService: {
      registerRestaurant,
      createMenu,
    },
    restaurantOrderService: {
      listOrders: mockFn(),
      cancelOrder: mockFn(),
      updateOrderStatus: mockFn(),
    },
  },
});

let server: Server;
let baseUrl: string;

const post = async (path: string, body?: unknown) => {
  const response = await fetch(`${baseUrl}${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  return { statusCode: response.status, body: await response.json() };
};

const registerPayload = () => ({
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
});

const registeredRestaurant = () => ({
  restaurantId: 7,
  name: 'Falafel King',
  email: 'hello@falafel.local',
  phone: '+970599111112',
  logoUrl: 'https://cdn.example.com/logo.png',
  bannerUrl: 'https://cdn.example.com/banner.png',
  status: RestaurantStatus.OPEN,
  isActive: true,
  averageRating: null,
  createdAt: new Date('2026-10-27T10:00:00.000Z'),
});

const createdMenu = (isActive: boolean) => ({
  menuId: 3,
  restaurantId: 7,
  isActive,
  createdAt: new Date('2026-10-27T10:00:00.000Z'),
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

describe('POST /restaurants (integration)', () => {
  beforeEach(() => {
    registerRestaurant.mock.resetCalls();
    createMenu.mock.resetCalls();
  });

  it('registers a restaurant and forwards trimmed input to the service', async () => {
    registerRestaurant.mock.mockImplementation(async () => registeredRestaurant());

    const response = await post('/restaurants', {
      owner: { ...registerPayload().owner, fullName: '  Sara Owner  ' },
      restaurant: { ...registerPayload().restaurant, name: '  Falafel King  ' },
    });

    assert.equal(response.statusCode, 201);
    assert.deepEqual(response.body, {
      success: true,
      message: 'Restaurant registered',
      data: {
        ...registeredRestaurant(),
        createdAt: '2026-10-27T10:00:00.000Z',
      },
    });

    const received = registerRestaurant.mock.calls[0].arguments[0] as {
      owner: { fullName: string };
      restaurant: { name: string };
    };
    assert.equal(received.owner.fullName, 'Sara Owner');
    assert.equal(received.restaurant.name, 'Falafel King');
  });

  it('rejects an invalid payload with 400 before reaching the service', async () => {
    const payload = registerPayload();
    const { email: _email, ...ownerWithoutEmail } = payload.owner;

    const response = await post('/restaurants', {
      ...payload,
      owner: { ...ownerWithoutEmail, email: 'not-an-email' },
    });

    assert.equal(response.statusCode, 400);
    assert.deepEqual(response.body, {
      success: false,
      message: AUTH_ERRORS.INVALID_EMAIL,
      details: [AUTH_ERRORS.INVALID_EMAIL],
    });
    assert.equal(registerRestaurant.mock.calls.length, 0);
  });

  it('forwards a phone-taken conflict as 409', async () => {
    registerRestaurant.mock.mockImplementation(async () => {
      throw AppError.conflict(AUTH_ERRORS.PHONE_ALREADY_REGISTERED);
    });

    const response = await post('/restaurants', registerPayload());

    assert.equal(response.statusCode, 409);
    assert.deepEqual(response.body, {
      success: false,
      message: AUTH_ERRORS.PHONE_ALREADY_REGISTERED,
    });
  });
});

describe('POST /restaurants/:restaurantId/menu (integration)', () => {
  beforeEach(() => {
    registerRestaurant.mock.resetCalls();
    createMenu.mock.resetCalls();
  });

  it('creates a menu without a body and defaults the flag on the service side', async () => {
    createMenu.mock.mockImplementation(async () => createdMenu(true));

    const response = await post('/restaurants/7/menu');

    assert.equal(response.statusCode, 201);
    assert.deepEqual(response.body, {
      success: true,
      message: 'Menu created',
      data: {
        menuId: 3,
        restaurantId: 7,
        isActive: true,
        createdAt: '2026-10-27T10:00:00.000Z',
      },
    });
    assert.deepEqual(createMenu.mock.calls[0].arguments, [
      { restaurantId: 7, isActive: undefined },
    ]);
  });

  it('passes an inactive flag through to the service', async () => {
    createMenu.mock.mockImplementation(async () => createdMenu(false));

    const response = await post('/restaurants/7/menu', { isActive: false });

    assert.equal(response.statusCode, 201);
    assert.equal(response.body.data.isActive, false);
    assert.deepEqual(createMenu.mock.calls[0].arguments, [
      { restaurantId: 7, isActive: false },
    ]);
  });

  it('rejects a non-numeric restaurant id with 400', async () => {
    const response = await post('/restaurants/abc/menu', {});

    assert.equal(response.statusCode, 400);
    assert.deepEqual(response.body, {
      success: false,
      message: RESTAURANT_ERRORS.INVALID_ID,
      details: [RESTAURANT_ERRORS.INVALID_ID],
    });
    assert.equal(createMenu.mock.calls.length, 0);
  });

  it('returns 404 for an unknown restaurant', async () => {
    createMenu.mock.mockImplementation(async () => {
      throw AppError.notFound(RESTAURANT_ERRORS.NOT_FOUND);
    });

    const response = await post('/restaurants/999/menu', {});

    assert.equal(response.statusCode, 404);
    assert.deepEqual(response.body, {
      success: false,
      message: RESTAURANT_ERRORS.NOT_FOUND,
    });
  });

  it('returns 409 when the restaurant already has a menu', async () => {
    createMenu.mock.mockImplementation(async () => {
      throw AppError.conflict(RESTAURANT_ERRORS.MENU_ALREADY_EXISTS);
    });

    const response = await post('/restaurants/7/menu', {});

    assert.equal(response.statusCode, 409);
    assert.deepEqual(response.body, {
      success: false,
      message: RESTAURANT_ERRORS.MENU_ALREADY_EXISTS,
    });
  });
});
