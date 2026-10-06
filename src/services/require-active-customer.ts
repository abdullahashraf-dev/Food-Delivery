import { AppError, AUTH_ERRORS, CUSTOMER_ERRORS } from '../errors';
import { Customer } from '../models';
import { customerRepository } from '../repositories/customer.repository';

export const requireActiveCustomer = async (customerId: number): Promise<Customer> => {
  const customer = await customerRepository.getCustomerById(customerId);

  if (!customer) {
    throw AppError.unauthorized(AUTH_ERRORS.UNAUTHENTICATED);
  }

  if (!customer.isActive) {
    throw AppError.forbidden(CUSTOMER_ERRORS.ACCOUNT_DEACTIVATED);
  }

  return customer;
};
