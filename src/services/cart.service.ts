export class CartService {
  addItem(): { message: string } {
    return { message: 'Add item to cart' };
  }

  removeItem(): { message: string } {
    return { message: 'Remove item from cart' };
  }

  clearCart(): { message: string } {
    return { message: 'Clear cart' };
  }

  editItem(): { message: string } {
    return { message: 'Edit item in cart' };
  }

  viewCart(): { message: string } {
    return { message: 'View cart' };
  }
}

export const cartService = new CartService();
