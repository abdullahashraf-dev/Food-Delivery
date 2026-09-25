import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Customer } from './customer.entity';
import { PaymentMethod } from './payment-method.entity';

@Entity({ name: 'preferred_payment_method' })
export class PreferredPaymentMethod {
  @PrimaryGeneratedColumn({ name: 'preferred_payment_method_id', type: 'int' })
  preferredPaymentMethodId: number;

  @Column({ name: 'customer_id', type: 'int', unique: true })
  customerId: number;

  @OneToOne(() => Customer, (customer) => customer.preferredPaymentMethod, {
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'customer_id' })
  customer: Customer;

  @Column({ name: 'payment_method_id', type: 'int' })
  paymentMethodId: number;

  @ManyToOne(() => PaymentMethod, (method) => method.preferredPaymentMethods, {
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'payment_method_id' })
  paymentMethod: PaymentMethod;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp', nullable: true })
  updatedAt: Date | null;
}
