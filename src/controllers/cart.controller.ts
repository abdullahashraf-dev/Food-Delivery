import { Request, Response, RequestHandler } from 'express';
import { ReasonPhrases, StatusCodes } from 'http-status-codes';
import {
  EditCartItemDto,
  EditCartItemParamsDto,
  GuestCartHeadersDto,
  OptionalGuestCartHeadersDto,
} from '../dtos';
import { asyncHandler, validated } from '../middlewares';
import { cartService } from '../services';
import { ok } from '../shared';

import { randomUUID } from 'crypto';//this is used to generate a unique identifier for guest users who do not have a cart token.

export class CartController {
  public addItem: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    // Extract the guest token from the request headers. If not present, generate a new one.
    const headerGuestToken = req.header('x-guest-cart-token');
    const guestToken = headerGuestToken && headerGuestToken.trim() ? headerGuestToken.trim() : randomUUID();


    const body = req.body ?? {};
    const { itemId, restaurantId, quantity } = body;
    if (!itemId || !restaurantId || !Number.isInteger(Number(quantity)) || Number(quantity) <= 0) {
      return res.status(StatusCodes.BAD_REQUEST).json({ message: ReasonPhrases.BAD_REQUEST });
    }
    /*const { itemId, restaurantId, quantity } = req.body;
    const qty = Number(quantity);
    if (!itemId || !restaurantId || !Number.isInteger(qty) || qty <= 0) {
      return res.status(StatusCodes.BAD_REQUEST).json({ message: ReasonPhrases.BAD_REQUEST });
    }*/


    let cart = await cartService.getCartByGuestToken(guestToken);
    if (!cart) {
      cart = await cartService.createCartForGuest(guestToken);
    }

    const addedItem = await cartService.addItem(cart.cartId.toString(), itemId);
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

  public clearCart: RequestHandler = asyncHandler(async (_req: Request, res: Response) => {
    const guestToken = _req.header('x-guest-cart-token');
    if (!guestToken) {// is this code really usefull?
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
