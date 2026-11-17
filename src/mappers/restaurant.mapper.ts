import {
  CategoryResponseDto,
  CreatedMenuItemResponseDto,
  MenuCategoryResponseDto,
  MenuDetailResponseDto,
  MenuItemResponseDto,
  MenuItemSearchResponseDto,
  MenuResponseDto,
  RestaurantResponseDto,
  RecommendedRestaurantsResponseDto,
  RestaurantSearchResponseDto,
  TopRatedRestaurantsResponseDto,
} from '../dtos';
import { Category, Menu, MenuItem, Restaurant } from '../models';
import {
  RecommendedRestaurantsResult,
  SearchMenuItemsResult,
  SearchRestaurantsResult,
  TopRatedRestaurantsResult,
} from '../types/customer-restaurant';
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

export const toMenuItemSearchResponse = (page: SearchMenuItemsResult): MenuItemSearchResponseDto => ({
  items: page.items.map(toMenuItemResponse),
  page: page.page,
  limit: page.limit,
  total: page.total,
});

export const toRecommendedRestaurantsResponse = (
  result: RecommendedRestaurantsResult,
): RecommendedRestaurantsResponseDto => ({
  restaurants: result.restaurants.map(toRestaurantResponse),
  limit: result.limit,
});

export const toTopRatedRestaurantsResponse = (
  page: TopRatedRestaurantsResult,
): TopRatedRestaurantsResponseDto => ({
  restaurants: page.restaurants.map(toRestaurantResponse),
  page: page.page,
  limit: page.limit,
  total: page.total,
});

export const toRestaurantSearchResponse = (page: SearchRestaurantsResult): RestaurantSearchResponseDto => ({
  restaurants: page.restaurants.map(toRestaurantResponse),
  page: page.page,
  limit: page.limit,
  total: page.total,
});

export const toCategoryResponse = (category: Category): CategoryResponseDto => ({
  categoryId: category.categoryId,
  menuId: category.menuId,
  title: category.title,
  isActive: category.isActive,
  createdAt: category.createdAt.toISOString(),
});

export const toCreatedMenuItemResponse = (item: MenuItem): CreatedMenuItemResponseDto => ({
  itemId: item.itemId,
  restaurantId: item.restaurantId,
  name: item.name,
  description: item.description,
  price: item.price,
  imagePath: item.imagePath,
  notes: item.notes,
  isAvailable: item.isAvailable,
  createdAt: item.createdAt.toISOString(),
  categories: (item.categories ?? []).map((category) => ({
    categoryId: category.categoryId,
    title: category.title,
    isActive: category.isActive,
  })),
});

export const toMenuResponse = (menu: CreateMenuResult): MenuResponseDto => ({
  menuId: menu.menuId,
  restaurantId: menu.restaurantId,
  isActive: menu.isActive,
  createdAt: menu.createdAt.toISOString(),
});

const byCreatedAtThenId = <T extends { createdAt: Date }>(
  rows: T[],
  idOf: (row: T) => number,
): T[] =>
  [...rows].sort((left, right) => {
    const createdAtDelta = left.createdAt.getTime() - right.createdAt.getTime();

    if (createdAtDelta !== 0) {
      return createdAtDelta;
    }

    return idOf(left) - idOf(right);
  });

const toMenuItemResponse = (item: MenuItem): MenuItemResponseDto => ({
  itemId: item.itemId,
  name: item.name,
  description: item.description,
  price: item.price,
  imagePath: item.imagePath,
  notes: item.notes,
  isAvailable: item.isAvailable,
});

const toMenuCategoryResponse = (category: Category): MenuCategoryResponseDto => ({
  categoryId: category.categoryId,
  title: category.title,
  isActive: category.isActive,
  items: byCreatedAtThenId(category.items ?? [], (item) => item.itemId).map(toMenuItemResponse),
});

export const toMenuDetailResponse = (menu: Menu): MenuDetailResponseDto => ({
  menuId: menu.menuId,
  restaurantId: menu.restaurantId,
  isActive: menu.isActive,
  createdAt: menu.createdAt.toISOString(),
  categories: byCreatedAtThenId(menu.categories ?? [], (category) => category.categoryId).map(
    toMenuCategoryResponse,
  ),
});
