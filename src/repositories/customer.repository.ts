import { EntityManager, Repository } from 'typeorm';
import { AppDataSource } from '../database/data-source';
import { Customer } from '../models';
import { FindCustomerInput } from '../types/customer';

export class CustomerRepository {
  private customers(manager?: EntityManager): Repository<Customer> {
    return (manager ?? AppDataSource.manager).getRepository(Customer);
  }

  async getCustomer(where: FindCustomerInput, manager?: EntityManager): Promise<Customer | null> {
    return this.customers(manager).findOne({
      where,
      relations: { user: true },
    });
  }

  async insertCustomer(userId: number, manager?: EntityManager): Promise<Customer> {
    const customers = this.customers(manager);

    return customers.save(customers.create({ userId, isActive: true }));
  }

  async deleteCustomerByUserId(userId: number): Promise<void> {
    await this.customers().delete({ userId });
  }

  async runInTransaction<T>(work: (manager: EntityManager) => Promise<T>): Promise<T> {
    return AppDataSource.manager.transaction(work);
  }

  async deactivateAccount(customerId: number, manager?: EntityManager): Promise<void> {
    await this.customers(manager).update(
      { customerId },
      { isActive: false, updatedAt: new Date() },
    );
  }

  async activateAccount(customerId: number, manager?: EntityManager): Promise<void> {
    await this.customers(manager).update(
      { customerId },
      { isActive: true, updatedAt: new Date() },
    );
  }
}

export const customerRepository = new CustomerRepository();
