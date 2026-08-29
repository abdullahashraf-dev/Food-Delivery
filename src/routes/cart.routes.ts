import { Request } from 'express';
import { cartController } from '../controllers';
import {
  CartResponseDto,
  EditCartItemDto,
  EditCartItemParamsDto,
  GuestCartHeadersDto,
  OptionalGuestCartHeadersDto,
  GUEST_CART_TOKEN_HEADER,
} from '../dtos';
import { AppError, CART_ERRORS } from '../errors';
import { documentedRouter } from './documented-router';

const readGuestToken = (req: Request): { guestToken: string } => {
  const guestToken = req.header(GUEST_CART_TOKEN_HEADER);

  if (!guestToken) {
    throw AppError.badRequest(CART_ERRORS.GUEST_TOKEN_REQUIRED);
  }

  return { guestToken };
};

const readOptionalGuestToken = (req: Request): { guestToken?: string } => {
  const guestToken = req.header(GUEST_CART_TOKEN_HEADER);
  return guestToken === undefined ? {} : { guestToken };
};

const guestTokenHeader = {
  name: GUEST_CART_TOKEN_HEADER,
  description: 'Guest cart token',
  format: 'uuid',
};

const { router: cartRoutes, route } = documentedRouter('/cart');

route({
  method: 'get',
  path: '/',
  tag: 'Cart',
  summary: 'View cart',
  description:
    'Returns the current guest cart. A missing or unknown token returns an empty cart.',
  headerParams: [{ ...guestTokenHeader, required: false }],
  headers: OptionalGuestCartHeadersDto,
  mapHeaders: readOptionalGuestToken,
  responses: {
    200: { description: 'Cart contents', schema: CartResponseDto },
    400: { description: 'Invalid guest token' },
  },
  handler: cartController.viewCart,
});

route({
  method: 'post',
  path: '/items',
  tag: 'Cart',
  summary: 'Add item to cart',
  responses: { 200: { description: 'Item added (stub)', message: true } },
  handler: cartController.addItem,
});

route({
  method: 'patch',
  path: '/items/:itemId',
  tag: 'Cart',
  summary: 'Edit cart item quantity',
  description:
    'Sets the quantity of a cart line. A quantity of 0 removes the line from the cart.',
  headerParams: [guestTokenHeader],
  headers: GuestCartHeadersDto,
  mapHeaders: readGuestToken,
  params: EditCartItemParamsDto,
  body: EditCartItemDto,
  responses: {
    200: { description: 'Updated cart', schema: CartResponseDto },
    400: { description: 'Missing guest token, or invalid item id or quantity' },
    404: { description: 'Cart not found, or item not in cart' },
  },
  handler: cartController.editItem,
});

route({
  method: 'delete',
  path: '/items/:itemId',
  tag: 'Cart',
  summary: 'Remove item from cart',
  description: 'Removes one line from the cart by menu item id.',
  headerParams: [guestTokenHeader],
  headers: GuestCartHeadersDto,
  mapHeaders: readGuestToken,
  params: EditCartItemParamsDto,
  responses: {
    200: { description: 'Updated cart', schema: CartResponseDto },
    400: { description: 'Missing guest token, or invalid item id' },
    404: { description: 'Cart not found, or item not in cart' },
  },
  handler: cartController.removeItem,
});

route({
  method: 'delete',
  path: '/',
  tag: 'Cart',
  summary: 'Clear cart',
  responses: { 200: { description: 'Cart cleared (stub)', message: true } },
  handler: cartController.clearCart,
});

export { cartRoutes };
