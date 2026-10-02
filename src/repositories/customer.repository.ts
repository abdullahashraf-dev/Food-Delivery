import { EntityManager, Repository } from 'typeorm';
import { AppDataSource } from '../database/data-source';
import { IN_PROGRESS_ORDER_STATUSES } from '../enums';
import { Cart, Customer, Order, User } from '../models';
import {
  DeactivateAccountOutcome,
  DeactivateAccountPersistence,
} from '../types/customer';

export class CustomerRepository {
  private get customers(): Repository<Customer> {
    return AppDataSource.getRepository(Customer);
  }

  async getCustomerById(customerId: number): Promise<Customer | null> {
    return this.customers.findOne({
      where: { customerId },
      relations: { user: true },
    });
  }

  async deactivateAccount(customerId: number): Promise<DeactivateAccountPersistence> {
    return AppDataSource.transaction((manager) =>
      this.deactivateInTransaction(customerId, manager),
    );
  }

  private async deactivateInTransaction(
    customerId: number,
    manager: EntityManager,
  ): Promise<DeactivateAccountPersistence> {
    const customer = await manager
      .getRepository(Customer)
      .createQueryBuilder('customer')
      .setLock('pessimistic_write')
      .where('customer.customerId = :customerId', { customerId })
      .getOne();

    if (!customer) {
      return { outcome: DeactivateAccountOutcome.MISSING };
    }

    const user = await manager
      .getRepository(User)
      .createQueryBuilder('user')
      .setLock('pessimistic_write')
      .where('user.userId = :userId', { userId: customer.userId })
      .getOne();

    if (!user) {
      return { outcome: DeactivateAccountOutcome.MISSING };
    }

    if (!user.isActive) {
      return { outcome: DeactivateAccountOutcome.ALREADY };
    }

    const inFlightOrders = await manager
      .getRepository(Order)
      .createQueryBuilder('order')
      .where('order.customerId = :customerId', { customerId })
      .andWhere('order.status IN (:...statuses)', {
        statuses: [...IN_PROGRESS_ORDER_STATUSES],
      })
      .getCount();

    if (inFlightOrders > 0) {
      return { outcome: DeactivateAccountOutcome.BLOCKED };
    }

    await manager
      .getRepository(User)
      .update({ userId: user.userId }, { isActive: false, updatedAt: new Date() });

    await manager.getRepository(Cart).delete({ customerId });

    return { outcome: DeactivateAccountOutcome.DEACTIVATED };
  }
}

export const customerRepository = new CustomerRepository();
