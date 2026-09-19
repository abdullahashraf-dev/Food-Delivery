import { CartItemResponseDto, CartResponseDto } from '../dtos';
import { Cart } from '../models';
import { CartItemResponse } from '../types/cart';

const round = (value: number): number => Math.round(value * 100) / 100;

export const toCartItemResponse = (line: CartItemResponse): CartItemResponseDto => ({
  itemId: line.itemId,
  name: line.name,
  price: round(line.price),
  quantity: line.quantity,
  totalPrice: round(line.totalPrice),
});

export const toCartResponse = (cart: Cart, cartItems: CartItemResponse[]): CartResponseDto => {
  const items = cartItems.map(toCartItemResponse);

  return {
    guestToken: cart.guestToken,
    restaurantId: cartItems[0]?.restaurantId ?? null,
    items,
    subtotal: round(items.reduce((sum, item) => sum + item.totalPrice, 0)),
  };
};
