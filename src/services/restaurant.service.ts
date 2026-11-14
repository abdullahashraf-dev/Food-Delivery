import { RestaurantStatus } from '../enums';
import { AppError, RESTAURANT_ERRORS } from '../errors';
import { Category, Menu, MenuItem, Restaurant } from '../models';
import { restaurantRepository } from '../repositories/restaurant.repository';
import {
  CreateMenuCategoryInput,
  DeleteMenuCategoryInput,
  UpdateMenuCategoryInput,
} from '../types/category';
import { AddOwnedMenuItemInput, EditOwnedMenuItemInput } from '../types/menu-item';
import { CreateMenuInput, CreateMenuResult } from '../types/menu';
import {
  RegisterRestaurantInput,
  UpdateRestaurantData,
  UpdateRestaurantInput,
} from '../types/restaurant';
import { categoryService } from './category.service';
import { menuItemService } from './menu-item.service';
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

  async getRestaurantMenus(restaurantId: number, userId: number): Promise<Menu[]> {
    await this.checkRestaurantIsOwnedByUser(restaurantId, userId);

    return menuService.listMenus(restaurantId);
  }

  async enableRestaurantMenu(restaurantId: number, menuId: number, userId: number): Promise<Menu> {
    await this.checkRestaurantIsOwnedByUser(restaurantId, userId);

    return menuService.enableRestaurantMenu(restaurantId, menuId);
  }

  async disableRestaurantMenu(restaurantId: number, menuId: number, userId: number): Promise<Menu> {
    await this.checkRestaurantIsOwnedByUser(restaurantId, userId);

    return menuService.disableRestaurantMenu(restaurantId, menuId);
  }

  async getMenuCategories(restaurantId: number, menuId: number, userId: number): Promise<Category[]> {
    await this.getRestaurantMenu(restaurantId, menuId, userId);

    return categoryService.getMenuCategories(menuId);
  }

  async updateMenuCategory(input: UpdateMenuCategoryInput): Promise<Category> {
    await this.getRestaurantMenu(input.restaurantId, input.menuId, input.userId);

    return categoryService.updateCategory({
      menuId: input.menuId,
      categoryId: input.categoryId,
      title: input.title,
      isActive: input.isActive,
    });
  }

  async deleteMenuCategory(input: DeleteMenuCategoryInput): Promise<Category> {
    await this.getRestaurantMenu(input.restaurantId, input.menuId, input.userId);

    return categoryService.deleteCategory({
      menuId: input.menuId,
      categoryId: input.categoryId,
    });
  }

  async addMenuItem(input: AddOwnedMenuItemInput): Promise<MenuItem> {
    await this.getRestaurantMenu(input.restaurantId, input.menuId, input.userId);

    return menuItemService.addMenuItem({
      restaurantId: input.restaurantId,
      menuId: input.menuId,
      name: input.name,
      price: input.price,
      imagePath: input.imagePath,
      description: input.description,
      notes: input.notes,
      categoryIds: input.categoryIds,
    });
  }

  async editMenuItem(input: EditOwnedMenuItemInput): Promise<MenuItem> {
    await this.getRestaurantMenu(input.restaurantId, input.menuId, input.userId);

    return menuItemService.editMenuItem({
      restaurantId: input.restaurantId,
      menuId: input.menuId,
      itemId: input.itemId,
      name: input.name,
      price: input.price,
      imagePath: input.imagePath,
      description: input.description,
      notes: input.notes,
      categoryIds: input.categoryIds,
    });
  }

  async createMenuCategory(input: CreateMenuCategoryInput): Promise<Category> {
    await this.getRestaurantMenu(input.restaurantId, input.menuId, input.userId);

    return categoryService.createCategory({
      menuId: input.menuId,
      title: input.title,
    });
  }

  async getOwnedRestaurantMenu(restaurantId: number, menuId: number, userId: number): Promise<Menu> {
    await this.checkRestaurantIsOwnedByUser(restaurantId, userId);

    return menuService.getRestaurantMenuDetail(restaurantId, menuId);
  }

  async getUserOwnedRestaurant(restaurantId: number, userId: number): Promise<Restaurant> {
    return this.checkRestaurantIsOwnedByUser(restaurantId, userId);
  }

  async updateRestaurant(
    restaurantId: number,
    userId: number,
    input: UpdateRestaurantInput,
  ): Promise<Restaurant> {
    this.rejectEmptyUpdate(input);
    this.rejectUnpairedCoordinates(input);

    const restaurant = await this.checkRestaurantIsOwnedByUser(restaurantId, userId);

    return restaurantRepository.updateRestaurant(restaurant, this.mapUpdateInputToUpdateData(input));
  }

  async enableRestaurant(restaurantId: number, userId: number): Promise<Restaurant> {
    const restaurant = await this.checkRestaurantIsOwnedByUser(restaurantId, userId);

    if (restaurant.isActive) {
      return restaurant;
    }

    return restaurantRepository.setActive(restaurant, true);
  }

  async disableRestaurant(restaurantId: number, userId: number): Promise<Restaurant> {
    const restaurant = await this.checkRestaurantIsOwnedByUser(restaurantId, userId);

    if (!restaurant.isActive) {
      return restaurant;
    }

    return restaurantRepository.setActive(restaurant, false);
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

  private async getRestaurantMenu(
    restaurantId: number,
    menuId: number,
    userId: number,
  ): Promise<void> {
    const menu = await restaurantRepository.getRestaurantMenu(restaurantId, menuId, userId);

    if (!menu) {
      throw AppError.notFound(RESTAURANT_ERRORS.MENU_NOT_FOUND);
    }
  }

  private async checkRestaurantIsOwnedByUser(restaurantId: number, userId: number): Promise<Restaurant> {
    const restaurant = await this.getById(restaurantId);

    if (restaurant.userId !== userId) {
      throw AppError.forbidden(RESTAURANT_ERRORS.NOT_OWNER);
    }

    return restaurant;
  }

  private rejectEmptyUpdate(input: UpdateRestaurantInput): void {
    if (this.hasUpdateField(input)) {
      return;
    }

    throw AppError.badRequest(RESTAURANT_ERRORS.EMPTY_UPDATE);
  }

  private rejectUnpairedCoordinates(input: UpdateRestaurantInput): void {
    if ((input.latitude === undefined) === (input.longitude === undefined)) {
      return;
    }

    throw AppError.badRequest(RESTAURANT_ERRORS.INVALID_COORDINATES);
  }

  private hasUpdateField(input: UpdateRestaurantInput): boolean {
    return (
      input.name !== undefined ||
      input.logoUrl !== undefined ||
      input.bannerUrl !== undefined ||
      input.latitude !== undefined ||
      input.longitude !== undefined
    );
  }

  private mapUpdateInputToUpdateData(input: UpdateRestaurantInput): UpdateRestaurantData {
    const data: UpdateRestaurantData = {};

    if (input.name !== undefined) {
      data.name = input.name;
    }

    if (input.logoUrl !== undefined) {
      data.logoUrl = input.logoUrl;
    }

    if (input.bannerUrl !== undefined) {
      data.bannerUrl = input.bannerUrl;
    }

    if (input.latitude !== undefined && input.longitude !== undefined) {
      data.coordinates = [input.longitude, input.latitude];
    }

    return data;
  }
}

export const restaurantService = new RestaurantService();
