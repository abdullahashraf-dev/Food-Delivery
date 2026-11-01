import { Request, RequestHandler, Response } from 'express';
import { HttpStatus } from '../enums';
import { AUTH_MESSAGES } from '../errors';
import { toActivateAccount, toAuthSession, toRegisterCustomer } from '../mappers';
import { asyncHandler } from '../middlewares';
import { customerAuthService } from '../services';
import { ok } from '../shared';

export class CustomerAuthController {
  public registerCustomer: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const customer = await customerAuthService.registerCustomer(req.validated!.body);

    res
      .status(HttpStatus.CREATED)
      .json(ok(toRegisterCustomer(customer), AUTH_MESSAGES.VERIFICATION_CODE_SENT));
  });

  public verifyPhone: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const session = await customerAuthService.verifyPhone(req.validated!.body);

    res.status(HttpStatus.OK).json(ok(toAuthSession(session)));
  });

  public resendOtp: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const customer = await customerAuthService.resendOtp(req.validated!.body);

    res
      .status(HttpStatus.OK)
      .json(ok(toRegisterCustomer(customer), AUTH_MESSAGES.VERIFICATION_CODE_SENT));
  });

  public forgotPassword: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    await customerAuthService.forgotPassword(req.validated!.body);

    res.status(HttpStatus.OK).json(ok({}, AUTH_MESSAGES.PASSWORD_RESET_CODE_SENT));
  });

  public resetPassword: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    await customerAuthService.resetPassword(req.validated!.body);

    res.status(HttpStatus.OK).json(ok({}, AUTH_MESSAGES.PASSWORD_UPDATED));
  });

  public login: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const session = await customerAuthService.login(req.validated!.body);

    res.status(HttpStatus.OK).json(ok(toAuthSession(session)));
  });

  public sendLoginOtp: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    await customerAuthService.sendLoginOtp(req.validated!.body);

    res.status(HttpStatus.OK).json(ok({}, AUTH_MESSAGES.LOGIN_CODE_SENT));
  });

  public loginWithOtp: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const session = await customerAuthService.loginWithOtp(req.validated!.body);

    res.status(HttpStatus.OK).json(ok(toAuthSession(session)));
  });

  public refresh: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const session = await customerAuthService.createrefreshToken(req.validated!.body);

    res.status(HttpStatus.OK).json(ok(toAuthSession(session)));
  });

  public logout: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    await customerAuthService.logout(req.validated!.body);

    res.status(HttpStatus.OK).json(ok({}, AUTH_MESSAGES.LOGGED_OUT));
  });

  public activateAccount: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const account = await customerAuthService.activateAccount(req.validated!.body);

    res.status(HttpStatus.OK).json(ok(toActivateAccount(account)));
  });
}

export const customerAuthController = new CustomerAuthController();
