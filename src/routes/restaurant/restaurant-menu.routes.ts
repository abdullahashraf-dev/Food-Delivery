import { Router } from 'express';
import { restaurantMenuController } from '../../controllers';
import { RESTAURANT_BEARER_SECURITY, registry } from '../../docs/registry';
import {
  CreateMenuDto,
  ErrorResponseDto,
  MenuDetailResponseDto,
  MenuListResponseDto,
  MenuParamsDto,
  MenuResponseDto,
  RestaurantIdParamsDto,
  successResponse,
} from '../../dtos';
import { requireRestaurantAdminAuth, validateRequest } from '../../middlewares';

const restaurantMenuRoutes = Router();

const errorContent = { 'application/json': { schema: ErrorResponseDto } };

registry.registerPath({
  method: 'post',
  path: '/restaurants/{restaurantId}/menu',
  tags: ['Restaurant & Menu Management'],
  summary: 'Create a restaurant menu',
  description:
    'Creates another inactive menu for the restaurant owned by the authenticated restaurant admin. A restaurant may have more than one menu. An unknown restaurant returns 404. Another restaurant token returns 403.',
  security: RESTAURANT_BEARER_SECURITY,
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
      content: errorContent,
    },
    401: { description: 'Authentication required', content: errorContent },
    403: { description: 'Caller does not own this restaurant', content: errorContent },
    404: {
      description: 'Restaurant not found',
      content: errorContent,
    },
  },
});

restaurantMenuRoutes.post(
  '/:restaurantId/menu',
  requireRestaurantAdminAuth,
  validateRequest({ params: RestaurantIdParamsDto, body: CreateMenuDto }),
  restaurantMenuController.createMenu,
);

registry.registerPath({
  method: 'get',
  path: '/restaurants/{restaurantId}/menus',
  tags: ['Restaurant & Menu Management'],
  summary: 'List restaurant menus',
  description:
    'Returns every menu for the restaurant owned by the authenticated restaurant admin, oldest first. An empty list returns 200. An unknown restaurant returns 404. Another restaurant token returns 403.',
  security: RESTAURANT_BEARER_SECURITY,
  request: {
    params: RestaurantIdParamsDto,
  },
  responses: {
    200: {
      description: 'Restaurant menus',
      content: { 'application/json': { schema: successResponse(MenuListResponseDto) } },
    },
    400: { description: 'Invalid restaurant id', content: errorContent },
    401: { description: 'Authentication required', content: errorContent },
    403: { description: 'Caller does not own this restaurant', content: errorContent },
    404: { description: 'Restaurant not found', content: errorContent },
  },
});

restaurantMenuRoutes.get(
  '/:restaurantId/menus',
  requireRestaurantAdminAuth,
  validateRequest({ params: RestaurantIdParamsDto }),
  restaurantMenuController.getRestaurantMenus,
);

registry.registerPath({
  method: 'get',
  path: '/restaurants/{restaurantId}/menus/{menuId}',
  tags: ['Restaurant & Menu Management'],
  summary: 'View a restaurant menu',
  description:
    'Returns one menu for the restaurant owned by the authenticated restaurant admin, grouped by category. Unavailable items and inactive categories are included. Removed items are omitted. An item in more than one category appears in each of those categories. Categories and items are oldest first. An unknown menu returns 404. Another restaurant token returns 403.',
  security: RESTAURANT_BEARER_SECURITY,
  request: {
    params: MenuParamsDto,
  },
  responses: {
    200: {
      description: 'Restaurant menu',
      content: { 'application/json': { schema: successResponse(MenuDetailResponseDto) } },
    },
    400: { description: 'Invalid restaurant id or menu id', content: errorContent },
    401: { description: 'Authentication required', content: errorContent },
    403: { description: 'Caller does not own this restaurant', content: errorContent },
    404: { description: 'Restaurant or menu not found', content: errorContent },
  },
});

restaurantMenuRoutes.get(
  '/:restaurantId/menus/:menuId',
  requireRestaurantAdminAuth,
  validateRequest({ params: MenuParamsDto }),
  restaurantMenuController.viewRestaurantMenu,
);
registry.registerPath({
  method: 'post',
  path: '/restaurants/{restaurantId}/menus/{menuId}/enable',
  tags: ['Restaurant & Menu Management'],
  summary: 'Enable a restaurant menu',
  description:
    'Makes this menu the only active menu for the restaurant owned by the authenticated restaurant admin. Any other active menu for that restaurant is turned off in the same write. Enabling an already active menu returns 200 and does not write. An unknown menu returns 404. Another restaurant token returns 403.',
  security: RESTAURANT_BEARER_SECURITY,
  request: {
    params: MenuParamsDto,
  },
  responses: {
    200: {
      description: 'Menu enabled',
      content: { 'application/json': { schema: successResponse(MenuResponseDto) } },
    },
    400: { description: 'Invalid restaurant id or menu id', content: errorContent },
    401: { description: 'Authentication required', content: errorContent },
    403: { description: 'Caller does not own this restaurant', content: errorContent },
    404: { description: 'Restaurant or menu not found', content: errorContent },
  },
});

restaurantMenuRoutes.post(
  '/:restaurantId/menus/:menuId/enable',
  requireRestaurantAdminAuth,
  validateRequest({ params: MenuParamsDto }),
  restaurantMenuController.enableRestaurantMenu,
);

registry.registerPath({
  method: 'post',
  path: '/restaurants/{restaurantId}/menus/{menuId}/disable',
  tags: ['Restaurant & Menu Management'],
  summary: 'Disable a restaurant menu',
  description:
    'Turns off this menu for the restaurant owned by the authenticated restaurant admin. Other menus are left unchanged, so the restaurant can have no active menu. Disabling an already inactive menu returns 200 and does not write. An unknown menu returns 404. Another restaurant token returns 403.',
  security: RESTAURANT_BEARER_SECURITY,
  request: {
    params: MenuParamsDto,
  },
  responses: {
    200: {
      description: 'Menu disabled',
      content: { 'application/json': { schema: successResponse(MenuResponseDto) } },
    },
    400: { description: 'Invalid restaurant id or menu id', content: errorContent },
    401: { description: 'Authentication required', content: errorContent },
    403: { description: 'Caller does not own this restaurant', content: errorContent },
    404: { description: 'Restaurant or menu not found', content: errorContent },
  },
});

restaurantMenuRoutes.post(
  '/:restaurantId/menus/:menuId/disable',
  requireRestaurantAdminAuth,
  validateRequest({ params: MenuParamsDto }),
  restaurantMenuController.disableRestaurantMenu,
);

export { restaurantMenuRoutes };
