import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  JoinTable,
  ManyToMany,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Auditing } from './auditing.entity';
import { Customer } from './customer.entity';
import { Otp } from './otp.entity';
import { Rating } from './rating.entity';
import { RefreshToken } from './refresh-token.entity';
import { Restaurant } from './restaurant.entity';
import { Role } from './role.entity';
import { UserType } from './user-type.entity';

@Entity({ name: 'user' })
export class User {
  @PrimaryGeneratedColumn({ name: 'user_id', type: 'int' })
  userId: number;

  @Column({ name: 'user_type_id', type: 'int' })
  userTypeId: number;

  @ManyToOne(() => UserType, (userType) => userType.users, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'user_type_id' })
  userType: UserType;

  @Column({ type: 'varchar', length: 225, nullable: true })
  name: string

  @Column({ type: 'varchar', length: 30, unique: true, nullable: true })
  phone: string

  @Column({ type: 'varchar', length: 255, unique: true, nullable: true })
  email: string | null;

  @Column({ type: 'varchar', length: 250, nullable: true })
  password: string

  @Column({ name: 'is_active', type: 'boolean' })
  isActive: boolean;

  @Column({ name: 'phone_verified', type: 'boolean', default: false })
  phoneVerified: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp', nullable: true })
  updatedAt: Date | null;

  @ManyToMany(() => Role, (role) => role.users)
  @JoinTable({
    name: 'user_role',
    joinColumn: { name: 'user_id', referencedColumnName: 'userId' },
    inverseJoinColumn: { name: 'role_id', referencedColumnName: 'roleId' },
  })
  roles: Role[];

  @OneToOne(() => Customer, (customer) => customer.user)
  customer: Customer | null;

  @OneToOne(() => Restaurant, (restaurant) => restaurant.user)
  restaurant: Restaurant | null;

  @OneToMany(() => Rating, (rating) => rating.user)
  ratings: Rating[];

  @OneToMany(() => Auditing, (auditing) => auditing.user)
  auditings: Auditing[];

  @OneToMany(() => Otp, (otp) => otp.user)
  otps: Otp[];

  @OneToMany(() => RefreshToken, (token) => token.user)
  refreshTokens: RefreshToken[];
}
