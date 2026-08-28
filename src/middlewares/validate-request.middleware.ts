import { plainToInstance } from 'class-transformer';
import { validateSync, ValidationError } from 'class-validator';
import { NextFunction, Request, RequestHandler, Response } from 'express';
import { AppError } from '../errors';

type Ctor<T> = new () => T;

export interface ValidationSchema<TParams, TBody, THeaders> {
  params?: Ctor<TParams>;
  body?: Ctor<TBody>;
  headers?: Ctor<THeaders>;
}

export interface ValidatedRequest<TParams = unknown, TBody = unknown, THeaders = unknown> {
  params: TParams;
  body: TBody;
  headers: THeaders;
}

interface RequestWithValidated extends Request {
  validated?: ValidatedRequest;
}


export const validated = <TParams, TBody, THeaders>(
  req: Request,
): ValidatedRequest<TParams, TBody, THeaders> =>
  (req as RequestWithValidated).validated as ValidatedRequest<TParams, TBody, THeaders>;

const toInstance = <T extends object>(type: Ctor<T>, payload: unknown): T =>
  plainToInstance(type, payload ?? {}, { enableImplicitConversion: false });

const collectMessages = (errors: ValidationError[]): string[] =>
  errors.flatMap((error) => [
    ...Object.values(error.constraints ?? {}),
    ...collectMessages(error.children ?? []),
  ]);

const assertValid = <T extends object>(instance: T): void => {
  const errors = validateSync(instance, {
    whitelist: true,
    forbidUnknownValues: true,
  });

  if (errors.length === 0) {
    return;
  }

  const messages = collectMessages(errors);
  throw AppError.badRequest(messages[0] ?? 'Invalid request', messages);
};

const buildSection = <T extends object>(
  type: Ctor<T> | undefined,
  payload: unknown,
): T | undefined => {
  if (!type) {
    return undefined;
  }

  const instance = toInstance(type, payload);
  assertValid(instance);

  return instance;
};

export const validateRequest =
  <TParams extends object, TBody extends object, THeaders extends object>(
    schema: ValidationSchema<TParams, TBody, THeaders>,
    mapHeaders?: (req: Request) => unknown,
  ): RequestHandler =>
    (req: Request, _res: Response, next: NextFunction) => {
      try {
        (req as RequestWithValidated).validated = {
          params: buildSection(schema.params, req.params),
          body: buildSection(schema.body, req.body),
          headers: buildSection(schema.headers, mapHeaders?.(req)),
        };

        next();
      } catch (error) {
        next(error);
      }
    };
