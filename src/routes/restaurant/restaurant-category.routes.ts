import { Router } from 'express';
import { restaurantCategoryController } from '../../controllers';
import { RESTAURANT_BEARER_SECURITY, registry } from '../../docs/registry';
import {
  CategoryListResponseDto,
  CategoryParamsDto,
  CategoryResponseDto,
  CreateCategoryDto,
  ErrorResponseDto,
  MenuParamsDto,
  UpdateCategoryDto,
  successResponse,
} from '../../dtos';
import { requireRestaurantAdminAuth, validateRequest } from '../../middlewares';

const restaurantCategoryRoutes = Router();

const errorContent = { 'application/json': { schema: ErrorResponseDto } };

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

restaurantCategoryRoutes.get(
  '/:restaurantId/menus/:menuId/categories',
  requireRestaurantAdminAuth,
  validateRequest({ params: MenuParamsDto }),
  restaurantCategoryController.getMenuCategories,
);

restaurantCategoryRoutes.post(
  '/:restaurantId/menus/:menuId/categories',
  requireRestaurantAdminAuth,
  validateRequest({ params: MenuParamsDto, body: CreateCategoryDto }),
  restaurantCategoryController.createMenuCategory,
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

restaurantCategoryRoutes.patch(
  '/:restaurantId/menus/:menuId/categories/:categoryId',
  requireRestaurantAdminAuth,
  validateRequest({ params: CategoryParamsDto, body: UpdateCategoryDto }),
  restaurantCategoryController.updateMenuCategory,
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

restaurantCategoryRoutes.delete(
  '/:restaurantId/menus/:menuId/categories/:categoryId',
  requireRestaurantAdminAuth,
  validateRequest({ params: CategoryParamsDto }),
  restaurantCategoryController.deleteMenuCategory,
);

export { restaurantCategoryRoutes };
