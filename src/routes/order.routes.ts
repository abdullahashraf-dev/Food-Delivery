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
      content: { 'application/json': { schema: ErrorResponseDto } },
    },
  },
});

orderRoutes.get(
  '/summary',
  validateRequest({ headers: GuestCartHeadersDto }, mapGuestToken),
  orderController.getSummary,
);

export { orderRoutes };
