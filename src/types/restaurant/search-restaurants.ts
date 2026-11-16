import { Restaurant } from '../../models';
import { PaginatedRows, PaginationParams } from '../shared';

export interface SearchRestaurantsInput extends PaginationParams {
  name: string;
}

export type SearchRestaurantsRows = PaginatedRows<Restaurant>;
