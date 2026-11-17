import { AppError, RESTAURANT_ERRORS } from '../errors';
import { Category } from '../models';
import { categoryRepository } from '../repositories/category.repository';
import {
  CreateCategoryInput,
  DeleteCategoryInput,
  UpdateCategoryChanges,
  UpdateCategoryInput,
} from '../types/category';

export class CategoryService {
  async getMenuCategories(menuId: number): Promise<Category[]> {
    return categoryRepository.getCategoriesByMenuId(menuId);
  }

  async getCategoriesOnMenu(menuId: number, categoryIds: number[]): Promise<Category[]> {
    const uniqueIds = [...new Set(categoryIds)];
    const categories = await categoryRepository.getCategoriesByIds(menuId, uniqueIds);

    if (categories.length !== uniqueIds.length) {
      throw AppError.notFound(RESTAURANT_ERRORS.CATEGORY_NOT_FOUND);
    }

    return categories;
  }

  async updateCategory(input: UpdateCategoryInput): Promise<Category> {
    const category = await this.getCategoryOnMenu(input.menuId, input.categoryId);

    await this.checkTitleNotTakenByAnotherCategory(category.menuId, category.title, input.title);

    return this.saveCategoryUpdate(input.categoryId, {
      title: input.title,
      isActive: input.isActive,
    });
  }

  async deleteCategory(input: DeleteCategoryInput): Promise<Category> {
    const category = await this.getCategoryOnMenu(input.menuId, input.categoryId);

    await this.checkCategoryHasItems(category.categoryId);
    await this.removeEmptyCategory(category.categoryId);

    return category;
  }

  async createCategory(input: CreateCategoryInput): Promise<Category> {
    await this.checkCategoryTitleIsUnique(input.menuId, input.title);

    return categoryRepository.insertCategory(input.menuId, input.title);
  }

  private async saveCategoryUpdate(
    categoryId: number,
    changes: UpdateCategoryChanges,
  ): Promise<Category> {
    const updated = await categoryRepository.updateCategory(categoryId, changes);

    if (!updated) {
      throw AppError.notFound(RESTAURANT_ERRORS.CATEGORY_NOT_FOUND);
    }

    return updated;
  }

  private async checkCategoryHasItems(categoryId: number): Promise<void> {
    const hasItems = await categoryRepository.checkCategoryHasItems(categoryId);

    if (hasItems) {
      throw AppError.conflict(RESTAURANT_ERRORS.CATEGORY_HAS_ITEMS);
    }
  }

  private async removeEmptyCategory(categoryId: number): Promise<void> {
    const removed = await categoryRepository.deleteCategoryIfEmpty(categoryId);

    if (!removed) {
      throw AppError.conflict(RESTAURANT_ERRORS.CATEGORY_HAS_ITEMS);
    }
  }

  private async getCategoryOnMenu(menuId: number, categoryId: number): Promise<Category> {
    const category = await categoryRepository.getCategoryByMenuId(menuId, categoryId);

    if (!category) {
      throw AppError.notFound(RESTAURANT_ERRORS.CATEGORY_NOT_FOUND);
    }

    return category;
  }

  private async checkTitleNotTakenByAnotherCategory(
    menuId: number,
    currentTitle: string,
    title: string | undefined,
  ): Promise<void> {
    if (title === undefined || title === currentTitle) {
      return;
    }

    const existing = await categoryRepository.findCategoryByTitle(menuId, title);

    if (existing) {
      throw AppError.conflict(RESTAURANT_ERRORS.CATEGORY_TITLE_TAKEN);
    }
  }

  private async checkCategoryTitleIsUnique(menuId: number, title: string): Promise<void> {
    const existing = await categoryRepository.findCategoryByTitle(menuId, title);

    if (existing) {
      throw AppError.conflict(RESTAURANT_ERRORS.CATEGORY_TITLE_TAKEN);
    }
  }
}

export const categoryService = new CategoryService();
