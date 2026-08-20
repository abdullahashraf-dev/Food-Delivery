import { Request, Response, RequestHandler } from 'express';
import { HttpStatus } from '../enums';
import { asyncHandler } from '../middlewares';
import { healthService } from '../services';
import { fail, ok } from '../shared';

export class HealthController {
  public getLiveness: RequestHandler = asyncHandler(async (_req: Request, res: Response) => {
    const data = healthService.getLiveness();
    res.status(HttpStatus.OK).json(ok(data));
  });

  public getReadiness: RequestHandler = asyncHandler(async (_req: Request, res: Response) => {
    const data = await healthService.getReadiness();

    if (data.status === 'ok') {
      res.status(HttpStatus.OK).json(ok(data));
      return;
    }

    res.status(HttpStatus.SERVICE_UNAVAILABLE).json(fail('Service unavailable', data));
  });
}

export const healthController = new HealthController();
