import { Request, RequestHandler, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { asyncHandler } from '../middlewares';
import { orderService } from '../services';
import { ok } from '../shared';

export class OrderController {
  public placeOrder: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const data = await orderService.placeOrder(req.customerId!, req.validated!.body);

    res.status(StatusCodes.CREATED).json(ok(data, 'Order placed'));
  });
}

export const orderController = new OrderController();
