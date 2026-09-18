import type { EntityManager } from 'typeorm';
import { AppError, CART_ERRORS } from '../errors';
import { Cart, CartItem, Item } from '../models';
import { cartRepository } from '../repositories/cart.repository';
import { CartItemResponse, CheckoutCartItem } from '../types/cart';

export class CartService {
  async getCartByGuestToken(guestToken: string): Promise<Cart | null> {
    return cartRepository.findByGuestToken(guestToken);
  }

  async createCartForGuest(guestToken: string): Promise<Cart> {
    return cartRepository.insertGuestCart(guestToken);
  }

  async addItem(cartId: string, itemId: string): Promise<CartItem> {
    const numericCartId = Number(cartId);
    const numericItemId = Number(itemId);
    const targetItem = await this.getItemOrFail(numericItemId);
    const existingCartItems = await cartRepository.findLinesByCartId(numericCartId);

    this.assertSameRestaurant(existingCartItems, targetItem.restaurantId);

    return this.addOrIncrementLine(numericCartId, targetItem, existingCartItems);
  }

  async removeItem(guestToken: string, itemId: number): Promise<{ cart: Cart; items: CartItemResponse[] }> {
    const { cart, cartItem } = await this.getCartByGuestTokenWithItem(guestToken, itemId);

    await this.updateCartItemQuantity(cartItem, 0);

    return this.getCartWithItems(cart);
  }

  async clearCart(guestToken: string): Promise<{ items: any[]; subtotal: number }> {
    const cart = await this.getCartByGuestToken(guestToken);
    if (!cart) {
      return { items: [], subtotal: 0 };
    }
    await cartRepository.clearCart(cart.cartId);
    return { items: [], subtotal: 0 };
  }

  async editItem(
    guestToken: string,
    itemId: number,
    quantity: number,
  ): Promise<{ cart: Cart; items: CartItemResponse[] }> {
    const { cart, cartItem } = await this.getCartByGuestTokenWithItem(guestToken, itemId);

    await this.updateCartItemQuantity(cartItem, quantity);

    return this.getCartWithItems(cart);
  }

  async viewCart(guestToken?: string): Promise<{ cart: Cart; items: CartItemResponse[] } | null> {
    if (!guestToken) {
      return null;
    }

    const cart = await cartRepository.findByGuestToken(guestToken);

    if (!cart) {
      throw AppError.notFound(CART_ERRORS.CART_NOT_FOUND);
    }

    return this.getCartWithItems(cart);
  }

  async getCartWithItemsByCustomerId(
    customerId: number,
  ): Promise<{ cart: Cart; items: CheckoutCartItem[] } | null> {
    return cartRepository.getCartWithItemsByCustomerId(customerId);
  }

  async clearCartLines(cartId: number, manager: EntityManager): Promise<void> {
    await cartRepository.clearCart(cartId, manager);
  }

  private async getItemOrFail(itemId: number): Promise<Item> {
    const item = await cartRepository.findItemById(itemId);
    if (!item) {
      throw new Error('Item not found');
    }

    return item;
  }

  private assertSameRestaurant(existingCartItems: CartItem[], restaurantId: number): void {
    if (existingCartItems.length === 0) {
      return;
    }

    if (existingCartItems[0].restaurantId !== restaurantId) {
      throw new Error(
        'Cannot add items from different restaurants. A cart can only contain items from one restaurant at a time.',
      );
    }
  }

  private async addOrIncrementLine(
    cartId: number,
    targetItem: Item,
    existingCartItems: CartItem[],
  ): Promise<CartItem> {
    const existingCartItem = existingCartItems.find(
      (cartItem) => Number(cartItem.itemId) === targetItem.itemId,
    );

    if (existingCartItem) {
      existingCartItem.quantity += 1;
      return cartRepository.saveLine(existingCartItem);
    }

    return cartRepository.insertLine({
      cartId,
      restaurantId: targetItem.restaurantId,
      itemId: targetItem.itemId,
      quantity: 1,
    });
  }

  private async getCartByGuestTokenWithItem(
    guestToken: string,
    itemId: number,
  ): Promise<{ cart: Cart; cartItem: CartItem }> {
    const cart = await cartRepository.getCartByGuestTokenWithItem(guestToken, itemId);

    if (!cart) {
      throw AppError.notFound(CART_ERRORS.CART_NOT_FOUND);
    }

    const cartItem = cart.cartItems[0];

    if (!cartItem) {
      throw AppError.notFound(CART_ERRORS.ITEM_NOT_IN_CART);
    }

    return { cart, cartItem };
  }

  private async updateCartItemQuantity(cartItem: CartItem, quantity: number): Promise<void> {
    if (quantity === 0) {
      await cartRepository.removeLine(cartItem.cartItemId);
      return;
    }

    await cartRepository.updateLineQuantity(cartItem.cartItemId, quantity);
  }

  private async getCartWithItems(cart: Cart): Promise<{ cart: Cart; items: CartItemResponse[] }> {
    const items = await cartRepository.findCartItems(cart.cartId);
    return { cart, items };
  }
}

export const cartService = new CartService();
