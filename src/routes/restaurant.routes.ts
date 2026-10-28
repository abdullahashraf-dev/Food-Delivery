import { Router } from 'express';
import { restaurantController } from '../controllers';
import { PUBLIC_ROUTE_SECURITY, registry } from '../docs/registry';
import {
  CancelOrderDto,
  CreateMenuDto,
  ErrorResponseDto,
  MenuResponseDto,
  OrderDetailsResponseDto,
  RegisterRestaurantDto,
  RestaurantIdParamsDto,
  RestaurantOrderHistoryQueryDto,
  RestaurantOrderHistoryResponseDto,
  RestaurantOrderParamsDto,
  RestaurantResponseDto,
  UpdateOrderStatusDto,
  successResponse,
} from '../dtos';
import { validateRequest } from '../middlewares';

const restaurantRoutes = Router();

registry.registerPath({
  method: 'get',
  path: '/restaurants/{restaurantId}/orders',
  tags: ['Restaurants'],
  summary: 'Restaurant order history',
  description:
    'Returns a paginated list of orders for a restaurant, newest first. An unknown restaurant returns 404. An empty history returns 200 with an empty list. Does not require auth.',
  security: PUBLIC_ROUTE_SECURITY,
  request: {
    params: RestaurantIdParamsDto,
    query: RestaurantOrderHistoryQueryDto,
  },
  responses: {
    200: {
      description: 'Paginated restaurant order history',
      content: { 'application/json': { schema: successResponse(RestaurantOrderHistoryResponseDto) } },
    },
    400: {
      description: 'Invalid restaurant id or query',
      content: { 'application/json': { schema: ErrorResponseDto } },
    },
    404: {
      description: 'Restaurant not found',
      content: { 'application/json': { schema: ErrorResponseDto } },
    },
  },
});

restaurantRoutes.get(
  '/:restaurantId/orders',
  validateRequest({
    params: RestaurantIdParamsDto,
    query: RestaurantOrderHistoryQueryDto,
  }),
  restaurantController.listOrders,
);

registry.registerPath({
  method: 'patch',
  path: '/restaurants/{restaurantId}/orders/{orderId}/cancel',
  tags: ['Restaurants'],
  summary: 'Cancel restaurant order',
  description:
    'Cancels a pending or confirmed order that belongs to the restaurant. An unknown restaurant or order returns 404.',
  security: PUBLIC_ROUTE_SECURITY,
  request: {
    params: RestaurantOrderParamsDto,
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
    400: { description: 'Invalid order id or body', content: { 'application/json': { schema: ErrorResponseDto } } },
    404: { description: 'Restaurant or order not found', content: { 'application/json': { schema: ErrorResponseDto } } },
    409: {
      description: 'Order cannot be canceled in its current status',
      content: { 'application/json': { schema: ErrorResponseDto } },
    },
  },
});

restaurantRoutes.patch(
  '/:restaurantId/orders/:orderId/cancel',
  validateRequest({ params: RestaurantOrderParamsDto, body: CancelOrderDto }),
  restaurantController.cancelOrder,
);

registry.registerPath({
  method: 'patch',
  path: '/restaurants/{restaurantId}/orders/{orderId}/status',
  tags: ['Restaurants'],
  summary: 'Update restaurant order status',
  description:
    'Moves an order owned by the restaurant through pending, confirmed, preparing, on the way, and delivered. There is no driver actor. An unknown restaurant or order returns 404.',
  security: PUBLIC_ROUTE_SECURITY,
  request: {
    params: RestaurantOrderParamsDto,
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
    400: { description: 'Invalid order id or status', content: { 'application/json': { schema: ErrorResponseDto } } },
    404: { description: 'Restaurant or order not found', content: { 'application/json': { schema: ErrorResponseDto } } },
    409: {
      description: 'Invalid status transition',
      content: { 'application/json': { schema: ErrorResponseDto } },
    },
  },
});

restaurantRoutes.patch(
  '/:restaurantId/orders/:orderId/status',
  validateRequest({ params: RestaurantOrderParamsDto, body: UpdateOrderStatusDto }),
  restaurantController.updateOrderStatus,
);

registry.registerPath({
  method: 'post',
  path: '/restaurants',
  tags: ['Restaurant & Menu Management'],
  summary: 'Register a restaurant',
  description:
    'Creates the owner account with the restaurant admin role and the restaurant itself in one transaction. The owner phone or email must be available. The restaurant starts open and active, without an approval date. Returns 409 when the owner phone or email is already registered.',
  security: PUBLIC_ROUTE_SECURITY,
  request: {
    body: {
      required: true,
      content: { 'application/json': { schema: RegisterRestaurantDto } },
    },
  },
  responses: {
    201: {
      description: 'Restaurant registered',
      content: { 'application/json': { schema: successResponse(RestaurantResponseDto) } },
    },
    400: {
      description: 'Invalid request body',
      content: { 'application/json': { schema: ErrorResponseDto } },
    },
    409: {
      description: 'Owner phone or email already registered',
      content: { 'application/json': { schema: ErrorResponseDto } },
    },
  },
});

restaurantRoutes.post(
  '/',
  validateRequest({ body: RegisterRestaurantDto }),
  restaurantController.registerRestaurant,
);

registry.registerPath({
  method: 'post',
  path: '/restaurants/{restaurantId}/menu',
  tags: ['Restaurant & Menu Management'],
  summary: 'Create a restaurant menu',
  description:
    'Creates the menu for a restaurant that does not have one yet. An unknown restaurant returns 404 and an existing menu returns 409. The menu starts active unless isActive is false.',
  security: PUBLIC_ROUTE_SECURITY,
  request: {
    params: RestaurantIdParamsDto,
    body: {
      required: false,
      content: { 'application/json': { schema: CreateMenuDto } },
    },
  },
  responses: {
    201: {
      description: 'Menu created',
      content: { 'application/json': { schema: successResponse(MenuResponseDto) } },
    },
    400: {
      description: 'Invalid restaurant id or body',
      content: { 'application/json': { schema: ErrorResponseDto } },
    },
    404: {
      description: 'Restaurant not found',
      content: { 'application/json': { schema: ErrorResponseDto } },
    },
    409: {
      description: 'Restaurant already has a menu',
      content: { 'application/json': { schema: ErrorResponseDto } },
    },
  },
});

restaurantRoutes.post(
  '/:restaurantId/menu',
  validateRequest({ params: RestaurantIdParamsDto, body: CreateMenuDto }),
  restaurantController.createMenu,
);

export { restaurantRoutes };
