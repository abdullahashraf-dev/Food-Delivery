import { NextFunction, Request, RequestHandler, Response } from 'express';
import { AppError, AUTH_ERRORS, ORDER_ERRORS } from '../errors';

export const RESTAURANT_ID_HEADER = 'x-restaurant-id';

declare global {
  namespace Express {
    interface Request {
      restaurantId?: number;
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

export const requireOrderActor: RequestHandler = (
  req: Request,
  _res: Response,
  next: NextFunction,
) => {
  const customerId = parseId(req.header('x-customer-id'));
  const hasCustomer = req.header('x-customer-id') !== undefined;
  const hasRestaurant = req.header('x-restaurant-id') !== undefined;
  const restaurantId = parseId(req.header(RESTAURANT_ID_HEADER));

  if (hasCustomer && hasRestaurant) {
    next(AppError.badRequest(ORDER_ERRORS.AMBIGUOUS_ACTOR));
    return;
  }

  if (hasCustomer) {
    if (customerId === null) {
      next(AppError.unauthorized(AUTH_ERRORS.UNAUTHENTICATED));
      return;
    }

    req.customerId = customerId;
    next();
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

  next(AppError.unauthorized(ORDER_ERRORS.MISSING_ACTOR));
};
