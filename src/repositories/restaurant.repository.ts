import { EntityManager, Repository } from 'typeorm';
import { AppDataSource } from '../database/data-source';
import { Menu, Restaurant } from '../models';
import { InsertMenuData, InsertRestaurantData } from '../types/restaurant';

export class RestaurantRepository {
  private get restaurants(): Repository<Restaurant> {
    return AppDataSource.getRepository(Restaurant);
  }

  private get menus(): Repository<Menu> {
    return AppDataSource.getRepository(Menu);
  }

  async findById(restaurantId: number): Promise<Restaurant | null> {
    return this.restaurants.findOne({ where: { restaurantId } });
  }
  async getActiveRestaurantById(restaurantId: number): Promise<Restaurant | null> {
    return this.restaurants.findOne({
      where: { restaurantId, isActive: true },
    });
  }

  async runInTransaction<T>(work: (manager: EntityManager) => Promise<T>): Promise<T> {
    return AppDataSource.manager.transaction(work);
  }

  async insertRestaurant(data: InsertRestaurantData, manager?: EntityManager): Promise<Restaurant> {
    const restaurants = (manager ?? AppDataSource.manager).getRepository(Restaurant);

    return restaurants.save(
      restaurants.create({
        userId: data.userId,
        name: data.name,
        email: data.email,
        phone: data.phone,
        logoUrl: data.logoUrl,
        bannerUrl: data.bannerUrl,
        geoLocation: {
          type: 'Point',
          coordinates: data.coordinates,
        },
        status: data.status,
        isActive: data.isActive,
      }),
    );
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

export const restaurantRepository = new RestaurantRepository();
