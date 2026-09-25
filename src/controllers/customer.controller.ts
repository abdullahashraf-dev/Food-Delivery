import { Request, RequestHandler, Response } from 'express';
import { HttpStatus } from '../enums';
import { toCustomerOrderHistory, toSetPreferredPaymentMethod } from '../mappers';
import { asyncHandler } from '../middlewares';
import { customerService } from '../services';
import { ok } from '../shared';

export class CustomerController {
  public listCustomerOrders: RequestHandler = asyncHandler(
    async (req: Request, res: Response) => {
      const history = await customerService.listCustomerOrders(req.customerId!, req.validated!.query);

      res.status(HttpStatus.OK).json(ok(toCustomerOrderHistory(history)));
    },
  );

  public setPreferredPaymentMethod: RequestHandler = asyncHandler(
    async (req: Request, res: Response) => {
      const preferred = await customerService.setCustomerPreferredPaymentMethod(
        req.customerId!,
        req.validated!.body.paymentMethodId,
      );

      res.status(HttpStatus.OK).json(ok(toSetPreferredPaymentMethod(preferred)));
    },
  );
}

export const customerController = new CustomerController();
