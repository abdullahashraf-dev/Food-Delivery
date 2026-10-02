import { OrderStatus } from '../../enums';
import { PaginatedRows, PaginationParams, PaginationQuery } from '../shared';
import { OrderListRow } from './order-list-row';

export interface FindCustomerOrdersInput extends PaginationParams {
  customerId: number;
  status?: OrderStatus;
}

export type FindCustomerOrdersResult = PaginatedRows<OrderListRow>;

export interface ListCustomerOrdersQuery extends PaginationQuery {
  status?: OrderStatus;
}

export interface ListCustomerOrdersResult {
  customerId: number;
  orders: OrderListRow[];
  page: number;
  limit: number;
  total: number;
}

