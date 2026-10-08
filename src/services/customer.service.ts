import { AppError, CUSTOMER_ERRORS } from '../errors';
import { Customer, Order } from '../models';
import { customerRepository } from '../repositories/customer.repository';
import {
  AddressView,
  CreateAddressInput,
  ListAddressesResult,
  UpdateAddressInput,
} from '../types/address';
import { DeactivateAccountResult } from '../types/customer';
import { ListCustomerOrdersQuery, ListCustomerOrdersResult } from '../types/order';
import { SetPreferredPaymentMethodResult } from '../types/payment-method';
import { RatingAndCommentsInput, RatingAndCommentsResult } from '../types/rating';
import { addressService } from './address.service';
import { orderService } from './order.service';
import { paymentMethodService } from './payment-method.service';
import { ratingService } from './rating.service';
import { requireActiveCustomer } from './require-active-customer';

export class CustomerService {
  async getCustomerById(customerId: number): Promise<Customer> {
    return requireActiveCustomer(customerId);
  }

  async deactivateAccount(customerId: number): Promise<DeactivateAccountResult> {
    await this.rejectWhenCustomerHasOrderInProgress(customerId);
    await customerRepository.deactivateAccount(customerId);

    return {
      customerId,
      isActive: false,
    };
  }

  private async rejectWhenCustomerHasOrderInProgress(customerId: number): Promise<void> {
    const customerHasInProgressOrder = await orderService.CustomerhasInProgressOrder(customerId);

    if (customerHasInProgressOrder) {
      throw AppError.conflict(CUSTOMER_ERRORS.ORDERS_IN_PROGRESS);
    }
  }

  async trackOrderStatus(customerId: number, orderId: number): Promise<Order> {
    await this.getCustomerById(customerId);

    return orderService.getOrderDetails(customerId, orderId);
  }

  async getCustomerOrders(
    customerId: number,
    query: ListCustomerOrdersQuery,
  ): Promise<ListCustomerOrdersResult> {
    await this.getCustomerById(customerId);

    return orderService.getCustomerOrders(customerId, query);
  }

  async setCustomerPreferredPaymentMethod(
    customerId: number,
    paymentMethodId: number,
  ): Promise<SetPreferredPaymentMethodResult> {
    await this.getCustomerById(customerId);

    return paymentMethodService.setCustomerPreferredPaymentMethod(
      customerId,
      paymentMethodId,
    );
  }

  async ratingAndComments(
    customerId: number,
    input: RatingAndCommentsInput,
  ): Promise<RatingAndCommentsResult> {
    return ratingService.ratingAndComments(customerId, input);
  }

  async listAddresses(customerId: number): Promise<ListAddressesResult> {
    await this.getCustomerById(customerId);

    return addressService.listForCustomer(customerId);
  }

  async createAddress(customerId: number, input: CreateAddressInput): Promise<AddressView> {
    await this.getCustomerById(customerId);

    return addressService.create(customerId, input);
  }

  async updateAddress(
    customerId: number,
    addressId: number,
    input: UpdateAddressInput,
  ): Promise<AddressView> {
    await this.getCustomerById(customerId);

    return addressService.update(customerId, addressId, input);
  }

  async deleteAddress(customerId: number, addressId: number): Promise<AddressView> {
    await this.getCustomerById(customerId);

    return addressService.remove(customerId, addressId);
  }

  async setDefaultAddress(customerId: number, addressId: number): Promise<AddressView> {
    await this.getCustomerById(customerId);

    return addressService.setDefault(customerId, addressId);
  }
}

export const customerService = new CustomerService();
