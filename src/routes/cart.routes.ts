import { Request, Router } from 'express';
import { cartController } from '../controllers';
import {
  EditCartItemDto,
  EditCartItemParamsDto,
  GuestCartHeadersDto,
  OptionalGuestCartHeadersDto,
  GUEST_CART_TOKEN_HEADER,
} from '../dtos';
import { validateRequest } from '../middlewares';

const mapGuestToken = (req: Request) => ({
  guestToken: req.header(GUEST_CART_TOKEN_HEADER),
});

const mapOptionalGuestToken = (req: Request) => {
  const guestToken = req.header(GUEST_CART_TOKEN_HEADER);
  return guestToken === undefined ? {} : { guestToken };
};

const cartRoutes = Router();

cartRoutes.get(
  '/',
  validateRequest({ headers: OptionalGuestCartHeadersDto }, mapOptionalGuestToken),
  cartController.viewCart,
);

cartRoutes.post('/items', cartController.addItem);

cartRoutes.patch(
  '/items/:itemId',
  validateRequest(
    {
      params: EditCartItemParamsDto,
      body: EditCartItemDto,
      headers: GuestCartHeadersDto,
    },
    mapGuestToken,
  ),
  cartController.editItem,
);

cartRoutes.delete(
  '/items/:itemId',
  validateRequest(
    {
      params: EditCartItemParamsDto,
      headers: GuestCartHeadersDto,
    },
    mapGuestToken,
  ),
  cartController.removeItem,
);

cartRoutes.delete('/', cartController.clearCart);

export { cartRoutes };
