import { Request, RequestHandler, Response } from 'express';
import { HttpStatus } from '../enums';
import { asyncHandler } from '../middlewares';
import { toOrderDetailsResponse, toOrderSummary, toRestaurantOrderHistory } from '../mappers';
import { orderService } from '../services';
import { ok } from '../shared';

export class OrderController {
  public getSummary: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const { headers } = req.validated!;
    const items = await orderService.getSummary(headers.guestToken);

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

  public cancelOrderByCustomer: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const { params, body } = req.validated!;

    const order = await orderService.cancelOrder(
      { type: 'customer', customerId: req.customerId! },
      params.orderId,
      body?.reason,
    );

    res
      .status(HttpStatus.OK)
      .json(ok(toOrderDetailsResponse(order, order.orderItems ?? []), 'Order canceled'));
  });

  public cancelOrderByRestaurant: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const { params, body } = req.validated!;

    const order = await orderService.cancelOrder(
      { type: 'restaurant', restaurantId: req.restaurantId! },
      params.orderId,
      body?.reason,
    );

    res
      .status(HttpStatus.OK)
      .json(ok(toOrderDetailsResponse(order, order.orderItems ?? []), 'Order canceled'));
  });

  public listOrders: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const { params, query } = req.validated!;
    const history = await orderService.listForRestaurant(params.restaurantId, query);

    res.status(HttpStatus.OK).json(ok(toRestaurantOrderHistory(history)));
  });
}

export const orderController = new OrderController();
