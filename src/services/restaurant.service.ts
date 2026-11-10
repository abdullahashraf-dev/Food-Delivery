import { RestaurantStatus } from '../enums';
import { AppError, RESTAURANT_ERRORS } from '../errors';
import { Restaurant } from '../models';
import { restaurantRepository } from '../repositories/restaurant.repository';
import { CreateMenuInput, CreateMenuResult } from '../types/menu';
import { RegisterRestaurantInput } from '../types/restaurant';
import { menuService } from './menu.service';
import { userService } from './user.service';

export class RestaurantService {
  async getById(restaurantId: number): Promise<Restaurant> {
    const restaurant = await restaurantRepository.findById(restaurantId);

    if (!restaurant) {
      throw AppError.notFound(RESTAURANT_ERRORS.NOT_FOUND);
    }

    return restaurant;
  }

  async getActiveRestaurantById(restaurantId: number): Promise<Restaurant> {
    const restaurant = await restaurantRepository.getActiveRestaurantById(restaurantId);

    if (!restaurant) {
      throw AppError.notFound(RESTAURANT_ERRORS.NOT_FOUND);
    }

    return restaurant;
  }

  async getByUserId(userId: number): Promise<Restaurant> {
    const restaurant = await restaurantRepository.findByUserId(userId);

    if (!restaurant) {
      throw AppError.notFound(RESTAURANT_ERRORS.NOT_FOUND);
    }

    return restaurant;
  }

  async createMenu(input: CreateMenuInput): Promise<CreateMenuResult> {
    await this.checkRestaurantIsOwnedByUser(input.restaurantId, input.userId);

    return menuService.createMenu(input.restaurantId);
  }

  async getUserOwnedRestaurant(restaurantId: number, userId: number): Promise<Restaurant> {
    return this.checkRestaurantIsOwnedByUser(restaurantId, userId);
  }

  async registerRestaurant(input: RegisterRestaurantInput): Promise<Restaurant> {
    await userService.checkPhoneAndEmailAreAvailable(input.owner.phoneNumber, input.owner.email);

    const restaurant = await restaurantRepository.runInTransaction(async (manager) => {
      const owner = await userService.createUserWithTypeRestaurantAdmin(input.owner, manager);

      return restaurantRepository.insertRestaurant(
        {
          userId: owner.userId,
          name: input.restaurant.name,
          email: input.restaurant.email ?? null,
          phone: input.restaurant.phone ?? null,
          logoUrl: input.restaurant.logoUrl,
          bannerUrl: input.restaurant.bannerUrl,
          coordinates: [input.restaurant.longitude, input.restaurant.latitude],
          status: RestaurantStatus.CLOSED,
          isActive: true,
        },
        manager,
      );
    });

    return restaurant;
  }

  private async checkRestaurantIsOwnedByUser(restaurantId: number, userId: number): Promise<Restaurant> {
    const restaurant = await this.getById(restaurantId);

    if (restaurant.userId !== userId) {
      throw AppError.forbidden(RESTAURANT_ERRORS.NOT_OWNER);
    }

    return restaurant;
  }
}

export const restaurantService = new RestaurantService();
