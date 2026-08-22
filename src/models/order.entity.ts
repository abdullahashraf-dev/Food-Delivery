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
import { OrderStatus } from '../enums';
import { OrderItem } from './order-item.entity';
import { OrderTracking } from './order-tracking.entity';
import { Rating } from './rating.entity';
import { Restaurant } from './restaurant.entity';
import { Transaction } from './transaction.entity';
import { User } from './user.entity';

@Entity({ name: 'order' })
export class Order {
  @PrimaryGeneratedColumn({ name: 'order_id', type: 'int' })
  orderId: number;

  @Column({ name: 'restaurant_id', type: 'int' })
  restaurantId: number;

  @ManyToOne(() => Restaurant, (restaurant) => restaurant.orders, {
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'restaurant_id' })
  restaurant: Restaurant;

  @Column({ name: 'user_id', type: 'int' })
  userId: number;

  @ManyToOne(() => User, (user) => user.orders, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({
    type: 'enum',
    enum: OrderStatus,
    enumName: 'order_status_enum',
    nullable: true,
  })
  status: OrderStatus | null;

  @Column({
    name: 'service_fees',
    type: 'decimal',
    precision: 5,
    scale: 2,
    nullable: true,
  })
  serviceFees: string | null;

  @Column({
    name: 'total_amount',
    type: 'decimal',
    precision: 10,
    scale: 2,
    nullable: true,
  })
  totalAmount: string | null;

  @Column({ name: 'placed_at', type: 'timestamp', nullable: true })
  placedAt: Date | null;

  @Column({ name: 'cancellation_info', type: 'jsonb', nullable: true })
  cancellationInfo: Record<string, unknown> | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp', nullable: true })
  updatedAt: Date | null;

  @OneToMany(() => OrderTracking, (tracking) => tracking.order)
  trackings: OrderTracking[];

  @OneToMany(() => OrderItem, (orderItem) => orderItem.order)
  orderItems: OrderItem[];

  @OneToMany(() => Rating, (rating) => rating.order)
  ratings: Rating[];

  @OneToMany(() => Transaction, (transaction) => transaction.order)
  transactions: Transaction[];
}
