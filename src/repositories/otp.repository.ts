import { EntityManager, IsNull, Repository } from 'typeorm';
import { AppDataSource } from '../database/data-source';
import { Otp } from '../models';
import { InsertOtpData } from '../types/otp';

export class OtpRepository {
  private otps(manager?: EntityManager): Repository<Otp> {
    return (manager ?? AppDataSource.manager).getRepository(Otp);
  }

  async insertOtp(data: InsertOtpData, manager?: EntityManager): Promise<Otp> {
    const otps = this.otps(manager);

    return otps.save(otps.create(data));
  }

  async getLatestUnusedOtpByUserId(userId: number): Promise<Otp | null> {
    return this.otps().findOne({
      where: { userId, usedAt: IsNull() },
      order: { createdAt: 'DESC' },
    });
  }

  async incrementOtpAttempts(otpId: number): Promise<void> {
    await this.otps().increment({ otpId }, 'attemptCount', 1);
  }

  async markOtpAsUsed(otpId: number): Promise<void> {
    await this.otps().update({ otpId }, { usedAt: new Date() });
  }

  async invalidateUnusedOtpByUserId(userId: number, manager?: EntityManager): Promise<void> {
    await this.otps(manager).update({ userId, usedAt: IsNull() }, { usedAt: new Date() });
  }
}

export const otpRepository = new OtpRepository();
