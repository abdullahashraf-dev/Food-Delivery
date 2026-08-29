import { Request, Response, RequestHandler } from 'express';
import {
  EditCartItemDto,
  EditCartItemParamsDto,
  GuestCartHeadersDto,
} from '../dtos';
import { HttpStatus } from '../enums';
import { asyncHandler, validated } from '../middlewares';
import { cartService } from '../services';
import { ok } from '../shared';

export class CartController {
  public addItem: RequestHandler = asyncHandler(async (_req: Request, res: Response) => {
    res.status(HttpStatus.OK).json(ok(cartService.addItem()));
  });

  public removeItem: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const { params, headers } = validated<
      EditCartItemParamsDto,
      unknown,
      GuestCartHeadersDto
    >(req);

    const cart = await cartService.removeItem(headers.guestToken, params.itemId);

    res.status(HttpStatus.OK).json(ok(cart, 'Cart item removed'));
  });

  public clearCart: RequestHandler = asyncHandler(async (_req: Request, res: Response) => {
    res.status(HttpStatus.OK).json(ok(cartService.clearCart()));
  });

  public editItem: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const { params, body, headers } = validated<
      EditCartItemParamsDto,
      EditCartItemDto,
      GuestCartHeadersDto
    >(req);

    const cart = await cartService.editItem(
      headers.guestToken,
      params.itemId,
      body.quantity,
    );

    res.status(HttpStatus.OK).json(ok(cart, 'Cart item updated'));
  });

  public viewCart: RequestHandler = asyncHandler(async (_req: Request, res: Response) => {
    res.status(HttpStatus.OK).json(ok(cartService.viewCart()));
  });
}

export const cartController = new CartController();
