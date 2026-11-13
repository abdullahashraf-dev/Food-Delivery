import { EntityManager, Repository } from 'typeorm';
import { AppDataSource } from '../database/data-source';
import { Menu } from '../models';
import { InsertMenuData } from '../types/menu';

export class MenuRepository {
  private get menus(): Repository<Menu> {
    return AppDataSource.getRepository(Menu);
  }

  async findMenuById(menuId: number): Promise<Menu | null> {
    return this.menus.findOne({ where: { menuId } });
  }

  async getMenuWithCategoriesById(menuId: number): Promise<Menu | null> {
    return this.menus.findOne({
      where: { menuId },
      relations: { categories: { items: true } },
    });
  }

  async enableRestaurantMenu(restaurantId: number, menuId: number): Promise<void> {
    await this.menus.query(
      `UPDATE "menu" SET "is_active" = ("menu_id" = $1), "updated_at" = CURRENT_TIMESTAMP WHERE "restaurant_id" = $2`,
      [menuId, restaurantId],
    );
  }

  async disableRestaurantMenu(restaurantId: number, menuId: number): Promise<void> {
    await this.menus.query(
      `UPDATE "menu" SET "is_active" = false, "updated_at" = CURRENT_TIMESTAMP WHERE "restaurant_id" = $1 AND "menu_id" = $2`,
      [restaurantId, menuId],
    );
  }

  async findByRestaurantId(restaurantId: number): Promise<Menu[]> {
    return this.menus.find({
      where: { restaurantId },
      order: { createdAt: 'ASC', menuId: 'ASC' },
    });
  }

  async insertMenu(data: InsertMenuData, manager?: EntityManager): Promise<Menu> {
    const menus = (manager ?? AppDataSource.manager).getRepository(Menu);

    return menus.save(
      menus.create({
        restaurantId: data.restaurantId,
        isActive: data.isActive,
      }),
    );
  }
}

export const menuRepository = new MenuRepository();
