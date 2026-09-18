import { randomUUID } from 'crypto';
import type { EntityManager } from 'typeorm';
import { OrderAddressSnapshotDto, PlaceOrderDto } from '../dtos';
import { OrderStatus, PaymentStatus, TransactionStatus } from '../enums';
import { AppError, CART_ERRORS, ORDER_ERRORS } from '../errors';
import { Address, Cart, Order } from '../models';
import { orderRepository } from '../repositories/order.repository';
import { CartItemResponse, CheckoutCartItem } from '../types/cart';
import {
  InsertOrderItemData,
  ListRestaurantOrdersQuery,
  ListRestaurantOrdersResult,
  PlaceOrderPersistInput,
} from '../types/order';
import { addressService } from './address.service';
import { cartService } from './cart.service';
import { customerService } from './customer.service';
import { paymentMethodService } from './payment-method.service';
import { restaurantService } from './restaurant.service';

export class OrderService {
  async getSummary(guestToken: string): Promise<CartItemResponse[]> {
    const result = await cartService.viewCart(guestToken);

    if (!result) {
      throw AppError.notFound(CART_ERRORS.CART_NOT_FOUND);
    }

    if (result.items.length === 0) {
      throw AppError.unprocessable(ORDER_ERRORS.CART_EMPTY);
    }

    return result.items;
  }

  async placeOrder(
    customerId: number,
    input: PlaceOrderDto,
  ): Promise<{ order: Order; items: InsertOrderItemData[] }> {
    await customerService.getById(customerId);

    const { cart, items } = await this.getCartWithItems(customerId);
    const restaurantId = this.validateCartItemsBelongsToOneRestaurant(items);

    await restaurantService.getActiveById(restaurantId);
    this.validateCartItemsAvailable(items);

    const address = await addressService.getById(customerId, input.addressId);
    await paymentMethodService.getActiveById(input.paymentMethodId);

    const { serviceFees, totalAmount } = this.calculateTotalAmount(items);
    const orderItems = this.buildOrderItems(items);
    const order = await this.persistPlacedOrder({
      customerId,
      restaurantId,
      addressId: address.addressId,
      paymentMethodId: input.paymentMethodId,
      cart,
      addressSnapshot: this.buildAddressSnapshot(address),
      orderItems,
      serviceFees,
      totalAmount,
    });

    return { order, items: orderItems };
  }

  async getOrderDetails(customerId: number, orderId: number): Promise<Order> {
    await customerService.getById(customerId);

    return this.getOrderByIdAndCustomerId(customerId, orderId);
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

  private async getCartWithItems(
    customerId: number,
  ): Promise<{ cart: Cart; items: CheckoutCartItem[] }> {
    const result = await cartService.getCartWithItemsByCustomerId(customerId);

    if (!result) {
      throw AppError.badRequest(ORDER_ERRORS.EMPTY_CART);
    }

    return result;
  }

  private validateCartItemsBelongsToOneRestaurant(items: CheckoutCartItem[]): number {
    const [firstItem] = items;
    const restaurantIds = new Set(items.map((item) => item.restaurantId));

    if (!firstItem || restaurantIds.size !== 1) {
      throw AppError.conflict(ORDER_ERRORS.MIXED_RESTAURANT);
    }

    return firstItem.restaurantId;
  }

  private validateCartItemsAvailable(items: CheckoutCartItem[]): void {
    const itemIds = items
      .filter((item) => !item.isAvailable)
      .map((item) => item.itemId);

    if (itemIds.length > 0) {
      throw AppError.conflict(ORDER_ERRORS.ITEMS_UNAVAILABLE, { itemIds });
    }
  }

  private calculateTotalAmount(
    items: CheckoutCartItem[],
  ): { serviceFees: string; totalAmount: string } {
    const serviceFees = 0;
    const subtotal = items.reduce((sum, item) => sum + item.totalPrice, 0);

    return {
      serviceFees: this.toMoney(serviceFees),
      totalAmount: this.toMoney(subtotal + serviceFees),
    };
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

  private buildOrderItems(items: CheckoutCartItem[]): InsertOrderItemData[] {
    return items.map((item) => ({
      itemId: item.itemId,
      itemName: item.name,
      quantity: item.quantity,
      unitPrice: this.toMoney(item.unitPrice),
      totalPrice: this.toMoney(item.totalPrice),
    }));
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

  private toMoney(value: number): string {
    return (Math.round(value * 100) / 100).toFixed(2);
  }
}

export const orderService = new OrderService();
