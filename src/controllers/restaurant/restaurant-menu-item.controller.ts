import { Request, Response, RequestHandler } from 'express';
import { HttpStatus } from '../../enums';
import { toCreatedMenuItemResponse } from '../../mappers';
import { asyncHandler } from '../../middlewares';
import { restaurantMenuItemService } from '../../services';
import { ok } from '../../shared';

export class RestaurantMenuItemController {
  public addMenuItem: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const { params, body } = req.validated!;
    const item = await restaurantMenuItemService.addOwnedMenuItem({
      restaurantId: params.restaurantId,
      menuId: params.menuId,
      userId: req.userId!,
      name: body.name,
      price: body.price,
      imagePath: body.imagePath,
      description: body.description,
      notes: body.notes,
      categoryIds: body.categoryIds,
    });

    res.status(HttpStatus.CREATED).json(ok(toCreatedMenuItemResponse(item), 'Item added'));
  });

  public editMenuItem: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const { params, body } = req.validated!;
    const item = await restaurantMenuItemService.editOwnedMenuItem({
      restaurantId: params.restaurantId,
      menuId: params.menuId,
      itemId: params.itemId,
      userId: req.userId!,
      name: body.name,
      price: body.price,
      imagePath: body.imagePath,
      description: body.description,
      notes: body.notes,
      categoryIds: body.categoryIds,
    });

    res.status(HttpStatus.OK).json(ok(toCreatedMenuItemResponse(item), 'Item updated'));
  });

  public removeMenuItem: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const { params } = req.validated!;
    await restaurantMenuItemService.removeOwnedMenuItem({
      restaurantId: params.restaurantId,
      menuId: params.menuId,
      itemId: params.itemId,
      userId: req.userId!,
    });

    res.status(HttpStatus.OK).json(ok({}, 'Item removed'));
  });

  public enableMenuItem: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const { params } = req.validated!;
    const item = await restaurantMenuItemService.enableOwnedMenuItem({
      restaurantId: params.restaurantId,
      menuId: params.menuId,
      itemId: params.itemId,
      userId: req.userId!,
    });

    res.status(HttpStatus.OK).json(ok(toCreatedMenuItemResponse(item), 'Item enabled'));
  });

  public disableMenuItem: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const { params } = req.validated!;
    const item = await restaurantMenuItemService.disableOwnedMenuItem({
      restaurantId: params.restaurantId,
      menuId: params.menuId,
      itemId: params.itemId,
      userId: req.userId!,
    });

    res.status(HttpStatus.OK).json(ok(toCreatedMenuItemResponse(item), 'Item disabled'));
  });
}

export const restaurantMenuItemController = new RestaurantMenuItemController();
