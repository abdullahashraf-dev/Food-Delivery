import { Request, Response, RequestHandler } from 'express';
import { HttpStatus } from '../enums';
import { toRestaurantOrderHistory } from '../mappers';
import { asyncHandler } from '../middlewares';
import { orderService } from '../services';
import { ok } from '../shared';

export class RestaurantController {
  public listOrders: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const { params, query } = req.validated!;
    const history = await orderService.listForRestaurant(params.restaurantId, query);

    res.status(HttpStatus.OK).json(ok(toRestaurantOrderHistory(history)));
  });
}

export const restaurantController = new RestaurantController();
