import { it } from 'node:test';
import { CartResponseDto } from '../dtos';
import { AppError, CART_ERRORS } from '../errors';
import { Cart, CartItem } from '../models';
import { cartRepository } from '../repositories';
import { logger } from '../shared';
import { toCartResponse } from '../transformers';

export class CartService {
  addItem(): { message: string } {
    return { message: 'Add item to cart' };
  }

  async removeItem(guestToken: string, itemId: number): Promise<CartResponseDto> {
    const cart = await this.getCartOrFail(guestToken);
    const line = await this.getCartLineOrFail(cart.cartId, itemId);

    await cartRepository.removeLine(line.cartItemId);
    await cartRepository.recalculateTotals(cart.cartId);

    return this.buildCartResponse(cart);
  }

  clearCart(): { message: string } {
    return { message: 'Clear cart' };
  }

  async editItem(
    guestToken: string,
    itemId: number,
    quantity: number,
  ): Promise<CartResponseDto> {
    const cart = await this.getCartOrFail(guestToken);
    const line = await this.getCartLineOrFail(cart.cartId, itemId);

    await this.applyQuantityChange(line, quantity);
    await cartRepository.recalculateTotals(cart.cartId);

    return this.buildCartResponse(cart);
  }

  viewCart(): { message: string } {
    return { message: 'View cart' };
  }

  private async getCartOrFail(guestToken: string): Promise<Cart> {
    const cart = await cartRepository.findByGuestToken(guestToken);

    if (!cart) {
      throw AppError.notFound(CART_ERRORS.CART_NOT_FOUND);
    }

    return cart;
  }

  private async getCartLineOrFail(cartId: number, itemId: number): Promise<CartItem> {
    const line = await cartRepository.findLineByItemId(cartId, itemId);

    if (!line) {
      throw AppError.notFound(CART_ERRORS.ITEM_NOT_IN_CART);
    }

    return line;
  }

  private async applyQuantityChange(line: CartItem, quantity: number): Promise<void> {
    if (quantity === 0) {
      await cartRepository.removeLine(line.cartItemId);
      return;
    }

    await cartRepository.updateLineQuantity(line.cartItemId, quantity);
  }

  private async buildCartResponse(cart: Cart): Promise<CartResponseDto> {
    const lines = await cartRepository.findCartLines(cart.cartId);

    return toCartResponse(cart, lines);
  }
}

export const cartService = new CartService();
