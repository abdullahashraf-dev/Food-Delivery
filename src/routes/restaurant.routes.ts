import { Router } from 'express';
import { orderController } from '../controllers';
import { PUBLIC_ROUTE_SECURITY, registry } from '../docs/registry';
import {
  ErrorResponseDto,
  RestaurantIdParamsDto,
  RestaurantOrderHistoryQueryDto,
  RestaurantOrderHistoryResponseDto,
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
  orderController.listOrders,
);

export { restaurantRoutes };
