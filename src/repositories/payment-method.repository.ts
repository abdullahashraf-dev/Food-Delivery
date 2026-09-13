import { Repository } from 'typeorm';
import { AppDataSource } from '../database/data-source';
import { PaymentMethod } from '../models';

export class PaymentMethodRepository {
  private get paymentMethods(): Repository<PaymentMethod> {
    return AppDataSource.getRepository(PaymentMethod);
  }

  async getActiveById(paymentMethodId: number): Promise<PaymentMethod | null> {
    return this.paymentMethods.findOne({
      where: { paymentMethodId, isActive: true },
    });
  }
}

export const paymentMethodRepository = new PaymentMethodRepository();
