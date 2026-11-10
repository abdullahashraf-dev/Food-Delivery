import { MenuResponseDto, RestaurantResponseDto } from '../dtos';
import { CreateMenuResult } from '../types/menu';
import { RegisterRestaurantResult } from '../types/restaurant';

export const toRestaurantResponse = (
  restaurant: RegisterRestaurantResult,
): RestaurantResponseDto => ({
  restaurantId: restaurant.restaurantId,
  name: restaurant.name,
  email: restaurant.email,
  phone: restaurant.phone,
  logoUrl: restaurant.logoUrl,
  bannerUrl: restaurant.bannerUrl,
  status: restaurant.status,
  isActive: restaurant.isActive,
  averageRating: restaurant.averageRating,
  createdAt: restaurant.createdAt.toISOString(),
});

export const toMenuResponse = (menu: CreateMenuResult): MenuResponseDto => ({
  menuId: menu.menuId,
  restaurantId: menu.restaurantId,
  isActive: menu.isActive,
  createdAt: menu.createdAt.toISOString(),
});
