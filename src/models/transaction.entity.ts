import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { TransactionStatus } from '../enums';
import { Customer } from './customer.entity';
import { Order } from './order.entity';
import { PaymentMethod } from './payment-method.entity';
import { TransactionDetail } from './transaction-detail.entity';

@Entity({ name: 'payment_transaction' })
export class Transaction {
  @PrimaryGeneratedColumn({ name: 'payment_transaction_id', type: 'int' })
  paymentTransactionId: number;

  @Column({ name: 'customer_id', type: 'int' })
  customerId: number;

  @ManyToOne(() => Customer, (customer) => customer.paymentTransactions, {
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'customer_id' })
  customer: Customer;

  @Column({ name: 'payment_method_id', type: 'int' })
  paymentMethodId: number;

  @ManyToOne(() => PaymentMethod, (method) => method.transactions, {
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'payment_method_id' })
  paymentMethod: PaymentMethod;

  @Column({
    name: 'metadata',
    type: 'jsonb',
    nullable: true,
  })
  metadata: Record<string, unknown> | null;


  @Column({
    name: 'provider_payment_id',
    type: 'varchar',
    length: 150,
    nullable: true,
  })
  providerPaymentId: string | null;

  @Column({ name: 'order_id', type: 'int' })
  orderId: number;

  @ManyToOne(() => Order, (order) => order.transactions, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'order_id' })
  order: Order;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  amount: string;

  @Column({
    name: 'transaction_reference',
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  transactionReference: string | null;

  @Column({
    name: 'idempotency_key',
    type: 'varchar',
    length: 150,
    unique: true,
  })
  idempotencyKey: string;

  @Column({
    type: 'enum',
    enum: TransactionStatus,
    enumName: 'transaction_status_enum',
    default: TransactionStatus.PENDING,
  })
  status: TransactionStatus;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp', nullable: true })
  updatedAt: Date | null;

  @OneToMany(() => TransactionDetail, (detail) => detail.transaction)
  details: TransactionDetail[];
}
