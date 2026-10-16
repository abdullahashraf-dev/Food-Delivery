import { Request, RequestHandler, Response } from 'express';
import { HttpStatus } from '../enums';
import { toCustomerOrderHistory, toDeactivateAccount, toOrderDetailsResponse, toSetPreferredPaymentMethod } from '../mappers';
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

  public cancelOrder: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const { params, body } = req.validated!;

    const order = await customerService.cancelOrder(req.customerId!, params.orderId, body?.reason);

    res
      .status(HttpStatus.OK)
      .json(ok(toOrderDetailsResponse(order, order.orderItems ?? []), 'Order canceled'));
  });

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
