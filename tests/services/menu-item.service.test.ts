import assert from 'node:assert/strict';
import { before, beforeEach, describe, it, mock } from 'node:test';
import { AppError, RESTAURANT_ERRORS } from '../../src/errors';
import type { MenuItemService } from '../../src/services/menu-item.service';
import { mockFn } from '../helpers/mock-fn';

const getCategoriesOnMenu = mockFn();
const insertMenuItem = mockFn();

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
    },
  },
});

let service: MenuItemService;

before(async () => {
  ({ menuItemService: service } = await import('../../src/services/menu-item.service.ts'));
});

beforeEach(() => {
  getCategoriesOnMenu.mock.resetCalls();
  insertMenuItem.mock.resetCalls();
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
