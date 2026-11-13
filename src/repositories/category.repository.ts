import { In, Repository } from 'typeorm';
import { AppDataSource } from '../database/data-source';
import { Category } from '../models';
import { UpdateCategoryChanges } from '../types/category';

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

  async getCategoriesByIds(menuId: number, categoryIds: number[]): Promise<Category[]> {
    return this.categories.find({
      where: { menuId, categoryId: In(categoryIds) },
    });
  }

  async getCategoryByMenuId(menuId: number, categoryId: number): Promise<Category | null> {
    return this.categories.findOne({ where: { menuId, categoryId } });
  }

  async findCategoryByTitle(menuId: number, title: string): Promise<Category | null> {
    return this.categories.findOne({ where: { menuId, title } });
  }

  async updateCategory(
    categoryId: number,
    changes: UpdateCategoryChanges,
  ): Promise<Category | null> {
    await this.categories.update({ categoryId }, this.categoryChanges(changes));

    return this.categories.findOneBy({ categoryId });
  }

  private categoryChanges(
    changes: UpdateCategoryChanges,
  ): UpdateCategoryChanges & { updatedAt: Date } {
    return {
      ...(changes.title !== undefined ? { title: changes.title } : {}),
      ...(changes.isActive !== undefined ? { isActive: changes.isActive } : {}),
      updatedAt: new Date(),
    };
  }

  async checkCategoryHasItems(categoryId: number): Promise<boolean> {
    const count = await this.categories
      .createQueryBuilder('category')
      .innerJoin('category.items', 'item')
      .where('category.categoryId = :categoryId', { categoryId })
      .withDeleted()
      .getCount();

    return count > 0;
  }

  async deleteCategoryIfEmpty(categoryId: number): Promise<boolean> {
    const result = await this.categories
      .createQueryBuilder()
      .delete()
      .from(Category)
      .where('category_id = :categoryId', { categoryId })
      .andWhere(
        `NOT EXISTS (
          SELECT 1 FROM "category_items" "link"
          WHERE "link"."category_id" = :categoryId
        )`,
      )
      .execute();

    return (result.affected ?? 0) > 0;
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
