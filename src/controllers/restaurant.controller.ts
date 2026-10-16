import { Request, Response, RequestHandler } from 'express';
import { HttpStatus } from '../enums';
import { toOrderDetailsResponse, toRestaurantOrderHistory } from '../mappers';
import { asyncHandler } from '../middlewares';
import { orderService, restaurantService } from '../services';
import { ok } from '../shared';

export class RestaurantController {
  public listOrders: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const { params, query } = req.validated!;
    const history = await orderService.listForRestaurant(params.restaurantId, query);

    res.status(HttpStatus.OK).json(ok(toRestaurantOrderHistory(history)));
  });

  public cancelOrder: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const { params, body } = req.validated!;

    const order = await restaurantService.cancelOrder(
      req.restaurantId!,
      params.orderId,
      body?.reason,
    );

    res
      .status(HttpStatus.OK)
      .json(ok(toOrderDetailsResponse(order, order.orderItems ?? []), 'Order canceled'));
  });
}

export const restaurantController = new RestaurantController();
