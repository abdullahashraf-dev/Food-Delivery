import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Order } from './order.entity';
import { PreferredPaymentMethod } from './preferred-payment-method.entity';
import { Transaction } from './transaction.entity';

@Entity({ name: 'payment_method' })
export class PaymentMethod {
  @PrimaryGeneratedColumn({ name: 'payment_method_id', type: 'int' })
  paymentMethodId: number;

  @Column({ name: 'method_name', type: 'varchar', length: 20 })
  methodName: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ name: 'icon_url', type: 'varchar', length: 255, nullable: true })
  iconUrl: string | null;

  @Column({ name: 'order', type: 'int', nullable: true })
  sortOrder: number | null;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean;

  @Column({ type: 'jsonb', default: () => "'{}'" })
  config: Record<string, unknown>;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp', nullable: true })
  updatedAt: Date | null;

  @OneToMany(() => PreferredPaymentMethod, (preferred) => preferred.paymentMethod)
  preferredPaymentMethods: PreferredPaymentMethod[];

  @OneToMany(() => Order, (order) => order.paymentMethod)
  orders: Order[];

  @OneToMany(() => Transaction, (transaction) => transaction.paymentMethod)
  transactions: Transaction[];
}
