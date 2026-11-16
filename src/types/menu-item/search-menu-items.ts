import { MenuItem } from '../../models';
import { PaginatedRows, PaginationParams } from '../shared';

export interface SearchAvailableMenuItemsInput extends PaginationParams {
  restaurantId: number;
  menuId: number;
  name: string;
}

export type SearchAvailableMenuItemsRows = PaginatedRows<MenuItem>;
