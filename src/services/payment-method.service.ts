import { AppError, PAYMENT_METHOD_ERRORS } from '../errors';
import { PaymentMethod } from '../models';
import { paymentMethodRepository } from '../repositories/payment-method.repository';

export class PaymentMethodService {
  async getActiveById(paymentMethodId: number): Promise<PaymentMethod> {
    const paymentMethod = await paymentMethodRepository.getActiveById(paymentMethodId);

    if (!paymentMethod) {
      throw AppError.notFound(PAYMENT_METHOD_ERRORS.NOT_FOUND);
    }

    return paymentMethod;
  }
}

export const paymentMethodService = new PaymentMethodService();
