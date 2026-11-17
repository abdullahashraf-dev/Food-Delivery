import { MenuItem } from '../../models';

export interface SearchMenuItemsQuery {
  restaurantId: number;
  name: string;
  page: number;
  limit: number;
}

export interface SearchMenuItemsResult {
  items: MenuItem[];
  page: number;
  limit: number;
  total: number;
}
