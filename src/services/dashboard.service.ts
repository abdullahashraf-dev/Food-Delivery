import { AppError, DASHBOARD_ERRORS, RESTAURANT_ERRORS } from '../errors';
import { dashboardRepository } from '../repositories/dashboard.repository';
import {
  DailyReportQuery,
  DashboardMetricsQuery,
  DashboardPeriod,
  MonthlyReportQuery,
  RestaurantDashboardMetrics,
  SystemDashboardMetrics,
  TransactionMetrics,
  TransactionReportResult,
  TransactionReportRow,
} from '../types/dashboard';
import { restaurantService } from './restaurant/restaurant.service';

const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const MONTH_RE = /^(\d{4})-(\d{2})$/;

export class DashboardService {
  async getSystemMetrics(query: DashboardMetricsQuery = {}): Promise<SystemDashboardMetrics> {
    const day = this.resolveDayPeriod(query.date);
    const month = this.resolveMonthPeriod(query.month);

    const [
      restaurantCount,
      customerCount,
      activeCustomerCount,
      dailyOrdersCount,
      monthlyOrdersCount,
      dailyCancelledOrdersCount,
      monthlyCancelledOrdersCount,
      dailyTotals,
      monthlyTotals,
    ] = await Promise.all([
      dashboardRepository.countRestaurants(),
      dashboardRepository.countCustomers(),
      dashboardRepository.countActiveCustomers(),
      dashboardRepository.countOrdersPlacedInPeriod(day),
      dashboardRepository.countOrdersPlacedInPeriod(month),
      dashboardRepository.countCancelledOrdersInPeriod(day),
      dashboardRepository.countCancelledOrdersInPeriod(month),
      dashboardRepository.aggregateOrderTotalsInPeriod(day),
      dashboardRepository.aggregateOrderTotalsInPeriod(month),
    ]);

    return {
      restaurantCount,
      customerCount,
      activeCustomerCount,
      dailyOrdersCount,
      monthlyOrdersCount,
      dailyCancelledOrdersCount,
      monthlyCancelledOrdersCount,
      dailyTransactions: this.toTransactionMetrics(dailyTotals),
      monthlyTransactions: this.toTransactionMetrics(monthlyTotals),
    };
  }

  async getRestaurantMetrics(
    restaurantId: number,
    userId: number,
    query: DashboardMetricsQuery = {},
  ): Promise<RestaurantDashboardMetrics> {
    await this.requireOwnedRestaurant(restaurantId, userId);

    const day = this.resolveDayPeriod(query.date);
    const month = this.resolveMonthPeriod(query.month);

    const [
      dailyOrdersCount,
      dailyOrdersNotDeliveredCount,
      monthlyOrdersCount,
      dailyCancelledOrdersCount,
      monthlyCancelledOrdersCount,
      dailyTotals,
      monthlyTotals,
    ] = await Promise.all([
      dashboardRepository.countOrdersPlacedInPeriod(day, restaurantId),
      dashboardRepository.countNotDeliveredOrdersPlacedInPeriod(day, restaurantId),
      dashboardRepository.countOrdersPlacedInPeriod(month, restaurantId),
      dashboardRepository.countCancelledOrdersInPeriod(day, restaurantId),
      dashboardRepository.countCancelledOrdersInPeriod(month, restaurantId),
      dashboardRepository.aggregateOrderTotalsInPeriod(day, restaurantId),
      dashboardRepository.aggregateOrderTotalsInPeriod(month, restaurantId),
    ]);

    return {
      dailyOrdersCount,
      dailyOrdersNotDeliveredCount,
      monthlyOrdersCount,
      dailyCancelledOrdersCount,
      monthlyCancelledOrdersCount,
      dailyTransactions: this.toTransactionMetrics(dailyTotals),
      monthlyTransactions: this.toTransactionMetrics(monthlyTotals),
    };
  }

  async getSystemDailyTransactionsReport(
    query: DailyReportQuery = {},
  ): Promise<TransactionReportResult> {
    const period = this.resolveDayPeriod(query.date);
    const label = this.formatDayLabel(period.start);
    const rows = await dashboardRepository.findOrdersForTransactionReport(period);

    return {
      filename: `system-transactions-daily-${label}.csv`,
      csv: this.toSystemCsv(rows),
    };
  }

  async getSystemMonthlyTransactionsReport(
    query: MonthlyReportQuery = {},
  ): Promise<TransactionReportResult> {
    const period = this.resolveMonthPeriod(query.month);
    const label = this.formatMonthLabel(period.start);
    const rows = await dashboardRepository.findOrdersForTransactionReport(period);

    return {
      filename: `system-transactions-monthly-${label}.csv`,
      csv: this.toSystemCsv(rows),
    };
  }

  async getRestaurantDailyTransactionsReport(
    restaurantId: number,
    userId: number,
    query: DailyReportQuery = {},
  ): Promise<TransactionReportResult> {
    await this.requireOwnedRestaurant(restaurantId, userId);

    const period = this.resolveDayPeriod(query.date);
    const label = this.formatDayLabel(period.start);
    const rows = await dashboardRepository.findOrdersForTransactionReport(period, restaurantId);

    return {
      filename: `restaurant-${restaurantId}-transactions-daily-${label}.csv`,
      csv: this.toRestaurantCsv(rows),
    };
  }

