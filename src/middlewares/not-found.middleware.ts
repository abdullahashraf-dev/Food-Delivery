import { Request, Response, NextFunction } from 'express';
import { AppError } from '../errors';

export const notFoundMiddleware = (req: Request, _res: Response, next: NextFunction): void => {
  next(AppError.notFound(`Route ${req.method} ${req.originalUrl} not found`));
};
