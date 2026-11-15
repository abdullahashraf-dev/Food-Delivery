import assert from 'node:assert/strict';
import { before, beforeEach, describe, it, mock } from 'node:test';
import { AppError, DASHBOARD_ERRORS, RESTAURANT_ERRORS } from '../../src/errors';
import type { DashboardService } from '../../src/services/dashboard.service';
import { mockFn } from '../helpers/mock-fn';

const countRestaurants = mockFn();
const countCustomers = mockFn();
const countActiveCustomers = mockFn();
const countOrdersPlacedInPeriod = mockFn();
const countCancelledOrdersInPeriod = mockFn();
const countNotDeliveredOrdersPlacedInPeriod = mockFn();
const aggregateOrderTotalsInPeriod = mockFn();
const findOrdersForTransactionReport = mockFn();
const getById = mockFn();

mock.module('../../src/repositories/dashboard.repository.ts', {
  namedExports: {
    dashboardRepository: {
      countRestaurants,
      countCustomers,
      countActiveCustomers,
      countOrdersPlacedInPeriod,
      countCancelledOrdersInPeriod,
      countNotDeliveredOrdersPlacedInPeriod,
      aggregateOrderTotalsInPeriod,
      findOrdersForTransactionReport,
    },
  },
});

mock.module('../../src/services/restaurant/restaurant.service.ts', {
  namedExports: {
    restaurantService: {
      getById,
    },
  },
});

let service: DashboardService;

before(async () => {
  const { DashboardService } = await import('../../src/services/dashboard.service.ts');
  service = new DashboardService();
});

beforeEach(() => {
  for (const fn of [
    countRestaurants,
    countCustomers,
    countActiveCustomers,
    countOrdersPlacedInPeriod,
    countCancelledOrdersInPeriod,
    countNotDeliveredOrdersPlacedInPeriod,
    aggregateOrderTotalsInPeriod,
    findOrdersForTransactionReport,
    getById,
  ]) {
    fn.mock.resetCalls();
  }

  countRestaurants.mock.mockImplementation(async () => 2);
  countCustomers.mock.mockImplementation(async () => 10);
  countActiveCustomers.mock.mockImplementation(async () => 7);
  countOrdersPlacedInPeriod.mock.mockImplementation(async () => 5);
  countCancelledOrdersInPeriod.mock.mockImplementation(async () => 1);
  countNotDeliveredOrdersPlacedInPeriod.mock.mockImplementation(async () => 2);
  aggregateOrderTotalsInPeriod.mock.mockImplementation(async () => ({
    count: 5,
    amount: '120.50',
  }));
  findOrdersForTransactionReport.mock.mockImplementation(async () => []);
  getById.mock.mockImplementation(async () => ({ restaurantId: 3, userId: 42 }));
});

describe('DashboardService getSystemMetrics', () => {
  it('aggregates platform counts and period order totals as transactions', async () => {
    const metrics = await service.getSystemMetrics({ date: '2026-11-15', month: '2026-11' });

    assert.deepEqual(metrics, {
      restaurantCount: 2,
      customerCount: 10,
      activeCustomerCount: 7,
      dailyOrdersCount: 5,
      monthlyOrdersCount: 5,
      dailyCancelledOrdersCount: 1,
      monthlyCancelledOrdersCount: 1,
      dailyTransactions: { transactionCount: 5, transactionAmount: '120.50' },
      monthlyTransactions: { transactionCount: 5, transactionAmount: '120.50' },
    });

    const dayCall = countOrdersPlacedInPeriod.mock.calls[0].arguments[0] as {
      start: Date;
      end: Date;
    };
    assert.equal(dayCall.start.toISOString(), '2026-11-15T00:00:00.000Z');
    assert.equal(dayCall.end.toISOString(), '2026-11-16T00:00:00.000Z');

    const monthCall = countOrdersPlacedInPeriod.mock.calls[1].arguments[0] as {
      start: Date;
      end: Date;
    };
    assert.equal(monthCall.start.toISOString(), '2026-11-01T00:00:00.000Z');
    assert.equal(monthCall.end.toISOString(), '2026-12-01T00:00:00.000Z');
  });

  it('rejects an invalid UTC date', async () => {
    await assert.rejects(
      () => service.getSystemMetrics({ date: '2026-13-40' }),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.statusCode, 400);
        assert.equal(error.message, DASHBOARD_ERRORS.INVALID_DATE);
        return true;
      },
    );
  });
});

