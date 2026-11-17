import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { RestaurantStatus } from '../enums';
import { CartItem } from './cart/cart-item.entity';
import { GeoJsonPoint } from './geo-json-point';
import { MenuItem } from './menu-item.entity';
import { Menu } from './menu.entity';
import { Order } from './order.entity';
import { Rating } from './rating.entity';
import { User } from './user.entity';

@Entity({ name: 'restaurant' })
export class Restaurant {
  @PrimaryGeneratedColumn({ name: 'restaurant_id', type: 'int' })
  restaurantId: number;

  @Column({ name: 'user_id', type: 'int', unique: true })
  userId: number;

  @OneToOne(() => User, (user) => user.restaurant, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ type: 'varchar', length: 225 })
  name: string;

  @Column({ name: 'logo_url', type: 'varchar', length: 512 })
  logoUrl: string;

  @Column({ name: 'banner_url', type: 'varchar', length: 512 })
  bannerUrl: string;

  @Index({ spatial: true })
  @Column({
    name: 'geoLocation',
    type: 'geography',
    spatialFeatureType: 'Point',
    srid: 4326,
  })
  geoLocation: GeoJsonPoint;

  @Column({
    type: 'enum',
    enum: RestaurantStatus,
    enumName: 'restaurant_status_enum',
  })
  status: RestaurantStatus;

  @Column({ type: 'varchar', length: 255, nullable: true })
  email: string | null;

  @Column({ type: 'varchar', length: 30, nullable: true })
  phone: string | null;

  @Column({ name: 'is_active', type: 'boolean' })
  isActive: boolean;

  @Column({
    name: 'averageRating',
    type: 'decimal',
    nullable: true,
  })
  averageRating: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @Column({ name: 'approvedAt', type: 'timestamp', nullable: true })
  approvedAt: Date | null;

  @Column({ name: 'rejectedAt', type: 'timestamp', nullable: true })
  rejectedAt: Date | null;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp', nullable: true })
  updatedAt: Date | null;

  @OneToMany(() => Menu, (menu) => menu.restaurant)
  menus: Menu[];

  @OneToMany(() => MenuItem, (menuItem) => menuItem.restaurant)
  items: MenuItem[];

  @OneToMany(() => CartItem, (cartItem) => cartItem.restaurant)
  cartItems: CartItem[];

  @OneToMany(() => Order, (order) => order.restaurant)
  orders: Order[];

  @OneToMany(() => Rating, (rating) => rating.restaurant)
  ratings: Rating[];
}
