import { NextFunction, Request, RequestHandler, Response } from 'express';
import { RoleName } from '../enums';
import { AppError, AUTH_ERRORS } from '../errors';
import { customerService } from '../services/customer.service';
import { parseUserIdFromSub, verifyAccessToken } from '../shared/jwt';
import { asyncHandler } from './async-handler.middleware';

declare global {
  namespace Express {
    interface Request {
      userId?: number;
      customerId?: number;
    }
  }
}

const parseBearerToken = (header: string | undefined): string | null => {
  if (!header) {
    return null;
  }

  const match = /^Bearer\s+(\S+)$/i.exec(header.trim());

  return match?.[1] ?? null;
};

const getCustomerAccessUserId = (header: string | undefined): number => {
  const token = parseBearerToken(header);

  if (!token) {
    throw AppError.unauthorized(AUTH_ERRORS.UNAUTHENTICATED);
  }

  try {
    const payload = verifyAccessToken(token);

    if (payload.role !== RoleName.CUSTOMER) {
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

export const requireCustomerAuth: RequestHandler = asyncHandler(
  async (req: Request, _res: Response, next: NextFunction) => {
    const userId = getCustomerAccessUserId(req.header('authorization'));
    const customer = await customerService.getActiveCustomer({ userId });

    req.userId = userId;
    req.customerId = customer.customerId;
    next();
  },
);
