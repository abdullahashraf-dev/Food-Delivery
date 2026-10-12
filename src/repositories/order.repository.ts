import { EntityManager, Repository } from 'typeorm';
import { AppDataSource } from '../database/data-source';
import { IN_PROGRESS_ORDER_STATUSES, OrderStatus, TransactionStatus } from '../enums';
import { Order, OrderItem, OrderTracking, Transaction } from '../models';
import {
  FindCustomerOrdersInput,
  FindCustomerOrdersResult,
  FindRestaurantOrdersInput,
  FindRestaurantOrdersResult,
  InsertOrderData,
  InsertOrderItemData,
  InsertPaymentTransactionData,
} from '../types/order';

export class OrderRepository {
  private get orders(): Repository<Order> {
    return AppDataSource.getRepository(Order);
  }

  async runInTransaction<T>(work: (manager: EntityManager) => Promise<T>): Promise<T> {
    return AppDataSource.manager.transaction(work);
  }

  async insertOrder(data: InsertOrderData, manager: EntityManager): Promise<Order> {
    const orders = manager.getRepository(Order);

    return orders.save(orders.create(data));
  }

  async insertOrderItems(
    orderId: number,
    items: InsertOrderItemData[],
    manager: EntityManager,
  ): Promise<void> {
    const orderItems = manager.getRepository(OrderItem);

    await orderItems.save(
      items.map((item) =>
        orderItems.create({
          orderId,
          itemId: item.itemId,
          itemName: item.itemName,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          totalPrice: item.totalPrice,
        }),
      ),
    );
  }

  async insertTrackingOrder(
    orderId: number,
    status: OrderStatus,
    date: Date,
    manager: EntityManager,
  ): Promise<void> {
    const trackings = manager.getRepository(OrderTracking);

    await trackings.save(
      trackings.create({
        orderId,
        status,
        orderTrackingDate: date,
      }),
    );
  }

  async insertPaymentTransaction(
    data: InsertPaymentTransactionData,
    manager: EntityManager,
  ): Promise<void> {
    const transactions = manager.getRepository(Transaction);

    await transactions.save(transactions.create(data));
  }

  async getOrderByIdAndCustomerId(orderId: number, customerId: number): Promise<Order | null> {
    return this.orders
      .createQueryBuilder('order')
      .leftJoinAndSelect('order.orderItems', 'orderItem')
      .where('order.orderId = :orderId', { orderId })
      .andWhere('order.customerId = :customerId', { customerId })
      .orderBy('orderItem.orderItemId', 'ASC')
      .getOne();
  }

  async findByRestaurantId(input: FindRestaurantOrdersInput): Promise<FindRestaurantOrdersResult> {
    const qb = this.orders
      .createQueryBuilder('order')
      .where('order.restaurantId = :restaurantId', { restaurantId: input.restaurantId });

    if (input.status) {
      qb.andWhere('order.status = :status', { status: input.status });
    }

    qb.orderBy('COALESCE("order"."placed_at", "order"."created_at")', 'DESC')
      .addOrderBy('"order"."created_at"', 'DESC')
      .skip(input.skip)
      .take(input.take);

    const [orders, total] = await qb.getManyAndCount();

    if (orders.length === 0) {
      return { rows: [], total };
    }

    const counts = await this.orders
      .createQueryBuilder('order')
      .select('order.orderId', 'orderId')
      .addSelect('COUNT(orderItem.orderItemId)', 'itemCount')
      .leftJoin('order.orderItems', 'orderItem')
      .where('order.orderId IN (:...orderIds)', {
        orderIds: orders.map((order) => order.orderId),
      })
      .groupBy('order.orderId')
      .getRawMany<{ orderId: string; itemCount: string }>();

    const itemCountByOrderId = new Map(
      counts.map((row) => [Number(row.orderId), Number(row.itemCount)]),
    );

    return {
      rows: orders.map((order) =>
        Object.assign(order, {
          itemCount: itemCountByOrderId.get(order.orderId) ?? 0,
        }),
      ),
      total,
    };
  }

