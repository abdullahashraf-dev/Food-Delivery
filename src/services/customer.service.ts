import { AppError, AUTH_ERRORS } from '../errors';
import { Customer } from '../models';
import { customerRepository } from '../repositories/customer.repository';
import { ListCustomerOrdersQuery, ListCustomerOrdersResult } from '../types/order';
import { SetPreferredPaymentMethodResult } from '../types/payment-method';
import { orderService } from './order.service';
import { paymentMethodService } from './payment-method.service';

export class CustomerService {
  async getCustomerById(customerId: number): Promise<Customer> {
    const customer = await customerRepository.getCustomerById(customerId);
    if (!customer) {
      throw AppError.unauthorized(AUTH_ERRORS.UNAUTHENTICATED);
    }

    return customer;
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
}

export const customerService = new CustomerService();
