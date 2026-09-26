import { Router } from 'express';
import { paymentMethodController } from '../controllers';
import { registry } from '../docs/registry';
import {
  CustomerIdOpenApiHeaders,
  ErrorResponseDto,
  ListPaymentMethodsForCustomerResponseDto,
  successResponse,
} from '../dtos';
import { requireCustomerHeader } from '../middlewares';

const paymentMethodRoutes = Router();

registry.registerPath({
  method: 'get',
  path: '/payment-methods',
  tags: ['Payment Methods'],
  summary: 'List payment methods for a customer',
  description:
    'Returns active payment methods for the authenticated customer, including which one is preferred. Requires the x-customer-id header. Does not return gateway config.',
  request: {
    headers: CustomerIdOpenApiHeaders,
  },
  responses: {
    200: {
      description: 'Active payment methods with preferred flag',
      content: {
        'application/json': { schema: successResponse(ListPaymentMethodsForCustomerResponseDto) },
      },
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

paymentMethodRoutes.get(
  '/',
  requireCustomerHeader,
  paymentMethodController.listPaymentMethodsForCustomer,
);

export { paymentMethodRoutes };
