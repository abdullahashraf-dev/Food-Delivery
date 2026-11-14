import { Router } from 'express';
import { restaurantAuthController, restaurantController } from '../controllers';
import { PUBLIC_ROUTE_SECURITY, RESTAURANT_BEARER_SECURITY, registry } from '../docs/registry';
import {
  CancelOrderDto,
  CategoryListResponseDto,
  CategoryResponseDto,
  CategoryParamsDto,
  CreateCategoryDto,
  CreateMenuDto,
  CreateMenuItemDto,
  CreatedMenuItemResponseDto,
  MenuItemParamsDto,
  UpdateMenuItemDto,
  ErrorResponseDto,
  MenuDetailResponseDto,
  MenuListResponseDto,
  MenuParamsDto,
  LoginDto,
  LogoutResponseDto,
  MenuResponseDto,
  OrderDetailsResponseDto,
  RefreshTokenDto,
  RegisterRestaurantDto,
  UpdateCategoryDto,
  UpdateRestaurantDto,
  RestaurantAuthSessionResponseDto,
  RestaurantIdParamsDto,
  RestaurantOrderHistoryQueryDto,
  RestaurantOrderHistoryResponseDto,
  RestaurantOrderParamsDto,
  RestaurantResponseDto,
  UpdateOrderStatusDto,
  successResponse,
} from '../dtos';
import { requireRestaurantAdminAuth, validateRequest } from '../middlewares';

const restaurantRoutes = Router();

const errorContent = { 'application/json': { schema: ErrorResponseDto } };

registry.registerPath({
  method: 'get',
  path: '/restaurants/{restaurantId}/orders',
  tags: ['Restaurants'],
  summary: 'Restaurant order history',
  description:
    'Returns a paginated list of orders for a restaurant, newest first, for the owning restaurant admin. An unknown restaurant returns 404. An empty history returns 200 with an empty list. Requires a restaurant admin Bearer token; another restaurant token returns 403.',
  security: RESTAURANT_BEARER_SECURITY,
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

restaurantRoutes.get(
  '/:restaurantId/orders',
  requireRestaurantAdminAuth,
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
    'Cancels a pending or confirmed order that belongs to the restaurant. An unknown restaurant or order returns 404. Requires the owning restaurant admin Bearer token; another restaurant token returns 403.',
  security: RESTAURANT_BEARER_SECURITY,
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
    400: { description: 'Invalid order id or body', content: errorContent },
    401: { description: 'Authentication required', content: errorContent },
    403: { description: 'Caller does not own this restaurant', content: errorContent },
    404: { description: 'Restaurant or order not found', content: errorContent },
    409: {
      description: 'Order cannot be canceled in its current status',
      content: errorContent,
    },
  },
});

restaurantRoutes.patch(
  '/:restaurantId/orders/:orderId/cancel',
  requireRestaurantAdminAuth,
  validateRequest({ params: RestaurantOrderParamsDto, body: CancelOrderDto }),
  restaurantController.cancelOrder,
);

registry.registerPath({
  method: 'patch',
  path: '/restaurants/{restaurantId}/orders/{orderId}/status',
  tags: ['Restaurants'],
  summary: 'Update restaurant order status',
  description:
    'Moves an order owned by the restaurant through pending, confirmed, preparing, on the way, and delivered. There is no driver actor. An unknown restaurant or order returns 404. Requires the owning restaurant admin Bearer token; another restaurant token returns 403.',
  security: RESTAURANT_BEARER_SECURITY,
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
    400: { description: 'Invalid order id or status', content: errorContent },
    401: { description: 'Authentication required', content: errorContent },
    403: { description: 'Caller does not own this restaurant', content: errorContent },
    404: { description: 'Restaurant or order not found', content: errorContent },
    409: {
      description: 'Invalid status transition',
      content: errorContent,
    },
  },
});

restaurantRoutes.patch(
  '/:restaurantId/orders/:orderId/status',
  requireRestaurantAdminAuth,
  validateRequest({ params: RestaurantOrderParamsDto, body: UpdateOrderStatusDto }),
  restaurantController.updateOrderStatus,
);

registry.registerPath({
  method: 'post',
  path: '/restaurants',
  tags: ['Restaurant & Menu Management'],
  summary: 'Register a restaurant',
  description:
    'Creates the owner account with the restaurant admin role and the restaurant itself in one transaction. The owner phone or email must be available. The restaurant starts closed and active, without an approval date. Returns 409 when the owner phone or email is already registered.',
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
      content: errorContent,
    },
    409: {
      description: 'Owner phone or email already registered',
      content: errorContent,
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
  path: '/restaurants/login',
  tags: ['Restaurant Auth'],
  summary: 'Restaurant admin login',
  description:
    'Authenticates a restaurant admin with phone number and password. Returns an access and refresh token pair scoped to the restaurant they own. Phone verification is not required.',
  security: PUBLIC_ROUTE_SECURITY,
  request: {
    body: {
      required: true,
      content: { 'application/json': { schema: LoginDto } },
    },
  },
  responses: {
    200: {
      description: 'Session created',
      content: { 'application/json': { schema: successResponse(RestaurantAuthSessionResponseDto) } },
    },
    400: { description: 'Invalid request body', content: errorContent },
    401: { description: 'Invalid credentials or not a restaurant admin', content: errorContent },
  },
});

