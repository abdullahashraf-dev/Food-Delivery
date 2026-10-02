import { Repository } from 'typeorm';
import { AppDataSource } from '../database/data-source';
import { Restaurant } from '../models';

export class RestaurantRepository {
  private get restaurants(): Repository<Restaurant> {
    return AppDataSource.getRepository(Restaurant);
  }

  async findById(restaurantId: number): Promise<Restaurant | null> {
    return this.restaurants.findOne({ where: { restaurantId } });
  }
  async getActiveRestaurantById(restaurantId: number): Promise<Restaurant | null> {
    return this.restaurants.findOne({
      where: { restaurantId, isActive: true },
    });
  }
}

export const restaurantRepository = new RestaurantRepository();
