import assert from 'node:assert/strict';
import { before, beforeEach, describe, it, mock } from 'node:test';
import { AppError, RESTAURANT_ERRORS } from '../../src/errors';
import type { CategoryService } from '../../src/services/category.service';
import { mockFn } from '../helpers/mock-fn';

const getCategoriesByMenuId = mockFn();
const findCategoryByTitle = mockFn();
const insertCategory = mockFn();

mock.module('../../src/repositories/category.repository.ts', {
  namedExports: {
    categoryRepository: {
      getCategoriesByMenuId,
      findCategoryByTitle,
      insertCategory,
    },
  },
});

let service: CategoryService;

before(async () => {
  ({ categoryService: service } = await import('../../src/services/category.service.ts'));
});

beforeEach(() => {
  getCategoriesByMenuId.mock.resetCalls();
  findCategoryByTitle.mock.resetCalls();
  insertCategory.mock.resetCalls();
});

describe('CategoryService listCategories', () => {
  it('returns every category on the menu, including inactive ones', async () => {
    const categories = [
      { categoryId: 1, menuId: 4, title: 'Sandwiches', isActive: true },
      { categoryId: 2, menuId: 4, title: 'Drinks', isActive: false },
    ];
    getCategoriesByMenuId.mock.mockImplementation(async () => categories);
    const sut = service;

    const result = await sut.getMenuCategories(4);

    assert.equal(getCategoriesByMenuId.mock.calls[0].arguments[0], 4);
    assert.equal(result, categories);
  });

  it('returns an empty list when the menu has no categories', async () => {
    getCategoriesByMenuId.mock.mockImplementation(async () => []);
    const sut = service;

    const result = await sut.getMenuCategories(4);

    assert.deepEqual(result, []);
  });
});

describe('CategoryService createCategory', () => {
  const input = { menuId: 4, title: 'Sandwiches' };

  it('creates an active category when the title is new', async () => {
    const category = {
      categoryId: 1,
      menuId: 4,
      title: 'Sandwiches',
      isActive: true,
      createdAt: new Date('2026-10-27T10:00:00.000Z'),
    };
    findCategoryByTitle.mock.mockImplementation(async () => null);
    insertCategory.mock.mockImplementation(async () => category);
    const sut = service;

    const result = await sut.createCategory(input);

    assert.deepEqual(findCategoryByTitle.mock.calls[0].arguments, [4, 'Sandwiches']);
    assert.deepEqual(insertCategory.mock.calls[0].arguments, [4, 'Sandwiches']);
    assert.equal(result, category);
    assert.equal(result.isActive, true);
  });

  it('rejects a title that already exists on the menu', async () => {
    findCategoryByTitle.mock.mockImplementation(async () => ({ categoryId: 1, title: 'Sandwiches' }));
    const sut = service;

    await assert.rejects(
      () => sut.createCategory(input),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.statusCode, 409);
        assert.equal(error.message, RESTAURANT_ERRORS.CATEGORY_TITLE_TAKEN);
        return true;
      },
    );

    assert.equal(insertCategory.mock.calls.length, 0);
  });
});
