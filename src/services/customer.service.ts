import { AppError, AUTH_ERRORS } from '../errors';
import { Customer } from '../models';
import { customerRepository } from '../repositories/customer.repository';
import { ListCustomerOrdersQuery, ListCustomerOrdersResult } from '../types/order';
import { orderService } from './order.service';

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
}

export const customerService = new CustomerService();
