import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Order } from './order.entity';
import { PaymentMethodConfig } from './payment-method-config.entity';
import { Transaction } from './transaction.entity';

@Entity({ name: 'payment_method' })
export class PaymentMethod {
  @PrimaryGeneratedColumn({ name: 'payment_method_id', type: 'int' })
  paymentMethodId: number;

  @Column({ name: 'method_name', type: 'varchar', length: 20, nullable: true })
  methodName: string | null;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ name: 'icon_url', type: 'varchar', length: 255, nullable: true })
  iconUrl: string | null;

  @Column({ name: 'order', type: 'int', nullable: true })
  sortOrder: number | null;

  @Column({ name: 'is_active', type: 'boolean', nullable: true })
  isActive: boolean | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp', nullable: true })
  updatedAt: Date | null;

  @OneToMany(() => PaymentMethodConfig, (config) => config.paymentMethod)
  configs: PaymentMethodConfig[];

  @OneToMany(() => Order, (order) => order.paymentMethod)
  orders: Order[];

  @OneToMany(() => Transaction, (transaction) => transaction.paymentMethod)
  transactions: Transaction[];
}
