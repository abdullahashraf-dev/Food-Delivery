import { Router } from 'express';
import { customerController } from '../controllers';
import { registry } from '../docs/registry';
import {
  CustomerIdOpenApiHeaders,
  CustomerOrderHistoryQueryDto,
  CustomerOrderHistoryResponseDto,
  DeactivateAccountResponseDto,
  ErrorResponseDto,
  OrderDetailsParamsDto,
  RatingAndCommentsDto,
  RatingAndCommentsResponseDto,
  SetPreferredPaymentMethodDto,
  SetPreferredPaymentMethodResponseDto,
  TrackOrderStatusResponseDto,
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
  customerController.getCustomerOrders,
);

registry.registerPath({
  method: 'get',
  path: '/customers/orders/{orderId}/track',
  tags: ['Customer'],
  summary: 'Track order status',
  description:
    'Returns the current status of one order that belongs to the authenticated customer. Requires the x-customer-id header.',
  request: {
    headers: CustomerIdOpenApiHeaders,
    params: OrderDetailsParamsDto,
  },
  responses: {
    200: {
      description: 'Current order status',
      content: { 'application/json': { schema: successResponse(TrackOrderStatusResponseDto) } },
    },
    400: {
      description: 'Invalid order id',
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
      description: 'Order not found',
      content: { 'application/json': { schema: ErrorResponseDto } },
    },
  },
});

customerRoutes.get(
  '/orders/:orderId/track',
  requireCustomerHeader,
  validateRequest({ params: OrderDetailsParamsDto }),
  customerController.trackOrderStatus,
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
    'Sets the authenticated customer is_active to false. Returns 409 when the customer has an order that is pending, confirmed, or on the way. Requires the x-customer-id header.',
  request: {
    headers: CustomerIdOpenApiHeaders,
  },
  responses: {
    200: {
      description: 'Account deactivated',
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

registry.registerPath({
  method: 'post',
  path: '/customers/ratingAndComments',
  tags: ['Customer'],
  summary: 'Create or update a rating and comment',
  description:
    'Creates a rating/comment for a delivered order owned by the authenticated customer, or updates the existing rating/comment for that order. Requires the x-customer-id header.',
  request: {
    headers: CustomerIdOpenApiHeaders,
    body: {
      required: true,
      content: { 'application/json': { schema: RatingAndCommentsDto } },
    },
  },
  responses: {
    200: {
      description: 'Rating created or updated',
      content: {
        'application/json': { schema: successResponse(RatingAndCommentsResponseDto) },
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
      description: 'Order not found',
      content: { 'application/json': { schema: ErrorResponseDto } },
    },
    409: {
      description: 'Order is not delivered yet',
      content: { 'application/json': { schema: ErrorResponseDto } },
    },
  },
});

customerRoutes.post(
  '/ratingAndComments',
  requireCustomerHeader,
  validateRequest({ body: RatingAndCommentsDto }),
  customerController.ratingAndComments,
);

customerRoutes.put(
  '/preferred-payment-method',
  requireCustomerHeader,
  validateRequest({ body: SetPreferredPaymentMethodDto }),
  customerController.setCustomerPreferredPaymentMethod,
);

export { customerRoutes };
