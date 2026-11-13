import { AppError, RESTAURANT_ERRORS } from '../errors';
import { Category } from '../models';
import { categoryRepository } from '../repositories/category.repository';
import { CreateCategoryInput } from '../types/category';

export class CategoryService {
  async getMenuCategories(menuId: number): Promise<Category[]> {
    return categoryRepository.getCategoriesByMenuId(menuId);
  }

  async createCategory(input: CreateCategoryInput): Promise<Category> {
    await this.checkCategoryTitleIsUnique(input.menuId, input.title);

    return categoryRepository.insertCategory(input.menuId, input.title);
  }

  private async checkCategoryTitleIsUnique(menuId: number, title: string): Promise<void> {
    const existing = await categoryRepository.findCategoryByTitle(menuId, title);

    if (existing) {
      throw AppError.conflict(RESTAURANT_ERRORS.CATEGORY_TITLE_TAKEN);
    }
  }
}

export const categoryService = new CategoryService();
