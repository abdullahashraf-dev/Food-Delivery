import '../../docs/extend-zod';
import { z } from 'zod';
import { DASHBOARD_ERRORS } from '../../errors';

export const DashboardPeriodQueryDto = z.object({
  date: z
    .string({ error: DASHBOARD_ERRORS.INVALID_DATE })
    .regex(/^\d{4}-\d{2}-\d{2}$/, DASHBOARD_ERRORS.INVALID_DATE)
    .optional()
    .openapi({
      description: 'UTC calendar day (YYYY-MM-DD) for daily metrics; defaults to today UTC',
      example: '2026-11-15',
      param: { name: 'date', in: 'query' },
    }),
  month: z
    .string({ error: DASHBOARD_ERRORS.INVALID_MONTH })
    .regex(/^\d{4}-\d{2}$/, DASHBOARD_ERRORS.INVALID_MONTH)
    .optional()
    .openapi({
      description: 'UTC calendar month (YYYY-MM) for monthly metrics; defaults to current month UTC',
      example: '2026-11',
      param: { name: 'month', in: 'query' },
    }),
});

export type DashboardPeriodQueryDto = z.infer<typeof DashboardPeriodQueryDto>;

export const DailyReportQueryDto = z.object({
  date: z
    .string({ error: DASHBOARD_ERRORS.INVALID_DATE })
    .regex(/^\d{4}-\d{2}-\d{2}$/, DASHBOARD_ERRORS.INVALID_DATE)
    .optional()
    .openapi({
      description: 'UTC calendar day (YYYY-MM-DD); defaults to today UTC',
      example: '2026-11-15',
      param: { name: 'date', in: 'query' },
    }),
});

export type DailyReportQueryDto = z.infer<typeof DailyReportQueryDto>;

export const MonthlyReportQueryDto = z.object({
  month: z
    .string({ error: DASHBOARD_ERRORS.INVALID_MONTH })
    .regex(/^\d{4}-\d{2}$/, DASHBOARD_ERRORS.INVALID_MONTH)
    .optional()
    .openapi({
      description: 'UTC calendar month (YYYY-MM); defaults to current month UTC',
      example: '2026-11',
      param: { name: 'month', in: 'query' },
    }),
});

export type MonthlyReportQueryDto = z.infer<typeof MonthlyReportQueryDto>;
