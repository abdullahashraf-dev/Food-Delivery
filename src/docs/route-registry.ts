import { RequestHandler } from 'express';
import { z } from 'zod';

export type HttpMethod = 'get' | 'post' | 'patch' | 'put' | 'delete';

export type DtoSchema = z.ZodType;

export interface HeaderParamDoc {
  name: string;
  description?: string;
  required?: boolean;
  format?: string;
}

export interface ResponseDoc {
  description: string;
  schema?: DtoSchema;
  message?: boolean;
}

export interface RouteDefinition {
  method: HttpMethod;
  path: string;
  tag: string;
  summary: string;
  description?: string;
  params?: DtoSchema;
  body?: DtoSchema;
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
