import type { EntityManager } from 'typeorm';
import { AppError, AUTH_ERRORS, CUSTOMER_ERRORS } from '../../errors';
import { Customer, Order } from '../../models';
import { customerRepository } from '../../repositories/customer.repository';
import { normalizeEmail } from '../../shared';
import {
  AddressView,
  CreateAddressInput,
  ListAddressesResult,
  UpdateAddressInput,
} from '../../types/address';
import {
  ActivateAccountResult,
  CustomerProfile,
  DeactivateAccountResult,
  FindCustomerInput,
  UpdateCustomerProfileInput,
} from '../../types/customer';
import { ListCustomerOrdersQuery, ListCustomerOrdersResult } from '../../types/order';
import { SetPreferredPaymentMethodResult } from '../../types/payment-method';
import { OrderRatingResult, RateDeliveredOrderInput } from '../../types/rating';
import { addressService } from '../address.service';
import { orderService } from '../order.service';
import { paymentMethodService } from '../payment-method.service';
import { ratingService } from '../rating.service';
import { refreshTokenService } from '../refresh-token.service';
import { userService } from '../user.service';

export class CustomerService {
  async getActiveCustomer(where: FindCustomerInput): Promise<Customer> {
    const customer = await customerRepository.getCustomer(where);
    this.checkCustomerIsExist(customer);
    this.checkCustomerIsActiveAndVerified(customer);

    return customer;
  }

  async getCustomerById(customerId: number): Promise<Customer> {
    const customer = await customerRepository.getCustomer({ customerId });

    if (!customer?.user) {
      throw AppError.notFound(CUSTOMER_ERRORS.NOT_FOUND);
    }

    return customer;
  }

  async createCustomer(userId: number, manager?: EntityManager): Promise<Customer> {
    return customerRepository.insertCustomer(userId, manager);
  }

  async deleteCustomerByUserId(userId: number): Promise<void> {
    await customerRepository.deleteCustomerByUserId(userId);
  }

  async getProfile(customerId: number): Promise<CustomerProfile> {
    const customer = await this.getCustomerById(customerId);

    return this.toProfile(customer);
  }

  async updateProfile(
    customerId: number,
    input: UpdateCustomerProfileInput,
  ): Promise<CustomerProfile> {
    if (input.fullName === undefined && input.email === undefined) {
      throw AppError.badRequest(CUSTOMER_ERRORS.EMPTY_PROFILE_UPDATE);
    }

    const customer = await this.getCustomerById(customerId);
    const email = input.email === undefined ? undefined : normalizeEmail(input.email);

    if (email !== undefined) {
      await userService.checkEmailIsAvailable(email, customer.userId);
    }

    const profile: { name?: string; email?: string | null } = {};

    if (input.fullName !== undefined) {
      profile.name = input.fullName;
      customer.user.name = input.fullName;
    }

    if (email !== undefined) {
      profile.email = email;
      customer.user.email = email;
    }

    await userService.updateProfile(customer.userId, profile);

    return this.toProfile(customer);
  }

  async activateAccount(customerId: number): Promise<ActivateAccountResult> {
    await customerRepository.activateAccount(customerId);

    return {
      customerId,
      isActive: true,
    };
  }

  async deactivateAccount(customerId: number, userId: number): Promise<DeactivateAccountResult> {
    await this.checkCustomerHasOrderInProgress(customerId);
    await customerRepository.runInTransaction(async (manager) => {
      await customerRepository.deactivateAccount(customerId, manager);
      await refreshTokenService.revokeAllForUser(userId, manager);
    });

    return {
      customerId,
      isActive: false,
    };
  }

  async cancelOrder(customerId: number, orderId: number, reason?: string): Promise<Order> {
    return orderService.cancelByCustomer(customerId, orderId, reason);
  }

  async trackOrder(customerId: number, orderId: number): Promise<Order> {
    return orderService.getOrderDetails(customerId, orderId);
  }

  async rateDeliveredOrder(
    customerId: number,
    userId: number,
    input: RateDeliveredOrderInput,
  ): Promise<OrderRatingResult> {
    return ratingService.rateDeliveredOrder(customerId, userId, input);
  }

  async getCustomerOrders(
    customerId: number,
    query: ListCustomerOrdersQuery,
  ): Promise<ListCustomerOrdersResult> {
    return orderService.getCustomerOrders(customerId, query);
  }

  async setCustomerPreferredPaymentMethod(
    customerId: number,
    paymentMethodId: number,
  ): Promise<SetPreferredPaymentMethodResult> {
    return paymentMethodService.setCustomerPreferredPaymentMethod(customerId, paymentMethodId);
  }

  async getCustomerAddresses(customerId: number): Promise<ListAddressesResult> {
    return addressService.getCustomerAddresses(customerId);
  }

  async createAddress(customerId: number, input: CreateAddressInput): Promise<AddressView> {
    return addressService.create(customerId, input);
  }

  async updateAddress(
    customerId: number,
    addressId: number,
    input: UpdateAddressInput,
  ): Promise<AddressView> {
    return addressService.update(customerId, addressId, input);
  }

  async deleteAddress(customerId: number, addressId: number): Promise<AddressView> {
    return addressService.remove(customerId, addressId);
  }

  async setDefaultAddress(customerId: number, addressId: number): Promise<AddressView> {
    return addressService.setDefault(customerId, addressId);
  }

  private toProfile(customer: Customer): CustomerProfile {
    return {
      customerId: customer.customerId,
      fullName: customer.user.name,
      phoneNumber: customer.user.phone,
      email: customer.user.email,
      phoneVerified: customer.user.phoneVerified,
      isActive: customer.isActive,
    };
  }

  private checkCustomerIsExist(
    customer: Customer | null,
  ): asserts customer is Customer & { user: NonNullable<Customer['user']> } {
    if (!customer?.user) {
      throw AppError.unauthorized(AUTH_ERRORS.UNAUTHENTICATED);
    }
  }

  private checkCustomerIsActiveAndVerified(customer: Customer): void {
    if (!customer.isActive) {
      throw AppError.forbidden(CUSTOMER_ERRORS.ACCOUNT_DEACTIVATED);
    }

    if (!customer.user.phoneVerified) {
      throw AppError.forbidden(AUTH_ERRORS.PHONE_NOT_VERIFIED);
    }
  }

  private async checkCustomerHasOrderInProgress(customerId: number): Promise<void> {
    const customerHasInProgressOrder = await orderService.CustomerhasInProgressOrder(customerId);

    if (customerHasInProgressOrder) {
      throw AppError.conflict(CUSTOMER_ERRORS.ORDERS_IN_PROGRESS);
    }
  }
}

export const customerService = new CustomerService();