  async customerHasInProgressOrder(customerId: number): Promise<boolean> {
    const inProgressOrders = await this.orders
      .createQueryBuilder('order')
      .where('order.customerId = :customerId', { customerId })
      .andWhere('order.status IN (:...statuses)', {
        statuses: [...IN_PROGRESS_ORDER_STATUSES],
      })
      .getCount();

    return inProgressOrders > 0;
  }

  async getOrderByIdAndRestaurantIdForUpdate(
    orderId: number,
    restaurantId: number,
    manager: EntityManager,
  ): Promise<Order | null> {
    return manager
      .getRepository(Order)
      .createQueryBuilder('order')
      .setLock('pessimistic_write')
      .where('order.orderId = :orderId', { orderId })
      .andWhere('order.restaurantId = :restaurantId', { restaurantId })
      .getOne();
  }

  async getOrderByIdAndCustomerIdForUpdate(
    orderId: number,
    customerId: number,
    manager: EntityManager,
  ): Promise<Order | null> {
    return manager
      .getRepository(Order)
      .createQueryBuilder('order')
      .setLock('pessimistic_write')
      .where('order.orderId = :orderId', { orderId })
      .andWhere('order.customerId = :customerId', { customerId })
      .getOne();
  }

  async getOrderItems(orderId: number, manager: EntityManager): Promise<OrderItem[]> {
    return manager.getRepository(OrderItem).find({
      where: { orderId },
      order: { orderItemId: 'ASC' },
    });
  }

  async updateOrderStatus(
    order: Order,
    data: { status: OrderStatus; confirmedAt?: Date },
    manager: EntityManager,
  ): Promise<Order> {
    order.status = data.status;

    if (data.confirmedAt) {
      order.confirmedAt = data.confirmedAt;
    }

    return manager.getRepository(Order).save(order);
  }

  async markOrderCanceled(
    orderId: number,
    data: { cancelledAt: Date; cancellationInfo: Record<string, unknown> },
    manager: EntityManager,
  ): Promise<Order> {
    const orders = manager.getRepository(Order);
    const order = await orders.findOne({ where: { orderId } });

    order!.status = OrderStatus.CANCELED;
    order!.cancelledAt = data.cancelledAt;
    order!.cancellationInfo = data.cancellationInfo;

    return orders.save(order!);
  }

  async cancelPendingTransactions(orderId: number, manager: EntityManager): Promise<void> {
    const transactions = manager.getRepository(Transaction);

    await transactions
      .createQueryBuilder()
      .update()
      .set({ status: TransactionStatus.CANCELLED })
      .where('orderId = :orderId', { orderId })
      .andWhere('status = :status', { status: TransactionStatus.PENDING })
      .execute();
  }

  async getOrdersByCustomerId(input: FindCustomerOrdersInput): Promise<FindCustomerOrdersResult> {
    const ordersQuery = this.orders
      .createQueryBuilder('order')
      .where('order.customerId = :customerId', { customerId: input.customerId })
      .andWhere(`"order"."created_at" >= NOW() - INTERVAL '6 months'`);

    if (input.status) {
      ordersQuery.andWhere('order.status = :status', { status: input.status });
    }

    ordersQuery.orderBy('"order"."created_at"', 'DESC').skip(input.skip).take(input.take);

    const [orders, total] = await ordersQuery.getManyAndCount();

    if (orders.length === 0) {
      return { rows: [], total };
    }

    const counts = await this.orders
      .createQueryBuilder('order')
      .select('order.orderId', 'orderId')
      .addSelect('COUNT(orderItem.orderItemId)', 'itemCount')
      .leftJoin('order.orderItems', 'orderItem')
      .where('order.orderId IN (:...orderIds)', {
        orderIds: orders.map((order) => order.orderId),
      })
      .groupBy('order.orderId')
      .getRawMany<{ orderId: string; itemCount: string }>();

    const itemCountByOrderId = new Map(
      counts.map((row) => [Number(row.orderId), Number(row.itemCount)]),
    );

    return {
      rows: orders.map((order) =>
        Object.assign(order, {
          itemCount: itemCountByOrderId.get(order.orderId) ?? 0,
        }),
      ),
      total,
    };
  }
}

export const orderRepository = new OrderRepository();
