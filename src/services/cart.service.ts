import { randomUUID } from 'crypto';
import type { EntityManager } from 'typeorm';
import { AppError, CART_ERRORS } from '../errors';
import { Cart, CartItem, Item } from '../models';
import { cartRepository } from '../repositories/cart.repository';
import { CartItemResponse, CheckoutCartItem } from '../types/cart';

export class CartService {
  private async getCartByGuestToken(guestToken: string): Promise<Cart | null> {
    return cartRepository.findByGuestToken(guestToken);
  }

  private async getOrCreateCart(guestToken: string): Promise<Cart> {
    const existing = await cartRepository.findByGuestToken(guestToken);
    if (existing) {
      return existing;
    }
    return cartRepository.insertGuestCart(guestToken);
  }

  async addItem(
    guestToken: string | undefined,
    itemId: number,
    quantity: number = 1,
  ): Promise<{ guestToken: string; cart: Cart; item: CartItem }> {
    const token = guestToken ?? randomUUID();
    const cart = await this.getOrCreateCart(token);

    const targetItem = await this.getItemOrFail(itemId);

    if (!targetItem.isAvailable) {
      throw AppError.badRequest(CART_ERRORS.ITEM_NOT_AVAILABLE);
    }

    const item = await cartRepository.runInTransaction(async (manager) => {
      const existingCartItems = await cartRepository.findItemsByCartId(cart.cartId, manager);

      this.assertSameRestaurant(existingCartItems, targetItem.restaurantId);

      return this.addOrUpdateCartItem(cart.cartId, targetItem, existingCartItems, quantity, manager);
    });

    return { guestToken: token, cart, item };
  }

  async removeItem(guestToken: string, itemId: number): Promise<{ cart: Cart; items: CartItemResponse[] }> {
    const { cart, cartItem } = await this.getCartByGuestTokenWithItem(guestToken, itemId);

    await this.updateCartItemQuantity(cartItem.cartItemId, cartItem.price, 0);

    const items = await this.getCartItems(cart.cartId);
    return { cart, items };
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

    await this.updateCartItemQuantity(cartItem.cartItemId, cartItem.price, quantity);

    const items = await this.getCartItems(cart.cartId);
    return { cart, items };
  }

  async viewCart(guestToken?: string): Promise<{ cart: Cart; items: CartItemResponse[] } | null> {
    if (!guestToken) {
      return null;
    }

    const cart = await cartRepository.findByGuestToken(guestToken);

    if (!cart) {
      throw AppError.notFound(CART_ERRORS.CART_NOT_FOUND);
    }

    const items = await this.getCartItems(cart.cartId);
    return { cart, items };
  }

  async getCartWithItemsByCustomerId(
    customerId: number,
    manager?: EntityManager,
  ): Promise<{ cart: Cart; items: CheckoutCartItem[] } | null> {
    return cartRepository.getCartWithItemsByCustomerId(customerId, manager);
  }

  async clearCartLines(cartId: number, manager: EntityManager): Promise<void> {
    await cartRepository.clearCart(cartId, manager);
  }

  private async getItemOrFail(itemId: number): Promise<Item> {
    const item = await cartRepository.findItemById(itemId);
    if (!item) {
      throw AppError.notFound(CART_ERRORS.ITEM_NOT_FOUND);
    }

    return item;
  }

  private assertSameRestaurant(existingCartItems: CartItem[], restaurantId: number): void {
    if (existingCartItems.length === 0) {
      return;
    }

    const hasDifferentRestaurant = existingCartItems.some(
      (cartItem) => cartItem.restaurantId !== restaurantId,
    );
    if (hasDifferentRestaurant) {
      throw AppError.badRequest(CART_ERRORS.DIFFERENT_RESTAURANT);
    }
  }

  private async addOrUpdateCartItem(
    cartId: number,
    targetItem: Item,
    existingCartItems: CartItem[],
    quantity: number,
    manager?: EntityManager,
  ): Promise<CartItem> {
    const existingCartItem = existingCartItems.find(
      (cartItem) => cartItem.itemId === targetItem.itemId,
    );

    if (existingCartItem) {
      existingCartItem.quantity += quantity;
      existingCartItem.totalPrice = (Number(existingCartItem.price) * existingCartItem.quantity).toFixed(2);
      return cartRepository.saveItem(existingCartItem, manager);
    }

    return cartRepository.insertItem({
      cartId,
      restaurantId: targetItem.restaurantId,
      itemId: targetItem.itemId,
      quantity,
      price: targetItem.price,
      totalPrice: (Number(targetItem.price) * quantity).toFixed(2),
    }, manager);
  }

  private async getCartByGuestTokenWithItem(
    guestToken: string,
    itemId: number,
  ): Promise<{ cart: Cart; cartItem: CartItem }> {
    const cart = await cartRepository.getCartByGuestTokenWithItems(guestToken, itemId);

    if (!cart) {
      throw AppError.notFound(CART_ERRORS.CART_NOT_FOUND);
    }

    const cartItem = cart.cartItems[0];

    if (!cartItem) {
      throw AppError.notFound(CART_ERRORS.ITEM_NOT_IN_CART);
    }

    return { cart, cartItem };
  }

  private async updateCartItemQuantity(
    cartItemId: number,
    price: string,
    quantity: number,
  ): Promise<void> {
    if (quantity === 0) {
      await cartRepository.removeItem(cartItemId);
      return;
    }

    await cartRepository.updateItemQuantity(cartItemId, price, quantity);
  }

  private async getCartItems(cartId: number): Promise<CartItemResponse[]> {
    return cartRepository.getCartItems(cartId);
  }
}

export const cartService = new CartService();
