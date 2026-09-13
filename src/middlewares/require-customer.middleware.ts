import { NextFunction, Request, RequestHandler, Response } from 'express';
import { AppError, AUTH_ERRORS } from '../errors';

export const CUSTOMER_ID_HEADER = 'x-customer-id';

declare global {
  namespace Express {
    interface Request {
      customerId?: number;
    }
  }
}

const parseCustomerId = (raw: string | undefined): number | null => {
  if (!raw) {
    return null;
  }

  const customerId = Number(raw);

  if (!Number.isInteger(customerId) || customerId < 1) {
    return null;
  }

  return customerId;
};

export const requireCustomerHeader: RequestHandler = (
  req: Request,
  _res: Response,
  next: NextFunction,
) => {
  const customerId = parseCustomerId(req.header(CUSTOMER_ID_HEADER));

  if (customerId === null) {
    next(AppError.unauthorized(AUTH_ERRORS.UNAUTHENTICATED));
    return;
  }

  req.customerId = customerId;
  next();
};
