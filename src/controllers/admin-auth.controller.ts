import { Request, RequestHandler, Response } from 'express';
import { HttpStatus } from '../enums';
import { AUTH_MESSAGES } from '../errors';
import { toAdminAuthSession } from '../mappers';
import { asyncHandler } from '../middlewares';
import { adminAuthService } from '../services/admin-auth.service';
import { ok } from '../shared';

export class AdminAuthController {
  public login: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const session = await adminAuthService.login(req.validated!.body);

    res.status(HttpStatus.OK).json(ok(toAdminAuthSession(session)));
  });

  public refresh: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const session = await adminAuthService.refresh(req.validated!.body);

    res.status(HttpStatus.OK).json(ok(toAdminAuthSession(session)));
  });

  public logout: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    await adminAuthService.logout(req.validated!.body);

    res.status(HttpStatus.OK).json(ok({}, AUTH_MESSAGES.LOGGED_OUT));
  });
}

export const adminAuthController = new AdminAuthController();
