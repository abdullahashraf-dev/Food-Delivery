import { OpenApiGeneratorV3 } from '@asteasolutions/zod-to-openapi';
import { env } from '../config';
import { registry } from './registry';

export const buildOpenApiDocument = () =>
  new OpenApiGeneratorV3(registry.definitions).generateDocument({
    openapi: '3.0.3',
    info: {
      title: 'Food Delivery API',
      version: '1.0.0',
      description: 'Food delivery API.',
    },
    servers: [{ url: env.apiPrefix, description: 'Current API prefix' }],
    tags: [
      { name: 'Health', description: 'Process and database health' },
      { name: 'Cart', description: 'Shopping cart' },
      { name: 'Orders', description: 'Checkout and orders' },
      { name: 'Restaurants', description: 'Restaurant dashboard' },
      { name: 'Order', description: 'Customer orders' },
    ],
  });
