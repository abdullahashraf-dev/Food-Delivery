export interface SetPreferredPaymentMethodResult {
  customerId: number;
  paymentMethodId: number;
  methodName: string;
  alreadyPreferred: boolean;
}
