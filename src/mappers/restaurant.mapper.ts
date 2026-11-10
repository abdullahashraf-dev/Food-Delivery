import { MenuResponseDto, RestaurantResponseDto } from '../dtos';
import { Restaurant } from '../models';
import { CreateMenuResult } from '../types/menu';

const toCoordinates = (restaurant: Restaurant): Pick<RestaurantResponseDto, 'latitude' | 'longitude'> => {
  const [longitude, latitude] = restaurant.geoLocation.coordinates;

  return { latitude, longitude };
};

export const toRestaurantResponse = (restaurant: Restaurant): RestaurantResponseDto => ({
  restaurantId: restaurant.restaurantId,
  name: restaurant.name,
  email: restaurant.email,
  phone: restaurant.phone,
  logoUrl: restaurant.logoUrl,
  bannerUrl: restaurant.bannerUrl,
  ...toCoordinates(restaurant),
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
