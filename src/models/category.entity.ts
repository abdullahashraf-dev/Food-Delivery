import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  JoinTable,
  ManyToMany,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from 'typeorm';
import { Item } from './cart/item.entity';
import { Menu } from './menu.entity';

export const CATEGORY_MENU_TITLE_UNIQUE = 'UQ_category_menu_id_title';

@Entity({ name: 'category' })
@Unique(CATEGORY_MENU_TITLE_UNIQUE, ['menuId', 'title'])
export class Category {
  @PrimaryGeneratedColumn({ name: 'category_id', type: 'int' })
  categoryId: number;

  @Column({ name: 'menu_id', type: 'int' })
  menuId: number;

  @ManyToOne(() => Menu, (menu) => menu.categories, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'menu_id' })
  menu: Menu;

  @Column({ type: 'varchar', length: 100, nullable: true })
  title: string | null;

  @Column({ name: 'is_active', type: 'boolean' })
  isActive: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp', nullable: true })
  updatedAt: Date | null;

  @ManyToMany(() => Item, (item) => item.categories)
  @JoinTable({
    name: 'category_items',
    joinColumn: {
      name: 'category_id',
      referencedColumnName: 'categoryId',
    },
    inverseJoinColumn: {
      name: 'item_id',
      referencedColumnName: 'itemId',
    },
  })
  items: Item[];
}
