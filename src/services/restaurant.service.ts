import { AppError, RESTAURANT_ERRORS } from '../errors';
import { Restaurant } from '../models';
import { restaurantRepository } from '../repositories';

export class RestaurantService {
  async getActiveById(restaurantId: number): Promise<Restaurant> {
    const restaurant = await restaurantRepository.getActiveById(restaurantId);

    if (!restaurant) {
      throw AppError.notFound(RESTAURANT_ERRORS.NOT_FOUND);
    }

    return restaurant;
  }
}

export const restaurantService = new RestaurantService();
