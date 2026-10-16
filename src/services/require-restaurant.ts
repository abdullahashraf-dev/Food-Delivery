import { AppError, RESTAURANT_ERRORS } from '../errors';
import { Restaurant } from '../models';
import { restaurantRepository } from '../repositories/restaurant.repository';

export const requireRestaurant = async (restaurantId: number): Promise<Restaurant> => {
  const restaurant = await restaurantRepository.findById(restaurantId);

  if (!restaurant) {
    throw AppError.notFound(RESTAURANT_ERRORS.NOT_FOUND);
  }

  return restaurant;
};

export const requireActiveRestaurant = async (restaurantId: number): Promise<Restaurant> => {
  const restaurant = await restaurantRepository.getActiveRestaurantById(restaurantId);

  if (!restaurant) {
    throw AppError.notFound(RESTAURANT_ERRORS.NOT_FOUND);
  }

  return restaurant;
};
