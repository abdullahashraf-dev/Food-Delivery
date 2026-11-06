import { EntityManager, Repository } from 'typeorm';
import { AppDataSource } from '../database/data-source';
import { Menu } from '../models';
import { InsertMenuData } from '../types/menu';

export class MenuRepository {
  private get menus(): Repository<Menu> {
    return AppDataSource.getRepository(Menu);
  }

  async findMenuByRestaurantId(restaurantId: number): Promise<Menu | null> {
    return this.menus.findOne({ where: { restaurantId } });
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
