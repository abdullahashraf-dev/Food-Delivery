import { Request, RequestHandler, Response } from 'express';
import { HttpStatus } from '../enums';
import { toCustomerOrderHistory, toDeactivateAccount, toSetPreferredPaymentMethod, toTrackOrderStatus } from '../mappers';
import { asyncHandler } from '../middlewares';
import { customerService } from '../services';
import { ok } from '../shared';

export class CustomerController {
  public getCustomerOrders: RequestHandler = asyncHandler(
    async (req: Request, res: Response) => {
      const customerOrders = await customerService.getCustomerOrders(req.customerId!, req.validated!.query);

      res.status(HttpStatus.OK).json(ok(toCustomerOrderHistory(customerOrders)));
    },
  );

  public trackOrderStatus: RequestHandler = asyncHandler(
    async (req: Request, res: Response) => {
      const order = await customerService.trackOrderStatus(
        req.customerId!,
        req.validated!.params.orderId,
      );

      res.status(HttpStatus.OK).json(ok(toTrackOrderStatus(order)));
    },
  );

  public deactivateAccount: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const account = await customerService.deactivateAccount(req.customerId!);

    res.status(HttpStatus.OK).json(ok(toDeactivateAccount(account)));
  });

  public setCustomerPreferredPaymentMethod: RequestHandler = asyncHandler(
    async (req: Request, res: Response) => {
      const preferredPaymentMethod = await customerService.setCustomerPreferredPaymentMethod(
        req.customerId!,
        req.validated!.body.paymentMethodId,
      );

      res.status(HttpStatus.OK).json(ok(toSetPreferredPaymentMethod(preferredPaymentMethod)));
    },
  );
}

export const customerController = new CustomerController();
