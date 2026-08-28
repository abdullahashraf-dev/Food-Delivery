import { RequestHandler } from 'express';

export type HttpMethod = 'get' | 'post' | 'patch' | 'put' | 'delete';

export type DtoClass = new () => object;

export interface HeaderParamDoc {
  name: string;
  description?: string;
  required?: boolean;
  format?: string;
}

export interface ResponseDoc {
  description: string;
  schema?: DtoClass;
  message?: boolean;
}

export interface RouteDefinition {
  method: HttpMethod;
  path: string;
  tag: string;
  summary: string;
  description?: string;
  params?: DtoClass;
  body?: DtoClass;
  headerParams?: HeaderParamDoc[];
  responses: Record<number, ResponseDoc>;
  handler: RequestHandler;
  middlewares?: RequestHandler[];
}

export interface RegisteredRoute extends RouteDefinition {
  basePath: string;
}

const routes: RegisteredRoute[] = [];

export const registerRoute = (route: RegisteredRoute): void => {
  routes.push(route);
};

export const getRegisteredRoutes = (): readonly RegisteredRoute[] => routes;

export const getReferencedDtos = (): DtoClass[] => {
  const seen = new Set<DtoClass>();

  for (const route of routes) {
    if (route.body) {
      seen.add(route.body);
    }

    for (const response of Object.values(route.responses)) {
      if (response.schema) {
        seen.add(response.schema);
      }
    }
  }

  return [...seen];
};
