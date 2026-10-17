import { TransactionStatus } from '../../enums';

export interface InsertPaymentTransactionData {
  customerId: number;
  paymentMethodId: number;
  orderId: number;
  amount: string;
  idempotencyKey: string;
  status: TransactionStatus;
}
