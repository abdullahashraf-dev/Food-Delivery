import assert from 'node:assert/strict';
import { before, beforeEach, describe, it, mock } from 'node:test';
import { AppError, RESTAURANT_ERRORS } from '../../src/errors';
import type { CategoryService } from '../../src/services/category.service';
import type { RestaurantCategoryService } from '../../src/services/restaurant/restaurant-category.service';
import { mockFn } from '../helpers/mock-fn';

const getCategoriesByMenuId = mockFn();
const getCategoriesByIds = mockFn();
const getCategoryByMenuId = mockFn();
const findCategoryByTitle = mockFn();
const updateCategory = mockFn();
const checkCategoryHasItems = mockFn();
const deleteCategoryIfEmpty = mockFn();
const insertCategory = mockFn();
const getRestaurantMenu = mockFn();

mock.module('../../src/services/restaurant/restaurant.service.ts', {
  namedExports: {
    restaurantService: {
      getRestaurantMenu,
    },
  },
});

mock.module('../../src/repositories/category.repository.ts', {
  namedExports: {
    categoryRepository: {
      getCategoriesByMenuId,
      getCategoriesByIds,
      getCategoryByMenuId,
      findCategoryByTitle,
      updateCategory,
      checkCategoryHasItems,
      deleteCategoryIfEmpty,
      insertCategory,
    },
  },
});

let service: CategoryService;
let restaurantCategory: RestaurantCategoryService;

before(async () => {
  ({ categoryService: service } = await import('../../src/services/category.service.ts'));
  ({ restaurantCategoryService: restaurantCategory } = await import(
    '../../src/services/restaurant/restaurant-category.service.ts'
  ));
});

beforeEach(() => {
  getCategoriesByMenuId.mock.resetCalls();
  getCategoriesByIds.mock.resetCalls();
  getCategoryByMenuId.mock.resetCalls();
  findCategoryByTitle.mock.resetCalls();
  updateCategory.mock.resetCalls();
  checkCategoryHasItems.mock.resetCalls();
  deleteCategoryIfEmpty.mock.resetCalls();
  insertCategory.mock.resetCalls();
  getRestaurantMenu.mock.resetCalls();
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

describe('CategoryService updateCategory', () => {
  const current = {
    categoryId: 1,
    menuId: 4,
    title: 'Drinks',
    isActive: true,
    createdAt: new Date('2026-10-27T10:00:00.000Z'),
  };

  beforeEach(() => {
    getCategoryByMenuId.mock.mockImplementation(async () => current);
  });

  it('changes the title when no other category uses it', async () => {
    const updated = { ...current, title: 'Sandwiches' };
    findCategoryByTitle.mock.mockImplementation(async () => null);
    updateCategory.mock.mockImplementation(async () => updated);
    const sut = service;

    const result = await sut.updateCategory({ menuId: 4, categoryId: 1, title: 'Sandwiches' });

    assert.deepEqual(findCategoryByTitle.mock.calls[0].arguments, [4, 'Sandwiches']);
    assert.deepEqual(updateCategory.mock.calls[0].arguments, [
      1,
      { title: 'Sandwiches', isActive: undefined },
    ]);
    assert.equal(result, updated);
  });

  it('turns the category off without looking up a title', async () => {
    const updated = { ...current, isActive: false };
    updateCategory.mock.mockImplementation(async () => updated);
    const sut = service;

    const result = await sut.updateCategory({ menuId: 4, categoryId: 1, isActive: false });

    assert.equal(findCategoryByTitle.mock.calls.length, 0);
    assert.deepEqual(updateCategory.mock.calls[0].arguments, [
      1,
      { title: undefined, isActive: false },
    ]);
    assert.equal(result.isActive, false);
  });

  it('keeps the category’s own title', async () => {
    updateCategory.mock.mockImplementation(async () => current);
    const sut = service;

    await sut.updateCategory({ menuId: 4, categoryId: 1, title: 'Drinks' });

    assert.equal(findCategoryByTitle.mock.calls.length, 0);
    assert.equal(updateCategory.mock.calls.length, 1);
  });

  it('rejects a title that another category on the menu already has', async () => {
    findCategoryByTitle.mock.mockImplementation(async () => ({ categoryId: 2, title: 'Sandwiches' }));
    const sut = service;

    await assert.rejects(
      () => sut.updateCategory({ menuId: 4, categoryId: 1, title: 'Sandwiches' }),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.statusCode, 409);
        assert.equal(error.message, RESTAURANT_ERRORS.CATEGORY_TITLE_TAKEN);
        return true;
      },
    );

    assert.equal(updateCategory.mock.calls.length, 0);
  });

  it('returns not found when the category is not on the menu', async () => {
    getCategoryByMenuId.mock.mockImplementation(async () => null);
    const sut = service;

    await assert.rejects(
      () => sut.updateCategory({ menuId: 4, categoryId: 9, title: 'Sandwiches' }),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.statusCode, 404);
        assert.equal(error.message, RESTAURANT_ERRORS.CATEGORY_NOT_FOUND);
        return true;
      },
    );

    assert.equal(findCategoryByTitle.mock.calls.length, 0);
    assert.equal(updateCategory.mock.calls.length, 0);
  });
});

