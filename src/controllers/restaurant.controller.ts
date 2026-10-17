import { Request, Response, RequestHandler } from 'express';
import { HttpStatus } from '../enums';
import { toOrderDetailsResponse, toOrderItemInputs, toRestaurantOrderHistory } from '../mappers';
import { asyncHandler } from '../middlewares';
import { restaurantOrderService } from '../services';
import { ok } from '../shared';

export class RestaurantController {
  public listOrders: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const { params, query } = req.validated!;
    const history = await restaurantOrderService.listOrders(params.restaurantId, query);

    res.status(HttpStatus.OK).json(ok(toRestaurantOrderHistory(history)));
  });

  public cancelOrder: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const { params, body } = req.validated!;
    const order = await restaurantOrderService.cancelOrder(params.restaurantId, params.orderId, body?.reason);

    res
      .status(HttpStatus.OK)
      .json(ok(toOrderDetailsResponse(order, toOrderItemInputs(order.orderItems)), 'Order canceled'));
  });

  public updateOrderStatus: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const { params, body } = req.validated!;
    const order = await restaurantOrderService.updateOrderStatus(
      params.restaurantId,
      params.orderId,
      body.status,
    );

    res
      .status(HttpStatus.OK)
      .json(
        ok(toOrderDetailsResponse(order, toOrderItemInputs(order.orderItems)), 'Order status updated'),
      );
  });
}

export const restaurantController = new RestaurantController();
