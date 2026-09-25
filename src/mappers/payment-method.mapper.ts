import {
  CustomerPaymentMethodItemDto,
  ListPaymentMethodsForCustomerResponseDto,
} from '../dtos';
import {
  CustomerPaymentMethodListItem,
  ListPaymentMethodsForCustomerResult,
} from '../types/payment-method';

const toCustomerPaymentMethodItem = (
  method: CustomerPaymentMethodListItem,
): CustomerPaymentMethodItemDto => ({
  paymentMethodId: method.paymentMethodId,
  methodName: method.methodName,
  description: method.description,
  iconUrl: method.iconUrl,
  sortOrder: method.sortOrder,
  isPreferred: method.isPreferred,
});

export const toCustomerPaymentMethodList = (
  input: ListPaymentMethodsForCustomerResult,
): ListPaymentMethodsForCustomerResponseDto => ({
  customerId: input.customerId,
  paymentMethods: input.paymentMethods.map(toCustomerPaymentMethodItem),
});
