export interface CheckoutCartItem {
  itemId: number;
  restaurantId: number;
  name: string;
  unitPrice: number;
  quantity: number;
  totalPrice: number;
  isAvailable: boolean;
}
