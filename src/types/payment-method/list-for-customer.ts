export interface CustomerPaymentMethodListItem {
  paymentMethodId: number;
  methodName: string;
  description: string | null;
  iconUrl: string | null;
  sortOrder: number | null;
  isPreferred: boolean;
}

export interface ListPaymentMethodsForCustomerResult {
  customerId: number;
  paymentMethods: CustomerPaymentMethodListItem[];
}
