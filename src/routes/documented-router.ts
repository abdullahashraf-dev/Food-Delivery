import { Request, Router } from 'express';
import { z } from 'zod';
import { RouteDefinition, registerRoute } from '../docs/route-registry';
import { validateRequest } from '../middlewares';

export interface DocumentedRoute extends RouteDefinition {
  headers?: z.ZodType;
  mapHeaders?: (req: Request) => unknown;
}

export const documentedRouter = (basePath: string) => {
  const router: Router = Router();

  const route = (definition: DocumentedRoute): void => {
    registerRoute({ ...definition, basePath });

    const handlers = [...(definition.middlewares ?? [])];

    if (definition.params || definition.body || definition.headers) {
      handlers.push(
        validateRequest(
          {
            params: definition.params,
            body: definition.body,
            headers: definition.headers,
          },
          definition.mapHeaders,
        ),
      );
    }

    router[definition.method](definition.path, ...handlers, definition.handler);
  };

  return { router, route };
};
