import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { PaymentMethodConfig } from './payment-method-config.entity';
import { User } from './user.entity';

@Entity({ name: 'preferred_payment_method' })
export class PreferredPaymentMethod {
  @PrimaryGeneratedColumn({ name: 'preferred_payment_method_id', type: 'int' })
  preferredPaymentMethodId: number;

  @Column({ name: 'user_id', type: 'int' })
  userId: number;

  @ManyToOne(() => User, (user) => user.preferredPaymentMethods, {
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ name: 'payment_config_id', type: 'int' })
  paymentConfigId: number;

  @ManyToOne(
    () => PaymentMethodConfig,
    (config) => config.preferredPaymentMethods,
    { onDelete: 'RESTRICT' },
  )
  @JoinColumn({ name: 'payment_config_id' })
  paymentConfig: PaymentMethodConfig;
}
