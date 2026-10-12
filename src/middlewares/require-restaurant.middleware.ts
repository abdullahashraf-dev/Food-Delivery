import { NextFunction, Request, RequestHandler, Response } from 'express';
import { AppError, AUTH_ERRORS } from '../errors';

export const RESTAURANT_ID_HEADER = 'x-restaurant-id';

declare global {
  namespace Express {
    interface Request {
      restaurantId?: number;
    }
  }
}

const parseRestaurantId = (raw: string | undefined): number | null => {
  if (!raw) {
    return null;
  }

  const restaurantId = Number(raw);

  if (!Number.isInteger(restaurantId) || restaurantId < 1) {
    return null;
  }

  return restaurantId;
};

export const requireRestaurantHeader: RequestHandler = (
  req: Request,
  _res: Response,
  next: NextFunction,
) => {
  const restaurantId = parseRestaurantId(req.header(RESTAURANT_ID_HEADER));

  if (restaurantId === null) {
    next(AppError.unauthorized(AUTH_ERRORS.UNAUTHENTICATED));
    return;
  }

  req.restaurantId = restaurantId;
  next();
};
