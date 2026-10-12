import { EntityManager, Repository } from 'typeorm';
import { AppDataSource } from '../database/data-source';
import { Cart, CartItem, Item } from '../models';
import { CartItemResponse, CheckoutCartItem, InsertCartLineData } from '../types/cart';

export class CartRepository {
  private get carts(): Repository<Cart> {
    return AppDataSource.getRepository(Cart);
  }

  async runInTransaction<T>(work: (manager: EntityManager) => Promise<T>): Promise<T> {
    return AppDataSource.manager.transaction(work);
  }

  private get cartItems(): Repository<CartItem> {
    return AppDataSource.getRepository(CartItem);
  }

  private get items(): Repository<Item> {
    return AppDataSource.getRepository(Item);
  }

  async findByGuestToken(guestToken: string): Promise<Cart | null> {
    return this.carts.findOne({ where: { guestToken } });
  }

  async insertGuestCart(guestToken: string): Promise<Cart> {
    try {
      return await this.carts.save(this.carts.create({ guestToken }));
    } catch (error) {
      if (error instanceof Error && error.message.includes('duplicate key')) {
        const existing = await this.findByGuestToken(guestToken);
        if (existing) return existing;
      }
      throw error;
    }
  }

  async findItemById(itemId: number): Promise<Item | null> {
    return this.items.findOne({ where: { itemId } });
  }

  async findLinesByCartId(cartId: number, manager?: EntityManager): Promise<CartItem[]> {
    const repo = manager ? manager.getRepository(CartItem) : this.cartItems;
    return repo.find({
      where: { cartId },
      lock: { mode: 'pessimistic_write' },
    });
  }

  async saveLine(cartItem: CartItem, manager?: EntityManager): Promise<CartItem> {
    const repo = manager ? manager.getRepository(CartItem) : this.cartItems;
    return repo.save(cartItem);
  }

  async insertLine(data: InsertCartLineData, manager?: EntityManager): Promise<CartItem> {
    const repo = manager ? manager.getRepository(CartItem) : this.cartItems;
    const result = await repo.save([repo.create(data)]);
    const saved = result[0];
    if (!saved) {
      throw new Error('Failed to insert cart line');
    }
    return saved;
  }

  async getCartByGuestTokenWithItems(guestToken: string, itemId: number): Promise<Cart | null> {
    return this.carts
      .createQueryBuilder('cart')
      .leftJoinAndSelect('cart.cartItems', 'cartItem', 'cartItem.itemId = :itemId', { itemId })
      .where('cart.guestToken = :guestToken', { guestToken })
      .getOne();
  }

  async updateItemQuantity(cartItemId: number, price: string, quantity: number): Promise<void> {
    const totalPrice = (Number(price) * quantity).toFixed(2);

    await this.cartItems.update({ cartItemId }, { quantity, totalPrice });
  }

  async removeItem(cartItemId: number): Promise<void> {
    await this.cartItems.delete({ cartItemId });
  }

  async getCartItems(cartId: number): Promise<CartItemResponse[]> {
    const rows = await this.cartItems
      .createQueryBuilder('cartItem')
      .innerJoin('cartItem.item', 'item')
      .select([
        'cartItem.cartItemId AS "cartItemId"',
        'cartItem.itemId AS "itemId"',
        'cartItem.restaurantId AS "restaurantId"',
        'cartItem.quantity AS "quantity"',
        'cartItem.price AS "price"',
        'cartItem.totalPrice AS "totalPrice"',
        'item.name AS "name"',
      ])
      .where('cartItem.cartId = :cartId', { cartId })
      .orderBy('cartItem.cartItemId', 'ASC')
      .getRawMany<Record<string, string | number>>();

    return rows.map((row) => ({
      cartItemId: Number(row.cartItemId),
      itemId: Number(row.itemId),
      restaurantId: Number(row.restaurantId),
      name: String(row.name),
      price: Number(row.price),
      quantity: Number(row.quantity),
      totalPrice: Number(row.totalPrice),
    }));
  }

  async getCartWithItemsByCustomerId(
    customerId: number,
    manager?: EntityManager,
  ): Promise<{ cart: Cart; items: CheckoutCartItem[] } | null> {
    const carts = manager ? manager.getRepository(Cart) : this.carts;
    const cart = await carts
      .createQueryBuilder('cart')
      .leftJoinAndSelect('cart.cartItems', 'cartItem')
      .leftJoinAndSelect('cartItem.item', 'item')
      .where('cart.customerId = :customerId', { customerId })
      .orderBy('cartItem.cartItemId', 'ASC')
      .getOne();

    if (!cart) {
      return null;
    }

    const items = this.toCheckoutItems(cart.cartItems ?? []);

    if (items.length === 0) {
      return null;
    }

    return { cart, items };
  }

  async clearCart(cartId: number, manager?: EntityManager): Promise<void> {
    const cartItems = manager ? manager.getRepository(CartItem) : this.cartItems;

    await cartItems.delete({ cartId });
  }

  private toCheckoutItems(cartItems: CartItem[]): CheckoutCartItem[] {
    return cartItems.flatMap((cartItem) => {
      if (!cartItem.item) {
        return [];
      }

      return [
        {
          itemId: cartItem.itemId,
          restaurantId: cartItem.restaurantId,
          name: cartItem.item.name,
          unitPrice: Number(cartItem.price),
          quantity: cartItem.quantity,
          totalPrice: Number(cartItem.totalPrice),
          isAvailable: cartItem.item.isAvailable,
        },
      ];
    });
  }
}

export const cartRepository = new CartRepository();
