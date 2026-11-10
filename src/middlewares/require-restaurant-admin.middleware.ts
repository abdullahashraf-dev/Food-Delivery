import { NextFunction, Request, RequestHandler, Response } from 'express';
import { RoleName } from '../enums';
import { AppError, AUTH_ERRORS } from '../errors';
import { restaurantAuthService } from '../services/restaurant-auth.service';
import { parseBearerToken, parseUserIdFromSub, verifyAccessToken } from '../shared/jwt';
import { asyncHandler } from './async-handler.middleware';

const getRestaurantAdminAccessUserId = (header: string | undefined): number => {
  const token = parseBearerToken(header);

  if (!token) {
    throw AppError.unauthorized(AUTH_ERRORS.UNAUTHENTICATED);
  }

  try {
    const payload = verifyAccessToken(token);

    if (payload.role !== RoleName.RESTAURANT_ADMIN) {
      throw AppError.unauthorized(AUTH_ERRORS.UNAUTHENTICATED);
    }

    return parseUserIdFromSub(payload.sub);
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }

    throw AppError.unauthorized(AUTH_ERRORS.UNAUTHENTICATED);
  }
};

export const requireRestaurantAdminAuth: RequestHandler = asyncHandler(
  async (req: Request, _res: Response, next: NextFunction) => {
    const userId = getRestaurantAdminAccessUserId(req.header('authorization'));
    await restaurantAuthService.getRestaurantAdminByUserId(userId);

    req.userId = userId;
    next();
  },
);
