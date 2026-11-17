import { AppError, RESTAURANT_ERRORS } from '../errors';
import { MenuItem } from '../models';
import { menuItemRepository } from '../repositories/menu-item.repository';
import {
  AddMenuItemInput,
  DisableMenuItemInput,
  EditMenuItemInput,
  EnableMenuItemInput,
  RemoveMenuItemInput,
  SearchAvailableMenuItemsInput,
  SearchAvailableMenuItemsRows,
} from '../types/menu-item';
import { categoryService } from './category.service';

export class MenuItemService {
  async addMenuItem(input: AddMenuItemInput): Promise<MenuItem> {
    const categories = await categoryService.getCategoriesOnMenu(input.menuId, input.categoryIds);
    const menuItem = await menuItemRepository.insertMenuItem({
      restaurantId: input.restaurantId,
      menuId: input.menuId,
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

  async editMenuItem(input: EditMenuItemInput): Promise<MenuItem> {
    await this.getMenuItem(input);
    const categoryIds = await this.categoriesForEdit(input.menuId, input.categoryIds);
    return this.saveMenuItemEdit(input, categoryIds);
  }

  async removeMenuItem(input: RemoveMenuItemInput): Promise<void> {
    await this.getMenuItem(input);
    await menuItemRepository.softDeleteMenuItem(input.itemId);
  }

  async enableMenuItem(input: EnableMenuItemInput): Promise<MenuItem> {
    const menuItem = await this.getMenuItemWithCategories(input);
    await this.markMenuItemAvailable(menuItem);
    return menuItem;
  }

  async searchAvailableItems(input: SearchAvailableMenuItemsInput): Promise<SearchAvailableMenuItemsRows> {
    return menuItemRepository.searchAvailableItems(input);
  }

  async disableMenuItem(input: DisableMenuItemInput): Promise<MenuItem> {
    const menuItem = await this.getMenuItemWithCategories(input);
    await this.markMenuItemUnavailable(menuItem);
    return menuItem;
  }

  private async getMenuItem(input: RemoveMenuItemInput): Promise<MenuItem> {
    const menuItem = await menuItemRepository.getMenuItem(input);
    if (!menuItem) {
      throw AppError.notFound(RESTAURANT_ERRORS.ITEM_NOT_FOUND);
    }
    return menuItem;
  }

  private async getMenuItemWithCategories(
    input: EnableMenuItemInput | DisableMenuItemInput,
  ): Promise<MenuItem> {
    const menuItem = await menuItemRepository.getMenuItemWithCategories(input);
    if (!menuItem) {
      throw AppError.notFound(RESTAURANT_ERRORS.ITEM_NOT_FOUND);
    }
    return menuItem;
  }

  private async markMenuItemAvailable(menuItem: MenuItem): Promise<void> {
    if (menuItem.isAvailable) {
      return;
    }

    await menuItemRepository.enableMenuItem(menuItem.itemId);
    menuItem.isAvailable = true;
  }

  private async markMenuItemUnavailable(menuItem: MenuItem): Promise<void> {
    if (!menuItem.isAvailable) {
      return;
    }

    await menuItemRepository.disableMenuItem(menuItem.itemId);
    menuItem.isAvailable = false;
  }

  private async categoriesForEdit(
    menuId: number,
    categoryIds: number[] | undefined,
  ): Promise<number[] | undefined> {
    if (categoryIds === undefined) {
      return undefined;
    }

    const categories = await categoryService.getCategoriesOnMenu(menuId, categoryIds);
    return categories.map((category) => category.categoryId);
  }

  private async saveMenuItemEdit(
    input: EditMenuItemInput,
    categoryIds: number[] | undefined,
  ): Promise<MenuItem> {
    const menuItem = await menuItemRepository.updateMenuItem({ ...input, categoryIds });
    if (!menuItem) {
      throw AppError.notFound(RESTAURANT_ERRORS.ITEM_NOT_FOUND);
    }
    return menuItem;
  }
}

export const menuItemService = new MenuItemService();
