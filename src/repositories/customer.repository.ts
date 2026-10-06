import { Repository } from 'typeorm';
import { AppDataSource } from '../database/data-source';
import { Customer } from '../models';

export class CustomerRepository {
  private get customers(): Repository<Customer> {
    return AppDataSource.getRepository(Customer);
  }

  async getCustomerById(customerId: number): Promise<Customer | null> {
    return this.customers.findOne({
      where: { customerId },
    });
  }

  async deactivateAccount(customerId: number): Promise<void> {
    await this.customers.update({ customerId }, { isActive: false, updatedAt: new Date() });
  }
}

export const customerRepository = new CustomerRepository();
