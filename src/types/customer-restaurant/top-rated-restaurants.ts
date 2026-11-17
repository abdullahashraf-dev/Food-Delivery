import { Restaurant } from '../../models';

export interface TopRatedRestaurantsQuery {
  page: number;
  limit: number;
}

export interface TopRatedRestaurantsResult {
  restaurants: Restaurant[];
  page: number;
  limit: number;
  total: number;
}
