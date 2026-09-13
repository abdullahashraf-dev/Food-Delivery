import { Request, RequestHandler, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { asyncHandler } from '../middlewares';
import { toOrderDetailsResponse } from '../mappers';
import { orderService } from '../services';
import { ok } from '../shared';

export class OrderController {
  public placeOrder: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const { order, items } = await orderService.placeOrder(req.customerId!, req.validated!.body);

    res.status(StatusCodes.CREATED).json(ok(toOrderDetailsResponse(order, items), 'Order placed'));
  });

  public getOrderDetails: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const order = await orderService.getOrderDetails(
      req.customerId!,
      req.validated!.params.orderId,
    );

    res
      .status(StatusCodes.OK)
      .json(ok(toOrderDetailsResponse(order, order.orderItems ?? []), 'Order details'));
  });
}

export const orderController = new OrderController();
