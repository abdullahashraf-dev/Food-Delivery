import { Request, RequestHandler, Response } from 'express';
import { HttpStatus } from '../enums';
import { AUTH_MESSAGES } from '../errors';
import { toRestaurantAuthSession } from '../mappers';
import { asyncHandler } from '../middlewares';
import { restaurantAuthService } from '../services';
import { ok } from '../shared';

export class RestaurantAuthController {
  public login: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const session = await restaurantAuthService.login(req.validated!.body);

    res.status(HttpStatus.OK).json(ok(toRestaurantAuthSession(session)));
  });

  public refresh: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const session = await restaurantAuthService.refresh(req.validated!.body);

    res.status(HttpStatus.OK).json(ok(toRestaurantAuthSession(session)));
  });

  public logout: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    await restaurantAuthService.logout(req.validated!.body);

    res.status(HttpStatus.OK).json(ok({}, AUTH_MESSAGES.LOGGED_OUT));
  });
}

export const restaurantAuthController = new RestaurantAuthController();
