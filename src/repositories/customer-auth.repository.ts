import { EntityManager } from 'typeorm';
import { AppDataSource } from '../database/data-source';

export class CustomerAuthRepository {
  async runInTransaction<T>(work: (manager: EntityManager) => Promise<T>): Promise<T> {
    return AppDataSource.manager.transaction(work);
  }
}

export const customerAuthRepository = new CustomerAuthRepository();
