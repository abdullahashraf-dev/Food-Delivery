import { AppError, PAYMENT_METHOD_ERRORS } from '../errors';
import { PaymentMethod } from '../models';
import { paymentMethodRepository } from '../repositories/payment-method.repository';
import {
  ListPaymentMethodsForCustomerResult,
  SetPreferredPaymentMethodResult,
} from '../types/payment-method';

export class PaymentMethodService {
  async getActivePaymentMethodById(paymentMethodId: number): Promise<PaymentMethod> {
    const paymentMethod = await paymentMethodRepository.getActivePaymentMethodById(paymentMethodId);

    if (!paymentMethod) {
      throw AppError.notFound(PAYMENT_METHOD_ERRORS.NOT_FOUND);
    }

    return paymentMethod;
  }

  async listActivePaymentMethods(): Promise<PaymentMethod[]> {
    return paymentMethodRepository.getActivePaymentMethod();
  }

  async getPaymentMethodsWithPreferredOneForCustomer(
    customerId: number,
  ): Promise<ListPaymentMethodsForCustomerResult> {
    const paymentMethods =
      await paymentMethodRepository.listActiveWithPreferredForCustomer(customerId);

    return { customerId, paymentMethods };
  }

  async setCustomerPreferredPaymentMethod(
    customerId: number,
    paymentMethodId: number,
  ): Promise<SetPreferredPaymentMethodResult> {
    const paymentMethod = await this.getActivePaymentMethodById(paymentMethodId);
    const alreadyPreferred = await paymentMethodRepository.upsertPreferredCustomerPaymentMethod(
      customerId,
      paymentMethod.paymentMethodId,
    );

    return {
      customerId,
      paymentMethodId: paymentMethod.paymentMethodId,
      methodName: paymentMethod.methodName,
      alreadyPreferred,
    };
  }
}

export const paymentMethodService = new PaymentMethodService();
