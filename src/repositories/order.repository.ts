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
import { EntityManager } from 'typeorm';
import { AppDataSource } from '../database/data-source';
import { OrderStatus, PaymentStatus, TransactionStatus } from '../enums';
import { Order, OrderItem, OrderTracking, Transaction } from '../models';

export interface InsertOrderData {
  customerId: number;
  restaurantId: number;
  addressId: number;
  paymentMethodId: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  deliveryAddressSnapshot: Record<string, unknown>;
  serviceFees: string;
  totalAmount: string;
  placedAt: Date;
}

export interface InsertOrderItemData {
  itemId: number;
  itemName: string;
  quantity: number;
  unitPrice: string;
  totalPrice: string;
}

export interface InsertPaymentTransactionData {
  customerId: number;
  paymentMethodId: number;
  orderId: number;
  amount: string;
  idempotencyKey: string;
  status: TransactionStatus;
}

export class OrderRepository {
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
    return AppDataSource.getRepository(Order)
      .createQueryBuilder('order')
      .leftJoinAndSelect('order.orderItems', 'orderItem')
      .where('order.orderId = :orderId', { orderId })
      .andWhere('order.customerId = :customerId', { customerId })
      .orderBy('orderItem.orderItemId', 'ASC')
      .getOne();
  }
}

export const orderRepository = new OrderRepository();
