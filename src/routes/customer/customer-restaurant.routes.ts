import { Router } from 'express';
import { customerController } from '../../controllers';
import { PUBLIC_ROUTE_SECURITY, registry } from '../../docs/registry';
import { ErrorResponseDto, MenuDetailResponseDto, RestaurantIdParamsDto, successResponse } from '../../dtos';
import { validateRequest } from '../../middlewares';

const customerRestaurantRoutes = Router();

const errorContent = { 'application/json': { schema: ErrorResponseDto } };

registry.registerPath({
  method: 'get',
  path: '/restaurants/{restaurantId}/menu',
  tags: ['Restaurants'],
  summary: 'View the enabled menu',
  description:
    'Returns the one enabled menu for an active restaurant, grouped by category. No token is required. Unavailable items, removed items, and inactive categories are omitted. An active category with no available items is included with an empty item list. An item in more than one category appears in each of those categories. Categories and items are oldest first. A missing or inactive restaurant returns 404 Restaurant not found. An active restaurant with no enabled menu returns 404 Menu not found.',
  security: PUBLIC_ROUTE_SECURITY,
  request: {
    params: RestaurantIdParamsDto,
  },
  responses: {
    200: {
      description: 'Enabled menu',
      content: { 'application/json': { schema: successResponse(MenuDetailResponseDto) } },
    },
    400: { description: 'Invalid restaurant id', content: errorContent },
    404: { description: 'Restaurant or enabled menu not found', content: errorContent },
  },
});

customerRestaurantRoutes.get(
  '/:restaurantId/menu',
  validateRequest({ params: RestaurantIdParamsDto }),
  customerController.viewEnabledMenu,
);

export { customerRestaurantRoutes };
