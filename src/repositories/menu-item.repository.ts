import { EntityManager } from 'typeorm';
import { AppDataSource } from '../database/data-source';
import { Item } from '../models';
import { AddMenuItemData } from '../types/menu-item';

export class MenuItemRepository {
  async insertMenuItem(data: AddMenuItemData): Promise<Item> {
    return AppDataSource.transaction(async (manager) => {
      const menuItem = await this.saveMenuItem(manager, data);
      await this.linkMenuItemToCategories(manager, menuItem.itemId, data.categoryIds);
      return menuItem;
    });
  }

  private async saveMenuItem(manager: EntityManager, data: AddMenuItemData): Promise<Item> {
    const menuItems = manager.getRepository(Item);

    return menuItems.save(
      menuItems.create({
        restaurantId: data.restaurantId,
        name: data.name,
        price: data.price,
        imagePath: data.imagePath,
        description: data.description,
        notes: data.notes,
        isAvailable: true,
      }),
    );
  }

  private async linkMenuItemToCategories(
    manager: EntityManager,
    itemId: number,
    categoryIds: number[],
  ): Promise<void> {
    await manager.query(
      `INSERT INTO "category_items" ("category_id", "item_id")
       SELECT category_id, $2
       FROM unnest($1::int[]) AS category_id`,
      [categoryIds, itemId],
    );
  }
}

export const menuItemRepository = new MenuItemRepository();
