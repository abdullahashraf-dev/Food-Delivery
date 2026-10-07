import { randomUUID } from 'crypto';
import type { EntityManager } from 'typeorm';
import { OrderAddressSnapshotDto, PlaceOrderDto } from '../dtos';
import { OrderStatus, PaymentStatus, TransactionStatus } from '../enums';
import { AppError, CART_ERRORS, ORDER_ERRORS } from '../errors';
import { Address, Order } from '../models';
import { buildPlaceOrderChain } from '../handlers/place-order';
import { orderRepository } from '../repositories/order.repository';
import { CartItemResponse } from '../types/cart';
import {
  CancelActor,
  InsertOrderItemData,
  ListCustomerOrdersQuery,
  ListCustomerOrdersResult,
  ListRestaurantOrdersQuery,
  ListRestaurantOrdersResult,
  PlaceOrderPersistInput,
  UpdateOrderStatusActor,
} from '../types/order';
import { PAGINATION_DEFAULTS, toPaginationParams } from '../types/shared';
import { cartService } from './cart.service';
import { requireActiveCustomer } from './require-active-customer';
import { restaurantService } from './restaurant.service';

const STATUS_TRANSITION_ACTOR: Record<string, 'restaurant' | 'driver'> = {
  [`${OrderStatus.PENDING}->${OrderStatus.CONFIRMED}`]: 'restaurant',
  [`${OrderStatus.CONFIRMED}->${OrderStatus.PREPARING}`]: 'restaurant',
  [`${OrderStatus.PREPARING}->${OrderStatus.ON_THE_WAY}`]: 'restaurant',
  [`${OrderStatus.ON_THE_WAY}->${OrderStatus.DELIVERED}`]: 'driver',
};

export class OrderService {
  async getSummary(guestToken: string): Promise<CartItemResponse[]> {
    const result = await cartService.viewCart(guestToken);

    if (!result) {
      throw AppError.notFound(CART_ERRORS.CART_NOT_FOUND);
    }

    if (result.items.length === 0) {
      throw AppError.unprocessable(CART_ERRORS.EMPTY_CART);
    }

    return result.items;
  }

  async placeOrder(
    customerId: number,
    input: PlaceOrderDto,
  ): Promise<{ order: Order; items: InsertOrderItemData[] }> {
    await requireActiveCustomer(customerId);

    const chain = buildPlaceOrderChain();
    const ctx = await chain.handle({ customerId, input });

    const order = await this.persistPlacedOrder({
      customerId: ctx.customerId,
      restaurantId: ctx.restaurantId!,
      addressId: ctx.address!.addressId,
      paymentMethodId: ctx.input.paymentMethodId,
      cart: ctx.cart!,
      addressSnapshot: this.buildAddressSnapshot(ctx.address!),
      orderItems: ctx.orderItems!,
      serviceFees: ctx.serviceFees!,
      totalAmount: ctx.totalAmount!,
    });

    return { order, items: ctx.orderItems! };
  }

  async cancelOrder(actor: CancelActor, orderId: number, reason?: string): Promise<Order> {
    if (actor.type === 'customer') {
      await requireActiveCustomer(actor.customerId);
    } else {
      await restaurantService.getById(actor.restaurantId);
    }

    return orderRepository.runInTransaction(async (manager) => {
      const order = await orderRepository.getOrderByIdForUpdate(orderId, manager);

      if (!order) {
        throw AppError.notFound(ORDER_ERRORS.NOT_FOUND);
      }

      const owns =
        actor.type === 'customer'
          ? order.customerId === actor.customerId
          : order.restaurantId === actor.restaurantId;

      if (!owns) {
        throw AppError.forbidden(ORDER_ERRORS.FORBIDDEN);
      }

      const allowed =
        actor.type === 'customer'
          ? order.status === OrderStatus.PENDING
          : order.status === OrderStatus.PENDING || order.status === OrderStatus.CONFIRMED;

      if (!allowed) {
        throw AppError.conflict(ORDER_ERRORS.NOT_CANCELABLE);
      }

      const cancelledAt = new Date();
      const cancelled = await orderRepository.markOrderCanceled(
        orderId,
        {
          cancelledAt,
          cancellationInfo: {
            cancelledBy: actor.type,
            reason: reason ?? null,
          },
        },
        manager,
      );

      await orderRepository.insertTrackingOrder(orderId, OrderStatus.CANCELED, cancelledAt, manager);
      await orderRepository.cancelPendingTransactions(orderId, manager);

      const items = await orderRepository.getOrderItems(orderId, manager);
      cancelled.orderItems = items;

      return cancelled;
    });
  }

