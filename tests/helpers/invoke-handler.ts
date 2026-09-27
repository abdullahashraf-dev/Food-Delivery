import type { Request, RequestHandler, Response } from 'express';

export type HandlerResult = {
  statusCode: number;
  body: unknown;
};

export const invokeHandler = async (
  handler: RequestHandler,
  req: Partial<Request>,
): Promise<HandlerResult> =>
  new Promise((resolve, reject) => {
    let statusCode = 200;

    const res = {
      status(code: number) {
        statusCode = code;
        return this;
      },
      json(body: unknown) {
        resolve({ statusCode, body });
        return this;
      },
    };

    handler(req as Request, res as unknown as Response, (error?: unknown) => {
      if (error) {
        reject(error);
        return;
      }

      reject(new Error('Handler finished without a response'));
    });
  });
