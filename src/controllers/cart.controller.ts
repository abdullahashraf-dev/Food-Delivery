import { randomUUID } from 'crypto';
import { Request, Response, RequestHandler } from 'express';
import { StatusCodes } from 'http-status-codes';
import {
  AddCartItemDto,
  EditCartItemDto,
  EditCartItemParamsDto,
  GuestCartHeadersDto,
  OptionalGuestCartHeadersDto,
} from '../dtos';
import { asyncHandler, validated } from '../middlewares';
import { cartService } from '../services';
import { ok } from '../shared';

export class CartController {
  public addItem: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const { body, headers } = validated<unknown, AddCartItemDto, OptionalGuestCartHeadersDto>(req);
    const guestToken = headers.guestToken ?? randomUUID();

    let cart = await cartService.getCartByGuestToken(guestToken);
    if (!cart) {
      cart = await cartService.createCartForGuest(guestToken);
    }

    const addedItem = await cartService.addItem(cart.cartId.toString(), String(body.itemId));
    res.status(StatusCodes.OK).json(ok({ guestToken, cartId: cart.cartId, item: addedItem }));
  });

  public removeItem: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const { params, headers } = validated<
      EditCartItemParamsDto,
      unknown,
      GuestCartHeadersDto
    >(req);

    const cart = await cartService.removeItem(headers.guestToken, params.itemId);

    res.status(StatusCodes.OK).json(ok(cart, 'Cart item removed'));
  });

  public clearCart: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const { headers } = validated<unknown, unknown, OptionalGuestCartHeadersDto>(req);
    const guestToken = headers.guestToken;
    if (!guestToken) {
      return res.status(StatusCodes.OK).json(
        ok({
          message: 'Cart cleared successfully',
          cart: { items: [], subtotal: 0 },
        }),
      );
    }
    const result = await cartService.clearCart(guestToken);
    res.status(StatusCodes.OK).json(
      ok({
        message: 'Cart cleared successfully',
        cart: result,
      }),
    );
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

    res.status(StatusCodes.OK).json(ok(cart, 'Cart item updated'));
  });

  public viewCart: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const { headers } = validated<unknown, unknown, OptionalGuestCartHeadersDto>(req);
    const cart = await cartService.viewCart(headers.guestToken);

    res.status(StatusCodes.OK).json(ok(cart));
  });
}

export const cartController = new CartController();
