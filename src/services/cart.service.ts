import { EntityManager } from 'typeorm';
import { AppDataSource } from "../database/data-source";
import { AppError, CART_ERRORS } from '../errors';
import { Cart, CartItem, Item } from '../models';
import { CartItemResponse, CheckoutCartItem, cartRepository } from '../repositories';

export class CartService {
  private cartRepository = AppDataSource.getRepository(Cart);
  private cartItemRepository = AppDataSource.getRepository(CartItem);
  private itemRepository = AppDataSource.getRepository(Item);

  async getCartByGuestToken(guestToken: string): Promise<Cart | null> {
    const cart = await this.cartRepository.findOne({
      where: {
        guestToken: guestToken
      }
    });
    return cart;
  }

  async createCartForGuest(guestToken: string): Promise<Cart> {
    const newCart = this.cartRepository.create({
      guestToken: guestToken
    });
    return await this.cartRepository.save(newCart);
  }
  /**
   * Adds an item to a guest/user cart while enforcing single-restaurant rules.
   */
  async addItem(cartId: string, itemId: string): Promise<CartItem> {
    // Fetch the target item to verify its existence and identify its restaurantId
    const targetItem = await this.itemRepository.findOne({
      where: { itemId: itemId }
    });
    if (!targetItem) {
      throw new Error("Item not found");
    }
    // Fetch all existing items currently inside this cart
    const existingCartItems = await this.cartItemRepository.find({
      where: { cartId }
    });

    // Single-Restaurant Check:
    // If the cart already has items, check if any belong to a different restaurant
    if (existingCartItems.length > 0) {
      const currentRestaurantId = existingCartItems[0].restaurantId;
      if (currentRestaurantId !== targetItem.restaurantId) {
        throw new Error(
          "Cannot add items from different restaurants. A cart can only contain items from one restaurant at a time."
        );
      }
    }
    // Same Item Check:
    // Check if the item being added is already present in this cart
    const existingCartItem = existingCartItems.find(
      (cartItem: CartItem) => Number(cartItem.itemId) === Number(itemId)
    );
    if (existingCartItem) {
      // Scenario A: Item exists -> Increment quantity by 1
      existingCartItem.quantity += 1;
      return await this.cartItemRepository.save(existingCartItem);
    } else {
      // Scenario B: Item does not exist -> Create a new CartItem record
      const newCartItem = this.cartItemRepository.create({
        cartId: cartId,
        restaurantId: targetItem.restaurantId,
        itemId: Number(itemId),
        quantity: 1
      });
      return await this.cartItemRepository.save(newCartItem);
    }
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
    await this.cartItemRepository.delete({ cartId: cart.cartId });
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
