import { AppError, AUTH_ERRORS, CUSTOMER_ERRORS } from '../errors';
import { Customer } from '../models';
import { customerRepository } from '../repositories/customer.repository';
import {
  AddressView,
  CreateAddressInput,
  ListAddressesResult,
  UpdateAddressInput,
} from '../types/address';
import { DeactivateAccountOutcome, DeactivateAccountResult } from '../types/customer';
import { ListCustomerOrdersQuery, ListCustomerOrdersResult } from '../types/order';
import { SetPreferredPaymentMethodResult } from '../types/payment-method';
import { addressService } from './address.service';
import { orderService } from './order.service';
import { paymentMethodService } from './payment-method.service';
import { requireActiveCustomer } from './require-active-customer';

export class CustomerService {
  async getCustomerById(customerId: number): Promise<Customer> {
    return requireActiveCustomer(customerId);
  }

  async deactivateAccount(customerId: number): Promise<DeactivateAccountResult> {
    const result = await customerRepository.deactivateAccount(customerId);

    if (result.outcome === DeactivateAccountOutcome.MISSING) {
      throw AppError.unauthorized(AUTH_ERRORS.UNAUTHENTICATED);
    }

    if (result.outcome === DeactivateAccountOutcome.BLOCKED) {
      throw AppError.conflict(CUSTOMER_ERRORS.ORDERS_IN_PROGRESS);
    }

    return {
      customerId,
      isActive: false,
      alreadyDeactivated: result.outcome === DeactivateAccountOutcome.ALREADY,
    };
  }

  async listCustomerOrders(
    customerId: number,
    query: ListCustomerOrdersQuery,
  ): Promise<ListCustomerOrdersResult> {
    await this.getCustomerById(customerId);

    return orderService.listCustomerOrders(customerId, query);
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
