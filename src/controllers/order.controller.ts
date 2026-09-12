import { Request, Response, RequestHandler } from 'express';
import { HttpStatus } from '../enums';
import { toOrderSummary } from '../mappers';
import { Request, RequestHandler, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { asyncHandler } from '../middlewares';
import { orderService } from '../services';
import { ok } from '../shared';

export class OrderController {
  public getSummary: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const { headers } = req.validated!;
    const items = await orderService.getSummary(headers.guestToken);

    res.status(HttpStatus.OK).json(ok(toOrderSummary(items)));
  public placeOrder: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const data = await orderService.placeOrder(req.customerId!, req.validated!.body);

    res.status(StatusCodes.CREATED).json(ok(data, 'Order placed'));
  });
}

export const orderController = new OrderController();
