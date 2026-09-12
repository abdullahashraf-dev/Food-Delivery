import { randomUUID } from 'crypto';
import { Request, Response, RequestHandler } from 'express';
import { HttpStatus } from '../enums';
import { asyncHandler } from '../middlewares';
import { cartService } from '../services';
import { ok } from '../shared';
import { toCartResponse } from '../mappers';

export class CartController {
  public addItem: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const { body, headers } = req.validated!;
    const guestToken = headers.guestToken ?? randomUUID();

    let cart = await cartService.getCartByGuestToken(guestToken);
    if (!cart) {
      cart = await cartService.createCartForGuest(guestToken);
    }

    const addedItem = await cartService.addItem(cart.cartId.toString(), String(body.itemId));
    res.status(HttpStatus.OK).json(ok({ guestToken, cartId: cart.cartId, item: addedItem }));
  });

  public removeItem: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const { params, headers } = req.validated!;

    const { cart, items } = await cartService.removeItem(headers.guestToken, params.itemId);

    res.status(HttpStatus.OK).json(ok(toCartResponse(cart, items), 'Cart item removed'));
  });

  public clearCart: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const { headers } = req.validated!;
    const guestToken = headers.guestToken;
    if (!guestToken) {
      return res.status(HttpStatus.OK).json(
        ok({
          message: 'Cart cleared successfully',
          cart: { items: [], subtotal: 0 },
        }),
      );
    }
    const result = await cartService.clearCart(guestToken);
    res.status(HttpStatus.OK).json(
      ok({
        message: 'Cart cleared successfully',
        cart: result,
      }),
    );
  });

  public editItem: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const { params, body, headers } = req.validated!;

    const { cart, items } = await cartService.editItem(
      headers.guestToken,
      params.itemId,
      body.quantity,
    );

    res.status(HttpStatus.OK).json(ok(toCartResponse(cart, items), 'Cart item updated'));
  });

  public viewCart: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const { headers } = req.validated!;
    const { cart, items } = await cartService.viewCart(headers.guestToken);

    res.status(HttpStatus.OK).json(ok(toCartResponse(cart, items)));
  });
}

export const cartController = new CartController();
