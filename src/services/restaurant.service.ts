import { RestaurantStatus } from '../enums';
import { AppError, RESTAURANT_ERRORS } from '../errors';
import { Restaurant } from '../models';
import { restaurantRepository } from '../repositories/restaurant.repository';
import {
  CreateMenuInput,
  CreateMenuResult,
  RegisterRestaurantInput,
  RegisterRestaurantResult,
} from '../types/restaurant';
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

  async registerRestaurant(input: RegisterRestaurantInput): Promise<RegisterRestaurantResult> {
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
          status: RestaurantStatus.OPEN,
          isActive: true,
        },
        manager,
      );
    });

    return {
      restaurantId: restaurant.restaurantId,
      name: restaurant.name,
      email: restaurant.email,
      phone: restaurant.phone,
      logoUrl: restaurant.logoUrl,
      bannerUrl: restaurant.bannerUrl,
      status: restaurant.status,
      isActive: restaurant.isActive,
      averageRating: restaurant.averageRating,
      createdAt: restaurant.createdAt,
    };
  }

  async createMenu(input: CreateMenuInput): Promise<CreateMenuResult> {
    await this.getById(input.restaurantId);

    const existingMenu = await restaurantRepository.findMenuByRestaurantId(input.restaurantId);

    if (existingMenu) {
      throw AppError.conflict(RESTAURANT_ERRORS.MENU_ALREADY_EXISTS);
    }

    const menu = await restaurantRepository.insertMenu({
      restaurantId: input.restaurantId,
      isActive: input.isActive ?? true,
    });

    return {
      menuId: menu.menuId,
      restaurantId: menu.restaurantId,
      isActive: menu.isActive,
      createdAt: menu.createdAt,
    };
  }
}

export const restaurantService = new RestaurantService();
