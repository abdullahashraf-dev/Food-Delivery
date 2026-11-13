import { Repository } from 'typeorm';
import { AppDataSource } from '../database/data-source';
import { Category } from '../models';

export class CategoryRepository {
  private get categories(): Repository<Category> {
    return AppDataSource.getRepository(Category);
  }

  async getCategoriesByMenuId(menuId: number): Promise<Category[]> {
    return this.categories.find({
      where: { menuId },
      order: { createdAt: 'ASC', categoryId: 'ASC' },
    });
  }

  async findCategoryByTitle(menuId: number, title: string): Promise<Category | null> {
    return this.categories.findOne({ where: { menuId, title } });
  }

  async insertCategory(menuId: number, title: string): Promise<Category> {
    return this.categories.save(
      this.categories.create({
        menuId,
        title,
        isActive: true,
      }),
    );
  }
}

export const categoryRepository = new CategoryRepository();
