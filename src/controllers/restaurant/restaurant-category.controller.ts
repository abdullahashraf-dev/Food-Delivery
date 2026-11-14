import { Request, Response, RequestHandler } from 'express';
import { HttpStatus } from '../../enums';
import { toCategoryResponse } from '../../mappers';
import { asyncHandler } from '../../middlewares';
import { restaurantCategoryService } from '../../services';
import { ok } from '../../shared';

export class RestaurantCategoryController {
  public getMenuCategories: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const { params } = req.validated!;
    const categories = await restaurantCategoryService.getOwnedMenuCategories(
      params.restaurantId,
      params.menuId,
      req.userId!,
    );

    res.status(HttpStatus.OK).json(ok(categories.map(toCategoryResponse)));
  });

  public updateMenuCategory: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const { params, body } = req.validated!;
    const category = await restaurantCategoryService.updateMenuCategory({
      restaurantId: params.restaurantId,
      menuId: params.menuId,
      categoryId: params.categoryId,
      userId: req.userId!,
      title: body.title,
      isActive: body.isActive,
    });

    res.status(HttpStatus.OK).json(ok(toCategoryResponse(category), 'Category updated'));
  });

  public deleteMenuCategory: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const { params } = req.validated!;
    const category = await restaurantCategoryService.deleteMenuCategory({
      restaurantId: params.restaurantId,
      menuId: params.menuId,
      categoryId: params.categoryId,
      userId: req.userId!,
    });

    res.status(HttpStatus.OK).json(ok(toCategoryResponse(category), 'Category deleted'));
  });

  public createMenuCategory: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const { params, body } = req.validated!;
    const category = await restaurantCategoryService.createMenuCategory({
      restaurantId: params.restaurantId,
      menuId: params.menuId,
      userId: req.userId!,
      title: body.title,
    });

    res.status(HttpStatus.CREATED).json(ok(toCategoryResponse(category), 'Category created'));
  });
}

export const restaurantCategoryController = new RestaurantCategoryController();
