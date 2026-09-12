import { Router } from 'express';
import { orderController } from '../controllers';
import { registry } from '../docs/registry';
import {
  CustomerIdOpenApiHeaders,
  ErrorResponseDto,
  OrderDetailsParamsDto,
  OrderDetailsResponseDto,
  PlaceOrderDto,
  successResponse,
} from '../dtos';
import { requireCustomerHeader, validateRequest } from '../middlewares';

const orderRoutes = Router();

registry.registerPath({
  method: 'post',
  path: '/orders',
  tags: ['Order'],
  summary: 'Place order',
  description:
    'Places an order from the authenticated customer cart. Requires the x-customer-id header.',
  request: {
    headers: CustomerIdOpenApiHeaders,
    body: {
      required: true,
      content: { 'application/json': { schema: PlaceOrderDto } },
    },
  },
  responses: {
    201: {
      description: 'Order placed',
      content: { 'application/json': { schema: successResponse(OrderDetailsResponseDto) } },
    },
    400: {
      description: 'Empty cart or invalid request body',
      content: { 'application/json': { schema: ErrorResponseDto } },
    },
    401: {
      description: 'Authentication required',
      content: { 'application/json': { schema: ErrorResponseDto } },
    },
    404: {
      description: 'Address, payment method, or restaurant not found',
      content: { 'application/json': { schema: ErrorResponseDto } },
    },
    409: {
      description: 'Items from different restaurants or unavailable items',
      content: { 'application/json': { schema: ErrorResponseDto } },
    },
  },
});

orderRoutes.post(
  '/',
  requireCustomerHeader,
  validateRequest({ body: PlaceOrderDto }),
  orderController.placeOrder,
);

registry.registerPath({
  method: 'get',
  path: '/orders/{orderId}',
  tags: ['Order'],
  summary: 'Get order details',
  description:
    'Returns one order that belongs to the authenticated customer. Requires the x-customer-id header.',
  request: {
    headers: CustomerIdOpenApiHeaders,
    params: OrderDetailsParamsDto,
  },
  responses: {
    200: {
      description: 'Order details',
      content: { 'application/json': { schema: successResponse(OrderDetailsResponseDto) } },
    },
    400: {
      description: 'Invalid order id',
      content: { 'application/json': { schema: ErrorResponseDto } },
    },
    401: {
      description: 'Authentication required',
      content: { 'application/json': { schema: ErrorResponseDto } },
    },
    404: {
      description: 'Order not found',
      content: { 'application/json': { schema: ErrorResponseDto } },
    },
  },
});

orderRoutes.get(
  '/:orderId',
  requireCustomerHeader,
  validateRequest({ params: OrderDetailsParamsDto }),
  orderController.getOrderDetails,
);

export { orderRoutes };
