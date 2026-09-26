import { Router } from 'express';
import { customerController } from '../controllers';
import { registry } from '../docs/registry';
import {
  CustomerIdOpenApiHeaders,
  CustomerOrderHistoryQueryDto,
  CustomerOrderHistoryResponseDto,
  DeactivateAccountResponseDto,
  ErrorResponseDto,
  SetPreferredPaymentMethodDto,
  SetPreferredPaymentMethodResponseDto,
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
    403: {
      description: 'Account is deactivated',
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

registry.registerPath({
  method: 'put',
  path: '/customers/preferred-payment-method',
  tags: ['Customer'],
  summary: 'Set preferred payment method',
  description:
    'Sets the authenticated customer default payment method. Creates the preferred row if none exists, leaves it unchanged if it is already the same method, or replaces it if it is different. Requires the x-customer-id header.',
  request: {
    headers: CustomerIdOpenApiHeaders,
    body: {
      required: true,
      content: { 'application/json': { schema: SetPreferredPaymentMethodDto } },
    },
  },
  responses: {
    200: {
      description: 'Preferred payment method set or already preferred',
      content: {
        'application/json': { schema: successResponse(SetPreferredPaymentMethodResponseDto) },
      },
    },
    400: {
      description: 'Invalid request body',
      content: { 'application/json': { schema: ErrorResponseDto } },
    },
    401: {
      description: 'Authentication required',
      content: { 'application/json': { schema: ErrorResponseDto } },
    },
    403: {
      description: 'Account is deactivated',
      content: { 'application/json': { schema: ErrorResponseDto } },
    },
    404: {
      description: 'Payment method not found or inactive',
      content: { 'application/json': { schema: ErrorResponseDto } },
    },
  },
});

registry.registerPath({
  method: 'post',
  path: '/customers/deactivate',
  tags: ['Customer'],
  summary: 'Deactivate customer account',
  description:
    'Turns off the authenticated customer account. Clears the cart and keeps orders, addresses, and payment history. An account that is already off returns success. An order in progress returns 409. Requires the x-customer-id header.',
  request: {
    headers: CustomerIdOpenApiHeaders,
  },
  responses: {
    200: {
      description: 'Account deactivated or already deactivated',
      content: { 'application/json': { schema: successResponse(DeactivateAccountResponseDto) } },
    },
    401: {
      description: 'Authentication required',
      content: { 'application/json': { schema: ErrorResponseDto } },
    },
    409: {
      description: 'An order is in progress',
      content: { 'application/json': { schema: ErrorResponseDto } },
    },
  },
});

customerRoutes.post(
  '/deactivate',
  requireCustomerHeader,
  customerController.deactivateAccount,
);

customerRoutes.put(
  '/preferred-payment-method',
  requireCustomerHeader,
  validateRequest({ body: SetPreferredPaymentMethodDto }),
  customerController.setPreferredPaymentMethod,
);

export { customerRoutes };
