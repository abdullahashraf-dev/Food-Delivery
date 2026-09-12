import { Request, Router } from 'express';
import { orderController } from '../controllers';
import { registry } from '../docs/registry';
import {
  ErrorResponseDto,
  GuestCartHeadersDto,
  GuestCartTokenOpenApiHeaders,
  GUEST_CART_TOKEN_HEADER,
  OrderSummaryResponseDto,
  successResponse,
} from '../dtos';
import { validateRequest } from '../middlewares';

const mapGuestToken = (req: Request) => ({
  guestToken: req.header(GUEST_CART_TOKEN_HEADER),
});
import { Router } from 'express';
import { orderController } from '../controllers';
import { registry } from '../docs/registry';
import {
  CustomerIdOpenApiHeaders,
  ErrorResponseDto,
  OrderDetailsResponseDto,
  PlaceOrderDto,
  successResponse,
} from '../dtos';
import { requireCustomerHeader, validateRequest } from '../middlewares';

const orderRoutes = Router();

registry.registerPath({
  method: 'get',
  path: '/orders/summary',
  tags: ['Orders'],
  summary: 'Order summary',
  description:
    'Returns a checkout quote for the guest cart. An empty cart returns 422. Does not create an order.',
  request: {
    headers: GuestCartTokenOpenApiHeaders,
  },
  responses: {
    200: {
      description: 'Order summary',
      content: { 'application/json': { schema: successResponse(OrderSummaryResponseDto) } },
    },
    400: {
      description: 'Missing or invalid guest token',
      content: { 'application/json': { schema: ErrorResponseDto } },
    },
    404: {
      description: 'Cart not found',
      content: { 'application/json': { schema: ErrorResponseDto } },
    },
    422: {
      description: 'Cart is empty',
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

orderRoutes.get(
  '/summary',
  validateRequest({ headers: GuestCartHeadersDto }, mapGuestToken),
  orderController.getSummary,
orderRoutes.post(
  '/',
  requireCustomerHeader,
  validateRequest({ body: PlaceOrderDto }),
  orderController.placeOrder,
);

export { orderRoutes };
