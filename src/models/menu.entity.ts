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
import { Category } from './category.entity';
import { Restaurant } from './restaurant.entity';

@Entity({ name: 'menu' })
export class Menu {
  @PrimaryGeneratedColumn({ name: 'menu_id', type: 'int' })
  menuId: number;

  @Column({ name: 'restaurant_id', type: 'int', unique: true })
  restaurantId: number;

  @OneToOne(() => Restaurant, (restaurant) => restaurant.menu, {
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'restaurant_id' })
  restaurant: Restaurant;

  @Column({ name: 'is_active', type: 'boolean' })
  isActive: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp', nullable: true })
  updatedAt: Date | null;

  @OneToMany(() => Category, (category) => category.menu)
  categories: Category[];
}
