import { Router } from 'express';
import { restaurantMenuItemController } from '../../controllers';
import { RESTAURANT_BEARER_SECURITY, registry } from '../../docs/registry';
import {
  CreateMenuItemDto,
  CreatedMenuItemResponseDto,
  ErrorResponseDto,
  MenuItemParamsDto,
  MenuParamsDto,
  UpdateMenuItemDto,
  successResponse,
} from '../../dtos';
import { requireRestaurantAdminAuth, validateRequest } from '../../middlewares';

const menuItemRoutes = Router();

const errorContent = { 'application/json': { schema: ErrorResponseDto } };

registry.registerPath({
  method: 'post',
  path: '/restaurants/{restaurantId}/menus/{menuId}/items',
  tags: ['Restaurant & Menu Management'],
  summary: 'Add a menu item',
  description:
    'Adds an available item to a menu owned by the authenticated restaurant admin and links it to existing categories on that menu. At least one category id is required. A missing category, or a category on another menu, returns 404 and the item is not created. An isAvailable field in the body is ignored. A missing restaurant, a menu on another restaurant, or a caller who does not own the restaurant returns 404.',
  security: RESTAURANT_BEARER_SECURITY,
  request: {
    params: MenuParamsDto,
    body: {
      required: true,
      content: { 'application/json': { schema: CreateMenuItemDto } },
    },
  },
  responses: {
    201: {
      description: 'Item added',
      content: { 'application/json': { schema: successResponse(CreatedMenuItemResponseDto) } },
    },
    400: { description: 'Invalid item or category id', content: errorContent },
    401: { description: 'Authentication required', content: errorContent },
    404: { description: 'Menu or category not found for this caller', content: errorContent },
  },
});

menuItemRoutes.post(
  '/:restaurantId/menus/:menuId/items',
  requireRestaurantAdminAuth,
  validateRequest({ params: MenuParamsDto, body: CreateMenuItemDto }),
  restaurantMenuItemController.addMenuItem,
);

registry.registerPath({
  method: 'patch',
  path: '/restaurants/{restaurantId}/menus/{menuId}/items/{itemId}',
  tags: ['Restaurant & Menu Management'],
  summary: 'Edit a menu item',
  description:
    'Updates the fields sent for a menu item on a menu owned by the authenticated restaurant admin. Omitted fields stay as they are. An empty body returns 400. Sending categoryIds replaces the categories of that menu item on this menu. A missing category, or a category on another menu, returns 404 and nothing is saved. An isAvailable field in the body is ignored. A missing restaurant, a menu on another restaurant, a caller who does not own the restaurant, or an item that is not on this menu returns 404.',
  security: RESTAURANT_BEARER_SECURITY,
  request: {
    params: MenuItemParamsDto,
    body: {
      required: true,
      content: { 'application/json': { schema: UpdateMenuItemDto } },
    },
  },
  responses: {
    200: {
      description: 'Item updated',
      content: { 'application/json': { schema: successResponse(CreatedMenuItemResponseDto) } },
    },
    400: { description: 'Invalid item or an empty update', content: errorContent },
    401: { description: 'Authentication required', content: errorContent },
    404: { description: 'Menu, item, or category not found for this caller', content: errorContent },
  },
});

menuItemRoutes.patch(
  '/:restaurantId/menus/:menuId/items/:itemId',
  requireRestaurantAdminAuth,
  validateRequest({ params: MenuItemParamsDto, body: UpdateMenuItemDto }),
  restaurantMenuItemController.editMenuItem,
);

export { menuItemRoutes };
