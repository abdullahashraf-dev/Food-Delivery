import { NextFunction, Request, RequestHandler, Response } from 'express';
import { AppError, AUTH_ERRORS } from '../errors';
import { adminAuthService, isAdminJwtRole } from '../services/admin-auth.service';
import { parseBearerToken, parseUserIdFromSub, verifyAccessToken } from '../shared/jwt';
import { asyncHandler } from './async-handler.middleware';

const getAdminAccessUserId = (header: string | undefined): number => {
  const token = parseBearerToken(header);

  if (!token) {
    throw AppError.unauthorized(AUTH_ERRORS.UNAUTHENTICATED);
  }

  try {
    const payload = verifyAccessToken(token);

    if (!isAdminJwtRole(payload.role)) {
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

export const requireAdminAuth: RequestHandler = asyncHandler(
  async (req: Request, _res: Response, next: NextFunction) => {
    const userId = getAdminAccessUserId(req.header('authorization'));
    await adminAuthService.getAdminByUserId(userId);

    req.userId = userId;
    next();
  },
);
