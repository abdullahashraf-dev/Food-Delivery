import { Request, Router } from 'express';
import { orderController } from '../controllers';
import { registry } from '../docs/registry';
import {
  CustomerIdOpenApiHeaders,
  ErrorResponseDto,
  GuestCartHeadersDto,
  GuestCartTokenOpenApiHeaders,
  GUEST_CART_TOKEN_HEADER,
  OrderDetailsParamsDto,
  OrderDetailsResponseDto,
  OrderSummaryResponseDto,
  PlaceOrderDto,
  UpdateOrderStatusActorHeaders,
  UpdateOrderStatusDto,
  successResponse,
} from '../dtos';
import { requireCustomerHeader, requireOrderActor, requireOrderStatusActor, validateRequest } from '../middlewares';
import { CancelActorOpenApiHeaders, CancelOrderDto } from '../dtos';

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
    403: {
      description: 'Account is deactivated',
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

orderRoutes.get(
  '/:orderId',
  requireCustomerHeader,
  validateRequest({ params: OrderDetailsParamsDto }),
  orderController.getOrderDetails,
);

registry.registerPath({
  method: 'patch',
  path: '/orders/{orderId}/cancel',
  tags: ['Order'],
  summary: 'Cancel order',
  description:
    'Cancels an order. Customers (x-customer-id) can cancel pending orders; restaurants (x-restaurant-id) can cancel pending or confirmed orders. Provide exactly one actor header.',
  request: {
    headers: CancelActorOpenApiHeaders,
    params: OrderDetailsParamsDto,
    body: {
      required: false,
      content: { 'application/json': { schema: CancelOrderDto } },
    },
  },
  responses: {
    200: {
      description: 'Order canceled',
      content: { 'application/json': { schema: successResponse(OrderDetailsResponseDto) } },
    },
    400: {
      description: 'Invalid order id, body, or ambiguous actor headers',
      content: { 'application/json': { schema: ErrorResponseDto } },
    },
    401: {
      description: 'Missing or invalid actor header',
      content: { 'application/json': { schema: ErrorResponseDto } },
    },
    403: {
      description: 'Order belongs to a different customer or restaurant',
      content: { 'application/json': { schema: ErrorResponseDto } },
    },
    404: {
      description: 'Order, customer, or restaurant not found',
      content: { 'application/json': { schema: ErrorResponseDto } },
    },
    409: {
      description: 'Order cannot be canceled in its current status',
      content: { 'application/json': { schema: ErrorResponseDto } },
    },
  },
});

orderRoutes.patch(
  '/:orderId/cancel',
  requireOrderActor,
  validateRequest({ params: OrderDetailsParamsDto, body: CancelOrderDto }),
  orderController.cancelOrder,
);

registry.registerPath({
  method: 'patch',
  path: '/orders/{orderId}/status',
  tags: ['Order'],
  summary: 'Update order status',
  description:
    'Moves an order through its role-based delivery flow. Restaurants handle pending -> confirmed -> preparing -> onTheWay. Delivery drivers handle onTheWay -> delivered. Provide exactly one of x-restaurant-id or x-driver-id.',
  request: {
    headers: UpdateOrderStatusActorHeaders,
    params: OrderDetailsParamsDto,
    body: {
      required: true,
      content: { 'application/json': { schema: UpdateOrderStatusDto } },
    },
  },
  responses: {
    200: {
      description: 'Order status updated',
      content: { 'application/json': { schema: successResponse(OrderDetailsResponseDto) } },
    },
    400: {
      description: 'Invalid order id, body, or ambiguous actor headers',
      content: { 'application/json': { schema: ErrorResponseDto } },
    },
    401: {
      description: 'Missing or invalid actor header',
      content: { 'application/json': { schema: ErrorResponseDto } },
    },
    403: {
      description: 'Order belongs to a different restaurant or customer actor used',
      content: { 'application/json': { schema: ErrorResponseDto } },
    },
    404: {
      description: 'Order or restaurant not found',
      content: { 'application/json': { schema: ErrorResponseDto } },
    },
    409: {
      description: 'Invalid status transition for the current order state',
      content: { 'application/json': { schema: ErrorResponseDto } },
    },
  },
});

orderRoutes.patch(
  '/:orderId/status',
  requireOrderStatusActor,
  validateRequest({ params: OrderDetailsParamsDto, body: UpdateOrderStatusDto }),
  orderController.updateOrderStatus,
);

export { orderRoutes };
