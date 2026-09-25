import { Repository } from 'typeorm';
import { AppDataSource } from '../database/data-source';
import { PaymentMethod, PreferredPaymentMethod } from '../models';
import { CustomerPaymentMethodListItem } from '../types/payment-method';

export class PaymentMethodRepository {
  private get paymentMethods(): Repository<PaymentMethod> {
    return AppDataSource.getRepository(PaymentMethod);
  }

  private get preferredPaymentMethods(): Repository<PreferredPaymentMethod> {
    return AppDataSource.getRepository(PreferredPaymentMethod);
  }

  async getActivePaymentMethodById(paymentMethodId: number): Promise<PaymentMethod | null> {
    return this.paymentMethods.findOne({
      where: { paymentMethodId, isActive: true },
    });
  }

  async getActivePaymentMethod(): Promise<PaymentMethod[]> {
    return this.paymentMethods.find({
      where: { isActive: true },
      order: { sortOrder: 'ASC' },
    });
  }

  async listActiveWithPreferredForCustomer(
    customerId: number,
  ): Promise<CustomerPaymentMethodListItem[]> {
    const rows = await this.paymentMethods
      .createQueryBuilder('paymentMethod')
      .leftJoin(
        'paymentMethod.preferredPaymentMethods',
        'preferred',
        'preferred.customerId = :customerId',
        { customerId },
      )
      .select([
        'paymentMethod.paymentMethodId AS "paymentMethodId"',
        'paymentMethod.methodName AS "methodName"',
        'paymentMethod.description AS "description"',
        'paymentMethod.iconUrl AS "iconUrl"',
        'paymentMethod.sortOrder AS "sortOrder"',
      ])
      .addSelect('preferred.preferredPaymentMethodId IS NOT NULL', 'isPreferred')
      .where('paymentMethod.isActive = :isActive', { isActive: true })
      .orderBy('paymentMethod.sortOrder', 'ASC')
      .getRawMany<Record<string, string | number | boolean | null>>();

    return rows.map((row) => ({
      paymentMethodId: Number(row.paymentMethodId),
      methodName: String(row.methodName),
      description: row.description == null ? null : String(row.description),
      iconUrl: row.iconUrl == null ? null : String(row.iconUrl),
      sortOrder: row.sortOrder == null ? null : Number(row.sortOrder),
      isPreferred: row.isPreferred === true,
    }));
  }

  async getPreferredByCustomerId(customerId: number): Promise<PreferredPaymentMethod | null> {
    return this.preferredPaymentMethods.findOne({
      where: { customerId },
    });
  }

  async insertPreferredCustomerPaymentMethod(
    customerId: number,
    paymentMethodId: number,
  ): Promise<PreferredPaymentMethod> {
    return this.preferredPaymentMethods.save(
      this.preferredPaymentMethods.create({ customerId, paymentMethodId }),
    );
  }

  async updatePreferredCustomerPaymentMethod(
    customerId: number,
    paymentMethodId: number,
  ): Promise<void> {
    await this.preferredPaymentMethods.update({ customerId }, { paymentMethodId });
  }
}

export const paymentMethodRepository = new PaymentMethodRepository();
