import { EntityManager } from 'typeorm';
import { TransactionStatus } from '../enums';
import { Transaction } from '../models';
import { InsertPaymentTransactionData } from '../types/transaction';

export class TransactionRepository {
  async insertPayment(data: InsertPaymentTransactionData, manager: EntityManager): Promise<void> {
    const transactions = manager.getRepository(Transaction);

    await transactions.save(transactions.create(data));
  }

  async cancelPendingByOrderId(orderId: number, manager: EntityManager): Promise<void> {
    await manager
      .getRepository(Transaction)
      .createQueryBuilder()
      .update()
      .set({ status: TransactionStatus.CANCELLED })
      .where('orderId = :orderId', { orderId })
      .andWhere('status IN (:...statuses)', {
        statuses: [TransactionStatus.INITIATED, TransactionStatus.PENDING],
      })
      .execute();
  }
}

export const transactionRepository = new TransactionRepository();
