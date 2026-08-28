import { env } from '../config';
import { buildPaths } from './path-builder';
import { getReferencedDtos } from './route-registry';
import { buildComponentSchemas } from './schema-generator';

const successEnvelope = {
  type: 'object',
  properties: {
    success: { type: 'boolean', example: true },
    message: { type: 'string', example: 'Success' },
    data: { type: 'object' },
  },
  required: ['success', 'message', 'data'],
} as const;

const messageResponse = {
  type: 'object',
  properties: {
    success: { type: 'boolean', example: true },
    message: { type: 'string', example: 'Success' },
    data: {
      type: 'object',
      properties: { message: { type: 'string' } },
      required: ['message'],
    },
  },
  required: ['success', 'message', 'data'],
} as const;

const errorResponse = {
  type: 'object',
  properties: {
    success: { type: 'boolean', example: false },
    message: { type: 'string', example: 'Item not in cart' },
    details: { type: 'array', items: { type: 'string' } },
  },
  required: ['success', 'message'],
} as const;

export const buildOpenApiDocument = () => ({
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
  ],
  paths: buildPaths(),
  components: {
    schemas: {
      SuccessEnvelope: successEnvelope,
      MessageResponse: messageResponse,
      ErrorResponse: errorResponse,
      ...buildComponentSchemas(getReferencedDtos()),
    },
  },
});