describe('DashboardService getRestaurantMetrics', () => {
  it('returns 403 and skips aggregates when the caller does not own the restaurant', async () => {
    getById.mock.mockImplementation(async () => ({ restaurantId: 3, userId: 99 }));

    await assert.rejects(
      () => service.getRestaurantMetrics(3, 42),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.statusCode, 403);
        assert.equal(error.message, RESTAURANT_ERRORS.NOT_OWNER);
        return true;
      },
    );
    assert.equal(countOrdersPlacedInPeriod.mock.calls.length, 0);
  });

  it('scopes not-delivered and order counts to the owned restaurant', async () => {
    const metrics = await service.getRestaurantMetrics(3, 42, {
      date: '2026-01-02',
      month: '2026-01',
    });

    assert.equal(metrics.dailyOrdersNotDeliveredCount, 2);
    assert.equal(metrics.dailyTransactions.transactionCount, 5);
    assert.deepEqual(countOrdersPlacedInPeriod.mock.calls[0].arguments.slice(1), [3]);
    assert.deepEqual(countNotDeliveredOrdersPlacedInPeriod.mock.calls[0].arguments.slice(1), [3]);
  });
});

describe('DashboardService transaction reports', () => {
  it('builds a system daily CSV with restaurantId and empty cancelledAt', async () => {
    findOrdersForTransactionReport.mock.mockImplementation(async () => [
      {
        orderId: 9,
        restaurantId: 2,
        customerId: 4,
        status: 'delivered',
        totalAmount: '33.00',
        serviceFees: '2.50',
        placedAt: new Date('2026-11-15T10:00:00.000Z'),
        createdAt: new Date('2026-11-15T09:59:00.000Z'),
        cancelledAt: null,
      },
    ]);

    const report = await service.getSystemDailyTransactionsReport({ date: '2026-11-15' });

    assert.equal(report.filename, 'system-transactions-daily-2026-11-15.csv');
    assert.equal(
      report.csv,
      [
        'orderId,restaurantId,customerId,status,totalAmount,serviceFees,placedAt,createdAt,cancelledAt',
        '9,2,4,delivered,33.00,2.50,2026-11-15T10:00:00.000Z,2026-11-15T09:59:00.000Z,',
      ].join('\n'),
    );
  });

  it('omits restaurantId from restaurant CSV and enforces ownership', async () => {
    findOrdersForTransactionReport.mock.mockImplementation(async () => [
      {
        orderId: 1,
        restaurantId: 3,
        customerId: 8,
        status: 'canceled',
        totalAmount: '10.00',
        serviceFees: '1.00',
        placedAt: null,
        createdAt: new Date('2026-11-01T12:00:00.000Z'),
        cancelledAt: new Date('2026-11-01T13:00:00.000Z'),
      },
    ]);

    const report = await service.getRestaurantMonthlyTransactionsReport(3, 42, {
      month: '2026-11',
    });

    assert.equal(report.filename, 'restaurant-3-transactions-monthly-2026-11.csv');
    assert.ok(report.csv.startsWith('orderId,customerId,status,'));
    assert.match(report.csv, /,canceled,10\.00,1\.00,,2026-11-01T12:00:00\.000Z,2026-11-01T13:00:00\.000Z/);
    assert.deepEqual(findOrdersForTransactionReport.mock.calls[0].arguments[1], 3);
  });

  it('rejects an invalid month on monthly reports', async () => {
    await assert.rejects(
      () => service.getSystemMonthlyTransactionsReport({ month: '2026-1' }),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.message, DASHBOARD_ERRORS.INVALID_MONTH);
        return true;
      },
    );
  });
});
