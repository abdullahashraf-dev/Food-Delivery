import { Repository } from 'typeorm';
import { AppDataSource } from '../database/data-source';
import { OrderStatus } from '../enums';
import { Order } from '../models';

export type OrderListRow = Order & { itemCount: number };

export class OrderRepository {
  private get orders(): Repository<Order> {
    return AppDataSource.getRepository(Order);
  }

  async findByRestaurantId(input: {
    restaurantId: number;
    status?: OrderStatus;
    skip: number;
    take: number;
  }): Promise<{ rows: OrderListRow[]; total: number }> {
    const qb = this.orders
      .createQueryBuilder('order')
      .loadRelationCountAndMap('order.itemCount', 'order.orderItems')
      .where('order.restaurantId = :restaurantId', { restaurantId: input.restaurantId });

    if (input.status) {
      qb.andWhere('order.status = :status', { status: input.status });
    }

    qb.orderBy('COALESCE("order"."placed_at", "order"."created_at")', 'DESC')
      .addOrderBy('"order"."created_at"', 'DESC')
      .skip(input.skip)
      .take(input.take);

    const [rows, total] = await qb.getManyAndCount();

    return { rows: rows as OrderListRow[], total };
  }
}

export const orderRepository = new OrderRepository();
