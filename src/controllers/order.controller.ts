import { Request, Response, RequestHandler } from 'express';
import { HttpStatus } from '../enums';
import { toOrderSummary } from '../mappers';
import { asyncHandler } from '../middlewares';
import { orderService } from '../services';
import { ok } from '../shared';

export class OrderController {
  public getSummary: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const { headers } = req.validated!;
    const items = await orderService.getSummary(headers.guestToken);

    res.status(HttpStatus.OK).json(ok(toOrderSummary(items)));
  });
}

export const orderController = new OrderController();
