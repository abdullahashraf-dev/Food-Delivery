import { OpenApiGeneratorV3 } from '@asteasolutions/zod-to-openapi';
import { env } from '../config';
import { CUSTOMER_BEARER_SECURITY, registry } from './registry';

export const buildOpenApiDocument = () =>
  new OpenApiGeneratorV3(registry.definitions).generateDocument({
    openapi: '3.0.3',
    info: {
      title: 'Food Delivery API',
      version: '1.0.0',
      description:
        'Food delivery API. Customer endpoints require a Bearer access token from login or verify-phone. Restaurant management endpoints require a restaurant admin token from /restaurants/login. Use Authorize in Swagger, then try those routes.',
    },
    servers: [{ url: env.apiPrefix, description: 'Current API prefix' }],
    security: CUSTOMER_BEARER_SECURITY,
    tags: [
      { name: 'Health', description: 'Process and database health' },
      { name: 'Auth', description: 'Customer registration, verification, and login' },
      { name: 'Restaurant Auth', description: 'Restaurant admin login, refresh, and logout' },
      { name: 'Addresses', description: 'Customer delivery addresses' },
      { name: 'Cart', description: 'Shopping cart' },
      { name: 'Order', description: 'Customer orders' },
      { name: 'Restaurant & Menu Management', description: 'Register restaurants and create their menus' },
    ],
  });
