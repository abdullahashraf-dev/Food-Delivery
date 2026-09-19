import { AppError, AUTH_ERRORS } from '../errors';
import { Customer } from '../models';
import { customerRepository } from '../repositories/customer.repository';

export class CustomerService {
  async getCustomerById(customerId: number): Promise<Customer> {
    const customer = await customerRepository.getById(customerId);
    if (!customer) {
      throw AppError.unauthorized(AUTH_ERRORS.UNAUTHENTICATED);
    }

    return customer;
  }
}

export const customerService = new CustomerService();
