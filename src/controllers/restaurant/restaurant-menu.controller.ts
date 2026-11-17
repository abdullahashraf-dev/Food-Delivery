import { Request, Response, RequestHandler } from 'express';
import { HttpStatus } from '../../enums';
import { toMenuDetailResponse, toMenuResponse } from '../../mappers';
import { asyncHandler } from '../../middlewares';
import { restaurantMenuService } from '../../services';
import { ok } from '../../shared';

export class RestaurantMenuController {
  public createMenu: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const { params } = req.validated!;
    const menu = await restaurantMenuService.createRestaurantMenu({
      restaurantId: params.restaurantId,
      userId: req.userId!,
    });

    res.status(HttpStatus.CREATED).json(ok(toMenuResponse(menu), 'Menu created'));
  });

  public getRestaurantMenus: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const { params } = req.validated!;
    const menus = await restaurantMenuService.getRestaurantMenus(params.restaurantId, req.userId!);

    res.status(HttpStatus.OK).json(ok(menus.map(toMenuResponse)));
  });

  public viewRestaurantMenu: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const { params } = req.validated!;
    const menu = await restaurantMenuService.getOwnedRestaurantMenu(
      params.restaurantId,
      params.menuId,
      req.userId!,
    );

    res.status(HttpStatus.OK).json(ok(toMenuDetailResponse(menu)));
  });

  public enableRestaurantMenu: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const { params } = req.validated!;
    const menu = await restaurantMenuService.enableOwnedMenu(params.restaurantId, params.menuId, req.userId!);

    res.status(HttpStatus.OK).json(ok(toMenuResponse(menu), 'Menu enabled'));
  });

  public disableRestaurantMenu: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const { params } = req.validated!;
    const menu = await restaurantMenuService.disableOwnedMenu(params.restaurantId, params.menuId, req.userId!);

    res.status(HttpStatus.OK).json(ok(toMenuResponse(menu), 'Menu disabled'));
  });
}

export const restaurantMenuController = new RestaurantMenuController();
