import { Router } from 'express';
import { paymentMethodController } from '../controllers';
import { CUSTOMER_BEARER_SECURITY, registry } from '../docs/registry';
import {
  ErrorResponseDto,
  ListPaymentMethodsForCustomerResponseDto,
  successResponse,
} from '../dtos';
import { requireCustomerAuth } from '../middlewares';

const paymentMethodRoutes = Router();

registry.registerPath({
  method: 'get',
  path: '/payment-methods',
  tags: ['Payment Methods'],
  summary: 'List payment methods for a customer',
  description:
    'Returns active payment methods for the authenticated customer, including which one is preferred. Requires a customer Bearer access token. Does not return gateway config.',
  security: CUSTOMER_BEARER_SECURITY,
  request: {},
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
  requireCustomerAuth,
  paymentMethodController.listPaymentMethodsForCustomer,
);

export { paymentMethodRoutes };
