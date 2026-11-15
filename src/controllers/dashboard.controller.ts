import { Request, RequestHandler, Response } from 'express';
import { HttpStatus } from '../enums';
import { asyncHandler } from '../middlewares';
import { dashboardService } from '../services/dashboard.service';
import { ok } from '../shared';
import { TransactionReportResult } from '../types/dashboard';

const sendCsv = (res: Response, report: TransactionReportResult): void => {
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${report.filename}"`);
  res.status(HttpStatus.OK).send(report.csv);
};

export class DashboardController {
  public getSystemDashboard: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const metrics = await dashboardService.getSystemMetrics(req.validated?.query ?? {});

    res.status(HttpStatus.OK).json(ok(metrics));
  });

  public getRestaurantDashboard: RequestHandler = asyncHandler(
    async (req: Request, res: Response) => {
      const { params, query } = req.validated!;
      const metrics = await dashboardService.getRestaurantMetrics(
        params.restaurantId,
        req.userId!,
        query ?? {},
      );

      res.status(HttpStatus.OK).json(ok(metrics));
    },
  );

  public getSystemDailyTransactionsReport: RequestHandler = asyncHandler(
    async (req: Request, res: Response) => {
      const report = await dashboardService.getSystemDailyTransactionsReport(
        req.validated?.query ?? {},
      );

      sendCsv(res, report);
    },
  );

  public getSystemMonthlyTransactionsReport: RequestHandler = asyncHandler(
    async (req: Request, res: Response) => {
      const report = await dashboardService.getSystemMonthlyTransactionsReport(
        req.validated?.query ?? {},
      );

      sendCsv(res, report);
    },
  );

  public getRestaurantDailyTransactionsReport: RequestHandler = asyncHandler(
    async (req: Request, res: Response) => {
      const { params, query } = req.validated!;
      const report = await dashboardService.getRestaurantDailyTransactionsReport(
        params.restaurantId,
        req.userId!,
        query ?? {},
      );

      sendCsv(res, report);
    },
  );

  public getRestaurantMonthlyTransactionsReport: RequestHandler = asyncHandler(
    async (req: Request, res: Response) => {
      const { params, query } = req.validated!;
      const report = await dashboardService.getRestaurantMonthlyTransactionsReport(
        params.restaurantId,
        req.userId!,
        query ?? {},
      );

      sendCsv(res, report);
    },
  );
}

export const dashboardController = new DashboardController();