  async getRestaurantMonthlyTransactionsReport(
    restaurantId: number,
    userId: number,
    query: MonthlyReportQuery = {},
  ): Promise<TransactionReportResult> {
    await this.requireOwnedRestaurant(restaurantId, userId);

    const period = this.resolveMonthPeriod(query.month);
    const label = this.formatMonthLabel(period.start);
    const rows = await dashboardRepository.findOrdersForTransactionReport(period, restaurantId);

    return {
      filename: `restaurant-${restaurantId}-transactions-monthly-${label}.csv`,
      csv: this.toRestaurantCsv(rows),
    };
  }

  private async requireOwnedRestaurant(restaurantId: number, userId: number): Promise<void> {
    const restaurant = await restaurantService.getById(restaurantId);

    if (restaurant.userId !== userId) {
      throw AppError.forbidden(RESTAURANT_ERRORS.NOT_OWNER);
    }
  }

  private toTransactionMetrics(totals: { count: number; amount: string }): TransactionMetrics {
    return {
      transactionCount: totals.count,
      transactionAmount: totals.amount,
    };
  }

  private resolveDayPeriod(dateInput?: string): DashboardPeriod {
    const now = new Date();
    let year = now.getUTCFullYear();
    let month = now.getUTCMonth();
    let day = now.getUTCDate();

    if (dateInput !== undefined) {
      const match = DATE_RE.exec(dateInput);

      if (!match) {
        throw AppError.badRequest(DASHBOARD_ERRORS.INVALID_DATE);
      }

      year = Number(match[1]);
      month = Number(match[2]) - 1;
      day = Number(match[3]);

      const probe = new Date(Date.UTC(year, month, day));

      if (
        probe.getUTCFullYear() !== year ||
        probe.getUTCMonth() !== month ||
        probe.getUTCDate() !== day
      ) {
        throw AppError.badRequest(DASHBOARD_ERRORS.INVALID_DATE);
      }
    }

    const start = new Date(Date.UTC(year, month, day));
    const end = new Date(Date.UTC(year, month, day + 1));

    return { start, end };
  }

  private resolveMonthPeriod(monthInput?: string): DashboardPeriod {
    const now = new Date();
    let year = now.getUTCFullYear();
    let month = now.getUTCMonth();

    if (monthInput !== undefined) {
      const match = MONTH_RE.exec(monthInput);

      if (!match) {
        throw AppError.badRequest(DASHBOARD_ERRORS.INVALID_MONTH);
      }

      year = Number(match[1]);
      month = Number(match[2]) - 1;

      if (month < 0 || month > 11) {
        throw AppError.badRequest(DASHBOARD_ERRORS.INVALID_MONTH);
      }
    }

    const start = new Date(Date.UTC(year, month, 1));
    const end = new Date(Date.UTC(year, month + 1, 1));

    return { start, end };
  }

  private formatDayLabel(date: Date): string {
    const y = date.getUTCFullYear();
    const m = String(date.getUTCMonth() + 1).padStart(2, '0');
    const d = String(date.getUTCDate()).padStart(2, '0');

    return `${y}-${m}-${d}`;
  }

  private formatMonthLabel(date: Date): string {
    const y = date.getUTCFullYear();
    const m = String(date.getUTCMonth() + 1).padStart(2, '0');

    return `${y}-${m}`;
  }

  private toSystemCsv(rows: TransactionReportRow[]): string {
    const header = [
      'orderId',
      'restaurantId',
      'customerId',
      'status',
      'totalAmount',
      'serviceFees',
      'placedAt',
      'createdAt',
      'cancelledAt',
    ].join(',');

    const lines = rows.map((row) =>
      [
        row.orderId,
        row.restaurantId,
        row.customerId,
        this.csvCell(row.status),
        this.csvCell(row.totalAmount),
        this.csvCell(row.serviceFees),
        this.csvCell(this.toIso(row.placedAt)),
        this.csvCell(this.toIso(row.createdAt)),
        this.csvCell(this.toIso(row.cancelledAt)),
      ].join(','),
    );

    return [header, ...lines].join('\n');
  }

  private toRestaurantCsv(rows: TransactionReportRow[]): string {
    const header = [
      'orderId',
      'customerId',
      'status',
      'totalAmount',
      'serviceFees',
      'placedAt',
      'createdAt',
      'cancelledAt',
    ].join(',');

    const lines = rows.map((row) =>
      [
        row.orderId,
        row.customerId,
        this.csvCell(row.status),
        this.csvCell(row.totalAmount),
        this.csvCell(row.serviceFees),
        this.csvCell(this.toIso(row.placedAt)),
        this.csvCell(this.toIso(row.createdAt)),
        this.csvCell(this.toIso(row.cancelledAt)),
      ].join(','),
    );

    return [header, ...lines].join('\n');
  }

  private toIso(value: Date | null): string {
    if (!value) {
      return '';
    }

    return value.toISOString();
  }

  private csvCell(value: string | number | null | undefined): string {
    if (value === null || value === undefined) {
      return '';
    }

    const text = String(value);

    if (/[",\n\r]/.test(text)) {
      return `"${text.replace(/"/g, '""')}"`;
    }

    return text;
  }
}

export const dashboardService = new DashboardService();
