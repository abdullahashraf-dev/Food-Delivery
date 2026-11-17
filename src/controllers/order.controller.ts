import { Request, RequestHandler, Response } from 'express';
import { HttpStatus } from '../enums';
import { asyncHandler } from '../middlewares';
import { toOrderDetailsResponse, toOrderSummary } from '../mappers';
import { orderService } from '../services';
import { ok } from '../shared';

export class OrderController {
  public getSummary: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const items = await orderService.getSummary(req.customerId!);

    res.status(HttpStatus.OK).json(ok(toOrderSummary(items)));
  });

  public placeOrder: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const { order, items } = await orderService.placeOrder(req.customerId!, req.validated!.body);

    res.status(HttpStatus.CREATED).json(ok(toOrderDetailsResponse(order, items), 'Order placed'));
  });

  public getOrderDetails: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const order = await orderService.getOrderDetails(
      req.customerId!,
      req.validated!.params.orderId,
    );

    res
      .status(HttpStatus.OK)
      .json(ok(toOrderDetailsResponse(order, order.orderItems ?? []), 'Order details'));
  });
}

export const orderController = new OrderController();
