import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Transaction } from './transaction.entity';

@Entity({ name: 'transaction_detail' })
export class TransactionDetail {
  @PrimaryGeneratedColumn({ name: 'transaction_detail_id', type: 'int' })
  transactionDetailId: number;

  @Column({ name: 'transaction_id', type: 'int' })
  transactionId: number;

  @ManyToOne(() => Transaction, (transaction) => transaction.details, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'transaction_id' })
  transaction: Transaction;

  @Column({ type: 'varchar', length: 20, nullable: true })
  provider: string | null;

  @Column({ type: 'varchar', length: 20, nullable: true })
  action: string | null;

  @Column({ name: 'request_payload', type: 'jsonb', nullable: true })
  requestPayload: Record<string, unknown> | null;

  @Column({ name: 'response_payload', type: 'jsonb', nullable: true })
  responsePayload: Record<string, unknown> | null;

  @Column({ type: 'boolean', nullable: true })
  success: boolean | null;

  @Column({ name: 'error_stack', type: 'jsonb', nullable: true })
  errorStack: Record<string, unknown> | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp', nullable: true })
  createdAt: Date | null;
}
