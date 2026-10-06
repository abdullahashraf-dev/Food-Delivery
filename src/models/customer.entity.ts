import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Address } from './address.entity';
import { Cart } from './cart/cart.entity';
import { Order } from './order.entity';
import { PreferredPaymentMethod } from './preferred-payment-method.entity';
import { Transaction } from './transaction.entity';
import { User } from './user.entity';

@Entity({ name: 'customer' })
export class Customer {
  @PrimaryGeneratedColumn({ name: 'customer_id', type: 'int' })
  customerId: number;

  @Column({ name: 'user_id', type: 'int', unique: true })
  userId: number;

  @OneToOne(() => User, (user) => user.customer, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp', nullable: true })
  updatedAt: Date | null;

  @OneToOne(() => Cart, (cart) => cart.customer)
  cart: Cart | null;

  @OneToOne(() => PreferredPaymentMethod, (preferred) => preferred.customer)
  preferredPaymentMethod: PreferredPaymentMethod | null;

  @OneToMany(() => Address, (address) => address.customer)
  addresses: Address[];

  @OneToMany(() => Order, (order) => order.customer)
  orders: Order[];

  @OneToMany(() => Transaction, (transaction) => transaction.customer)
  paymentTransactions: Transaction[];
}