describe('CategoryService deleteCategory', () => {
  const current = {
    categoryId: 1,
    menuId: 4,
    title: 'Drinks',
    isActive: true,
    createdAt: new Date('2026-10-27T10:00:00.000Z'),
  };

  it('deletes a category that has no items', async () => {
    getCategoryByMenuId.mock.mockImplementation(async () => current);
    checkCategoryHasItems.mock.mockImplementation(async () => false);
    deleteCategoryIfEmpty.mock.mockImplementation(async () => true);
    const sut = service;

    const result = await sut.deleteCategory({ menuId: 4, categoryId: 1 });

    assert.deepEqual(checkCategoryHasItems.mock.calls[0].arguments, [1]);
    assert.deepEqual(deleteCategoryIfEmpty.mock.calls[0].arguments, [1]);
    assert.equal(result, current);
  });

  it('rejects a category that still has items', async () => {
    getCategoryByMenuId.mock.mockImplementation(async () => current);
    checkCategoryHasItems.mock.mockImplementation(async () => true);
    const sut = service;

    await assert.rejects(
      () => sut.deleteCategory({ menuId: 4, categoryId: 1 }),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.statusCode, 409);
        assert.equal(error.message, RESTAURANT_ERRORS.CATEGORY_HAS_ITEMS);
        return true;
      },
    );

    assert.equal(deleteCategoryIfEmpty.mock.calls.length, 0);
  });

  it('returns not found when the category is not on the menu', async () => {
    getCategoryByMenuId.mock.mockImplementation(async () => null);
    const sut = service;

    await assert.rejects(
      () => sut.deleteCategory({ menuId: 4, categoryId: 9 }),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.statusCode, 404);
        assert.equal(error.message, RESTAURANT_ERRORS.CATEGORY_NOT_FOUND);
        return true;
      },
    );

    assert.equal(checkCategoryHasItems.mock.calls.length, 0);
    assert.equal(deleteCategoryIfEmpty.mock.calls.length, 0);
  });
});

describe('CategoryService getCategoriesOnMenu', () => {
  const sandwiches = { categoryId: 1, menuId: 4, title: 'Sandwiches', isActive: true };
  const drinks = { categoryId: 2, menuId: 4, title: 'Drinks', isActive: false };

  it('returns the categories on the menu and asks for each id once', async () => {
    getCategoriesByIds.mock.mockImplementation(async () => [sandwiches, drinks]);
    const sut = service;

    const result = await sut.getCategoriesOnMenu(4, [2, 1, 2]);

    assert.deepEqual(getCategoriesByIds.mock.calls[0].arguments, [4, [2, 1]]);
    assert.deepEqual(result, [sandwiches, drinks]);
  });

  it('returns not found when a category is not on the menu', async () => {
    getCategoriesByIds.mock.mockImplementation(async () => [sandwiches]);
    const sut = service;

    await assert.rejects(
      () => sut.getCategoriesOnMenu(4, [1, 9]),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.statusCode, 404);
        assert.equal(error.message, RESTAURANT_ERRORS.CATEGORY_NOT_FOUND);
        return true;
      },
    );
  });
});

describe('RestaurantCategoryService createMenuCategory', () => {
  const input = { restaurantId: 7, menuId: 4, userId: 42, title: 'Sandwiches' };

  it('creates the category after confirming the caller owns the menu', async () => {
    getRestaurantMenu.mock.mockImplementation(async () => undefined);
    findCategoryByTitle.mock.mockImplementation(async () => null);
    insertCategory.mock.mockImplementation(async () => ({
      categoryId: 1,
      menuId: 4,
      title: 'Sandwiches',
      isActive: true,
    }));
    const sut = restaurantCategory;

    const result = await sut.createMenuCategory(input);

    assert.deepEqual(getRestaurantMenu.mock.calls[0].arguments, [7, 4, 42]);
    assert.equal(result.categoryId, 1);
  });

  it('does not create a category when the menu is not owned', async () => {
    getRestaurantMenu.mock.mockImplementation(async () => {
      throw AppError.notFound(RESTAURANT_ERRORS.MENU_NOT_FOUND);
    });
    const sut = restaurantCategory;

    await assert.rejects(() => sut.createMenuCategory(input), (error: unknown) => {
      assert.ok(error instanceof AppError);
      assert.equal(error.statusCode, 404);
      return true;
    });

    assert.equal(insertCategory.mock.calls.length, 0);
  });
});
