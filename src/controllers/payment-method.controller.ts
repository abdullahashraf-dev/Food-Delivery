import { Request, RequestHandler, Response } from 'express';
import { HttpStatus } from '../enums';
import { toCustomerPaymentMethodList } from '../mappers';
import { asyncHandler } from '../middlewares';
import { paymentMethodService } from '../services';
import { ok } from '../shared';

export class PaymentMethodController {
  public listPaymentMethodsForCustomer: RequestHandler = asyncHandler(
    async (req: Request, res: Response) => {
      const paymentMethods =
        await paymentMethodService.listPaymentMethodsWithPreferredOneForCustomer(
          req.customerId!,
        );

      res.status(HttpStatus.OK).json(ok(toCustomerPaymentMethodList(paymentMethods)));
    },
  );
}

export const paymentMethodController = new PaymentMethodController();
