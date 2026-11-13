import { Item } from '../models';
import { menuItemRepository } from '../repositories/menu-item.repository';
import { AddMenuItemInput } from '../types/menu-item';
import { categoryService } from './category.service';

export class MenuItemService {
  async addMenuItem(input: AddMenuItemInput): Promise<Item> {
    const categories = await categoryService.getCategoriesOnMenu(input.menuId, input.categoryIds);
    const menuItem = await menuItemRepository.insertMenuItem({
      restaurantId: input.restaurantId,
      name: input.name,
      price: input.price,
      imagePath: input.imagePath,
      description: input.description,
      notes: input.notes,
      categoryIds: categories.map((category) => category.categoryId),
    });

    menuItem.categories = categories;
    return menuItem;
  }
}

export const menuItemService = new MenuItemService();
