import { OrderStatus } from '../../enums';
import { OrderListRow } from './order-list-row';

export interface FindRestaurantOrdersInput {
  restaurantId: number;
  status?: OrderStatus;
  skip: number;
  take: number;
}

export interface FindRestaurantOrdersResult {
  rows: OrderListRow[];
  total: number;
}

export interface ListRestaurantOrdersQuery {
  status?: OrderStatus;
  page: number;
  limit: number;
}

export interface ListRestaurantOrdersResult {
  restaurantId: number;
  orders: OrderListRow[];
  page: number;
  limit: number;
  total: number;
}