  async updateOrderStatus(
    actor: UpdateOrderStatusActor,
    orderId: number,
    status: OrderStatus,
  ): Promise<Order> {
    if (actor.type === 'restaurant') {
      await restaurantService.getById(actor.restaurantId);
    }

    return orderRepository.runInTransaction(async (manager) => {
      const order = await orderRepository.getOrderByIdForUpdate(orderId, manager);

      if (!order) {
        throw AppError.notFound(ORDER_ERRORS.NOT_FOUND);
      }

      if (actor.type === 'restaurant' && order.restaurantId !== actor.restaurantId) {
        throw AppError.forbidden(ORDER_ERRORS.FORBIDDEN);
      }

      const allowedActor = STATUS_TRANSITION_ACTOR[`${order.status}->${status}`];

      if (!allowedActor) {
        throw AppError.conflict(ORDER_ERRORS.INVALID_STATUS_TRANSITION);
      }

      if (allowedActor !== actor.type) {
        throw AppError.conflict(
          allowedActor === 'restaurant'
            ? ORDER_ERRORS.RESTAURANT_ONLY_TRANSITION
            : ORDER_ERRORS.DRIVER_ONLY_TRANSITION,
        );
      }

      const updated = await orderRepository.updateOrderStatus(orderId, status, manager);

      await orderRepository.insertTrackingOrder(orderId, status, new Date(), manager);

      const items = await orderRepository.getOrderItems(orderId, manager);
      updated.orderItems = items;

      return updated;
    });
  }

  async getOrderDetails(customerId: number, orderId: number): Promise<Order> {
    await requireActiveCustomer(customerId);

    return this.getOrderByIdAndCustomerId(customerId, orderId);
  }

  async CustomerhasInProgressOrder(customerId: number): Promise<boolean> {
    return orderRepository.customerHasInProgressOrder(customerId);
  }

  async getCustomerOrders(
    customerId: number,
    query: ListCustomerOrdersQuery,
  ): Promise<ListCustomerOrdersResult> {
    const page = query.page ?? PAGINATION_DEFAULTS.PAGE;
    const limit = query.limit ?? PAGINATION_DEFAULTS.LIMIT;
    const pagination = toPaginationParams({ page, limit });

    const { rows, total } = await orderRepository.getOrdersByCustomerId({
      customerId,
      status: query.status,
      ...pagination,
    });

    return {
      customerId,
      orders: rows,
      page,
      limit,
      total,
    };
  }

  async listForRestaurant(
    restaurantId: number,
    query: ListRestaurantOrdersQuery,
  ): Promise<ListRestaurantOrdersResult> {
    await restaurantService.getById(restaurantId);

    const { rows, total } = await orderRepository.findByRestaurantId({
      restaurantId,
      status: query.status,
      skip: (query.page - 1) * query.limit,
      take: query.limit,
    });

    return {
      restaurantId,
      orders: rows,
      page: query.page,
      limit: query.limit,
      total,
    };
  }

  private async getOrderByIdAndCustomerId(customerId: number, orderId: number): Promise<Order> {
    const order = await orderRepository.getOrderByIdAndCustomerId(orderId, customerId);

    if (!order) {
      throw AppError.notFound(ORDER_ERRORS.NOT_FOUND);
    }

    return order;
  }

  private buildAddressSnapshot(address: Address): OrderAddressSnapshotDto {
    return {
      addressId: address.addressId,
      label: address.label,
      city: address.city,
      area: address.area,
      street: address.street,
      building: address.building,
      floor: address.floor,
    };
  }

  private async persistPlacedOrder(input: PlaceOrderPersistInput): Promise<Order> {
    return orderRepository.runInTransaction((manager) => this.writePlacedOrder(manager, input));
  }

  private async writePlacedOrder(
    manager: EntityManager,
    input: PlaceOrderPersistInput,
  ): Promise<Order> {
    const placedAt = new Date();
    const order = await orderRepository.insertOrder(
      {
        customerId: input.customerId,
        restaurantId: input.restaurantId,
        addressId: input.addressId,
        paymentMethodId: input.paymentMethodId,
        status: OrderStatus.PENDING,
        paymentStatus: PaymentStatus.PENDING,
        deliveryAddressSnapshot: { ...input.addressSnapshot },
        serviceFees: input.serviceFees,
        totalAmount: input.totalAmount,
        placedAt,
      },
      manager,
    );

    await orderRepository.insertOrderItems(order.orderId, input.orderItems, manager);
    await orderRepository.insertTrackingOrder(
      order.orderId,
      OrderStatus.PENDING,
      placedAt,
      manager,
    );
    await orderRepository.insertPaymentTransaction(
      {
        customerId: input.customerId,
        paymentMethodId: input.paymentMethodId,
        orderId: order.orderId,
        amount: input.totalAmount,
        idempotencyKey: randomUUID(),
        status: TransactionStatus.PENDING,
      },
      manager,
    );
    await cartService.clearCartLines(input.cart.cartId, manager);

    return order;
  }
}

export const orderService = new OrderService();
