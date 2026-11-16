import { Restaurant } from '../../models';

export interface SearchRestaurantsQuery {
  name: string;
  page: number;
  limit: number;
}

export interface SearchRestaurantsResult {
  restaurants: Restaurant[];
  page: number;
  limit: number;
  total: number;
}
