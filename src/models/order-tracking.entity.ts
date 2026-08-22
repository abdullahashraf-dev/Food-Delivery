import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { OrderStatus } from '../enums';
import { Order } from './order.entity';

@Entity({ name: 'order_tracking' })
export class OrderTracking {
  @PrimaryGeneratedColumn({ name: 'order_tracking_id', type: 'int' })
  orderTrackingId: number;

  @Column({ name: 'order_id', type: 'int' })
  orderId: number;

  @ManyToOne(() => Order, (order) => order.trackings, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'order_id' })
  order: Order;

  @Column({
    type: 'enum',
    enum: OrderStatus,
    enumName: 'order_status_enum',
    nullable: true,
  })
  status: OrderStatus | null;

  @Column({ name: 'order_tracking_date', type: 'timestamp' })
  orderTrackingDate: Date;
}
