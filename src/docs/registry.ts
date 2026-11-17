import { OpenAPIRegistry } from '@asteasolutions/zod-to-openapi';
import './extend-zod';

export const registry = new OpenAPIRegistry();

export const CUSTOMER_BEARER_SECURITY = [{ bearerAuth: [] }];
export const RESTAURANT_BEARER_SECURITY = [{ bearerAuth: [] }];
export const ADMIN_BEARER_SECURITY = [{ bearerAuth: [] }];
export const PUBLIC_ROUTE_SECURITY: [] = [];

registry.registerComponent('securitySchemes', 'bearerAuth', {
  type: 'http',
  scheme: 'bearer',
  bearerFormat: 'JWT',
});
