import assert from 'node:assert/strict';
import { before, beforeEach, describe, it, mock } from 'node:test';
import type { RequestHandler } from 'express';
import { AppError, RESTAURANT_ERRORS } from '../../src/errors';
import { invokeHandler } from '../helpers/invoke-handler';
import { mockFn } from '../helpers/mock-fn';

const getEnabledMenu = mockFn();

mock.module('../../src/services/index.ts', {
  namedExports: {
    customerRestaurantService: {
      getEnabledMenu,
    },
  },
});

let customerController: {
  viewEnabledMenu: RequestHandler;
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
