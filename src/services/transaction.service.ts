import type { EntityManager } from 'typeorm';
import { transactionRepository } from '../repositories/transaction.repository';
import { InsertPaymentTransactionData } from '../types/transaction';

export class TransactionService {
  async insertPayment(data: InsertPaymentTransactionData, manager: EntityManager): Promise<void> {
    await transactionRepository.insertPayment(data, manager);
  }

  async cancelPendingPayments(orderId: number, manager: EntityManager): Promise<void> {
    await transactionRepository.cancelPendingByOrderId(orderId, manager);
  }
}

export const transactionService = new TransactionService();
