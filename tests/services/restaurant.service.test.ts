import assert from 'node:assert/strict';
import { before, beforeEach, describe, it, mock } from 'node:test';
import { RestaurantStatus } from '../../src/enums';
import { AppError } from '../../src/errors';
import type { RestaurantService } from '../../src/services/restaurant.service';
import { mockFn } from '../helpers/mock-fn';

const findById = mockFn();
const getActiveRestaurantById = mockFn();
const runInTransaction = mockFn();
const insertRestaurant = mockFn();

const checkPhoneAndEmailAreAvailable = mockFn();
const createUserWithTypeRestaurantAdmin = mockFn();

mock.module('../../src/repositories/restaurant.repository.ts', {
  namedExports: {
    restaurantRepository: {
      findById,
      getActiveRestaurantById,
      runInTransaction,
      insertRestaurant,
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
  findById.mock.resetCalls();
  getActiveRestaurantById.mock.resetCalls();
  runInTransaction.mock.resetCalls();
  insertRestaurant.mock.resetCalls();
  checkPhoneAndEmailAreAvailable.mock.resetCalls();
  createUserWithTypeRestaurantAdmin.mock.resetCalls();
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

    assert.equal(result.restaurantId, 7);
    assert.equal(result.name, 'Falafel King');
    assert.equal(result.averageRating, null);
    assert.equal(result.createdAt, persistedRestaurant.createdAt);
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
