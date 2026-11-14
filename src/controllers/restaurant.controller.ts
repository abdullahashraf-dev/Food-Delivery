import { Request, Response, RequestHandler } from 'express';
import { HttpStatus } from '../enums';
import {
  toCategoryResponse,
  toCreatedMenuItemResponse,
  toMenuDetailResponse,
  toMenuResponse,
  toOrderDetailsResponse,
  toOrderItemInputs,
  toRestaurantOrderHistory,
  toRestaurantResponse,
} from '../mappers';
import { asyncHandler } from '../middlewares';
import { restaurantOrderService, restaurantService } from '../services';
import { ok } from '../shared';

export class RestaurantController {
  public listOrders: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const { params, query } = req.validated!;
    const history = await restaurantOrderService.listOrders(
      params.restaurantId,
      query,
      req.userId!,
    );

    res.status(HttpStatus.OK).json(ok(toRestaurantOrderHistory(history)));
  });

  public cancelOrder: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const { params, body } = req.validated!;
    const order = await restaurantOrderService.cancelOrder(
      params.restaurantId,
      params.orderId,
      req.userId!,
      body?.reason,
    );

    res
      .status(HttpStatus.OK)
      .json(ok(toOrderDetailsResponse(order, toOrderItemInputs(order.orderItems)), 'Order canceled'));
  });

  public updateOrderStatus: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const { params, body } = req.validated!;
    const order = await restaurantOrderService.updateOrderStatus(
      params.restaurantId,
      params.orderId,
      req.userId!,
      body.status,
    );

    res
      .status(HttpStatus.OK)
      .json(
        ok(toOrderDetailsResponse(order, toOrderItemInputs(order.orderItems)), 'Order status updated'),
      );
  });

  public viewRestaurant: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const { params } = req.validated!;
    const restaurant = await restaurantService.getUserOwnedRestaurant(params.restaurantId, req.userId!);

    res.status(HttpStatus.OK).json(ok(toRestaurantResponse(restaurant)));
  });

  public updateRestaurant: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const { params, body } = req.validated!;
    const restaurant = await restaurantService.updateRestaurant(
      params.restaurantId,
      req.userId!,
      body,
    );

    res.status(HttpStatus.OK).json(ok(toRestaurantResponse(restaurant), 'Restaurant updated'));
  });

  public enableRestaurant: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const { params } = req.validated!;
    const restaurant = await restaurantService.enableRestaurant(params.restaurantId, req.userId!);

    res.status(HttpStatus.OK).json(ok(toRestaurantResponse(restaurant), 'Restaurant enabled'));
  });

  public disableRestaurant: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const { params } = req.validated!;
    const restaurant = await restaurantService.disableRestaurant(params.restaurantId, req.userId!);

    res.status(HttpStatus.OK).json(ok(toRestaurantResponse(restaurant), 'Restaurant disabled'));
  });

  public registerRestaurant: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const { body } = req.validated!;
    const restaurant = await restaurantService.registerRestaurant(body);

    res
      .status(HttpStatus.CREATED)
      .json(ok(toRestaurantResponse(restaurant), 'Restaurant registered'));
  });

  public createMenu: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const { params } = req.validated!;
    const menu = await restaurantService.createMenu({
      restaurantId: params.restaurantId,
      userId: req.userId!,
    });

    res.status(HttpStatus.CREATED).json(ok(toMenuResponse(menu), 'Menu created'));
  });

  public getRestaurantMenus: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const { params } = req.validated!;
    const menus = await restaurantService.getRestaurantMenus(params.restaurantId, req.userId!);

    res.status(HttpStatus.OK).json(ok(menus.map(toMenuResponse)));
  });

  public viewRestaurantMenu: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const { params } = req.validated!;
    const menu = await restaurantService.getOwnedRestaurantMenu(
      params.restaurantId,
      params.menuId,
      req.userId!,
    );

    res.status(HttpStatus.OK).json(ok(toMenuDetailResponse(menu)));
  });

  public getMenuCategories: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const { params } = req.validated!;
    const categories = await restaurantService.getMenuCategories(
      params.restaurantId,
      params.menuId,
      req.userId!,
    );

    res.status(HttpStatus.OK).json(ok(categories.map(toCategoryResponse)));
  });

  public updateMenuCategory: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const { params, body } = req.validated!;
    const category = await restaurantService.updateMenuCategory({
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
    const category = await restaurantService.deleteMenuCategory({
      restaurantId: params.restaurantId,
      menuId: params.menuId,
      categoryId: params.categoryId,
      userId: req.userId!,
    });

    res.status(HttpStatus.OK).json(ok(toCategoryResponse(category), 'Category deleted'));
  });

  public addMenuItem: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const { params, body } = req.validated!;
    const item = await restaurantService.addMenuItem({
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
    const item = await restaurantService.editMenuItem({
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

  public createMenuCategory: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const { params, body } = req.validated!;
    const category = await restaurantService.createMenuCategory({
      restaurantId: params.restaurantId,
      menuId: params.menuId,
      userId: req.userId!,
      title: body.title,
    });

    res.status(HttpStatus.CREATED).json(ok(toCategoryResponse(category), 'Category created'));
  });

  public enableRestaurantMenu: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const { params } = req.validated!;
    const menu = await restaurantService.enableRestaurantMenu(params.restaurantId, params.menuId, req.userId!);

    res.status(HttpStatus.OK).json(ok(toMenuResponse(menu), 'Menu enabled'));
  });

  public disableRestaurantMenu: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const { params } = req.validated!;
    const menu = await restaurantService.disableRestaurantMenu(params.restaurantId, params.menuId, req.userId!);

    res.status(HttpStatus.OK).json(ok(toMenuResponse(menu), 'Menu disabled'));
  });
}

export const restaurantController = new RestaurantController();
