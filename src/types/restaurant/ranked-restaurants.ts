import { Restaurant } from '../../models';
import { PaginatedRows, PaginationParams } from '../shared';

export type RankedRestaurantsInput = PaginationParams;

export type RankedRestaurantsRows = PaginatedRows<Restaurant>;
