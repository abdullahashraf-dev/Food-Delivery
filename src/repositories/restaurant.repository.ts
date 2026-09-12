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
}

export const restaurantRepository = new RestaurantRepository();
