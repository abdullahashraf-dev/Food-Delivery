import { env } from '../config';

const messageResponse = {
  type: 'object',
  properties: {
    success: { type: 'boolean', example: true },
    message: { type: 'string', example: 'Success' },
    data: {
      type: 'object',
      properties: {
        message: { type: 'string' },
      },
      required: ['message'],
    },
  },
  required: ['success', 'message', 'data'],
} as const;

export const openApiDocument = {
  openapi: '3.0.3',
  info: {
    title: 'Food Delivery API',
    version: '1.0.0',
    description: 'Food delivery API. Cart endpoints are stubs and return a message only.',
  },
  servers: [
    {
      url: env.apiPrefix,
      description: 'Current API prefix',
    },
  ],
  tags: [
    { name: 'Health', description: 'Process and database health' },
    { name: 'Cart', description: 'Shopping cart' },
  ],
  paths: {
    '/health': {
      get: {
        tags: ['Health'],
        summary: 'Liveness',
        description: 'Process is up.',
        responses: {
          '200': {
            description: 'Service is alive',
          },
        },
      },
    },
    '/health/ready': {
      get: {
        tags: ['Health'],
        summary: 'Readiness',
        description: 'Process and database are ready.',
        responses: {
          '200': {
            description: 'Service is ready',
          },
          '503': {
            description: 'Database is down',
          },
        },
      },
    },
    '/cart': {
      get: {
        tags: ['Cart'],
        summary: 'View cart',
        responses: {
          '200': {
            description: 'Cart contents (stub)',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/MessageResponse' },
                example: {
                  success: true,
                  message: 'Success',
                  data: { message: 'View cart' },
                },
              },
            },
          },
        },
      },
      delete: {
        tags: ['Cart'],
        summary: 'Clear cart',
        responses: {
          '200': {
            description: 'Cart cleared (stub)',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/MessageResponse' },
                example: {
                  success: true,
                  message: 'Success',
                  data: { message: 'Clear cart' },
                },
              },
            },
          },
        },
      },
    },
    '/cart/items': {
      post: {
        tags: ['Cart'],
        summary: 'Add item to cart',
        responses: {
          '200': {
            description: 'Item added (stub)',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/MessageResponse' },
                example: {
                  success: true,
                  message: 'Success',
                  data: { message: 'Add item to cart' },
                },
              },
            },
          },
        },
      },
    },
    '/cart/items/{id}': {
      patch: {
        tags: ['Cart'],
        summary: 'Edit cart item',
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'integer' },
            description: 'Cart item id',
          },
        ],
        responses: {
          '200': {
            description: 'Item updated (stub)',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/MessageResponse' },
                example: {
                  success: true,
                  message: 'Success',
                  data: { message: 'Edit item in cart' },
                },
              },
            },
          },
        },
      },
      delete: {
        tags: ['Cart'],
        summary: 'Remove item from cart',
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'integer' },
            description: 'Cart item id',
          },
        ],
        responses: {
          '200': {
            description: 'Item removed (stub)',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/MessageResponse' },
                example: {
                  success: true,
                  message: 'Success',
                  data: { message: 'Remove item from cart' },
                },
              },
            },
          },
        },
      },
    },
  },
  components: {
    schemas: {
      MessageResponse: messageResponse,
    },
  },
};