restaurantRoutes.post(
  '/login',
  validateRequest({ body: LoginDto }),
  restaurantAuthController.login,
);

registry.registerPath({
  method: 'post',
  path: '/restaurants/refresh',
  tags: ['Restaurant Auth'],
  summary: 'Refresh restaurant admin session',
  description: 'Revokes the current refresh token and issues a new access and refresh pair.',
  security: PUBLIC_ROUTE_SECURITY,
  request: {
    body: {
      required: true,
      content: { 'application/json': { schema: RefreshTokenDto } },
    },
  },
  responses: {
    200: {
      description: 'New session created',
      content: { 'application/json': { schema: successResponse(RestaurantAuthSessionResponseDto) } },
    },
    400: { description: 'Invalid request body', content: errorContent },
    401: { description: 'Refresh token is invalid, expired, or not a restaurant admin', content: errorContent },
  },
});

restaurantRoutes.post(
  '/refresh',
  validateRequest({ body: RefreshTokenDto }),
  restaurantAuthController.refresh,
);

registry.registerPath({
  method: 'post',
  path: '/restaurants/logout',
  tags: ['Restaurant Auth'],
  summary: 'Log out the current restaurant admin session',
  description:
    'Revokes the presented refresh token. An already revoked or expired token still returns 200. The access token stays valid until it expires.',
  security: PUBLIC_ROUTE_SECURITY,
  request: {
    body: {
      required: true,
      content: { 'application/json': { schema: RefreshTokenDto } },
    },
  },
  responses: {
    200: {
      description: 'Session ended',
      content: { 'application/json': { schema: LogoutResponseDto } },
    },
    400: { description: 'Invalid request body', content: errorContent },
    401: { description: 'Refresh token is invalid or expired', content: errorContent },
  },
});

restaurantRoutes.post(
  '/logout',
  validateRequest({ body: RefreshTokenDto }),
  restaurantAuthController.logout,
);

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

