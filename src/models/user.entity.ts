import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Address } from './address.entity';
import { Auditing } from './auditing.entity';
import { Cart } from './cart/cart.entity';
import { Order } from './order.entity';
import { PreferredPaymentMethod } from './preferred-payment-method.entity';
import { Rating } from './rating.entity';
import { Restaurant } from './restaurant.entity';
import { Transaction } from './transaction.entity';

@Entity({ name: 'user' })
export class User {
  @PrimaryGeneratedColumn({ name: 'user_id', type: 'int' })
  userId: number;

  @Column({ type: 'varchar', length: 225, nullable: true })
  role: string | null;

  @Column({ type: 'varchar', length: 225, nullable: true })
  name: string | null;

  @Column({ type: 'varchar', length: 30, unique: true, nullable: true })
  phone: string | null;

  @Column({ type: 'varchar', length: 255, unique: true, nullable: true })
  email: string | null;

  @Column({ type: 'varchar', length: 250, nullable: true })
  password: string | null;

  @Column({ name: 'is_active', type: 'boolean' })
  isActive: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp', nullable: true })
  updatedAt: Date | null;

  @OneToMany(() => Address, (address) => address.user)
  addresses: Address[];

  @OneToOne(() => Restaurant, (restaurant) => restaurant.user)
  restaurant: Restaurant | null;

  @OneToOne(() => Cart, (cart) => cart.user)
  cart: Cart | null;

  @OneToMany(() => Order, (order) => order.user)
  orders: Order[];

  @OneToMany(() => Rating, (rating) => rating.user)
  ratings: Rating[];

  @OneToMany(() => PreferredPaymentMethod, (method) => method.user)
  preferredPaymentMethods: PreferredPaymentMethod[];

  @OneToMany(() => Transaction, (transaction) => transaction.user)
  transactions: Transaction[];

  @OneToMany(() => Auditing, (auditing) => auditing.user)
  auditings: Auditing[];
}
