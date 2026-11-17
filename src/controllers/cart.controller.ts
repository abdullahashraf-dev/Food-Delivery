import { Request, Response, RequestHandler } from 'express';
import { HttpStatus } from '../enums';
import { AppError, CART_ERRORS } from '../errors';
import { asyncHandler } from '../middlewares';
import { toCartResponse } from '../mappers';
import { cartService } from '../services';
import { ok } from '../shared';

export class CartController {
  public addItem: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const { items } = await cartService.addItem(
      req.customerId!,
      req.validated!.body.itemId,
      req.validated!.body.quantity,
    );

    res.status(HttpStatus.OK).json(ok(toCartResponse(items), 'Item added'));
  });

  public viewCart: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const result = await cartService.viewCart(req.customerId!);

    if (!result) {
      throw AppError.notFound(CART_ERRORS.CART_NOT_FOUND);
    }

    res.status(HttpStatus.OK).json(ok(toCartResponse(result.items)));
  });

  public editItem: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const { items } = await cartService.editItem(
      req.customerId!,
      req.validated!.params.itemId,
      req.validated!.body.quantity,
    );

    res.status(HttpStatus.OK).json(ok(toCartResponse(items), 'Cart item updated'));
  });

  public removeItem: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const { items } = await cartService.removeItem(
      req.customerId!,
      req.validated!.params.itemId,
    );

    res.status(HttpStatus.OK).json(ok(toCartResponse(items), 'Cart item removed'));
  });

  public clearCart: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const result = await cartService.clearCart(req.customerId!);

    res.status(HttpStatus.OK).json(
      ok({
        message: 'Cart cleared successfully',
        cart: result,
      }),
    );
  });
}

export const cartController = new CartController();
