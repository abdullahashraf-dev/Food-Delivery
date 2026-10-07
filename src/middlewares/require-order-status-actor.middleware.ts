import { NextFunction, Request, RequestHandler, Response } from 'express';
import { AppError, AUTH_ERRORS, ORDER_ERRORS } from '../errors';

export const RESTAURANT_ID_HEADER = 'x-restaurant-id';
export const DRIVER_ID_HEADER = 'x-driver-id';

declare global {
  namespace Express {
    interface Request {
      driverId?: number;
    }
  }
}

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
  const hasCustomer = req.header('x-customer-id') !== undefined;
  const hasRestaurant = req.header(RESTAURANT_ID_HEADER) !== undefined;
  const hasDriver = req.header(DRIVER_ID_HEADER) !== undefined;
  const restaurantId = parseId(req.header(RESTAURANT_ID_HEADER));
  const driverId = parseId(req.header(DRIVER_ID_HEADER));

  if (hasCustomer) {
    next(AppError.forbidden('Customers cannot update order status'));
    return;
  }

  if (hasRestaurant && hasDriver) {
    next(AppError.badRequest(ORDER_ERRORS.STATUS_AMBIGUOUS_ACTOR));
    return;
  }

  if (!hasRestaurant && !hasDriver) {
    next(AppError.unauthorized(ORDER_ERRORS.STATUS_MISSING_ACTOR));
    return;
  }

  if (hasRestaurant) {
    if (restaurantId === null) {
      next(AppError.unauthorized(AUTH_ERRORS.UNAUTHENTICATED));
      return;
    }

    req.restaurantId = restaurantId;
    next();
    return;
  }

  if (driverId === null) {
    next(AppError.unauthorized(AUTH_ERRORS.UNAUTHENTICATED));
    return;
  }

  req.driverId = driverId;
  next();
};
