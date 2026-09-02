import { NextFunction, Request, RequestHandler, Response } from 'express';
import { z } from 'zod';
import { AppError } from '../errors';

type RequestSchemas = {
  params?: z.ZodTypeAny;
  body?: z.ZodTypeAny;
  headers?: z.ZodTypeAny;
};

export type ValidatedRequest<TParams = unknown, TBody = unknown, THeaders = unknown> = {
  params: TParams;
  body: TBody;
  headers: THeaders;
};

interface RequestWithValidated extends Request {
  validated?: ValidatedRequest;
}

export const validated = <TParams, TBody, THeaders>(
  req: Request,
): ValidatedRequest<TParams, TBody, THeaders> =>
  (req as RequestWithValidated).validated as ValidatedRequest<TParams, TBody, THeaders>;

const parseOrThrow = <T>(schema: z.ZodType<T>, data: unknown): T => {
  const result = schema.safeParse(data ?? {});

  if (result.success) {
    return result.data;
  }

  const messages = result.error.issues.map((issue) => issue.message);
  throw AppError.badRequest(messages[0] ?? 'Invalid request', messages);
};

export const validateRequest = (
  schemas: RequestSchemas,
  mapHeaders?: (req: Request) => unknown,
): RequestHandler =>
  (req: Request, _res: Response, next: NextFunction) => {
    try {
      (req as RequestWithValidated).validated = {
        params: schemas.params ? parseOrThrow(schemas.params, req.params) : undefined,
        body: schemas.body ? parseOrThrow(schemas.body, req.body) : undefined,
        headers: schemas.headers ? parseOrThrow(schemas.headers, mapHeaders?.(req)) : undefined,
      };

      next();
    } catch (error) {
      next(error);
    }
  };
