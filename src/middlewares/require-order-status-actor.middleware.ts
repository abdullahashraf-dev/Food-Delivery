import { NextFunction, Request, RequestHandler, Response } from 'express';
import { AppError, AUTH_ERRORS, ORDER_ERRORS } from '../errors';
import { RESTAURANT_ID_HEADER } from './require-order-actor.middleware';

const parseId = (raw: string | undefined): number | null => {
  if (!raw) {
    return null;
  }

  const id = Number(raw);

  if (!Number.isInteger(id) || id < 1) {
    return null;
  }

  return id;
};

export const requireOrderStatusActor: RequestHandler = (
  req: Request,
  _res: Response,
  next: NextFunction,
) => {
  if (req.header('x-customer-id') !== undefined) {
    next(AppError.forbidden('Customers cannot update order status'));
    return;
  }

  const hasRestaurant = req.header(RESTAURANT_ID_HEADER) !== undefined;
  const restaurantId = parseId(req.header(RESTAURANT_ID_HEADER));

  if (hasRestaurant && restaurantId === null) {
    next(AppError.unauthorized(AUTH_ERRORS.UNAUTHENTICATED));
    return;
  }

  if (restaurantId === null) {
    next(AppError.unauthorized(ORDER_ERRORS.STATUS_MISSING_ACTOR));
    return;
  }

  req.restaurantId = restaurantId;
  next();
};