restaurantRoutes.post(
  '/:restaurantId/menu',
  requireRestaurantAdminAuth,
  validateRequest({ params: RestaurantIdParamsDto, body: CreateMenuDto }),
  restaurantController.createMenu,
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

restaurantRoutes.get(
  '/:restaurantId/menus',
  requireRestaurantAdminAuth,
  validateRequest({ params: RestaurantIdParamsDto }),
  restaurantController.getRestaurantMenus,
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

restaurantRoutes.get(
  '/:restaurantId/menus/:menuId',
  requireRestaurantAdminAuth,
  validateRequest({ params: MenuParamsDto }),
  restaurantController.viewRestaurantMenu,
);

registry.registerPath({
  method: 'post',
  path: '/restaurants/{restaurantId}/menus/{menuId}/categories',
  tags: ['Restaurant & Menu Management'],
  summary: 'Create a menu category',
  description:
    'Adds an active category to a menu owned by the authenticated restaurant admin. The title is trimmed and unique on that menu. A duplicate title returns 409. A missing restaurant, a menu on another restaurant, or a caller who does not own the restaurant returns 404.',
  security: RESTAURANT_BEARER_SECURITY,
  request: {
    params: MenuParamsDto,
    body: {
      required: true,
      content: { 'application/json': { schema: CreateCategoryDto } },
    },
  },
  responses: {
    201: {
      description: 'Category created',
      content: { 'application/json': { schema: successResponse(CategoryResponseDto) } },
    },
    400: { description: 'Invalid restaurant id, menu id, or title', content: errorContent },
    401: { description: 'Authentication required', content: errorContent },
    404: { description: 'Menu not found for this restaurant and caller', content: errorContent },
    409: { description: 'Category title already exists on this menu', content: errorContent },
  },
});

registry.registerPath({
  method: 'get',
  path: '/restaurants/{restaurantId}/menus/{menuId}/categories',
  tags: ['Restaurant & Menu Management'],
  summary: 'List menu categories',
  description:
    'Returns every category on a menu owned by the authenticated restaurant admin, including inactive categories, oldest first. An empty list returns 200. A missing restaurant, a menu on another restaurant, or a caller who does not own the restaurant returns 404.',
  security: RESTAURANT_BEARER_SECURITY,
  request: {
    params: MenuParamsDto,
  },
  responses: {
    200: {
      description: 'Categories for this menu',
      content: { 'application/json': { schema: successResponse(CategoryListResponseDto) } },
    },
    400: { description: 'Invalid restaurant id or menu id', content: errorContent },
    401: { description: 'Authentication required', content: errorContent },
    404: { description: 'Menu not found for this restaurant and caller', content: errorContent },
  },
});

restaurantRoutes.get(
  '/:restaurantId/menus/:menuId/categories',
  requireRestaurantAdminAuth,
  validateRequest({ params: MenuParamsDto }),
  restaurantController.getMenuCategories,
);

restaurantRoutes.post(
  '/:restaurantId/menus/:menuId/categories',
  requireRestaurantAdminAuth,
  validateRequest({ params: MenuParamsDto, body: CreateCategoryDto }),
  restaurantController.createMenuCategory,
);

registry.registerPath({
  method: 'patch',
  path: '/restaurants/{restaurantId}/menus/{menuId}/categories/{categoryId}',
  tags: ['Restaurant & Menu Management'],
  summary: 'Update a menu category',
  description:
    'Updates the title or active flag of a category on a menu owned by the authenticated restaurant admin. At least one field is required. A blank title returns 400. A title another category on that menu already has returns 409. Keeping this category’s own title is allowed. A missing restaurant, a menu on another restaurant, a caller who does not own the restaurant, or a category that is not on this menu returns 404.',
  security: RESTAURANT_BEARER_SECURITY,
  request: {
    params: CategoryParamsDto,
    body: {
      required: true,
      content: { 'application/json': { schema: UpdateCategoryDto } },
    },
  },
  responses: {
    200: {
      description: 'Category updated',
      content: { 'application/json': { schema: successResponse(CategoryResponseDto) } },
    },
    400: { description: 'Invalid id, blank title, or empty body', content: errorContent },
    401: { description: 'Authentication required', content: errorContent },
    404: { description: 'Menu or category not found for this caller', content: errorContent },
    409: { description: 'Category title already exists on this menu', content: errorContent },
  },
});

restaurantRoutes.patch(
  '/:restaurantId/menus/:menuId/categories/:categoryId',
  requireRestaurantAdminAuth,
  validateRequest({ params: CategoryParamsDto, body: UpdateCategoryDto }),
  restaurantController.updateMenuCategory,
);

registry.registerPath({
  method: 'delete',
  path: '/restaurants/{restaurantId}/menus/{menuId}/categories/{categoryId}',
  tags: ['Restaurant & Menu Management'],
  summary: 'Delete a menu category',
  description:
    'Deletes a category on a menu owned by the authenticated restaurant admin when that category has no items linked to it. A category that still has items returns 409 and is not deleted. A missing restaurant, a menu on another restaurant, a caller who does not own the restaurant, or a category that is not on this menu returns 404.',
  security: RESTAURANT_BEARER_SECURITY,
  request: {
    params: CategoryParamsDto,
  },
  responses: {
    200: {
      description: 'Category deleted',
      content: { 'application/json': { schema: successResponse(CategoryResponseDto) } },
    },
    400: { description: 'Invalid restaurant, menu, or category id', content: errorContent },
    401: { description: 'Authentication required', content: errorContent },
    404: { description: 'Menu or category not found for this caller', content: errorContent },
    409: { description: 'Category still has items', content: errorContent },
  },
});

restaurantRoutes.delete(
  '/:restaurantId/menus/:menuId/categories/:categoryId',
  requireRestaurantAdminAuth,
  validateRequest({ params: CategoryParamsDto }),
  restaurantController.deleteMenuCategory,
);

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

restaurantRoutes.post(
  '/:restaurantId/menus/:menuId/items',
  requireRestaurantAdminAuth,
  validateRequest({ params: MenuParamsDto, body: CreateMenuItemDto }),
  restaurantController.addMenuItem,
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

restaurantRoutes.patch(
  '/:restaurantId/menus/:menuId/items/:itemId',
  requireRestaurantAdminAuth,
  validateRequest({ params: MenuItemParamsDto, body: UpdateMenuItemDto }),
  restaurantController.editMenuItem,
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

restaurantRoutes.post(
  '/:restaurantId/menus/:menuId/enable',
  requireRestaurantAdminAuth,
  validateRequest({ params: MenuParamsDto }),
  restaurantController.enableRestaurantMenu,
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

restaurantRoutes.post(
  '/:restaurantId/menus/:menuId/disable',
  requireRestaurantAdminAuth,
  validateRequest({ params: MenuParamsDto }),
  restaurantController.disableRestaurantMenu,
);

registry.registerPath({
  method: 'get',
  path: '/restaurants/{restaurantId}',
  tags: ['Restaurant & Menu Management'],
  summary: 'View a restaurant',
  description:
    'Returns the restaurant owned by the authenticated restaurant admin, including latitude and longitude. An unknown restaurant returns 404. Requires the owning restaurant admin Bearer token; another restaurant token returns 403. Does not change status or isActive.',
  security: RESTAURANT_BEARER_SECURITY,
  request: {
    params: RestaurantIdParamsDto,
  },
  responses: {
    200: {
      description: 'Restaurant profile',
      content: { 'application/json': { schema: successResponse(RestaurantResponseDto) } },
    },
    400: { description: 'Invalid restaurant id', content: errorContent },
    401: { description: 'Authentication required', content: errorContent },
    403: { description: 'Caller does not own this restaurant', content: errorContent },
    404: { description: 'Restaurant not found', content: errorContent },
  },
});

restaurantRoutes.get(
  '/:restaurantId',
  requireRestaurantAdminAuth,
  validateRequest({ params: RestaurantIdParamsDto }),
  restaurantController.viewRestaurant,
);

registry.registerPath({
  method: 'patch',
  path: '/restaurants/{restaurantId}',
  tags: ['Restaurant & Menu Management'],
  summary: 'Update a restaurant',
  description:
    'Updates only the fields sent for the restaurant owned by the authenticated restaurant admin. Name, logo, banner, and location can change. Email and phone cannot change here because they require verification. Latitude and longitude must be sent together. An empty body returns 400. Status and isActive are ignored. An unknown restaurant returns 404. Another restaurant token returns 403.',
  security: RESTAURANT_BEARER_SECURITY,
  request: {
    params: RestaurantIdParamsDto,
    body: {
      required: true,
      content: { 'application/json': { schema: UpdateRestaurantDto } },
    },
  },
  responses: {
    200: {
      description: 'Restaurant updated',
      content: { 'application/json': { schema: successResponse(RestaurantResponseDto) } },
    },
    400: { description: 'Invalid restaurant id or body', content: errorContent },
    401: { description: 'Authentication required', content: errorContent },
    403: { description: 'Caller does not own this restaurant', content: errorContent },
    404: { description: 'Restaurant not found', content: errorContent },
  },
});

restaurantRoutes.patch(
  '/:restaurantId',
  requireRestaurantAdminAuth,
  validateRequest({ params: RestaurantIdParamsDto, body: UpdateRestaurantDto }),
  restaurantController.updateRestaurant,
);

registry.registerPath({
  method: 'post',
  path: '/restaurants/{restaurantId}/enable',
  tags: ['Restaurant & Menu Management'],
  summary: 'Enable a restaurant',
  description:
    'Sets isActive to true for the restaurant owned by the authenticated restaurant admin. Status is not changed. Enabling an already active restaurant returns 200 and does not write. An unknown restaurant returns 404. Another restaurant token returns 403.',
  security: RESTAURANT_BEARER_SECURITY,
  request: {
    params: RestaurantIdParamsDto,
  },
  responses: {
    200: {
      description: 'Restaurant enabled',
      content: { 'application/json': { schema: successResponse(RestaurantResponseDto) } },
    },
    400: { description: 'Invalid restaurant id', content: errorContent },
    401: { description: 'Authentication required', content: errorContent },
    403: { description: 'Caller does not own this restaurant', content: errorContent },
    404: { description: 'Restaurant not found', content: errorContent },
  },
});

restaurantRoutes.post(
  '/:restaurantId/enable',
  requireRestaurantAdminAuth,
  validateRequest({ params: RestaurantIdParamsDto }),
  restaurantController.enableRestaurant,
);

registry.registerPath({
  method: 'post',
  path: '/restaurants/{restaurantId}/disable',
  tags: ['Restaurant & Menu Management'],
  summary: 'Disable a restaurant',
  description:
    'Sets isActive to false for the restaurant owned by the authenticated restaurant admin. Status is not changed. In-progress orders do not block this. Disabling an already inactive restaurant returns 200 and does not write. An unknown restaurant returns 404. Another restaurant token returns 403.',
  security: RESTAURANT_BEARER_SECURITY,
  request: {
    params: RestaurantIdParamsDto,
  },
  responses: {
    200: {
      description: 'Restaurant disabled',
      content: { 'application/json': { schema: successResponse(RestaurantResponseDto) } },
    },
    400: { description: 'Invalid restaurant id', content: errorContent },
    401: { description: 'Authentication required', content: errorContent },
    403: { description: 'Caller does not own this restaurant', content: errorContent },
    404: { description: 'Restaurant not found', content: errorContent },
  },
});

restaurantRoutes.post(
  '/:restaurantId/disable',
  requireRestaurantAdminAuth,
  validateRequest({ params: RestaurantIdParamsDto }),
  restaurantController.disableRestaurant,
);

export { restaurantRoutes };
