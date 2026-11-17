import { Router } from 'express';
import { z } from 'zod';
import { dashboardController } from '../controllers/dashboard.controller';
import {
  ADMIN_BEARER_SECURITY,
  RESTAURANT_BEARER_SECURITY,
  registry,
} from '../docs/registry';
import {
  DailyReportQueryDto,
  DashboardPeriodQueryDto,
  ErrorResponseDto,
  MonthlyReportQueryDto,
  RestaurantDashboardResponseDto,
  RestaurantIdParamsDto,
  SystemDashboardResponseDto,
  successResponse,
} from '../dtos';
import {
  requireAdminAuth,
  requireRestaurantAdminAuth,
  validateRequest,
} from '../middlewares';

const dashboardRoutes = Router();

const errorContent = { 'application/json': { schema: ErrorResponseDto } };
const CsvReportBodyDto = z
  .string()
  .openapi({ example: 'orderId,restaurantId,customerId,status,totalAmount,serviceFees,placedAt,createdAt,cancelledAt\n1,2,3,delivered,10.00,1.00,...' });
const csvContent = { 'text/csv': { schema: CsvReportBodyDto } };

registry.registerPath({
  method: 'get',
  path: '/dashboard/system',
  tags: ['Dashboard'],
  summary: 'System dashboard metrics',
  description:
    'Platform-wide counts and period aggregates (UTC day/month). Transactions are order count + sum(totalAmount). Requires admin Bearer token.',
  security: ADMIN_BEARER_SECURITY,
  request: { query: DashboardPeriodQueryDto },
  responses: {
    200: {
      description: 'System metrics',
      content: { 'application/json': { schema: successResponse(SystemDashboardResponseDto) } },
    },
    400: { description: 'Invalid query', content: errorContent },
    401: { description: 'Authentication required', content: errorContent },
  },
});

dashboardRoutes.get(
  '/system',
  requireAdminAuth,
  validateRequest({ query: DashboardPeriodQueryDto }),
  dashboardController.getSystemDashboard,
);

registry.registerPath({
  method: 'get',
  path: '/dashboard/system/reports/transactions/daily',
  tags: ['Dashboard'],
  summary: 'System daily transactions CSV report',
  description:
    'CSV of orders placed on the UTC day (default today). Columns include orderId, restaurantId, customerId, status, amounts, dates.',
  security: ADMIN_BEARER_SECURITY,
  request: { query: DailyReportQueryDto },
  responses: {
    200: { description: 'CSV attachment', content: csvContent },
    400: { description: 'Invalid query', content: errorContent },
    401: { description: 'Authentication required', content: errorContent },
  },
});

dashboardRoutes.get(
  '/system/reports/transactions/daily',
  requireAdminAuth,
  validateRequest({ query: DailyReportQueryDto }),
  dashboardController.getSystemDailyTransactionsReport,
);

registry.registerPath({
  method: 'get',
  path: '/dashboard/system/reports/transactions/monthly',
  tags: ['Dashboard'],
  summary: 'System monthly transactions CSV report',
  description:
    'CSV of orders placed in the UTC month (default current month). Same columns as the daily system report.',
  security: ADMIN_BEARER_SECURITY,
  request: { query: MonthlyReportQueryDto },
  responses: {
    200: { description: 'CSV attachment', content: csvContent },
    400: { description: 'Invalid query', content: errorContent },
    401: { description: 'Authentication required', content: errorContent },
  },
});

dashboardRoutes.get(
  '/system/reports/transactions/monthly',
  requireAdminAuth,
  validateRequest({ query: MonthlyReportQueryDto }),
  dashboardController.getSystemMonthlyTransactionsReport,
);

registry.registerPath({
  method: 'get',
  path: '/dashboard/restaurants/{restaurantId}',
  tags: ['Dashboard'],
  summary: 'Restaurant dashboard metrics',
  description:
    'Per-restaurant order/cancel/transaction aggregates for the owning restaurant admin. Unknown restaurant returns 404; another restaurant token returns 403.',
  security: RESTAURANT_BEARER_SECURITY,
  request: {
    params: RestaurantIdParamsDto,
    query: DashboardPeriodQueryDto,
  },
  responses: {
    200: {
      description: 'Restaurant metrics',
      content: {
        'application/json': { schema: successResponse(RestaurantDashboardResponseDto) },
      },
    },
    400: { description: 'Invalid restaurant id or query', content: errorContent },
    401: { description: 'Authentication required', content: errorContent },
    403: { description: 'Caller does not own this restaurant', content: errorContent },
    404: { description: 'Restaurant not found', content: errorContent },
  },
});

dashboardRoutes.get(
  '/restaurants/:restaurantId',
  requireRestaurantAdminAuth,
  validateRequest({
    params: RestaurantIdParamsDto,
    query: DashboardPeriodQueryDto,
  }),
  dashboardController.getRestaurantDashboard,
);

registry.registerPath({
  method: 'get',
  path: '/dashboard/restaurants/{restaurantId}/reports/transactions/daily',
  tags: ['Dashboard'],
  summary: 'Restaurant daily transactions CSV report',
  description:
    'CSV of orders for this restaurant placed on the UTC day. Requires owning restaurant admin Bearer token.',
  security: RESTAURANT_BEARER_SECURITY,
  request: {
    params: RestaurantIdParamsDto,
    query: DailyReportQueryDto,
  },
  responses: {
    200: { description: 'CSV attachment', content: csvContent },
    400: { description: 'Invalid restaurant id or query', content: errorContent },
    401: { description: 'Authentication required', content: errorContent },
    403: { description: 'Caller does not own this restaurant', content: errorContent },
    404: { description: 'Restaurant not found', content: errorContent },
  },
});

dashboardRoutes.get(
  '/restaurants/:restaurantId/reports/transactions/daily',
  requireRestaurantAdminAuth,
  validateRequest({
    params: RestaurantIdParamsDto,
    query: DailyReportQueryDto,
  }),
  dashboardController.getRestaurantDailyTransactionsReport,
);

registry.registerPath({
  method: 'get',
  path: '/dashboard/restaurants/{restaurantId}/reports/transactions/monthly',
  tags: ['Dashboard'],
  summary: 'Restaurant monthly transactions CSV report',
  description:
    'CSV of orders for this restaurant placed in the UTC month. Requires owning restaurant admin Bearer token.',
  security: RESTAURANT_BEARER_SECURITY,
  request: {
    params: RestaurantIdParamsDto,
    query: MonthlyReportQueryDto,
  },
  responses: {
    200: { description: 'CSV attachment', content: csvContent },
    400: { description: 'Invalid restaurant id or query', content: errorContent },
    401: { description: 'Authentication required', content: errorContent },
    403: { description: 'Caller does not own this restaurant', content: errorContent },
    404: { description: 'Restaurant not found', content: errorContent },
  },
});

dashboardRoutes.get(
  '/restaurants/:restaurantId/reports/transactions/monthly',
  requireRestaurantAdminAuth,
  validateRequest({
    params: RestaurantIdParamsDto,
    query: MonthlyReportQueryDto,
  }),
  dashboardController.getRestaurantMonthlyTransactionsReport,
);

export { dashboardRoutes };
