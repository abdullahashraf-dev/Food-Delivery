import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { MenuItem } from './menu-item.entity';
import { Order } from './order.entity';

@Check('quantity > 0', 'quantity must be greater than 0')
@Check('unit_price > 0', 'unit price must be greater than 0')
@Check('total_price > 0', 'total price must be greater than 0')
@Entity({ name: 'order_item' })
@Index(['orderId', 'itemId'])
export class OrderItem {
  @PrimaryGeneratedColumn({ name: 'order_item_id', type: 'int' })
  orderItemId: number;

  @Column({ name: 'order_id', type: 'int' })
  orderId: number;

  @ManyToOne(() => Order, (order) => order.orderItems, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'order_id' })
  order: Order;

  @Column({ name: 'item_id', type: 'int' })
  itemId: number;

  @ManyToOne(() => MenuItem, (menuItem) => menuItem.orderItems, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'item_id' })
  item: MenuItem;

  @Column({ type: 'int' })
  quantity: number;

  @Column({ name: 'item_name', type: 'varchar', length: 255 })
  itemName: string;

  @Column({ name: 'unit_price', type: 'decimal', precision: 10, scale: 2 })
  unitPrice: string;

  @Column({
    name: 'total_price',
    type: 'decimal',
    precision: 10,
    scale: 2,
  })
  totalPrice: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;
}
