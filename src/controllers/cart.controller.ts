import { Request, Response, RequestHandler } from 'express';
import {
  EditCartItemDto,
  EditCartItemParamsDto,
  GuestCartHeadersDto,
  OptionalGuestCartHeadersDto,
} from '../dtos';
import { HttpStatus } from '../enums';
import { asyncHandler, validated } from '../middlewares';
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

  public viewCart: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const { headers } = validated<unknown, unknown, OptionalGuestCartHeadersDto>(req);
    const cart = await cartService.viewCart(headers.guestToken);

    res.status(HttpStatus.OK).json(ok(cart));
  });
}

export const cartController = new CartController();
