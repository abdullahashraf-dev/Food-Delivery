import { CartItemResponseDto, CartResponseDto } from '../dtos';
import { Cart } from '../models';
import { CartItemResponse } from '../repositories';

const round = (value: number): number => Math.round(value * 100) / 100;

export const toCartItemResponse = (line: CartItemResponse): CartItemResponseDto => ({
  itemId: line.itemId,
  name: line.name,
  price: round(line.price),
  quantity: line.quantity,
  totalPrice: round(line.totalPrice),
});

export const toCartResponse = (cart: Cart, lines: CartItemResponse[]): CartResponseDto => {
  const items = lines.map(toCartItemResponse);

  return {
    guestToken: cart.guestToken,
    restaurantId: lines[0]?.restaurantId ?? null,
    items,
    subtotal: round(items.reduce((sum, item) => sum + item.totalPrice, 0)),
  };
};
