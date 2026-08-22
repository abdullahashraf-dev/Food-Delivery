import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from './user.entity';

@Entity({ name: 'auditing' })
export class Auditing {
  @PrimaryGeneratedColumn({ name: 'auditing_id', type: 'int' })
  auditingId: number;

  @Column({ name: 'user_id', type: 'int' })
  userId: number;

  @ManyToOne(() => User, (user) => user.auditings, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ name: 'audit_event', type: 'json', nullable: true })
  auditEvent: Record<string, unknown> | null;

  @Column({ name: 'audit_data', type: 'json', nullable: true })
  auditData: Record<string, unknown> | null;

  @Column({ name: 'audit_date', type: 'timestamp', nullable: true })
  auditDate: Date | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp', nullable: true })
  createdAt: Date | null;
}
