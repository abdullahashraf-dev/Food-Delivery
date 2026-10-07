import { Request, Response, NextFunction } from 'express';
import { env } from '../config';
import { HttpStatus } from '../enums';
import { AppError } from '../errors';
import { fail } from '../shared/api-response';
import { logger } from '../shared/logger';

export const errorHandlerMiddleware = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  if (err instanceof AppError) {
    if (!err.isOperational) {
      logger.error(err);
    }

    res.status(err.statusCode).json(fail(err.message, err.details));
    return;
  }

  const httpError = err as {
    status?: number;
    statusCode?: number;
    type?: string;
    expose?: boolean;
  };
  const httpStatus = httpError.statusCode ?? httpError.status;

  if (
    typeof httpStatus === 'number' &&
    httpStatus >= 400 &&
    httpStatus < 500 &&
    (httpError.expose === undefined || httpError.expose)
  ) {
    res.status(httpStatus).json(fail(getErrorMessage(err)));
    return;
  }

  logger.error(err);

  const message = env.isProduction ? 'Internal server error' : getErrorMessage(err);
  res.status(HttpStatus.INTERNAL_SERVER_ERROR).json(fail(message));
};

function getErrorMessage(err: unknown): string {
  if (err instanceof Error) {
    return err.message;
  }

  return 'Internal server error';
}
