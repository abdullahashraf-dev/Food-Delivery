import { Request, RequestHandler, Response } from 'express';
import { HttpStatus } from '../enums';
import {
  toCustomerOrderHistory,
  toCustomerProfile,
  toDeactivateAccount,
  toMenuDetailResponse,
  toMenuItemSearchResponse,
  toRecommendedRestaurantsResponse,
  toRestaurantSearchResponse,
  toTopRatedRestaurantsResponse,
  toOrderDetailsResponse,
  toOrderItemInputs,
  toOrderRating,
  toSetPreferredPaymentMethod,
  toTrackOrderStatus,
} from '../mappers';
import { asyncHandler } from '../middlewares';
import { customerRestaurantService, customerService } from '../services';
import { ok } from '../shared';

export class CustomerController {
  public getCustomerOrders: RequestHandler = asyncHandler(
    async (req: Request, res: Response) => {
      const customerOrders = await customerService.getCustomerOrders(
        req.customerId!,
        req.validated!.query,
      );

      res.status(HttpStatus.OK).json(ok(toCustomerOrderHistory(customerOrders)));
    },
  );

  public cancelOrder: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const { params, body } = req.validated!;
    const order = await customerService.cancelOrder(req.customerId!, params.orderId, body?.reason);

    res
      .status(HttpStatus.OK)
      .json(ok(toOrderDetailsResponse(order, toOrderItemInputs(order.orderItems)), 'Order canceled'));
  });

  public trackOrder: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const order = await customerService.trackOrder(req.customerId!, req.validated!.params.orderId);

    res.status(HttpStatus.OK).json(ok(toTrackOrderStatus(order)));
  });

  public rateDeliveredOrder: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const { params, body } = req.validated!;
    const rating = await customerService.rateDeliveredOrder(req.customerId!, req.userId!, {
      orderId: params.orderId,
      rating: body.rating,
      comment: body.comment,
    });

    res.status(HttpStatus.CREATED).json(ok(toOrderRating(rating), 'Order rated'));
  });

  public getProfile: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const profile = await customerService.getProfile(req.customerId!);

    res.status(HttpStatus.OK).json(ok(toCustomerProfile(profile)));
  });

  public updateProfile: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const profile = await customerService.updateProfile(req.customerId!, req.validated!.body);

    res.status(HttpStatus.OK).json(ok(toCustomerProfile(profile), 'Profile updated'));
  });

  public deactivateAccount: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const account = await customerService.deactivateAccount(req.customerId!, req.userId!);

    res.status(HttpStatus.OK).json(ok(toDeactivateAccount(account)));
  });

  public viewEnabledMenu: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const menu = await customerRestaurantService.getEnabledMenu(req.validated!.params.restaurantId);

    res.status(HttpStatus.OK).json(ok(toMenuDetailResponse(menu)));
  });

  public getRecommendedRestaurants: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const result = await customerRestaurantService.getRecommendedRestaurants(req.validated!.query);

    res.status(HttpStatus.OK).json(ok(toRecommendedRestaurantsResponse(result)));
  });

  public getTopRatedRestaurants: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const result = await customerRestaurantService.getTopRatedRestaurants(req.validated!.query);

    res.status(HttpStatus.OK).json(ok(toTopRatedRestaurantsResponse(result)));
  });

  public searchRestaurants: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const result = await customerRestaurantService.searchRestaurants(req.validated!.query);

    res.status(HttpStatus.OK).json(ok(toRestaurantSearchResponse(result)));
  });

  public searchMenuItems: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const { params, query } = req.validated!;
    const result = await customerRestaurantService.searchMenuItems({
      restaurantId: params.restaurantId,
      name: query.name,
      page: query.page,
      limit: query.limit,
    });

    res.status(HttpStatus.OK).json(ok(toMenuItemSearchResponse(result)));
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
