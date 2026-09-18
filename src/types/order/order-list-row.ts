import { Order } from '../../models';

export type OrderListRow = Order & { itemCount: number };
