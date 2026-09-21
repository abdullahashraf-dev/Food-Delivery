import { Router } from 'express';
import { customerController } from '../controllers';
import { registry } from '../docs/registry';
import {
  CustomerIdOpenApiHeaders,
  CustomerOrderHistoryQueryDto,
  CustomerOrderHistoryResponseDto,
  ErrorResponseDto,
  successResponse,
} from '../dtos';
import { requireCustomerHeader, validateRequest } from '../middlewares';

const customerRoutes = Router();

registry.registerPath({
  method: 'get',
  path: '/customers/orders',
  tags: ['Customer'],
  summary: 'Customer order history',
  description:
    'Returns a paginated list of past orders for the authenticated customer, newest first. Requires the x-customer-id header.',
  request: {
    headers: CustomerIdOpenApiHeaders,
    query: CustomerOrderHistoryQueryDto,
  },
  responses: {
    200: {
      description: 'Paginated customer order history',
      content: { 'application/json': { schema: successResponse(CustomerOrderHistoryResponseDto) } },
    },
    400: {
      description: 'Invalid query parameters',
      content: { 'application/json': { schema: ErrorResponseDto } },
    },
    401: {
      description: 'Authentication required',
      content: { 'application/json': { schema: ErrorResponseDto } },
    },
  },
});

customerRoutes.get(
  '/orders',
  requireCustomerHeader,
  validateRequest({ query: CustomerOrderHistoryQueryDto }),
  customerController.listCustomerOrders,
);

export { customerRoutes };
