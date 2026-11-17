import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Category } from './category.entity';
import { MenuItem } from './menu-item.entity';
import { Restaurant } from './restaurant.entity';

@Entity({ name: 'menu' })
@Index('UQ_menu_one_active_per_restaurant', ['restaurantId'], {
  unique: true,
  where: '"is_active" = true',
})
export class Menu {
  @PrimaryGeneratedColumn({ name: 'menu_id', type: 'int' })
  menuId: number;

  @Column({ name: 'restaurant_id', type: 'int' })
  restaurantId: number;

  @ManyToOne(() => Restaurant, (restaurant) => restaurant.menus, {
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

  @OneToMany(() => MenuItem, (menuItem) => menuItem.menu)
  menuItems: MenuItem[];
}
