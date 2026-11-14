import { Category } from '../../models';
import {
  CreateMenuCategoryInput,
  DeleteMenuCategoryInput,
  UpdateMenuCategoryInput,
} from '../../types/category';
import { categoryService } from '../category.service';
import { restaurantService } from './restaurant.service';

export class RestaurantCategoryService {
  async getOwnedMenuCategories(
    restaurantId: number,
    menuId: number,
    userId: number,
  ): Promise<Category[]> {
    await restaurantService.getRestaurantMenu(restaurantId, menuId, userId);

    return categoryService.getMenuCategories(menuId);
  }

  async createMenuCategory(input: CreateMenuCategoryInput): Promise<Category> {
    await restaurantService.getRestaurantMenu(input.restaurantId, input.menuId, input.userId);

    return categoryService.createCategory({ menuId: input.menuId, title: input.title });
  }

  async updateMenuCategory(input: UpdateMenuCategoryInput): Promise<Category> {
    await restaurantService.getRestaurantMenu(input.restaurantId, input.menuId, input.userId);

    return categoryService.updateCategory({
      menuId: input.menuId,
      categoryId: input.categoryId,
      title: input.title,
      isActive: input.isActive,
    });
  }

  async deleteMenuCategory(input: DeleteMenuCategoryInput): Promise<Category> {
    await restaurantService.getRestaurantMenu(input.restaurantId, input.menuId, input.userId);

    return categoryService.deleteCategory({ menuId: input.menuId, categoryId: input.categoryId });
  }
}

export const restaurantCategoryService = new RestaurantCategoryService();
