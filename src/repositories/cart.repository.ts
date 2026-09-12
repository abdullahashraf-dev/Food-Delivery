import { Repository } from 'typeorm';
import { AppDataSource } from '../database/data-source';
import { Cart, CartItem } from '../models';

export interface CartItemResponse {
  cartItemId: number;
  itemId: number;
  restaurantId: number;
  name: string;
  price: number;
  quantity: number;
  totalPrice: number;
}

export class CartRepository {
  private get carts(): Repository<Cart> {
    return AppDataSource.getRepository(Cart);
  }

  private get cartItems(): Repository<CartItem> {
    return AppDataSource.getRepository(CartItem);
  }

  async findByGuestToken(guestToken: string): Promise<Cart | null> {
    return this.carts.findOne({ where: { guestToken } });
  }

  async getCartByGuestTokenWithItem(guestToken: string, itemId: number): Promise<Cart | null> {
    return this.carts
      .createQueryBuilder('cart')
      .leftJoinAndSelect('cart.cartItems', 'cartItem', 'cartItem.itemId = :itemId', { itemId })
      .where('cart.guestToken = :guestToken', { guestToken })
      .getOne();
  }

  async updateLineQuantity(cartItemId: number, quantity: number): Promise<void> {
    const line = await this.cartItems.findOneOrFail({ where: { cartItemId } });
    const totalPrice = (Number(line.price) * quantity).toFixed(2);

    await this.cartItems.update({ cartItemId }, { quantity, totalPrice });
  }

  async removeLine(cartItemId: number): Promise<void> {
    await this.cartItems.delete({ cartItemId });
  }

  async findCartItems(cartId: number): Promise<CartItemResponse[]> {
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

  async findCartById(cartId: number): Promise<Cart | null> {
    return this.carts.findOne({ where: { cartId } });
  }
}

export const cartRepository = new CartRepository();
