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
import { PaymentMethod } from './payment-method.entity';
import { PreferredPaymentMethod } from './preferred-payment-method.entity';

@Entity({ name: 'payment_method_config' })
export class PaymentMethodConfig {
  @PrimaryGeneratedColumn({ name: 'payment_config_id', type: 'int' })
  paymentConfigId: number;

  @Column({ name: 'payment_method_id', type: 'int' })
  paymentMethodId: number;

  @ManyToOne(() => PaymentMethod, (method) => method.configs, {
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'payment_method_id' })
  paymentMethod: PaymentMethod;

  @Column({ name: 'gateway_config', type: 'jsonb' })
  gatewayConfig: Record<string, unknown>;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp', nullable: true })
  updatedAt: Date | null;

  @OneToMany(
    () => PreferredPaymentMethod,
    (preferred) => preferred.paymentConfig,
  )
  preferredPaymentMethods: PreferredPaymentMethod[];
}
