import { it } from 'node:test';
import { AppDataSource } from "../database/data-source"; // Your TypeORM DataSource instance
import { CartResponseDto } from '../dtos';
import { AppError, CART_ERRORS } from '../errors';
import { Cart, CartItem, Item } from '../models';
import { cartRepository } from '../repositories';
import { logger } from '../shared';
import { emptyCartResponse, toCartResponse } from '../transformers';

export class CartService {
  private cartRepository = AppDataSource.getRepository(Cart);
  private cartItemRepository = AppDataSource.getRepository(CartItem);
  private itemRepository = AppDataSource.getRepository(Item);
  /**
   * Fetches an existing cart by guest token.
   * Returns the cart object or null if not found.
   */
  async getCartByGuestToken(guestToken: string): Promise<Cart | null> {
    const cart = await this.cartRepository.findOne({
      where: {
        guestToken: guestToken
      }
    });
    return cart;
  }
  /**
   * Creates and returns a new cart for a guest token.
   */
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


  async removeItem(guestToken: string, itemId: number): Promise<CartResponseDto> {
    const cart = await this.getCartOrFail(guestToken);
    const line = await this.getCartLineOrFail(cart.cartId, itemId);

    await cartRepository.removeLine(line.cartItemId);
    await cartRepository.recalculateTotals(cart.cartId);

    return this.buildCartResponse(cart);
  }

  async clearCart(guestToken: string): Promise<{ items: any[]; subtotal: number }> {
    const cart = await this.getCartByGuestToken(guestToken);
    if (!cart) {
      return { items: [], subtotal: 0 };
    }
    // Delete all items belonging to this cart
    await this.cartItemRepository.delete({ cartId: cart.cartId });
    // Reset totals and persist
    cart.totalItems = 0;
    await this.cartRepository.save(cart);
    return { items: [], subtotal: 0 };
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

  async viewCart(guestToken?: string): Promise<CartResponseDto> {
    if (!guestToken) {
      return emptyCartResponse(null);
    }

    const cart = await cartRepository.findByGuestToken(guestToken);

    if (!cart) {
      return emptyCartResponse(guestToken);
    }

    return this.buildCartResponse(cart);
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
