import { Restaurant } from '../../models';

export interface RecommendedRestaurantsQuery {
  limit: number;
}

export interface RecommendedRestaurantsResult {
  restaurants: Restaurant[];
  limit: number;
}
