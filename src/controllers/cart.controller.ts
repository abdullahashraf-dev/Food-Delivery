import { Request, Response, RequestHandler } from 'express';
import { HttpStatus } from '../enums';
import { asyncHandler } from '../middlewares';
import { cartService } from '../services';
import { ok } from '../shared';

export class CartController {
  public addItem: RequestHandler = asyncHandler(async (_req: Request, res: Response) => {
    res.status(HttpStatus.OK).json(ok(cartService.addItem()));
  });

  public removeItem: RequestHandler = asyncHandler(async (_req: Request, res: Response) => {
    res.status(HttpStatus.OK).json(ok(cartService.removeItem()));
  });

  public clearCart: RequestHandler = asyncHandler(async (_req: Request, res: Response) => {
    res.status(HttpStatus.OK).json(ok(cartService.clearCart()));
  });

  public editItem: RequestHandler = asyncHandler(async (_req: Request, res: Response) => {
    res.status(HttpStatus.OK).json(ok(cartService.editItem()));
  });

  public viewCart: RequestHandler = asyncHandler(async (_req: Request, res: Response) => {
    res.status(HttpStatus.OK).json(ok(cartService.viewCart()));
  });
}

export const cartController = new CartController();
